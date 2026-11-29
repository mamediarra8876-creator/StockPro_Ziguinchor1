import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { env } from '../../src/config/env';

vi.mock('../../src/config/prisma', () => ({
  prisma: {
    produit: {
      findUnique: vi.fn(),
    },
    depot: {
      findUnique: vi.fn(),
    },
    stockDepot: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
      update: vi.fn(),
    },
    mouvement: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
    $transaction: vi.fn((callback) =>
      callback({
        stockDepot: {
          upsert: vi.fn().mockResolvedValue({ id: 'sd-1', quantite: 50 }),
          update: vi.fn().mockResolvedValue({ id: 'sd-1', quantite: 15 }),
        },
        mouvement: {
          create: vi.fn().mockImplementation(({ data }) =>
            Promise.resolve({ id: 'mvt-1', ...data })
          ),
        },
      })
    ),
  },
}));

describe('Integration Tests - /api/mouvements', () => {
  const token = jwt.sign(
    { id: 'user-gest-1', email: 'gestionnaire@stockpro.sn', role: 'GESTIONNAIRE' },
    env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait enregistrer une entrée de stock avec succès (POST /api/mouvements/entree)', async () => {
    (prisma.produit.findUnique as any).mockResolvedValue({ id: 'prod-1', nom: 'Riz Dina 25kg' });
    (prisma.depot.findUnique as any).mockResolvedValue({ id: 'depot-1', nom: 'Magasin Principal' });

    const res = await request(app)
      .post('/api/mouvements/entree')
      .set('Authorization', `Bearer ${token}`)
      .send({
        produitId: 'prod-1',
        depotId: 'depot-1',
        quantite: 50,
        motif: 'Réception de livraison',
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Entrée en stock enregistrée avec succès');
    expect(res.body).toHaveProperty('stock');
    expect(res.body).toHaveProperty('mouvement');
  });

  it('devrait refuser une entrée avec une quantité négative ou nulle (400 Bad Request)', async () => {
    const res = await request(app)
      .post('/api/mouvements/entree')
      .set('Authorization', `Bearer ${token}`)
      .send({
        produitId: 'prod-1',
        depotId: 'depot-1',
        quantite: 0,
      });

    expect(res.status).toBe(400);
  });

  it('devrait enregistrer une sortie de stock avec succès quand le stock est suffisant (POST /api/mouvements/sortie)', async () => {
    (prisma.stockDepot.findUnique as any).mockResolvedValue({
      id: 'sd-1',
      produitId: 'prod-1',
      depotId: 'depot-1',
      quantite: 25,
    });

    const res = await request(app)
      .post('/api/mouvements/sortie')
      .set('Authorization', `Bearer ${token}`)
      .send({
        produitId: 'prod-1',
        depotId: 'depot-1',
        quantite: 10,
        motif: 'Vente client',
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Sortie de stock enregistrée avec succès');
    expect(res.body).toHaveProperty('mouvement');
  });

  it('devrait rejeter une sortie de stock si la quantité demandée dépasse le stock disponible (400 Bad Request)', async () => {
    (prisma.stockDepot.findUnique as any).mockResolvedValue({
      id: 'sd-1',
      produitId: 'prod-1',
      depotId: 'depot-1',
      quantite: 5,
    });

    const res = await request(app)
      .post('/api/mouvements/sortie')
      .set('Authorization', `Bearer ${token}`)
      .send({
        produitId: 'prod-1',
        depotId: 'depot-1',
        quantite: 20, // Demande 20 alors que le stock est 5
        motif: 'Vente',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Stock insuffisant/i);
  });

  it('devrait refuser l\'accès à POST /api/mouvements/sortie sans token (401 Unauthorized)', async () => {
    const res = await request(app)
      .post('/api/mouvements/sortie')
      .send({
        produitId: 'prod-1',
        depotId: 'depot-1',
        quantite: 5,
      });

    expect(res.status).toBe(401);
  });
});
