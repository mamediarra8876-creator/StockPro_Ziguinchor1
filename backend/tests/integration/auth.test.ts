import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { env } from '../../src/config/env';

vi.mock('../../src/config/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

describe('Integration Tests - /api/auth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockPasswordHash = bcrypt.hashSync('Admin123!', 10);
  const mockUser = {
    id: 'user-admin-1',
    nom: 'Mamadou Diop',
    email: 'admin@stockpro.sn',
    passwordHash: mockPasswordHash,
    role: 'ADMIN',
    actif: true,
    depotId: 'depot-1',
    depot: { id: 'depot-1', nom: 'Magasin Principal' },
  };

  it('devrait connecter un utilisateur avec des identifiants valides (200 OK)', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(mockUser);

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@stockpro.sn',
        password: 'Admin123!',
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
    expect(res.body.user).toMatchObject({
      id: mockUser.id,
      email: mockUser.email,
      nom: mockUser.nom,
      role: mockUser.role,
    });
  });

  it('devrait refuser la connexion avec un mauvais mot de passe (401 Unauthorized)', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(mockUser);

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@stockpro.sn',
        password: 'MauvaisMotDePasse',
      });

    expect([401, 403]).toContain(res.status);
    expect(res.body).toHaveProperty('message', 'Identifiants incorrects');
  });

  it('devrait renvoyer 400 Bad Request si les champs requis sont manquants', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'non-email',
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
    expect(res.body).toHaveProperty('errors');
  });

  it('devrait refuser si l\'utilisateur est désactivé (401 Unauthorized)', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({
      ...mockUser,
      actif: false,
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@stockpro.sn',
        password: 'Admin123!',
      });

    expect([401, 403]).toContain(res.status);
  });

  it('devrait retourner le profil courant via GET /api/auth/me avec token valide', async () => {
    const token = jwt.sign(
      { id: mockUser.id, email: mockUser.email, role: mockUser.role },
      env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    (prisma.user.findUnique as any).mockResolvedValue(mockUser);

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty('id', mockUser.id);
  });

  it('devrait refuser GET /api/auth/me sans token (401 Unauthorized)', async () => {
    const res = await request(app).get('/api/auth/me');
    expect([401, 403]).toContain(res.status);
  });
});
