import { Router, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { authenticateJWT, requireRole } from '../middlewares/auth';
import { Role } from '../types/enums';

const router = Router();

// Middleware d'authentification sur toutes les routes de litiges
router.use(authenticateJWT);

// GET /api/litiges - Liste filtrée strictement selon le rôle de l'utilisateur
router.get('/', async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const { statut, priorite, type, search } = req.query;

    const where: any = {};

    // ── ISOLATION STRICTE DES DONNÉES SELON LE RÔLE ──
    if (user.role === Role.USER) {
      // 1. Client : voit uniquement ses propres litiges
      where.OR = [
        { declarantId: user.id },
        { declarantEmail: user.email },
      ];
    } else if (user.role === Role.VENDEUR) {
      // 2. Vendeur : voit uniquement les litiges concernant ses propres ventes
      where.OR = [
        { vendeurId: user.id },
        { vendeurId: null }, // Ventes comptoir générales
      ];
    } else if (user.role === Role.GESTIONNAIRE) {
      // 3. Gestionnaire : litiges attribués à lui ou en attente d'attribution
      where.OR = [
        { gestionnaireId: user.id },
        { gestionnaireId: null },
      ];
    }
    // 4. Admin : vision totale sans restriction

    if (statut) where.statut = String(statut);
    if (priorite) where.priorite = String(priorite);
    if (type) where.type = String(type);

    if (search) {
      const q = String(search).trim();
      where.AND = [
        {
          OR: [
            { reference: { contains: q } },
            { titre: { contains: q } },
            { declarantNom: { contains: q } },
            { bonCommandeRef: { contains: q } },
          ],
        },
      ];
    }

    const litiges = await prisma.litige.findMany({
      where,
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        historique: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = litiges.length;
    const ouverts = litiges.filter((l) => l.statut === 'OUVERT').length;
    const enCours = litiges.filter((l) => l.statut === 'EN_COURS' || l.statut === 'PROPOSITION_SOLUTION').length;
    const resolus = litiges.filter((l) => l.statut === 'RESOLU' || l.statut === 'CLOTURE').length;
    const urgents = litiges.filter((l) => l.priorite === 'URGENTE' && l.statut !== 'RESOLU' && l.statut !== 'CLOTURE').length;
    const totalRemboursement = litiges.reduce((acc, l) => acc + (l.remboursement || 0), 0);

    // Liste des gestionnaires disponibles (utile pour l'Admin pour l'attribution)
    let gestionnairesDisponibles: any[] = [];
    if (user.role === Role.ADMIN) {
      gestionnairesDisponibles = await prisma.user.findMany({
        where: { role: { in: ['GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES'] } },
        select: { id: true, nom: true, prenom: true, email: true, role: true },
      });
    }

    res.json({
      litiges,
      stats: {
        total,
        ouverts,
        enCours,
        resolus,
        urgents,
        totalRemboursement,
      },
      gestionnairesDisponibles,
      currentUserRole: user.role,
    });
  } catch (error) {
    console.error('Erreur GET /api/litiges:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des litiges.' });
  }
});

// GET /api/litiges/notifications - Récupérer les notifications de litiges
router.get('/notifications', async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const notifs = await prisma.notificationLitige.findMany({
      where: {
        OR: [
          { userId: user.id },
          { roleCible: user.role },
          { roleCible: 'TOUS' },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json(notifs);
  } catch (error) {
    console.error('Erreur notifications:', error);
    res.status(500).json({ error: 'Erreur notifications.' });
  }
});

// PUT /api/litiges/notifications/:id/lu - Marquer une notification comme lue
router.put('/notifications/:id/lu', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.notificationLitige.update({
      where: { id },
      data: { lu: true },
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Erreur mise à jour notification.' });
  }
});

// GET /api/litiges/:id - Détails d'un litige avec messages et historique
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    const litige = await prisma.litige.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        historique: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!litige) {
      return res.status(404).json({ error: 'Litige non trouvé.' });
    }

    // Contrôle d'accès : le client ne peut voir que son litige
    if (user.role === Role.USER && litige.declarantId && litige.declarantId !== user.id && litige.declarantEmail !== user.email) {
      return res.status(403).json({ error: 'Accès non autorisé à ce litige.' });
    }

    res.json(litige);
  } catch (error) {
    console.error('Erreur GET /api/litiges/:id:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du dossier.' });
  }
});

// POST /api/litiges - Ouvrir un litige concernant une commande avec preuves
router.post('/', async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const {
      type,
      titre,
      description,
      priorite,
      declarantNom,
      declarantEmail,
      declarantTel,
      bonCommandeRef,
      produitId,
      preuves,
    } = req.body;

    if (!titre || !description) {
      return res.status(400).json({ error: 'Le titre et la description du problème sont requis.' });
    }

    // Vérifier si la commande existe si une référence est fournie
    let verifiedVendeurId: string | null = null;
    let verifiedVendeurNom: string | null = null;

    if (bonCommandeRef) {
      const commande = await prisma.bonCommande.findFirst({
        where: { reference: String(bonCommandeRef).trim() },
        include: { fournisseur: true },
      });
      if (commande) {
        verifiedVendeurNom = commande.fournisseur?.nom || 'Dépôt Central Ziguinchor';
      }
    }

    // Référence unique séquentielle
    const count = await prisma.litige.count();
    const reference = `LIT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const nouveauLitige = await prisma.litige.create({
      data: {
        reference,
        type: type || 'PRODUIT_DEFECTUEUX',
        titre: String(titre).trim(),
        description: String(description).trim(),
        priorite: priorite || 'MOYENNE',
        statut: 'OUVERT',
        declarantId: user.id,
        declarantNom: declarantNom || user.email.split('@')[0],
        declarantEmail: declarantEmail || user.email,
        declarantTel: declarantTel || null,
        vendeurId: verifiedVendeurId,
        vendeurNom: verifiedVendeurNom,
        bonCommandeRef: bonCommandeRef ? String(bonCommandeRef).trim() : null,
        produitId: produitId || null,
        preuves: preuves || null,
        remboursement: 0,
      },
    });

    // Enregistrer l'événement dans l'historique d'audit
    await prisma.litigeHistorique.create({
      data: {
        litigeId: nouveauLitige.id,
        action: 'CREATION',
        details: `Litige ouvert par ${nouveauLitige.declarantNom}. Type: ${nouveauLitige.type}. Urgence: ${nouveauLitige.priorite}.`,
        auteurNom: nouveauLitige.declarantNom,
        auteurRole: user.role === Role.USER ? 'CLIENT' : user.role,
      },
    });

    // Notification envoyée aux Gestionnaires et à l'Admin
    await prisma.notificationLitige.create({
      data: {
        roleCible: 'GESTIONNAIRE',
        litigeId: nouveauLitige.id,
        titre: `Nouveau litige déclaré : ${nouveauLitige.reference}`,
        message: `${nouveauLitige.declarantNom} a ouvert une réclamation sur la commande ${nouveauLitige.bonCommandeRef || 'Quincaillerie'}.`,
      },
    });

    res.status(201).json(nouveauLitige);
  } catch (error) {
    console.error('Erreur POST /api/litiges:', error);
    res.status(500).json({ error: 'Erreur lors de l’ouverture du litige.' });
  }
});

// POST /api/litiges/:id/messages - Répondre et échanger des preuves dans le fil de médiation
router.post('/:id/messages', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const { message, piecesJointes, type } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Le contenu du message est requis.' });
    }

    const litige = await prisma.litige.findUnique({ where: { id } });
    if (!litige) {
      return res.status(404).json({ error: 'Litige introuvable.' });
    }

    // Rôle affiché dans la médiation
    const roleAffichage =
      user.role === Role.ADMIN
        ? 'ADMIN'
        : user.role === Role.GESTIONNAIRE
        ? 'GESTIONNAIRE'
        : user.role === Role.VENDEUR
        ? 'VENDEUR'
        : 'CLIENT';

    const auteurNom =
      user.role === Role.ADMIN
        ? 'Mamadou Diop (Administrateur)'
        : user.role === Role.GESTIONNAIRE
        ? 'Fatou Sow (Médiateur StockPro)'
        : user.role === Role.VENDEUR
        ? 'Ousmane Fall (Vendeur Comptoir)'
        : litige.declarantNom;

    // Créer le message dans le fil
    const nouveauMessage = await prisma.litigeMessage.create({
      data: {
        litigeId: id,
        auteurId: user.id,
        auteurNom,
        auteurRole: roleAffichage,
        message: String(message).trim(),
        piecesJointes: piecesJointes || null,
        type: type || 'MESSAGE',
      },
    });

    // Si le dossier était OUVERT et que le gestionnaire ou vendeur répond, basculer à EN_COURS
    if (litige.statut === 'OUVERT' && (user.role === Role.GESTIONNAIRE || user.role === Role.VENDEUR || user.role === Role.ADMIN)) {
      await prisma.litige.update({
        where: { id },
        data: { statut: 'EN_COURS' },
      });

      await prisma.litigeHistorique.create({
        data: {
          litigeId: id,
          action: 'CHANGEMENT_STATUT',
          details: `Dossier pris en charge et passé au statut EN_COURS par ${auteurNom}.`,
          auteurNom,
          auteurRole: roleAffichage,
        },
      });
    }

    // Notification croisée
    const roleCibleNotif = user.role === Role.USER ? 'GESTIONNAIRE' : 'CLIENT';
    await prisma.notificationLitige.create({
      data: {
        roleCible: roleCibleNotif,
        litigeId: id,
        titre: `Nouveau message sur le dossier ${litige.reference}`,
        message: `${auteurNom} (${roleAffichage}) a répondu dans le fil de médiation.`,
      },
    });

    res.status(201).json(nouveauMessage);
  } catch (error) {
    console.error('Erreur POST /api/litiges/:id/messages:', error);
    res.status(500).json({ error: 'Erreur lors de l’envoi du message.' });
  }
});

// PUT /api/litiges/:id/assigner - Affecter un litige à un gestionnaire (Admin uniquement)
router.put('/:id/assigner', requireRole(Role.ADMIN), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { gestionnaireId, gestionnaireNom } = req.body;

    if (!gestionnaireId) {
      return res.status(400).json({ error: 'Veuillez sélectionner un gestionnaire.' });
    }

    const litige = await prisma.litige.update({
      where: { id },
      data: {
        gestionnaireId,
        gestionnaireNom: gestionnaireNom || 'Gestionnaire StockPro',
        statut: 'EN_COURS',
      },
    });

    // Enregistrement d'audit
    await prisma.litigeHistorique.create({
      data: {
        litigeId: id,
        action: 'ASSIGNATION',
        details: `Litige affecté au gestionnaire ${litige.gestionnaireNom} par l'Administrateur.`,
        auteurNom: 'Administrateur',
        auteurRole: 'ADMIN',
      },
    });

    // Notification ciblée au gestionnaire
    await prisma.notificationLitige.create({
      data: {
        userId: gestionnaireId,
        litigeId: id,
        titre: `Nouveau dossier affecté : ${litige.reference}`,
        message: `L'administrateur vous a confié la médiation du dossier ${litige.reference} (${litige.titre}).`,
      },
    });

    res.json({ message: 'Litige affecté avec succès.', litige });
  } catch (error) {
    console.error('Erreur PUT /api/litiges/:id/assigner:', error);
    res.status(500).json({ error: 'Erreur lors de l’attribution du litige.' });
  }
});

// PUT /api/litiges/:id/proposition - Proposer une solution (Vendeur ou Gestionnaire)
router.put('/:id/proposition', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const { proposition, remboursementEstime } = req.body;

    if (!proposition || !String(proposition).trim()) {
      return res.status(400).json({ error: 'Veuillez décrire la proposition de solution.' });
    }

    const auteurNom =
      user.role === Role.VENDEUR
        ? 'Ousmane Fall (Vendeur)'
        : user.role === Role.GESTIONNAIRE
        ? 'Fatou Sow (Gestionnaire)'
        : 'Direction';

    const litige = await prisma.litige.update({
      where: { id },
      data: {
        statut: 'PROPOSITION_SOLUTION',
        propositionSolution: String(proposition).trim(),
        remboursement: parseFloat(remboursementEstime) || 0,
      },
    });

    // Message dans la médiation
    await prisma.litigeMessage.create({
      data: {
        litigeId: id,
        auteurId: user.id,
        auteurNom,
        auteurRole: user.role,
        message: `💡 PROPOSITION DE SOLUTION : ${proposition} ${
          remboursementEstime ? `(Dédouanement / Remboursement proposé : ${remboursementEstime} FCFA)` : ''
        }`,
        type: 'PROPOSITION_SOLUTION',
      },
    });

    // Audit
    await prisma.litigeHistorique.create({
      data: {
        litigeId: id,
        action: 'PROPOSITION_SOLUTION',
        details: `Solution commerciale proposée par ${auteurNom} : ${proposition}`,
        auteurNom,
        auteurRole: user.role,
      },
    });

    res.json({ message: 'Proposition soumise au client et à l’administrateur.', litige });
  } catch (error) {
    console.error('Erreur proposition:', error);
    res.status(500).json({ error: 'Erreur enregistrement proposition.' });
  }
});

// PUT /api/litiges/:id/decision - Décision finale, clôture ou réouverture
router.put('/:id/decision', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const { statut, solutionNotes, remboursement } = req.body;

    // Règle de sécurité stricte :
    // Un vendeur ne peut JAMAIS prendre une décision définitive sur un litige !
    if (user.role === Role.VENDEUR) {
      return res.status(403).json({
        error: 'Règle stricte : Un vendeur ne peut pas valider une décision définitive sur un litige.',
      });
    }

    // Seul l'ADMIN peut clôturer définitivement (CLOTURE) ou réouvrir (REOUVERT)
    if ((statut === 'CLOTURE' || statut === 'REOUVERT') && user.role !== Role.ADMIN) {
      return res.status(403).json({
        error: 'Règle stricte : Seul l’administrateur peut autoriser la clôture définitive ou la réouverture d’un dossier.',
      });
    }

    const data: any = { statut };
    if (solutionNotes !== undefined) data.solutionNotes = String(solutionNotes).trim();
    if (remboursement !== undefined) data.remboursement = parseFloat(remboursement) || 0;
    if (statut === 'RESOLU') data.dateResolution = new Date();
    if (statut === 'CLOTURE') data.dateCloture = new Date();

    const litige = await prisma.litige.update({
      where: { id },
      data,
    });

    // Ajouter message officiel dans le fil de médiation
    await prisma.litigeMessage.create({
      data: {
        litigeId: id,
        auteurId: user.id,
        auteurNom: user.role === Role.ADMIN ? 'Direction Générale (Admin)' : 'Gestionnaire Médiation',
        auteurRole: user.role,
        message: `📢 DÉCISION OFFICIELLE [Statut : ${statut}] : ${solutionNotes || 'Décision enregistrée.'} ${
          remboursement ? `(Montant validé : ${remboursement} FCFA)` : ''
        }`,
        type: 'DECISION',
      },
    });

    // Audit trail complet
    await prisma.litigeHistorique.create({
      data: {
        litigeId: id,
        action: statut === 'CLOTURE' ? 'CLOTURE' : statut === 'REOUVERT' ? 'REOUVERTURE' : 'DECISION_FINALE',
        details: `Décision ${statut} validée par ${user.role}. Notes : ${solutionNotes || 'N/A'}. Indemnisation : ${remboursement || 0} FCFA.`,
        auteurNom: user.role === Role.ADMIN ? 'Administrateur' : 'Gestionnaire',
        auteurRole: user.role,
      },
    });

    res.json({ message: `Dossier mis à jour avec le statut ${statut}.`, litige });
  } catch (error) {
    console.error('Erreur décision litige:', error);
    res.status(500).json({ error: 'Erreur lors de la validation de la décision.' });
  }
});

// DELETE /api/litiges/:id - Supprimer un litige (Admin uniquement)
router.delete('/:id', requireRole(Role.ADMIN), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.litige.delete({ where: { id } });
    res.json({ message: 'Dossier de litige supprimé.' });
  } catch (error) {
    console.error('Erreur suppression litige:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression.' });
  }
});

export default router;
