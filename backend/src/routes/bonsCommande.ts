import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticateJWT, requireRole } from '../middlewares/auth';
import { waveService } from '../services/waveService';
import { exportService } from '../services/exportService';
import { StatutCommande, StatutPaiement } from '../types/enums';

const router = Router();

const ligneCommandeSchema = z.object({
  produitId: z.string().min(1, 'L\'identifiant produit est requis'),
  quantite: z.number().int().positive('La quantité doit être supérieure à 0'),
  prixUnitaire: z.number().positive('Le prix unitaire doit être positif'),
});

const createBonCommandeSchema = z.object({
  fournisseurId: z.string().min(1, 'Le fournisseur est requis'),
  reference: z.string().optional(),
  date: z.string().optional().nullable(),
  dateCommande: z.string().optional().nullable(),
  dateLivraison: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  lignes: z.array(ligneCommandeSchema).min(1, 'Au moins une ligne de commande est requise'),
});

const updateBonCommandeSchema = z.object({
  dateLivraison: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  lignes: z.array(ligneCommandeSchema).optional(),
});

const statutSchema = z.object({
  statut: z.enum(['BROUILLON', 'EN_ATTENTE', 'VALIDE', 'EN_PREPARATION', 'LIVRE', 'RECU', 'SOLDE', 'ANNULE']),
});

const paiementSchema = z.object({
  telephone: z.string().optional().default('+221770000000'),
  methode: z.string().optional().default('WAVE'),
  simulerResultat: z.enum(['PAYE', 'LITIGE', 'EN_ATTENTE']).optional(),
});

// GET /api/bons-commande (or /api/commandes)
router.get('/', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { statut, fournisseurId } = req.query;

  const whereClause: any = {};
  if (statut && typeof statut === 'string' && statut !== 'TOUS') {
    whereClause.statut = statut as StatutCommande;
  }
  if (fournisseurId && typeof fournisseurId === 'string') {
    whereClause.fournisseurId = fournisseurId;
  }

  const bonsCommande = await prisma.bonCommande.findMany({
    where: whereClause,
    include: {
      fournisseur: true,
      lignes: {
        include: {
          produit: true,
        },
      },
      paiement: true,
    },
    orderBy: { dateCommande: 'desc' },
  });

  res.status(200).json({ bonsCommande, commandes: bonsCommande });
});

// GET /api/bons-commande/:id
router.get('/:id', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const bonCommande = await prisma.bonCommande.findUnique({
    where: { id },
    include: {
      fournisseur: true,
      lignes: {
        include: {
          produit: true,
        },
      },
      paiement: true,
    },
  });

  if (!bonCommande) {
    res.status(404).json({ message: 'Bon de commande introuvable' });
    return;
  }

  res.status(200).json({ bonCommande, commande: bonCommande });
});

// POST /api/bons-commande (or /api/commandes)
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES', 'VENDEUR', 'USER'),
  async (req: Request, res: Response): Promise<void> => {
    const parsed = createBonCommandeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { fournisseurId, dateLivraison, date, dateCommande, notes, lignes } = parsed.data;

    // Verify supplier exists, fallback to first available if none
    let fournisseur = await prisma.fournisseur.findUnique({ where: { id: fournisseurId } });
    if (!fournisseur) {
      fournisseur = await prisma.fournisseur.findFirst();
      if (!fournisseur) {
        fournisseur = await prisma.fournisseur.create({
          data: {
            nom: 'Fournisseur Général Ziguinchor',
            contact: 'Approvisionnement & Logistique',
            telephone: '+221 77 000 00 00',
            email: 'appro@stockpro.sn',
          },
        });
      }
    }

    // Generate unique reference if not provided
    const reference =
      parsed.data.reference ||
      `BC-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

    // Calculate lines and total
    let total = 0;
    const lignesCreateData = lignes.map((l) => {
      const sousTotal = l.quantite * l.prixUnitaire;
      total += sousTotal;
      return {
        produitId: l.produitId,
        quantite: l.quantite,
        prixUnitaire: l.prixUnitaire,
        sousTotal,
      };
    });

    const targetDate = dateLivraison || date || dateCommande;

    const bonCommande = await prisma.bonCommande.create({
      data: {
        reference,
        fournisseurId: fournisseur.id,
        statut: StatutCommande.BROUILLON,
        dateLivraison: targetDate ? new Date(targetDate) : null,
        montantTotal: total,
        notes: notes || null,
        lignes: {
          create: lignesCreateData,
        },
      },
      include: {
        fournisseur: true,
        lignes: {
          include: { produit: true },
        },
        paiement: true,
      },
    });

    res.status(201).json({ bonCommande, commande: bonCommande });
  }
);

// PUT /api/bons-commande/:id
router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.bonCommande.findUnique({
      where: { id },
      include: { lignes: true },
    });

    if (!existing) {
      res.status(404).json({ message: 'Bon de commande introuvable' });
      return;
    }

    if (existing.statut === StatutCommande.RECU || existing.statut === StatutCommande.SOLDE) {
      res.status(400).json({
        message: 'Impossible de modifier un bon de commande déjà reçu ou soldé',
      });
      return;
    }

    const parsed = updateBonCommandeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { dateLivraison, notes, lignes } = parsed.data;

    let total = Number(existing.montantTotal);

    await prisma.$transaction(async (tx) => {
      if (lignes) {
        // Delete existing lines
        await tx.ligneCommande.deleteMany({ where: { bonCommandeId: id } });

        total = 0;
        const lignesCreateData = lignes.map((l) => {
          const sousTotal = l.quantite * l.prixUnitaire;
          total += sousTotal;
          return {
            bonCommandeId: id,
            produitId: l.produitId,
            quantite: l.quantite,
            prixUnitaire: l.prixUnitaire,
            sousTotal,
          };
        });

        await tx.ligneCommande.createMany({
          data: lignesCreateData,
        });
      }

      await tx.bonCommande.update({
        where: { id },
        data: {
          dateLivraison: dateLivraison !== undefined ? (dateLivraison ? new Date(dateLivraison) : null) : undefined,
          notes: notes !== undefined ? notes : undefined,
          montantTotal: total,
        },
      });
    });

    const updated = await prisma.bonCommande.findUnique({
      where: { id },
      include: {
        fournisseur: true,
        lignes: { include: { produit: true } },
        paiement: true,
      },
    });

    res.status(200).json({ bonCommande: updated });
  }
);

// DELETE /api/bons-commande/:id (only BROUILLON)
router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const existing = await prisma.bonCommande.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Bon de commande introuvable' });
      return;
    }

    if (existing.statut !== StatutCommande.BROUILLON) {
      res.status(400).json({
        message: 'Seuls les bons de commande au statut BROUILLON peuvent être supprimés',
      });
      return;
    }

    await prisma.bonCommande.delete({ where: { id } });

    res.status(200).json({ message: 'Bon de commande supprimé avec succès' });
  }
);

// PATCH /api/bons-commande/:id/statut
router.patch(
  '/:id/statut',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES', 'VENDEUR'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const parsed = statutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Statut invalide', errors: parsed.error.errors });
      return;
    }

    const existing = await prisma.bonCommande.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Bon de commande introuvable' });
      return;
    }

    const updated = await prisma.bonCommande.update({
      where: { id },
      data: { statut: parsed.data.statut },
      include: {
        fournisseur: true,
        lignes: { include: { produit: true } },
        paiement: true,
      },
    });

    res.status(200).json({ bonCommande: updated });
  }
);

// Handler for mobile payment (Wave or Orange Money)
const handleMobilePayment = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const parsed = paiementSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Données de paiement invalides', errors: parsed.error.errors });
    return;
  }

  const bonCommande = await prisma.bonCommande.findUnique({
    where: { id },
    include: { paiement: true },
  });

  if (!bonCommande) {
    res.status(404).json({ message: 'Bon de commande introuvable' });
    return;
  }

  const montant = Number(bonCommande.montantTotal);
  if (montant <= 0) {
    res.status(400).json({ message: 'Le montant de la commande doit être supérieur à 0' });
    return;
  }

  const telephone = parsed.data.telephone || '+221770000000';
  const methode = parsed.data.methode || 'WAVE';
  const prefix = methode.toUpperCase().includes('ORANGE') ? 'OM' : 'WAVE';
  const generatedRef = `${prefix}-${Date.now().toString(36).toUpperCase()}`;

  let targetStatut = StatutPaiement.EN_ATTENTE;
  if (parsed.data.simulerResultat === 'PAYE') {
    targetStatut = StatutPaiement.PAYE;
  } else if (parsed.data.simulerResultat === 'LITIGE') {
    targetStatut = StatutPaiement.LITIGE;
  }

  let paiement;
  if (bonCommande.paiement) {
    paiement = await prisma.paiementWave.update({
      where: { id: bonCommande.paiement.id },
      data: {
        montant,
        telephone,
        waveRef: bonCommande.paiement.waveRef || generatedRef,
        statut: targetStatut,
      },
    });
  } else {
    paiement = await prisma.paiementWave.create({
      data: {
        bonCommandeId: id,
        montant,
        telephone,
        waveRef: generatedRef,
        statut: targetStatut,
      },
    });
  }

  // If paid, update order status to SOLDE automatically
  let updatedCommande = bonCommande;
  if (targetStatut === StatutPaiement.PAYE) {
    updatedCommande = await prisma.bonCommande.update({
      where: { id },
      data: { statut: StatutCommande.SOLDE },
      include: {
        fournisseur: true,
        lignes: { include: { produit: true } },
        paiement: true,
      },
    });
  }

  res.status(200).json({
    message: `Paiement ${methode} ${targetStatut === StatutPaiement.PAYE ? 'validé avec succès' : 'enregistré'}`,
    paiement,
    bonCommande: updatedCommande,
    commande: updatedCommande,
  });
};

router.post('/:id/paiement', authenticateJWT, requireRole('ADMIN', 'GESTIONNAIRE', 'VENDEUR'), handleMobilePayment);
router.post('/:id/paiement-wave', authenticateJWT, requireRole('ADMIN', 'GESTIONNAIRE', 'VENDEUR'), handleMobilePayment);
router.post('/:id/paiement-mobile', authenticateJWT, requireRole('ADMIN', 'GESTIONNAIRE', 'VENDEUR'), handleMobilePayment);

// GET /api/bons-commande/:id/paiement/statut
router.get(
  '/:id/paiement/statut',
  authenticateJWT,
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const bonCommande = await prisma.bonCommande.findUnique({
      where: { id },
      include: { paiement: true },
    });

    if (!bonCommande || !bonCommande.paiement) {
      res.status(404).json({ message: 'Aucun paiement Wave associé à ce bon de commande' });
      return;
    }

    if (bonCommande.paiement.waveRef) {
      try {
        const waveStatus = await waveService.checkPayment(bonCommande.paiement.waveRef);
        if (waveStatus.statut !== bonCommande.paiement.statut) {
          const newStatut = waveStatus.statut as StatutPaiement;
          const updatedPaiement = await prisma.paiementWave.update({
            where: { id: bonCommande.paiement.id },
            data: { statut: newStatut },
          });

          if (newStatut === StatutPaiement.PAYE) {
            await prisma.bonCommande.update({
              where: { id },
              data: { statut: StatutCommande.SOLDE },
            });
          }

          res.status(200).json({ paiement: updatedPaiement });
          return;
        }
      } catch (err) {
        console.warn('[Wave check error]', err);
      }
    }

    res.status(200).json({ paiement: bonCommande.paiement });
  }
);

// GET /api/bons-commande/:id/pdf
router.get('/:id/pdf', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const bonCommande = await prisma.bonCommande.findUnique({
    where: { id },
    include: {
      fournisseur: true,
      lignes: {
        include: {
          produit: true,
        },
      },
    },
  });

  if (!bonCommande) {
    res.status(404).json({ message: 'Bon de commande introuvable' });
    return;
  }

  const exportData = {
    id: bonCommande.id,
    reference: bonCommande.reference,
    dateCommande: bonCommande.dateCommande,
    dateLivraison: bonCommande.dateLivraison,
    statut: bonCommande.statut,
    montantTotal: Number(bonCommande.montantTotal),
    notes: bonCommande.notes,
    fournisseur: {
      nom: bonCommande.fournisseur.nom,
      contact: bonCommande.fournisseur.contact,
      telephone: bonCommande.fournisseur.telephone,
      email: bonCommande.fournisseur.email,
      adresse: bonCommande.fournisseur.adresse,
    },
    lignes: bonCommande.lignes.map((l) => ({
      produitNom: l.produit.nom,
      quantite: l.quantite,
      prixUnitaire: Number(l.prixUnitaire),
      sousTotal: Number(l.sousTotal),
    })),
  };

  const pdfBuffer = await exportService.generateBonCommandePDF(exportData);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="BonCommande-${bonCommande.reference}.pdf"`);
  res.send(pdfBuffer);
});

export default router;
