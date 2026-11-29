import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { authenticateJWT, AuthenticatedRequest } from '../middlewares/auth';
import { Role } from '../types/enums';

const router = Router();

const registerSchema = z.object({
  nom: z.string().min(2, 'Le nom complet doit comporter au moins 2 caractères'),
  prenom: z.string().optional(),
  email: z.string().email('Adresse email invalide'),
  password: z.string().optional(),
  motDePasse: z.string().optional(),
  telephone: z.string().optional(),
  fournisseurId: z.string().optional().nullable(),
  role: z.enum(['ADMIN', 'GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES', 'VENDEUR', 'USER', 'FOURNISSEUR']).optional().default('USER'),
});

const loginSchema = z.object({
  email: z.string().email('Adresse email invalide'),
  password: z.string().optional(),
  motDePasse: z.string().optional(),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Le refresh token est requis'),
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success || (!parsed.data.password && !parsed.data.motDePasse)) {
    res.status(400).json({
      message: 'Données de connexion invalides',
      errors: parsed.success ? [{ message: 'Le mot de passe est requis' }] : parsed.error.errors,
    });
    return;
  }

  const email = parsed.data.email;
  const password = parsed.data.password || parsed.data.motDePasse!;

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { depot: true, fournisseur: true },
  });

  if (!user) {
    res.status(401).json({ message: 'Identifiants incorrects' });
    return;
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    res.status(401).json({ message: 'Identifiants incorrects' });
    return;
  }

  if (!user.actif) {
    res.status(403).json({
      message: 'Compte en attente de validation : L\'administrateur de StockPro doit approuver et activer votre accès avant votre première connexion.',
    });
    return;
  }

  const tokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
    fournisseurId: user.fournisseurId,
  };

  const accessToken = jwt.sign(tokenPayload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });

  const refreshToken = jwt.sign(tokenPayload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as any,
  });

  res.status(200).json({
    message: 'Connexion réussie',
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      telephone: user.telephone,
      role: user.role,
      depotId: user.depotId,
      depot: user.depot,
      fournisseurId: user.fournisseurId,
      fournisseur: user.fournisseur,
    },
  });
});

// POST /api/auth/register (Demande d'inscription publique)
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const parsed = registerSchema.safeParse(req.body);
  const password = parsed.success ? (parsed.data.password || parsed.data.motDePasse) : null;
  if (!parsed.success || !password || password.length < 6) {
    res.status(400).json({
      message: 'Données d\'inscription invalides (le mot de passe doit comporter au moins 6 caractères)',
      errors: parsed.success ? [{ message: 'Le mot de passe doit comporter au moins 6 caractères' }] : parsed.error.errors,
    });
    return;
  }

  const { nom, prenom, telephone, email, role, fournisseurId } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existing) {
    res.status(409).json({ message: 'Une inscription existe déjà avec cette adresse email' });
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Inscriptions are strictly 'actif: false' pending administrator approval
  const user = await prisma.user.create({
    data: {
      nom: nom.trim(),
      prenom: prenom ? prenom.trim() : null,
      telephone: telephone ? telephone.trim() : null,
      email: email.toLowerCase().trim(),
      passwordHash,
      role: (role as Role) || Role.USER,
      fournisseurId: fournisseurId || null,
      actif: false, // En attente de validation par l'Administrateur
    },
    select: {
      id: true,
      nom: true,
      prenom: true,
      telephone: true,
      email: true,
      role: true,
      fournisseurId: true,
      actif: true,
      createdAt: true,
    },
  });

  res.status(201).json({
    message: 'Votre demande d\'inscription a été enregistrée avec succès. Votre compte est actuellement en attente de validation par l\'Administrateur.',
    user,
  });
});

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  const parsed = refreshSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: 'Refresh token manquant',
      errors: parsed.error.errors,
    });
    return;
  }

  const { refreshToken } = parsed.data;

  try {
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as {
      id: string;
      email: string;
      role: any;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user || !user.actif) {
      res.status(401).json({ message: 'Utilisateur non autorisé ou compte désactivé' });
      return;
    }

    const newAccessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as any }
    );

    res.status(200).json({
      accessToken: newAccessToken,
    });
  } catch (error) {
    res.status(401).json({ message: 'Refresh token expiré ou invalide' });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticateJWT, async (_req: Request, res: Response): Promise<void> => {
  res.status(200).json({ message: 'Déconnexion réussie' });
});

// GET /api/auth/me
router.get('/me', authenticateJWT, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: 'Non authentifié' });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      nom: true,
      prenom: true,
      telephone: true,
      email: true,
      role: true,
      actif: true,
      depotId: true,
      depot: true,
      fournisseurId: true,
      fournisseur: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    res.status(404).json({ message: 'Utilisateur non trouvé' });
    return;
  }

  res.status(200).json({ user });
});

export default router;
