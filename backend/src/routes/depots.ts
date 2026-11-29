import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticateJWT, requireRole } from '../middlewares/auth';
import { TypeDepot } from '../types/enums';

const router = Router();

const createDepotSchema = z.object({
  nom: z.string().min(1, 'Le nom du dépôt est requis'),
  type: z.enum(['MAGASIN', 'ENTREPOT']).default('MAGASIN'),
  localisation: z.string().optional().nullable(),
});

const updateDepotSchema = createDepotSchema.partial();

// GET /api/depots
router.get('/', authenticateJWT, async (_req: Request, res: Response): Promise<void> => {
  const depots = await prisma.depot.findMany({
    include: {
      _count: {
        select: {
          stockDepots: true,
          users: true,
          mouvements: true,
        },
      },
    },
    orderBy: { nom: 'asc' },
  });

  res.status(200).json({ depots });
});

// GET /api/depots/:id
router.get('/:id', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const depot = await prisma.depot.findUnique({
    where: { id },
    include: {
      users: {
        select: {
          id: true,
          nom: true,
          email: true,
          role: true,
        },
      },
      _count: {
        select: {
          stockDepots: true,
          mouvements: true,
        },
      },
    },
  });

  if (!depot) {
    res.status(404).json({ message: 'Dépôt introuvable' });
    return;
  }

  res.status(200).json({ depot });
});

// POST /api/depots
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    const parsed = createDepotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { nom, type, localisation } = parsed.data;

    const depot = await prisma.depot.create({
      data: {
        nom,
        type: type as TypeDepot,
        localisation: localisation || null,
      },
    });

    res.status(201).json({ depot });
  }
);

// PUT /api/depots/:id
router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.depot.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Dépôt introuvable' });
      return;
    }

    const parsed = updateDepotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const updated = await prisma.depot.update({
      where: { id },
      data: parsed.data,
    });

    res.status(200).json({ depot: updated });
  }
);

// DELETE /api/depots/:id
router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.depot.findUnique({
      where: { id },
      include: {
        stockDepots: {
          where: { quantite: { gt: 0 } },
        },
        _count: {
          select: { mouvements: true, users: true },
        },
      },
    });

    if (!existing) {
      res.status(404).json({ message: 'Dépôt introuvable' });
      return;
    }

    if (existing.stockDepots.length > 0) {
      res.status(400).json({
        message: 'Impossible de supprimer ce dépôt car il contient des articles en stock',
      });
      return;
    }

    if (existing._count.mouvements > 0) {
      res.status(400).json({
        message: 'Impossible de supprimer ce dépôt car un historique de mouvements lui est associé',
      });
      return;
    }

    await prisma.depot.delete({ where: { id } });

    res.status(200).json({ message: 'Dépôt supprimé avec succès' });
  }
);

// GET /api/depots/:id/stock
router.get('/:id/stock', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const depot = await prisma.depot.findUnique({ where: { id } });
  if (!depot) {
    res.status(404).json({ message: 'Dépôt introuvable' });
    return;
  }

  const stocks = await prisma.stockDepot.findMany({
    where: { depotId: id },
    include: {
      produit: {
        include: {
          famille: true,
          sousFamille: true,
          fournisseur: true,
        },
      },
    },
    orderBy: {
      produit: { nom: 'asc' },
    },
  });

  const stockFormatted = stocks.map((s) => ({
    stockDepotId: s.id,
    produitId: s.produitId,
    quantite: s.quantite,
    updatedAt: s.updatedAt,
    produit: s.produit,
    valeurStockAchat: s.quantite * Number(s.produit.prixAchat),
    valeurStockVente: s.quantite * Number(s.produit.prixVente),
  }));

  res.status(200).json({
    depot,
    stocks: stockFormatted,
  });
});

export default router;
