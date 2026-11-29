import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticateJWT, requireRole } from '../middlewares/auth';
import { Role } from '../types/enums';

const router = Router();

// Protect all routes in this file to ADMIN only
router.use(authenticateJWT, requireRole('ADMIN'));

const createUserSchema = z.object({
  nom: z.string().min(1, 'Le nom est requis'),
  prenom: z.string().optional().nullable(),
  email: z.string().email('Adresse email invalide'),
  telephone: z.string().optional().nullable(),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  role: z.enum(['ADMIN', 'GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES', 'VENDEUR', 'USER', 'FOURNISSEUR']).default('USER'),
  depotId: z.string().optional().nullable(),
  fournisseurId: z.string().optional().nullable(),
  actif: z.boolean().default(true),
});

const updateUserSchema = z.object({
  nom: z.string().min(1).optional(),
  prenom: z.string().optional().nullable(),
  email: z.string().email().optional(),
  telephone: z.string().optional().nullable(),
  password: z.string().min(6).optional().nullable(),
  motDePasse: z.string().min(6).optional().nullable(),
  role: z.enum(['ADMIN', 'GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES', 'VENDEUR', 'USER', 'FOURNISSEUR']).optional(),
  depotId: z.string().optional().nullable(),
  fournisseurId: z.string().optional().nullable(),
  actif: z.boolean().optional(),
});

const createAchatSchema = z.object({
  produitId: z.string().min(1, 'Le produit est requis'),
  quantite: z.number().int().positive('La quantité doit être supérieure à 0'),
  prixUnitaire: z.number().positive().optional(),
  modePaiement: z.enum(['ESPECES', 'WAVE', 'ORANGE_MONEY']).default('ESPECES'),
  depotId: z.string().optional().nullable(),
  referenceDoc: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

// GET /api/utilisateurs
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      nom: true,
      prenom: true,
      email: true,
      telephone: true,
      role: true,
      actif: true,
      depotId: true,
      depot: true,
      fournisseurId: true,
      fournisseur: {
        select: {
          id: true,
          nom: true,
          contact: true,
          telephone: true,
        },
      },
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          mouvements: true,
          achats: true,
        },
      },
      achats: {
        select: {
          montantTotal: true,
          quantite: true,
        },
      },
    },
    orderBy: { nom: 'asc' },
  });

  // Calculate total spent per user
  const usersWithStats = users.map((u) => {
    const totalDepense = u.achats.reduce((sum, a) => sum + (a.montantTotal || 0), 0);
    const totalArticles = u.achats.reduce((sum, a) => sum + (a.quantite || 0), 0);
    const { achats, ...userFields } = u;
    return {
      ...userFields,
      totalDepense,
      totalArticles,
    };
  });

  res.status(200).json({ users: usersWithStats });
});

// GET /api/utilisateurs/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      nom: true,
      prenom: true,
      email: true,
      telephone: true,
      role: true,
      actif: true,
      depotId: true,
      depot: true,
      fournisseurId: true,
      fournisseur: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          mouvements: true,
          achats: true,
        },
      },
    },
  });

  if (!user) {
    res.status(404).json({ message: 'Utilisateur introuvable' });
    return;
  }

  res.status(200).json({ user });
});

// GET /api/utilisateurs/:id/achats - Tout ce que l'utilisateur a pris / acheté
router.get('/:id/achats', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      nom: true,
      prenom: true,
      email: true,
      telephone: true,
      role: true,
      actif: true,
      depot: true,
      fournisseur: true,
      createdAt: true,
    },
  });

  if (!user) {
    res.status(404).json({ message: 'Utilisateur introuvable' });
    return;
  }

  const achats = await prisma.achatUtilisateur.findMany({
    where: { userId: id },
    include: {
      produit: {
        include: {
          famille: true,
          sousFamille: true,
          fournisseur: true,
        },
      },
      depot: true,
    },
    orderBy: { dateAchat: 'desc' },
  });

  const totalDepense = achats.reduce((sum, a) => sum + a.montantTotal, 0);
  const totalArticles = achats.reduce((sum, a) => sum + a.quantite, 0);
  const dernierAchat = achats.length > 0 ? achats[0].dateAchat : null;

  res.status(200).json({
    user,
    achats,
    stats: {
      nombreAchats: achats.length,
      totalArticles,
      totalDepense,
      dernierAchat,
    },
  });
});

// POST /api/utilisateurs/:id/achats - Ajouter un achat pour cet utilisateur
router.post('/:id/achats', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const parsed = createAchatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
    return;
  }

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    res.status(404).json({ message: 'Utilisateur introuvable' });
    return;
  }

  const { produitId, quantite, prixUnitaire: customPrix, modePaiement, depotId, referenceDoc, notes } = parsed.data;

  const produit = await prisma.produit.findUnique({ where: { id: produitId } });
  if (!produit) {
    res.status(404).json({ message: 'Produit introuvable' });
    return;
  }

  const unitPrice = customPrix || produit.prixVente;
  const montantTotal = quantite * unitPrice;
  const ref = referenceDoc || `ACH-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

  const achat = await prisma.achatUtilisateur.create({
    data: {
      userId: id,
      produitId,
      quantite,
      prixUnitaire: unitPrice,
      montantTotal,
      modePaiement,
      depotId: depotId || user.depotId || null,
      referenceDoc: ref,
      notes: notes || null,
    },
    include: {
      produit: {
        include: { famille: true },
      },
      depot: true,
    },
  });

  res.status(201).json({
    message: 'Achat enregistré avec succès pour cet utilisateur',
    achat,
  });
});

// POST /api/utilisateurs
router.post('/', async (req: Request, res: Response): Promise<void> => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
    return;
  }

  const { nom, prenom, email, telephone, password, role, depotId, fournisseurId, actif } = parsed.data;

  // Check unique email
  const existing = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existing) {
    res.status(409).json({ message: 'Un utilisateur avec cette adresse email existe déjà' });
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await prisma.user.create({
    data: {
      nom: nom.trim(),
      prenom: prenom ? prenom.trim() : null,
      email: email.toLowerCase().trim(),
      telephone: telephone ? telephone.trim() : null,
      passwordHash,
      role: role as Role,
      depotId: depotId || null,
      fournisseurId: fournisseurId || null,
      actif,
    },
    select: {
      id: true,
      nom: true,
      prenom: true,
      email: true,
      telephone: true,
      role: true,
      actif: true,
      depotId: true,
      depot: true,
      fournisseurId: true,
      fournisseur: true,
      createdAt: true,
    },
  });

  res.status(201).json({ user });
});

// PUT /api/utilisateurs/:id
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ message: 'Utilisateur introuvable' });
    return;
  }

  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
    return;
  }

  const updateData: any = { ...parsed.data };

  if (updateData.email) {
    updateData.email = updateData.email.toLowerCase();
    if (updateData.email !== existing.email) {
      const emailDup = await prisma.user.findUnique({ where: { email: updateData.email } });
      if (emailDup) {
        res.status(409).json({ message: 'Cette adresse email est déjà utilisée' });
        return;
      }
    }
  }

  const newPass = updateData.password || updateData.motDePasse;
  if (newPass) {
    const salt = await bcrypt.genSalt(10);
    updateData.passwordHash = await bcrypt.hash(newPass, salt);
    delete updateData.password;
    delete updateData.motDePasse;
  } else {
    delete updateData.password;
    delete updateData.motDePasse;
  }

  const updated = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      nom: true,
      prenom: true,
      email: true,
      telephone: true,
      role: true,
      actif: true,
      depotId: true,
      depot: true,
      fournisseurId: true,
      fournisseur: true,
      updatedAt: true,
    },
  });

  res.status(200).json({ user: updated });
});

// DELETE /api/utilisateurs/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      _count: { select: { mouvements: true, achats: true } },
    },
  });

  if (!existing) {
    res.status(404).json({ message: 'Utilisateur introuvable' });
    return;
  }

  // Soft deactivate if movements or purchases exist
  if (existing._count.mouvements > 0 || existing._count.achats > 0) {
    await prisma.user.update({
      where: { id },
      data: { actif: false },
    });
    res.status(200).json({ message: 'Utilisateur désactivé (conservation de l\'historique des mouvements et achats)' });
    return;
  }

  await prisma.user.delete({ where: { id } });

  res.status(200).json({ message: 'Utilisateur supprimé avec succès' });
});

export default router;
