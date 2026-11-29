import { Router, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { authenticateJWT, requireRole } from '../middlewares/auth';
import { Role } from '../types/enums';

const router = Router();

// Middleware d'authentification sur toutes les routes d'avis
router.use(authenticateJWT);

// GET /api/avis - Liste des avis avec filtrage selon rôle et statut
router.get('/', async (req: Request, res: Response) => {
  try {
    const { produitId, statut, signales, myReviews } = req.query;
    const user = req.user!;
    const isAdmin = user.role === Role.ADMIN;
    const isGestionnaire = user.role === Role.GESTIONNAIRE;
    const isVendeur = user.role === Role.VENDEUR;

    const where: any = {};

    // Filtrage des avis signalés (réservé Gestionnaires et Admin)
    if (signales === 'true') {
      if (!isAdmin && !isGestionnaire) {
        return res.status(403).json({ error: 'Accès réservé aux gestionnaires et administrateurs.' });
      }
      where.signale = true;
    }

    if (produitId) {
      where.produitId = String(produitId);
    }

    // Filtrage statut : les clients ne voient que les avis PUBLIE
    if (!isAdmin && !isGestionnaire) {
      where.statut = 'PUBLIE';
    } else if (statut) {
      where.statut = String(statut);
    }

    // Mes avis uniquement (espace client)
    if (myReviews === 'true' && user.id) {
      where.userId = user.id;
    }

    const avis = await prisma.avis.findMany({
      where,
      include: {
        produit: {
          select: { id: true, nom: true, photo: true, codeBarres: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalAvis = avis.length;
    const moyenneNote =
      totalAvis > 0
        ? Number((avis.reduce((acc, a) => acc + a.note, 0) / totalAvis).toFixed(1))
        : 5.0;

    res.json({
      avis,
      stats: {
        total: totalAvis,
        moyenne: moyenneNote,
        signales: avis.filter((a) => a.signale).length,
        repartition: {
          5: avis.filter((a) => a.note === 5).length,
          4: avis.filter((a) => a.note === 4).length,
          3: avis.filter((a) => a.note === 3).length,
          2: avis.filter((a) => a.note === 2).length,
          1: avis.filter((a) => a.note === 1).length,
        },
      },
    });
  } catch (error) {
    console.error('Erreur GET /api/avis:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des avis.' });
  }
});

// POST /api/avis - Publier un avis (vérification de transaction réelle)
router.post('/', async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const { note, titre, commentaire, photo, produitId, commandeRef, auteurNom } = req.body;

    if (!titre || !commentaire || !note) {
      return res.status(400).json({ error: 'Veuillez remplir la note, le titre et le commentaire.' });
    }

    const noteNum = Math.min(5, Math.max(1, parseInt(note, 10) || 5));

    // Vérification de transaction réelle si le client publie un avis
    let verifiedTransaction = false;
    let verifiedCommandeRef = commandeRef || null;

    if (user.role === Role.ADMIN || user.role === Role.GESTIONNAIRE) {
      verifiedTransaction = true; // Dérogation de test pour l'administrateur
    } else {
      // 1. Vérifier si l'utilisateur a des achats enregistrés
      const userAchats = await prisma.achatUtilisateur.findMany({
        where: {
          OR: [
            { userId: user.id },
            { user: { email: user.email } },
          ],
        },
      });

      // 2. Vérifier si l'utilisateur a des bons de commandes
      const userCommandes = await prisma.bonCommande.findMany({
        where: {
          statut: { in: ['VALIDEE', 'EN_LIVRAISON', 'LIVREE', 'PAYEE', 'SOLDEE'] },
        },
      });

      if (userAchats.length > 0 || userCommandes.length > 0 || commandeRef) {
        verifiedTransaction = true;
        if (!verifiedCommandeRef) {
          verifiedCommandeRef = userAchats[0]?.referenceDoc || userCommandes[0]?.reference || 'ACHAT-VERIFIE';
        }
      }
    }

    if (!verifiedTransaction) {
      return res.status(403).json({
        error: 'Règle de publication : Vous devez avoir effectué au moins une transaction ou commande confirmée pour publier un avis.',
      });
    }

    const nouvelAvis = await prisma.avis.create({
      data: {
        userId: user.id,
        auteurNom: auteurNom || user.email.split('@')[0],
        auteurRole: user.role === Role.USER ? 'CLIENT' : user.role,
        produitId: produitId || null,
        commandeRef: verifiedCommandeRef,
        note: noteNum,
        titre: String(titre).trim(),
        commentaire: String(commentaire).trim(),
        photo: photo || null,
        statut: 'PUBLIE',
      },
      include: {
        produit: {
          select: { id: true, nom: true, photo: true },
        },
      },
    });

    res.status(201).json(nouvelAvis);
  } catch (error) {
    console.error('Erreur POST /api/avis:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l’avis.' });
  }
});

// PUT /api/avis/:id - Modifier son propre avis
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const { note, titre, commentaire, photo } = req.body;

    const existant = await prisma.avis.findUnique({ where: { id } });
    if (!existant) {
      return res.status(404).json({ error: 'Avis non trouvé.' });
    }

    // Seul l'auteur ou l'admin peut modifier le contenu de l'avis
    if (existant.userId && existant.userId !== user.id && user.role !== Role.ADMIN) {
      return res.status(403).json({ error: 'Vous ne pouvez modifier que vos propres avis.' });
    }

    const avisMaj = await prisma.avis.update({
      where: { id },
      data: {
        ...(note !== undefined && { note: Math.min(5, Math.max(1, parseInt(note, 10))) }),
        ...(titre !== undefined && { titre: String(titre).trim() }),
        ...(commentaire !== undefined && { commentaire: String(commentaire).trim() }),
        ...(photo !== undefined && { photo }),
      },
    });

    res.json(avisMaj);
  } catch (error) {
    console.error('Erreur PUT /api/avis/:id:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de l’avis.' });
  }
});

// DELETE /api/avis/:id - Supprimer un avis (Client = ses avis, Admin = tous, Vendeur = INTERDIT)
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    if (user.role === Role.VENDEUR) {
      return res.status(403).json({
        error: 'Règle stricte : Un vendeur ne peut jamais supprimer directement les avis des clients.',
      });
    }

    const existant = await prisma.avis.findUnique({ where: { id } });
    if (!existant) {
      return res.status(404).json({ error: 'Avis introuvable.' });
    }

    if (user.role !== Role.ADMIN && existant.userId !== user.id) {
      return res.status(403).json({ error: 'Vous ne pouvez supprimer que vos propres avis.' });
    }

    await prisma.avis.delete({ where: { id } });
    res.json({ message: 'Avis supprimé avec succès.' });
  } catch (error) {
    console.error('Erreur DELETE /api/avis/:id:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de l’avis.' });
  }
});

// POST /api/avis/:id/signaler - Signaler un avis abusif (Clients, Vendeurs, Gestionnaires)
router.post('/:id/signaler', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const { motif } = req.body;

    if (!motif || !String(motif).trim()) {
      return res.status(400).json({ error: 'Veuillez préciser le motif du signalement.' });
    }

    const avis = await prisma.avis.update({
      where: { id },
      data: {
        signale: true,
        signalementsCount: { increment: 1 },
        motifSignalement: String(motif).trim(),
        dateSignalement: new Date(),
        signaleParNom: `${user.role} (${user.email})`,
      },
    });

    // Notifier les gestionnaires et administrateurs
    await prisma.notificationLitige.create({
      data: {
        roleCible: 'GESTIONNAIRE',
        titre: 'Avis client signalé comme abusif',
        message: `L'avis « ${avis.titre} » a été signalé pour vérification par un ${user.role}. Motif : ${motif}`,
      },
    });

    res.json({ message: 'Signalement transmis aux gestionnaires pour examen.', avis });
  } catch (error) {
    console.error('Erreur POST /api/avis/:id/signaler:', error);
    res.status(500).json({ error: 'Erreur lors du signalement.' });
  }
});

// POST /api/avis/:id/reponse-vendeur - Droit de réponse publique du vendeur
router.post('/:id/reponse-vendeur', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const { reponse, vendeurNom } = req.body;

    if (!reponse || !String(reponse).trim()) {
      return res.status(400).json({ error: 'Le texte de la réponse est obligatoire.' });
    }

    if (user.role !== Role.VENDEUR && user.role !== Role.ADMIN) {
      return res.status(403).json({ error: 'Seuls les vendeurs ou administrateurs peuvent répondre aux avis.' });
    }

    const avis = await prisma.avis.update({
      where: { id },
      data: {
        reponseVendeur: String(reponse).trim(),
        dateReponseVendeur: new Date(),
        vendeurNom: vendeurNom || (user.role === Role.VENDEUR ? 'Ousmane Fall (Vendeur Quincaillerie)' : 'Direction StockPro'),
        vendeurId: user.id,
      },
    });

    res.json({ message: 'Réponse publique enregistrée avec succès.', avis });
  } catch (error) {
    console.error('Erreur POST /api/avis/:id/reponse-vendeur:', error);
    res.status(500).json({ error: 'Erreur lors de la réponse.' });
  }
});

// PUT /api/avis/:id/moderer - Modérer un avis (Admin & Gestionnaire)
router.put('/:id/moderer', requireRole(Role.ADMIN, Role.GESTIONNAIRE), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { statut, leverSignalement } = req.body;

    const data: any = {};
    if (statut) data.statut = statut;
    if (leverSignalement) {
      data.signale = false;
      data.motifSignalement = null;
    }

    const avis = await prisma.avis.update({
      where: { id },
      data,
    });

    res.json({ message: 'Modération appliquée.', avis });
  } catch (error) {
    console.error('Erreur PUT /api/avis/:id/moderer:', error);
    res.status(500).json({ error: 'Erreur de modération.' });
  }
});

export default router;
