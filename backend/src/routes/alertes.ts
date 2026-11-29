import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticateJWT, requireRole } from '../middlewares/auth';
import { alerteService } from '../services/alerteService';
import { TypeAlerte } from '../types/enums';

const router = Router();

const createAlerteSchema = z.object({
  produitId: z.string().min(1, 'L\'identifiant produit est requis'),
  type: z.enum(['STOCK_MIN', 'PEREMPTION']),
  seuil: z.number().int().nonnegative().optional().nullable(),
  joursAvant: z.number().int().positive().optional().nullable(),
  active: z.boolean().default(true),
  notifEmail: z.boolean().default(true),
  notifSMS: z.boolean().default(false),
});

const updateAlerteSchema = createAlerteSchema.partial();

// GET /api/alertes/historique
router.get('/historique', authenticateJWT, async (_req: Request, res: Response): Promise<void> => {
  const rawHistorique = await prisma.historiqueAlerte.findMany({
    include: {
      alerte: {
        include: {
          produit: true,
        },
      },
    },
    orderBy: { sentAt: 'desc' },
    take: 100,
  });

  const historique = rawHistorique.map((h) => {
    const isStock =
      h.alerte?.type === 'STOCK_MIN' ||
      h.message?.toLowerCase().includes('stock') ||
      h.message?.toLowerCase().includes('seuil');
    return {
      ...h,
      date: new Date(h.sentAt).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      produitNom: h.alerte?.produit?.nom || 'Article Général Ziguinchor',
      type: isStock ? 'STOCK_MIN' : 'PEREMPTION',
      statut: 'Actif',
    };
  });

  res.status(200).json({ historique, data: historique });
});

// POST /api/alertes/check-now (manual trigger)
router.post(
  '/check-now',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'VENDEUR'),
  async (_req: Request, res: Response): Promise<void> => {
    const result = await alerteService.checkAlertes();
    res.status(200).json({
      message: 'Vérification manuelle des alertes exécutée avec succès',
      result,
    });
  }
);

// GET /api/alertes
router.get('/', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { type, active, produitId } = req.query;

  const whereClause: any = {};
  if (type && typeof type === 'string') {
    whereClause.type = type as TypeAlerte;
  }
  if (active !== undefined) {
    whereClause.active = active === 'true';
  }
  if (produitId && typeof produitId === 'string') {
    whereClause.produitId = produitId;
  }

  const alertes = await prisma.alerte.findMany({
    where: whereClause,
    include: {
      produit: {
        include: {
          stockDepots: true,
        },
      },
      _count: {
        select: { historique: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({ alertes });
});

// GET /api/alertes/:id
router.get('/:id', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const alerte = await prisma.alerte.findUnique({
    where: { id },
    include: {
      produit: {
        include: {
          stockDepots: true,
        },
      },
      historique: {
        orderBy: { sentAt: 'desc' },
      },
    },
  });

  if (!alerte) {
    res.status(404).json({ message: 'Alerte introuvable' });
    return;
  }

  res.status(200).json({ alerte });
});

// POST /api/alertes
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: Request, res: Response): Promise<void> => {
    const parsed = createAlerteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { produitId, type, seuil, joursAvant, active, notifEmail, notifSMS } = parsed.data;

    const produit = await prisma.produit.findUnique({ where: { id: produitId } });
    if (!produit) {
      res.status(404).json({ message: 'Produit introuvable' });
      return;
    }

    const alerte = await prisma.alerte.create({
      data: {
        produitId,
        type: type as TypeAlerte,
        seuil: seuil !== undefined ? seuil : produit.stockMin,
        joursAvant: joursAvant !== undefined ? joursAvant : 30,
        active,
        notifEmail,
        notifSMS,
      },
      include: {
        produit: true,
      },
    });

    res.status(201).json({ alerte });
  }
);

// PUT /api/alertes/:id
router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.alerte.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Alerte introuvable' });
      return;
    }

    const parsed = updateAlerteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const updated = await prisma.alerte.update({
      where: { id },
      data: parsed.data,
      include: {
        produit: true,
      },
    });

    res.status(200).json({ alerte: updated });
  }
);

// DELETE /api/alertes/:id
router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.alerte.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Alerte introuvable' });
      return;
    }

    // Delete associated history first
    await prisma.historiqueAlerte.deleteMany({ where: { alerteId: id } });
    await prisma.alerte.delete({ where: { id } });

    res.status(200).json({ message: 'Alerte supprimée avec succès' });
  }
);

export default router;
