import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { env } from '../../src/config/env';

vi.mock('../../src/config/prisma', () => ({
  prisma: {
    produit: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}));

describe('Integration Tests - /api/produits', () => {
  const adminToken = jwt.sign(
    { id: 'admin-id', email: 'admin@stockpro.sn', role: 'ADMIN' },
    env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const vendeurToken = jwt.sign(
    { id: 'vendeur-id', email: 'vendeur@stockpro.sn', role: 'VENDEUR' },
    env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const clientToken = jwt.sign(
    { id: 'client-id', email: 'client@stockpro.sn', role: 'USER' },
    env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait refuser l\'accès à GET /api/produits sans token (401 Unauthorized)', async () => {
    const res = await request(app).get('/api/produits');
    expect(res.status).toBe(401);
  });

  it('devrait retourner la liste des produits avec authentification valide (200 OK)', async () => {
    const mockProduits = [
      {
        id: 'p-1',
        nom: 'Riz Dina 25kg',
        prixAchat: 17500,
        prixVente: 19500,
        stockMin: 15,
        actif: true,
        stockDepots: [{ quantite: 10 }, { quantite: 20 }],
      },
    ];

    (prisma.produit.findMany as any).mockResolvedValue(mockProduits);

    const res = await request(app)
      .get('/api/produits')
      .set('Authorization', `Bearer ${vendeurToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('produits');
    expect(res.body.produits.length).toBe(1);
    expect(res.body.produits[0].stockTotal).toBe(30);
  });

  it('devrait permettre la création de produit par un VENDEUR (201 Created)', async () => {
    (prisma.produit.findUnique as any).mockResolvedValue(null);
    (prisma.produit.create as any).mockResolvedValue({
      id: 'p-vend',
      nom: 'Ciment SOCOCIM 50kg',
      prixAchat: 4200,
      prixVente: 4800,
      stockMin: 15,
      actif: true,
    });

    const res = await request(app)
      .post('/api/produits')
      .set('Authorization', `Bearer ${vendeurToken}`)
      .send({
        nom: 'Ciment SOCOCIM 50kg',
        prixAchat: 4200,
        prixVente: 4800,
        stockMin: 15,
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('produit');
    expect(res.body.produit.nom).toBe('Ciment SOCOCIM 50kg');
  });

  it('devrait refuser la création de produit à un simple USER client (403 Forbidden)', async () => {
    const res = await request(app)
      .post('/api/produits')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        nom: 'Nouveau Produit',
        prixAchat: 5000,
        prixVente: 6500,
      });

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/privilèges insuffisants/i);
  });

  it('devrait permettre la création de produit par un ADMIN (201 Created)', async () => {
    (prisma.produit.findUnique as any).mockResolvedValue(null); // No barcode duplicate
    (prisma.produit.create as any).mockResolvedValue({
      id: 'p-new',
      nom: 'Sucre en Poudre 1kg',
      prixAchat: 600,
      prixVente: 750,
      stockMin: 10,
      actif: true,
    });

    const res = await request(app)
      .post('/api/produits')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nom: 'Sucre en Poudre 1kg',
        prixAchat: 600,
        prixVente: 750,
        stockMin: 10,
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('produit');
    expect(res.body.produit.nom).toBe('Sucre en Poudre 1kg');
  });

  it('devrait retourner 400 Bad Request si les données obligatoires sont manquantes', async () => {
    const res = await request(app)
      .post('/api/produits')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nom: '', // invalid
      });

    expect(res.status).toBe(400);
  });
});
