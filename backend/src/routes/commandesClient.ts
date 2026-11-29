import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticateJWT, AuthenticatedRequest, requireRole } from '../middlewares/auth';

const router = Router();

const commandeClientSchema = z.object({
  notes: z.string().optional().nullable(),
  lignes: z
    .array(
      z.object({
        produitId: z.string().min(1),
        quantite: z.number().int().positive(),
      })
    )
    .min(1, 'Au moins une ligne est requise'),
});

// GET /api/commandes-client : un client voit ses commandes ; ADMIN / GESTIONNAIRE / VENDEUR voient tout
router.get('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const staff = ['ADMIN', 'GESTIONNAIRE', 'VENDEUR', 'GESTIONNAIRE_COMMANDES'].includes(req.user!.role as string);
  const commandes = await prisma.commandeClient.findMany({
    where: staff ? {} : { clientId: req.user!.id },
    include: { lignes: { include: { produit: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.status(200).json({ commandes });
});

// POST /api/commandes-client : création d'une commande client (distincte du bon de commande fournisseur)
router.post(
  '/',
  authenticateJWT,
  requireRole('USER', 'ADMIN', 'GESTIONNAIRE', 'VENDEUR'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = commandeClientSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const ids = parsed.data.lignes.map((l) => l.produitId);
    const produits = await prisma.produit.findMany({ where: { id: { in: ids } } });
    if (produits.length !== new Set(ids).size) {
      res.status(404).json({ message: 'Un ou plusieurs produits sont introuvables' });
      return;
    }

    const lignes = parsed.data.lignes.map((l) => {
      const p = produits.find((x) => x.id === l.produitId)!;
      return {
        produitId: l.produitId,
        quantite: l.quantite,
        prixUnitaire: p.prixVente,
        sousTotal: p.prixVente * l.quantite,
      };
    });
    const total = lignes.reduce((s, l) => s + l.sousTotal, 0);
    const reference = `CC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const commande = await prisma.commandeClient.create({
      data: {
        reference,
        clientId: req.user!.id,
        total,
        notes: parsed.data.notes || null,
        lignes: { create: lignes },
      },
      include: { lignes: true },
    });

    res.status(201).json({ message: 'Commande client enregistrée', commande });
  }
);

export default router;
