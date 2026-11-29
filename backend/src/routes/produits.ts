import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticateJWT, requireRole } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();

// Validation Schemas
const createProduitSchema = z.object({
  nom: z.string().min(1, 'Le nom est requis'),
  description: z.string().optional().nullable(),
  codeBarres: z.string().optional().nullable(),
  prixAchat: z.coerce.number().positive('Le prix d\'achat doit être supérieur à zéro'),
  prixVente: z.coerce.number().positive('Le prix de vente doit être supérieur à zéro'),
  stockMin: z.coerce.number().int().nonnegative().default(5),
  datePeremption: z.string().optional().nullable(),
  familleId: z.string().optional().nullable(),
  sousFamilleId: z.string().optional().nullable(),
  fournisseurId: z.string().optional().nullable(),
  actif: z.coerce.boolean().default(true),
});

const updateProduitSchema = createProduitSchema.partial();

const familleSchema = z.object({
  nom: z.string().min(1, 'Le nom de la famille est requis'),
});

const sousFamilleSchema = z.object({
  nom: z.string().min(1, 'Le nom de la sous-famille est requis'),
});

// ==========================================
// FAMILLES & SOUS-FAMILLES ROUTES
// ==========================================

// GET /api/produits/familles
router.get('/familles', authenticateJWT, async (_req: Request, res: Response): Promise<void> => {
  const familles = await prisma.famille.findMany({
    include: {
      sousFamilles: true,
      _count: {
        select: { produits: true },
      },
    },
    orderBy: { nom: 'asc' },
  });

  res.status(200).json({ familles });
});

// POST /api/produits/familles
router.post(
  '/familles',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'VENDEUR'),
  async (req: Request, res: Response): Promise<void> => {
    const parsed = familleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const famille = await prisma.famille.create({
      data: { nom: parsed.data.nom },
    });

    res.status(201).json({ famille });
  }
);

// GET /api/produits/familles/:id/sous-familles
router.get('/familles/:id/sous-familles', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const sousFamilles = await prisma.sousFamille.findMany({
    where: { familleId: id },
    include: {
      _count: {
        select: { produits: true },
      },
    },
    orderBy: { nom: 'asc' },
  });

  res.status(200).json({ sousFamilles });
});

// POST /api/produits/familles/:id/sous-familles
router.post(
  '/familles/:id/sous-familles',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'VENDEUR'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const familleExists = await prisma.famille.findUnique({ where: { id } });
    if (!familleExists) {
      res.status(404).json({ message: 'Famille introuvable' });
      return;
    }

    const parsed = sousFamilleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const sousFamille = await prisma.sousFamille.create({
      data: {
        nom: parsed.data.nom,
        familleId: id,
      },
    });

    res.status(201).json({ sousFamille });
  }
);

// ==========================================
// PUBLIC CATALOGUE ROUTE (NO AUTH REQUIRED)
// ==========================================

// GET /api/produits/public — Vitrine lecture seule des produits (sans données internes sensibles)
router.get('/public', async (req: Request, res: Response): Promise<void> => {
  const { search, familleId } = req.query;
  const whereClause: any = { actif: true };

  if (familleId && typeof familleId === 'string') {
    whereClause.familleId = familleId;
  }

  if (search && typeof search === 'string') {
    whereClause.OR = [
      { nom: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const [produits, familles] = await Promise.all([
    prisma.produit.findMany({
      where: whereClause,
      include: {
        famille: { select: { id: true, nom: true } },
        stockDepots: { select: { quantite: true } },
      },
      orderBy: { nom: 'asc' },
    }),
    prisma.famille.findMany({
      select: { id: true, nom: true },
      orderBy: { nom: 'asc' },
    }),
  ]);

  const publicProduits = produits.map((prod) => {
    const totalStock = prod.stockDepots.reduce((sum, sd) => sum + sd.quantite, 0);
    return {
      id: prod.id,
      nom: prod.nom,
      description: prod.description,
      prixVente: prod.prixVente,
      imageUrl: prod.photo,
      famille: prod.famille,
      disponible: totalStock > 0,
    };
  });

  res.status(200).json({ produits: publicProduits, familles });
});

// ==========================================
// PRODUITS ROUTES
// ==========================================

// GET /api/produits (filters: search, familleId, stockBas, perimes)
router.get('/', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { search, familleId, stockBas, perimes } = req.query;

  const whereClause: any = { actif: true };

  if (familleId && typeof familleId === 'string') {
    whereClause.familleId = familleId;
  }

  if (search && typeof search === 'string') {
    whereClause.OR = [
      { nom: { contains: search } },
      { codeBarres: { contains: search } },
      { description: { contains: search } },
    ];
  }

  if (perimes === 'true') {
    whereClause.datePeremption = {
      lte: new Date(),
    };
  }

  let produits = await prisma.produit.findMany({
    where: whereClause,
    include: {
      famille: true,
      sousFamille: true,
      fournisseur: true,
      stockDepots: {
        include: {
          depot: true,
        },
      },
    },
    orderBy: { nom: 'asc' },
  });

  // Calculate stock total and filter stockBas if requested
  let mappedProduits = (produits || []).map((prod) => {
    const stockTotal = (prod.stockDepots || []).reduce((acc, curr) => acc + (curr.quantite || 0), 0);
    return {
      ...prod,
      stockTotal,
    };
  });

  if (stockBas === 'true') {
    mappedProduits = mappedProduits.filter((prod) => prod.stockTotal <= prod.stockMin);
  }

  res.status(200).json({ produits: mappedProduits });
});

// GET /api/produits/:id
router.get('/:id', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const produit = await prisma.produit.findUnique({
    where: { id },
    include: {
      famille: true,
      sousFamille: true,
      fournisseur: true,
      stockDepots: {
        include: {
          depot: true,
        },
      },
      alertes: true,
    },
  });

  if (!produit) {
    res.status(404).json({ message: 'Produit introuvable' });
    return;
  }

  const stockTotal = produit.stockDepots.reduce((acc, curr) => acc + curr.quantite, 0);

  res.status(200).json({
    produit: {
      ...produit,
      stockTotal,
    },
  });
});

// POST /api/produits
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'VENDEUR'),
  upload.single('photo'),
  async (req: Request, res: Response): Promise<void> => {
    const parsed = createProduitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const {
      nom,
      description,
      codeBarres,
      prixAchat,
      prixVente,
      stockMin,
      datePeremption,
      familleId,
      sousFamilleId,
      fournisseurId,
      actif,
    } = parsed.data;

    let photoPath = req.file ? `/uploads/${req.file.filename}` : undefined;
    if (!photoPath && typeof req.body.photo === 'string') {
      photoPath = req.body.photo;
    }

    const finalCodeBarres = codeBarres?.trim() || `604${Date.now().toString().slice(-9)}`;

    // Check codeBarres uniqueness if provided
    if (finalCodeBarres) {
      const existing = await prisma.produit.findUnique({ where: { codeBarres: finalCodeBarres } });
      if (existing) {
        res.status(409).json({ message: 'Un produit avec ce code-barres existe déjà' });
        return;
      }
    }

    let validFamilleId: string | null = null;
    if (familleId) {
      const f = await prisma.famille.findUnique({ where: { id: familleId } });
      if (f) validFamilleId = f.id;
    }

    let validSousFamilleId: string | null = null;
    if (sousFamilleId) {
      const sf = await prisma.sousFamille.findUnique({ where: { id: sousFamilleId } });
      if (sf) validSousFamilleId = sf.id;
    }

    let validFournisseurId: string | null = null;
    if (fournisseurId) {
      const four = await prisma.fournisseur.findUnique({ where: { id: fournisseurId } });
      if (four) validFournisseurId = four.id;
    }

    const produit = await prisma.produit.create({
      data: {
        nom,
        description: description || null,
        codeBarres: finalCodeBarres,
        photo: photoPath,
        prixAchat,
        prixVente,
        stockMin: stockMin ?? 5,
        datePeremption: datePeremption ? new Date(datePeremption) : null,
        familleId: validFamilleId,
        sousFamilleId: validSousFamilleId,
        fournisseurId: validFournisseurId,
        actif,
      },
      include: {
        famille: true,
        sousFamille: true,
        fournisseur: true,
        stockDepots: { include: { depot: true } },
      },
    });

    // Initialize default stock in depots
    try {
      if (prisma.depot && typeof prisma.depot.findMany === 'function') {
        const depots = await prisma.depot.findMany();
        for (const d of depots) {
          if (prisma.stockDepot && typeof prisma.stockDepot.upsert === 'function') {
            await prisma.stockDepot.upsert({
              where: {
                produitId_depotId: {
                  produitId: produit.id,
                  depotId: d.id,
                },
              },
              update: {},
              create: {
                produitId: produit.id,
                depotId: d.id,
                quantite: 10,
              },
            });
          }
        }
      }
    } catch (e) {
      console.warn('Initial stock depot skipped', e);
    }

    res.status(201).json({ produit, data: produit });
  }
);

// PUT /api/produits/:id
router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'VENDEUR'),
  upload.single('photo'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.produit.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Produit introuvable' });
      return;
    }

    const parsed = updateProduitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    let photoPath = req.file ? `/uploads/${req.file.filename}` : undefined;
    if (!photoPath && typeof req.body.photo === 'string') {
      photoPath = req.body.photo;
    }

    const updateData: any = { ...parsed.data };
    if (photoPath !== undefined) {
      updateData.photo = photoPath;
    }
    if (updateData.datePeremption !== undefined) {
      updateData.datePeremption = updateData.datePeremption
        ? new Date(updateData.datePeremption)
        : null;
    }

    // Verify barcode uniqueness if changed
    if (updateData.codeBarres && updateData.codeBarres !== existing.codeBarres) {
      const dup = await prisma.produit.findUnique({ where: { codeBarres: updateData.codeBarres } });
      if (dup) {
        res.status(409).json({ message: 'Un autre produit utilise déjà ce code-barres' });
        return;
      }
    }

    const updated = await prisma.produit.update({
      where: { id },
      data: updateData,
      include: {
        famille: true,
        sousFamille: true,
        fournisseur: true,
      },
    });

    res.status(200).json({ produit: updated });
  }
);

// DELETE /api/produits/:id (Soft-delete or full delete if no references)
router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.produit.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Produit introuvable' });
      return;
    }

    await prisma.produit.update({
      where: { id },
      data: { actif: false },
    });

    res.status(200).json({ message: 'Produit désactivé avec succès' });
  }
);

export default router;
