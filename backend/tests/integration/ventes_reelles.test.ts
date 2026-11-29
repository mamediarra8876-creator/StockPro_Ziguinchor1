import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { env } from '../../src/config/env';

// Test d'intégration RÉEL (vraie base SQLite, aucune simulation) : il crée ses propres
// données temporaires (préfixe TEST-) et les supprime à la fin.
const TAG = `TEST-${Date.now()}`;
let vendeurId = '';
let gestId = '';
let depotA = '';
let depotB = '';
let produitId = '';
let tokenVendeur = '';
let tokenGest = '';

const tokenFor = (id: string, role: string) =>
  jwt.sign({ id, email: `${TAG}-${role}@test.sn`, role }, env.JWT_SECRET, { expiresIn: '1h' });

const stockOf = async (depotId: string) =>
  (await prisma.stockDepot.findUnique({ where: { produitId_depotId: { produitId, depotId } } }))?.quantite;

beforeAll(async () => {
  const v = await prisma.user.create({
    data: { nom: `${TAG}-vendeur`, email: `${TAG}-v@test.sn`, passwordHash: 'x', role: 'VENDEUR' },
  });
  const g = await prisma.user.create({
    data: { nom: `${TAG}-gest`, email: `${TAG}-g@test.sn`, passwordHash: 'x', role: 'GESTIONNAIRE' },
  });
  const a = await prisma.depot.create({ data: { nom: `${TAG}-A` } });
  const b = await prisma.depot.create({ data: { nom: `${TAG}-B` } });
  const p = await prisma.produit.create({ data: { nom: `${TAG}-produit`, prixAchat: 1000, prixVente: 1500 } });
  await prisma.stockDepot.create({ data: { produitId: p.id, depotId: a.id, quantite: 5 } });
  vendeurId = v.id;
  gestId = g.id;
  depotA = a.id;
  depotB = b.id;
  produitId = p.id;
  tokenVendeur = tokenFor(v.id, 'VENDEUR');
  tokenGest = tokenFor(g.id, 'GESTIONNAIRE');
});

afterAll(async () => {
  await prisma.mouvement.deleteMany({ where: { produitId } });
  await prisma.vente.deleteMany({ where: { vendeurId } });
  await prisma.stockDepot.deleteMany({ where: { produitId } });
  await prisma.produit.deleteMany({ where: { id: produitId } });
  await prisma.depot.deleteMany({ where: { id: { in: [depotA, depotB] } } });
  await prisma.user.deleteMany({ where: { id: { in: [vendeurId, gestId] } } });
  await prisma.$disconnect();
});

describe('Ventes simultanées (base réelle) - aucun stock négatif', () => {
  it('deux ventes de 3 unités sur un stock de 5 : une seule réussit, le stock reste >= 0', async () => {
    const vente = () =>
      request(app)
        .post('/api/mouvements/vente')
        .set('Authorization', `Bearer ${tokenVendeur}`)
        .send({ produitId, depotId: depotA, quantite: 3, modePaiement: 'WAVE' });

    const [r1, r2] = await Promise.all([vente(), vente()]);
    const statuts = [r1.status, r2.status].sort();

    expect(statuts).toEqual([201, 400]);
    expect(await stockOf(depotA)).toBe(2);
    expect(await prisma.vente.count({ where: { vendeurId } })).toBe(1);
  });

  it('la vente, sa ligne, son paiement et son mouvement sont cohérents (même transaction)', async () => {
    const vente = await prisma.vente.findFirst({
      where: { vendeurId },
      include: { lignes: true, paiement: true },
    });
    expect(vente).not.toBeNull();
    expect(vente!.lignes).toHaveLength(1);
    expect(vente!.lignes[0].prixUnitaire).toBe(1500);
    expect(vente!.total).toBe(4500);
    expect(vente!.paiement?.mode).toBe('WAVE');
    expect(vente!.paiement?.montant).toBe(4500);
    const mouvements = await prisma.mouvement.findMany({ where: { venteId: vente!.id } });
    expect(mouvements).toHaveLength(1);
    expect(mouvements[0].type).toBe('SORTIE');
  });

  it('une vente refusée (stock insuffisant) ne laisse aucune trace (rollback)', async () => {
    const avant = await prisma.vente.count({ where: { vendeurId } });
    const res = await request(app)
      .post('/api/mouvements/vente')
      .set('Authorization', `Bearer ${tokenVendeur}`)
      .send({ produitId, depotId: depotA, quantite: 50 });
    expect(res.status).toBe(400);
    expect(await prisma.vente.count({ where: { vendeurId } })).toBe(avant);
    expect(await stockOf(depotA)).toBe(2);
  });
});

describe('Transfert inter-dépôts (base réelle)', () => {
  it('enregistre le dépôt de destination dans le mouvement et déplace le stock', async () => {
    const res = await request(app)
      .post('/api/mouvements/transfert')
      .set('Authorization', `Bearer ${tokenGest}`)
      .send({ produitId, sourceDepotId: depotA, destinationDepotId: depotB, quantite: 2, motif: 'test' });

    expect(res.status).toBe(201);
    expect(await stockOf(depotA)).toBe(0);
    expect(await stockOf(depotB)).toBe(2);
    const mouvements = await prisma.mouvement.findMany({ where: { produitId, type: 'TRANSFERT' } });
    expect(mouvements.length).toBe(2);
    expect(mouvements.every((m) => m.destinationDepotId === depotB)).toBe(true);
  });
});
