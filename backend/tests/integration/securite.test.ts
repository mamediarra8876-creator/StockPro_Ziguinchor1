import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../src/app';
import { env } from '../../src/config/env';

const sign = (role: string, options: jwt.SignOptions = { expiresIn: '1h' }) =>
  jwt.sign({ id: 'u-test', email: `${role.toLowerCase()}@stockpro.sn`, role }, env.JWT_SECRET, options);

const payloadStock = { produitId: 'p1', depotId: 'd1', quantite: 5, motif: 'tentative' };

describe('Sécurité - authentification (jeton absent, expiré, falsifié)', () => {
  it('rejette un accès sans jeton (401)', async () => {
    const res = await request(app).post('/api/mouvements/vente').send({ produitId: 'p1', quantite: 1 });
    expect(res.status).toBe(401);
  });

  it('rejette un jeton expiré (401)', async () => {
    const expired = sign('VENDEUR', { expiresIn: '-10s' });
    const res = await request(app)
      .post('/api/mouvements/vente')
      .set('Authorization', `Bearer ${expired}`)
      .send({ produitId: 'p1', quantite: 1 });
    expect(res.status).toBe(401);
  });

  it('rejette un jeton signé avec une mauvaise clé (401)', async () => {
    const forged = jwt.sign({ id: 'x', email: 'x@x.sn', role: 'ADMIN' }, 'mauvaise-cle-secrete', { expiresIn: '1h' });
    const res = await request(app).get('/api/mouvements').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('rejette un en-tête Authorization mal formé (401)', async () => {
    const res = await request(app).get('/api/mouvements').set('Authorization', 'Basic abcdefghijklmnop');
    expect(res.status).toBe(401);
  });
});

describe('Sécurité - le VENDEUR ne peut pas modifier le stock hors vente (RBAC)', () => {
  const token = sign('VENDEUR');

  it.each(['entree', 'sortie', 'ajustement', 'transfert'])(
    'POST /api/mouvements/%s est interdit au VENDEUR (403)',
    async (route) => {
      const body =
        route === 'ajustement'
          ? { produitId: 'p1', depotId: 'd1', nouvelleQuantite: 999, motif: 'fraude' }
          : route === 'transfert'
            ? { produitId: 'p1', sourceDepotId: 'd1', destinationDepotId: 'd2', quantite: 5 }
            : payloadStock;
      const res = await request(app)
        .post(`/api/mouvements/${route}`)
        .set('Authorization', `Bearer ${token}`)
        .send(body);
      expect(res.status).toBe(403);
    }
  );

  it('un CLIENT (USER) ne peut pas enregistrer de vente en caisse (403)', async () => {
    const res = await request(app)
      .post('/api/mouvements/vente')
      .set('Authorization', `Bearer ${sign('USER')}`)
      .send({ produitId: 'p1', quantite: 1 });
    expect(res.status).toBe(403);
  });
});
