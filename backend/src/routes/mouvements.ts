import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticateJWT, AuthenticatedRequest, requireRole } from '../middlewares/auth';
import { TypeMouvement } from '../types/enums';

const router = Router();

const entreeSortieSchema = z.object({
  produitId: z.string().min(1, 'L\'identifiant produit est requis'),
  depotId: z.string().min(1, 'L\'identifiant dépôt est requis'),
  quantite: z.number().int().positive('La quantité doit être supérieure à 0'),
  motif: z.string().optional().nullable(),
  referenceDoc: z.string().optional().nullable(),
});

const ajustementSchema = z.object({
  produitId: z.string().min(1, 'L\'identifiant produit est requis'),
  depotId: z.string().min(1, 'L\'identifiant dépôt est requis'),
  nouvelleQuantite: z.number().int().nonnegative('La nouvelle quantité ne peut pas être négative'),
  motif: z.string().min(1, 'Le motif d\'ajustement est obligatoire'),
  referenceDoc: z.string().optional().nullable(),
});

const transfertSchema = z.object({
  produitId: z.string().min(1, 'L\'identifiant produit est requis'),
  sourceDepotId: z.string().min(1, 'Le dépôt source est requis'),
  destinationDepotId: z.string().min(1, 'Le dépôt de destination est requis'),
  quantite: z.number().int().positive('La quantité doit être supérieure à 0'),
  motif: z.string().optional().nullable(),
  referenceDoc: z.string().optional().nullable(),
});

// GET /api/mouvements (with filters: produitId, depotId, type, startDate, endDate)
router.get('/', authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  const { produitId, depotId, type, startDate, endDate } = req.query;

  const whereClause: any = {};

  if (produitId && typeof produitId === 'string') {
    whereClause.produitId = produitId;
  }

  if (depotId && typeof depotId === 'string') {
    whereClause.depotId = depotId;
  }

  if (type && typeof type === 'string') {
    whereClause.type = type as TypeMouvement;
  }

  if (startDate || endDate) {
    whereClause.createdAt = {};
    if (startDate && typeof startDate === 'string') {
      whereClause.createdAt.gte = new Date(startDate);
    }
    if (endDate && typeof endDate === 'string') {
      whereClause.createdAt.lte = new Date(endDate);
    }
  }

  const mouvements = await prisma.mouvement.findMany({
    where: whereClause,
    include: {
      produit: true,
      depot: true,
      user: {
        select: {
          id: true,
          nom: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({ mouvements });
});

// POST /api/mouvements/entree
router.post(
  '/entree',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = entreeSortieSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { produitId, depotId, quantite, motif, referenceDoc } = parsed.data;
    const userId = req.user!.id;

    // Verify product and depot
    const [produit, depot] = await Promise.all([
      prisma.produit.findUnique({ where: { id: produitId } }),
      prisma.depot.findUnique({ where: { id: depotId } }),
    ]);

    if (!produit) {
      res.status(404).json({ message: 'Produit introuvable' });
      return;
    }
    if (!depot) {
      res.status(404).json({ message: 'Dépôt introuvable' });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      // Upsert stock depot
      const stock = await tx.stockDepot.upsert({
        where: {
          produitId_depotId: {
            produitId,
            depotId,
          },
        },
        update: {
          quantite: { increment: quantite },
        },
        create: {
          produitId,
          depotId,
          quantite,
        },
      });

      const mouvement = await tx.mouvement.create({
        data: {
          produitId,
          depotId,
          type: TypeMouvement.ENTREE,
          quantite,
          motif: motif || 'Entrée en stock standard',
          referenceDoc: referenceDoc || null,
          userId,
        },
        include: {
          produit: true,
          depot: true,
        },
      });

      return { stock, mouvement };
    });

    res.status(201).json({
      message: 'Entrée en stock enregistrée avec succès',
      stock: result.stock,
      mouvement: result.mouvement,
    });
  }
);

// POST /api/mouvements/sortie
router.post(
  '/sortie',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = entreeSortieSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { produitId, depotId, quantite, motif, referenceDoc } = parsed.data;
    const userId = req.user!.id;

    // Check existing stock
    const stock = await prisma.stockDepot.findUnique({
      where: {
        produitId_depotId: {
          produitId,
          depotId,
        },
      },
    });

    if (!stock || stock.quantite < quantite) {
      res.status(400).json({
        message: `Stock insuffisant dans ce dépôt. Stock disponible : ${stock ? stock.quantite : 0}`,
      });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedStock = await tx.stockDepot.update({
        where: {
          produitId_depotId: {
            produitId,
            depotId,
          },
        },
        data: {
          quantite: { decrement: quantite },
        },
      });

      const mouvement = await tx.mouvement.create({
        data: {
          produitId,
          depotId,
          type: TypeMouvement.SORTIE,
          quantite,
          motif: motif || 'Sortie de stock standard',
          referenceDoc: referenceDoc || null,
          userId,
        },
        include: {
          produit: true,
          depot: true,
        },
      });

      return { stock: updatedStock, mouvement };
    });

    res.status(201).json({
      message: 'Sortie de stock enregistrée avec succès',
      stock: result.stock,
      mouvement: result.mouvement,
    });
  }
);

// POST /api/mouvements/ajustement
router.post(
  '/ajustement',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = ajustementSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { produitId, depotId, nouvelleQuantite, motif, referenceDoc } = parsed.data;
    const userId = req.user!.id;

    const stock = await prisma.stockDepot.findUnique({
      where: {
        produitId_depotId: {
          produitId,
          depotId,
        },
      },
    });

    const ancienneQuantite = stock ? stock.quantite : 0;
    const difference = nouvelleQuantite - ancienneQuantite;

    const result = await prisma.$transaction(async (tx) => {
      const updatedStock = await tx.stockDepot.upsert({
        where: {
          produitId_depotId: {
            produitId,
            depotId,
          },
        },
        update: {
          quantite: nouvelleQuantite,
        },
        create: {
          produitId,
          depotId,
          quantite: nouvelleQuantite,
        },
      });

      const mouvement = await tx.mouvement.create({
        data: {
          produitId,
          depotId,
          type: TypeMouvement.AJUSTEMENT,
          quantite: Math.abs(difference),
          motif: `${motif} (Ancien stock: ${ancienneQuantite}, Nouveau stock: ${nouvelleQuantite})`,
          referenceDoc: referenceDoc || null,
          userId,
        },
        include: {
          produit: true,
          depot: true,
        },
      });

      return { stock: updatedStock, mouvement };
    });

    res.status(201).json({
      message: 'Ajustement d\'inventaire enregistré avec succès',
      stock: result.stock,
      mouvement: result.mouvement,
      difference,
    });
  }
);

// POST /api/mouvements/transfert
router.post(
  '/transfert',
  authenticateJWT,
  requireRole('ADMIN', 'GESTIONNAIRE'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = transfertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données invalides', errors: parsed.error.errors });
      return;
    }

    const { produitId, sourceDepotId, destinationDepotId, quantite, motif, referenceDoc } = parsed.data;
    const userId = req.user!.id;

    if (sourceDepotId === destinationDepotId) {
      res.status(400).json({ message: 'Le dépôt source et le dépôt de destination doivent être différents' });
      return;
    }

    const [sourceDepot, destDepot] = await Promise.all([
      prisma.depot.findUnique({ where: { id: sourceDepotId } }),
      prisma.depot.findUnique({ where: { id: destinationDepotId } }),
    ]);

    if (!sourceDepot || !destDepot) {
      res.status(404).json({ message: 'Dépôt source ou de destination introuvable' });
      return;
    }

    const sourceStock = await prisma.stockDepot.findUnique({
      where: {
        produitId_depotId: {
          produitId,
          depotId: sourceDepotId,
        },
      },
    });

    if (!sourceStock || sourceStock.quantite < quantite) {
      res.status(400).json({
        message: `Stock insuffisant dans le dépôt source. Stock disponible : ${sourceStock ? sourceStock.quantite : 0}`,
      });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Decrement source
      const updatedSource = await tx.stockDepot.update({
        where: {
          produitId_depotId: {
            produitId,
            depotId: sourceDepotId,
          },
        },
        data: {
          quantite: { decrement: quantite },
        },
      });

      // 2. Increment destination
      const updatedDest = await tx.stockDepot.upsert({
        where: {
          produitId_depotId: {
            produitId,
            depotId: destinationDepotId,
          },
        },
        update: {
          quantite: { increment: quantite },
        },
        create: {
          produitId,
          depotId: destinationDepotId,
          quantite,
        },
      });

      // 3. Movement out
      const mouvementSortie = await tx.mouvement.create({
        data: {
          produitId,
          depotId: sourceDepotId,
          destinationDepotId,
          type: TypeMouvement.TRANSFERT,
          quantite,
          motif: `Transfert vers ${destDepot.nom} - ${motif || ''}`.trim(),
          referenceDoc: referenceDoc || null,
          userId,
        },
      });

      // 4. Movement in
      const mouvementEntree = await tx.mouvement.create({
        data: {
          produitId,
          depotId: destinationDepotId,
          destinationDepotId,
          type: TypeMouvement.TRANSFERT,
          quantite,
          motif: `Transfert depuis ${sourceDepot.nom} - ${motif || ''}`.trim(),
          referenceDoc: referenceDoc || null,
          userId,
        },
      });

      return {
        sourceStock: updatedSource,
        destinationStock: updatedDest,
        mouvements: [mouvementSortie, mouvementEntree],
      };
    });

    res.status(201).json({
      message: 'Transfert inter-dépôts effectué avec succès',
      result,
    });
  }
);

// ── Ventes Commerciales (Accessible au Vendeur, Gestionnaire, Admin) ─────────
const venteSchema = z.object({
  produitId: z.string().min(1, "L'identifiant produit est requis"),
  depotId: z.string().optional().nullable(),
  quantite: z.number().int().positive('La quantité doit être supérieure à 0'),
  prixUnitaire: z.number().positive().optional(),
  modePaiement: z.enum(['ESPECES', 'WAVE', 'ORANGE_MONEY']).default('ESPECES'),
  clientNom: z.string().optional().nullable(),
  clientTelephone: z.string().optional().nullable(),
  clientId: z.string().optional().nullable(),
});

// POST /api/mouvements/vente - Enregistrer une vente avec décrémentation automatique du stock
router.post(
  '/vente',
  authenticateJWT,
  requireRole('ADMIN', 'VENDEUR', 'GESTIONNAIRE'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = venteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: 'Données de vente invalides', errors: parsed.error.errors });
      return;
    }

    const { produitId, quantite, prixUnitaire: customPrix, modePaiement, clientNom, clientTelephone, clientId } = parsed.data;
    let { depotId } = parsed.data;
    const userId = req.user!.id;

    // Récupérer le produit
    const produit = await prisma.produit.findUnique({
      where: { id: produitId },
    });

    if (!produit) {
      res.status(404).json({ message: 'Produit introuvable dans le catalogue' });
      return;
    }

    // Si aucun dépôt n'est spécifié, sélectionner le dépôt ayant le plus de stock disponible
    if (!depotId) {
      const stockDispo = await prisma.stockDepot.findFirst({
        where: { produitId, quantite: { gte: quantite } },
        orderBy: { quantite: 'desc' },
      });
      if (stockDispo) {
        depotId = stockDispo.depotId;
      } else {
        const anyDepot = await prisma.depot.findFirst();
        depotId = anyDepot?.id;
      }
    }

    if (!depotId) {
      res.status(400).json({ message: 'Aucun dépôt disponible pour enregistrer la vente' });
      return;
    }

    const unitPrice = customPrix || produit.prixVente;
    const montantTotal = quantite * unitPrice;
    const ticketRef = `REC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    class StockInsuffisantError extends Error {
      constructor(public disponible: number) {
        super('STOCK_INSUFFISANT');
      }
    }

    let result: { stockRestant: number; vente: any; mouvement: any };
    try {
      // UNE seule transaction : décrément du stock + vente + ligne + paiement + mouvement (tout ou rien)
      result = await prisma.$transaction(async (tx) => {
        // Décrément conditionnel atomique : la condition « quantite >= demandée » est évaluée
        // dans l'UPDATE lui-même, ce qui empêche tout stock négatif même avec deux ventes simultanées.
        const decremented = await tx.stockDepot.updateMany({
          where: { produitId, depotId: depotId!, quantite: { gte: quantite } },
          data: { quantite: { decrement: quantite } },
        });
        if (decremented.count === 0) {
          const courant = await tx.stockDepot.findUnique({
            where: { produitId_depotId: { produitId, depotId: depotId! } },
          });
          throw new StockInsuffisantError(courant ? courant.quantite : 0);
        }
        const stockApres = await tx.stockDepot.findUnique({
          where: { produitId_depotId: { produitId, depotId: depotId! } },
        });

        // Identifier le client éventuel
        let targetUserId = clientId || null;
        if (!targetUserId && clientNom) {
          const matchingUser = await tx.user.findFirst({
            where: { OR: [{ nom: { contains: clientNom } }, { email: { contains: clientNom } }] },
          });
          if (matchingUser) targetUserId = matchingUser.id;
        }

        // En-tête de vente + ligne (prix unitaire figé) + paiement
        const vente = await tx.vente.create({
          data: {
            reference: ticketRef,
            vendeurId: userId,
            clientId: targetUserId,
            clientNom: clientNom || null,
            clientTelephone: clientTelephone || null,
            depotId: depotId!,
            total: montantTotal,
            lignes: {
              create: [{ produitId, quantite, prixUnitaire: unitPrice, sousTotal: montantTotal }],
            },
            paiement: {
              create: {
                mode: modePaiement,
                montant: montantTotal,
                reference: modePaiement === 'ESPECES' ? null : `SANDBOX-${ticketRef}`,
                statut: 'PAYE',
              },
            },
          },
          include: { lignes: true, paiement: true },
        });

        const mouvement = await tx.mouvement.create({
          data: {
            produitId,
            depotId: depotId!,
            type: TypeMouvement.SORTIE,
            quantite,
            motif: `Vente #${ticketRef} - Mode: ${modePaiement} - Client: ${clientNom || 'Client Comptoir'} (${montantTotal} FCFA)`,
            referenceDoc: ticketRef,
            venteId: vente.id,
            userId,
          },
          include: {
            produit: true,
            depot: true,
            user: { select: { nom: true, email: true } },
          },
        });

        // Historique d'achats du client identifié (conservé pour la boutique client)
        if (targetUserId) {
          await tx.achatUtilisateur.create({
            data: {
              userId: targetUserId,
              produitId,
              quantite,
              prixUnitaire: unitPrice,
              montantTotal,
              modePaiement,
              referenceDoc: ticketRef,
              depotId: depotId!,
              notes: `Vente Caisse #${ticketRef} (${clientNom || 'Client direct'})`,
            },
          });
        }

        return { stockRestant: stockApres ? stockApres.quantite : 0, vente, mouvement };
      });
    } catch (err) {
      if (err instanceof StockInsuffisantError) {
        res.status(400).json({
          message: `Stock insuffisant pour ce produit ! Disponible : ${err.disponible} unité(s), demandée(s) : ${quantite}`,
        });
        return;
      }
      throw err;
    }

    res.status(201).json({
      message: 'Vente validée avec succès ! Le stock a été déduit automatiquement.',
      ticket: {
        reference: ticketRef,
        date: new Date().toISOString(),
        produitNom: produit.nom,
        quantite,
        prixUnitaire: unitPrice,
        montantTotal,
        modePaiement,
        statutPaiement: result.vente.paiement?.statut,
        clientNom: clientNom || 'Client Comptoir',
        clientTelephone: clientTelephone || 'Non renseigné',
        vendeurNom: req.user!.email,
        stockRestant: result.stockRestant,
      },
      vente: result.vente,
      mouvement: result.mouvement,
    });
  }
);

export default router;
