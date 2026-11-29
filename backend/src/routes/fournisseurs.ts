import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticateJWT, requireRole } from '../middlewares/auth';

const router = Router();

const createFournisseurSchema = z.object({
  nom: z.string().min(1, 'Le nom du fournisseur est requis'),
  contact: z.string().optional().nullable(),
  adresse: z.string().optional().nullable(),
  email: z.string().email('Email invalide').optional().nullable().or(z.literal('')),
  telephone: z.string().optional().nullable(),
});

const updateFournisseurSchema = createFournisseurSchema.partial();

// GET /api/fournisseurs
router.get('/', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { search } = req.query;

  const whereClause: any = {};
  if (search && typeof search === 'string') {
    whereClause.OR = [
      { nom: { contains: search } },
      { contact: { contains: search } },
      { telephone: { contains: search } },
      { email: { contains: search } },
    ];
  }

  const fournisseurs = await prisma.fournisseur.findMany({
    where: whereClause,
    include: {
      _count: {
        select: {
          produits: true,
          bonsCommande: true,
        },
      },
    },
    orderBy: { nom: 'asc' },
  });

  res.status(200).json({ fournisseurs });
});

// GET /api/fournisseurs/:id
router.get('/:id', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const fournisseur = await prisma.fournisseur.findUnique({
    where: { id },
    include: {
      produits: true,
      bonsCommande: {
        orderBy: { dateCommande: 'desc' },
      },
    },
  });

  if (!fournisseur) {
    res.status(404).json({ message: 'Fournisseur introuvable' });
    return;
  }

  res.status(200).json({ fournisseur });
});

// POST /api/fournisseurs
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: Request, res: Response): Promise<void> => {
    const parsed = createFournisseurSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { nom, contact, adresse, email, telephone } = parsed.data;

    const fournisseur = await prisma.fournisseur.create({
      data: {
        nom,
        contact: contact || null,
        adresse: adresse || null,
        email: email || null,
        telephone: telephone || null,
      },
    });

    res.status(201).json({ fournisseur, data: fournisseur });
  }
);

// PUT /api/fournisseurs/:id
router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.fournisseur.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Fournisseur introuvable' });
      return;
    }

    const parsed = updateFournisseurSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const updated = await prisma.fournisseur.update({
      where: { id },
      data: parsed.data,
    });

    res.status(200).json({ fournisseur: updated });
  }
);

// DELETE /api/fournisseurs/:id
router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.fournisseur.findUnique({
      where: { id },
      include: {
        _count: {
          select: { bonsCommande: true, produits: true },
        },
      },
    });

    if (!existing) {
      res.status(404).json({ message: 'Fournisseur introuvable' });
      return;
    }

    if (existing._count.bonsCommande > 0 || existing._count.produits > 0) {
      res.status(400).json({
        message: 'Impossible de supprimer ce fournisseur car des commandes ou des produits y sont associés',
      });
      return;
    }

    await prisma.fournisseur.delete({ where: { id } });

    res.status(200).json({ message: 'Fournisseur supprimé avec succès' });
  }
);

// GET /api/fournisseurs/:id/commandes
router.get('/:id/commandes', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const fournisseur = await prisma.fournisseur.findUnique({ where: { id } });
  if (!fournisseur) {
    res.status(404).json({ message: 'Fournisseur introuvable' });
    return;
  }

  const commandes = await prisma.bonCommande.findMany({
    where: { fournisseurId: id },
    include: {
      lignes: {
        include: { produit: true },
      },
      paiement: true,
    },
    orderBy: { dateCommande: 'desc' },
  });

  res.status(200).json({ commandes });
});

// ── ESPACE PORTAIL FOURNISSEUR ────────────────────────────────────────────────
// GET /api/fournisseurs/espace/mes-produits
router.get('/espace/mes-produits', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const user = (req as any).user;
  let fournisseurId = (req.query.fournisseurId as string) || user?.fournisseurId;

  // If no supplier ID attached, get the first available supplier as default
  if (!fournisseurId) {
    const premierFournisseur = await prisma.fournisseur.findFirst({ orderBy: { nom: 'asc' } });
    fournisseurId = premierFournisseur?.id;
  }

  if (!fournisseurId) {
    res.status(200).json({
      fournisseur: null,
      produits: [],
      stats: { totalProduits: 0, produitsRupture: 0, produitsCritique: 0, produitsDisponibles: 0, valeurStockEstimee: 0 },
    });
    return;
  }

  const fournisseur = await prisma.fournisseur.findUnique({
    where: { id: fournisseurId },
  });

  const { familleId, statut } = req.query;
  const whereClause: any = { fournisseurId };
  if (familleId && typeof familleId === 'string' && familleId !== 'ALL') {
    whereClause.familleId = familleId;
  }

  const produits = await prisma.produit.findMany({
    where: whereClause,
    include: {
      famille: true,
      sousFamille: true,
      stockDepots: {
        include: { depot: true },
      },
      mouvements: {
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { depot: true },
      },
    },
    orderBy: { nom: 'asc' },
  });

  // Calculate stock levels, status, and summary
  let totalProduits = produits.length;
  let produitsRupture = 0;
  let produitsCritique = 0;
  let produitsDisponibles = 0;
  let valeurStockEstimee = 0;

  const produitsEnrichis = produits.map((p) => {
    const stockTotal = p.stockDepots.reduce((sum, s) => sum + s.quantite, 0);
    valeurStockEstimee += stockTotal * p.prixAchat;

    let statutStock: 'RUPTURE' | 'CRITIQUE' | 'DISPONIBLE' = 'DISPONIBLE';
    if (stockTotal === 0) {
      statutStock = 'RUPTURE';
      produitsRupture++;
    } else if (stockTotal <= p.stockMin) {
      statutStock = 'CRITIQUE';
      produitsCritique++;
    } else {
      statutStock = 'DISPONIBLE';
      produitsDisponibles++;
    }

    return {
      ...p,
      stockTotal,
      statutStock,
      estEnRupture: stockTotal === 0,
      estCritique: stockTotal > 0 && stockTotal <= p.stockMin,
    };
  });

  // Filter by status if requested
  const filtered = statut && typeof statut === 'string' && statut !== 'ALL'
    ? produitsEnrichis.filter((p) => p.statutStock === statut)
    : produitsEnrichis;

  res.status(200).json({
    fournisseur,
    produits: filtered,
    stats: {
      totalProduits,
      produitsRupture,
      produitsCritique,
      produitsDisponibles,
      valeurStockEstimee,
    },
  });
});

// GET /api/fournisseurs/espace/alertes-ruptures
router.get('/espace/alertes-ruptures', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const user = (req as any).user;
  let fournisseurId = (req.query.fournisseurId as string) || user?.fournisseurId;

  if (!fournisseurId) {
    const premier = await prisma.fournisseur.findFirst({ orderBy: { nom: 'asc' } });
    fournisseurId = premier?.id;
  }

  const produits = await prisma.produit.findMany({
    where: { fournisseurId },
    include: {
      famille: true,
      sousFamille: true,
      stockDepots: { include: { depot: true } },
    },
  });

  const rupturesEtCritiques = produits
    .map((p) => {
      const stockTotal = p.stockDepots.reduce((sum, s) => sum + s.quantite, 0);
      return {
        ...p,
        stockTotal,
        statutStock: stockTotal === 0 ? 'RUPTURE' : stockTotal <= p.stockMin ? 'CRITIQUE' : 'DISPONIBLE',
      };
    })
    .filter((p) => p.stockTotal <= p.stockMin)
    .sort((a, b) => a.stockTotal - b.stockTotal);

  res.status(200).json({
    alertes: rupturesEtCritiques,
    nombreRuptures: rupturesEtCritiques.filter((p) => p.stockTotal === 0).length,
    nombreCritiques: rupturesEtCritiques.filter((p) => p.stockTotal > 0).length,
  });
});

// GET /api/fournisseurs/espace/historique-approvisionnements
router.get('/espace/historique-approvisionnements', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const user = (req as any).user;
  let fournisseurId = (req.query.fournisseurId as string) || user?.fournisseurId;

  if (!fournisseurId) {
    const premier = await prisma.fournisseur.findFirst({ orderBy: { nom: 'asc' } });
    fournisseurId = premier?.id;
  }

  const bonsCommande = await prisma.bonCommande.findMany({
    where: { fournisseurId },
    include: {
      lignes: {
        include: {
          produit: {
            include: { famille: true },
          },
        },
      },
      paiement: true,
    },
    orderBy: { dateCommande: 'desc' },
  });

  res.status(200).json({ bonsCommande });
});

export default router;
