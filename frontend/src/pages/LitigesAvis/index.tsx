import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { avisApi, litigesApi, produitsApi, commandesApi } from '../../services/api';
import { PageHeader } from '../../components/PageHeader';
import { Modal } from '../../components/Modal';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import {
  Litige,
  Avis,
  Produit,
  StatutLitige,
  PrioriteLitige,
  TypeLitige,
  LitigeMessage,
  NotificationLitige,
  Role,
} from '../../types';
import toast from 'react-hot-toast';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

const TYPE_LITIGE_LABELS: Record<string, { label: string; icon: string }> = {
  PRODUIT_DEFECTUEUX: { label: 'Matériel Défectueux / Abîmé', icon: '📦' },
  RETARD_LIVRAISON: { label: 'Retard de Livraison Chantier', icon: '⏳' },
  QUANTITE_INCORRECTE: { label: 'Écart Quantité / Métrage', icon: '⚖️' },
  FACTURE_ERREUR: { label: 'Erreur Paiement Wave / Facture', icon: '💳' },
  CASSE_TRANSPORT: { label: 'Casse durant le Transport', icon: '🚚' },
  AUTRE: { label: 'Autre Réclamation', icon: '📝' },
};

export const LitigesAvis: React.FC = () => {
  const queryClient = useQueryClient();
  const { user, isAdmin } = useAuth();

  const isGestionnaire = user?.role === Role.GESTIONNAIRE || user?.role === Role.GESTIONNAIRE_COMMANDES || isAdmin;
  const isVendeur = user?.role === Role.VENDEUR;
  const isClient = user?.role === Role.USER || !user?.role || (user?.role as any) === 'UTILISATEUR';

  const [activeTab, setActiveTab] = useState<'litiges' | 'avis'>(() => {
    return new URLSearchParams(window.location.search).get('tab') === 'avis' ? 'avis' : 'litiges';
  });

  // Filters
  const [filterStatut, setFilterStatut] = useState<string>('');
  const [filterPriorite, setFilterPriorite] = useState<string>('');
  const [searchLitige, setSearchLitige] = useState<string>('');
  const [showSignalesOnly, setShowSignalesOnly] = useState<boolean>(false);
  const [showMyReviewsOnly, setShowMyReviewsOnly] = useState<boolean>(false);

  // Modals state
  const [isLitigeModalOpen, setIsLitigeModalOpen] = useState(false);
  const [isAvisModalOpen, setIsAvisModalOpen] = useState(false);
  const [selectedLitigeForDiscussion, setSelectedLitigeForDiscussion] = useState<Litige | null>(null);
  const [selectedLitigeForAssign, setSelectedLitigeForAssign] = useState<Litige | null>(null);
  const [selectedLitigeForProposal, setSelectedLitigeForProposal] = useState<Litige | null>(null);
  const [selectedLitigeForDecision, setSelectedLitigeForDecision] = useState<Litige | null>(null);

  // Avis interaction modals
  const [selectedAvisForResponse, setSelectedAvisForResponse] = useState<Avis | null>(null);
  const [selectedAvisForReport, setSelectedAvisForReport] = useState<Avis | null>(null);
  const [editingAvis, setEditingAvis] = useState<Avis | null>(null);

  // Litige form fields
  const [litigeType, setLitigeType] = useState<TypeLitige>('PRODUIT_DEFECTUEUX');
  const [litigePriorite, setLitigePriorite] = useState<PrioriteLitige>('MOYENNE');
  const [litigeTitre, setLitigeTitre] = useState('');
  const [litigeDesc, setLitigeDesc] = useState('');
  const [litigeNom, setLitigeNom] = useState(user?.prenom ? `${user.prenom} ${user.nom}` : user?.nom || 'Client BTP');
  const [litigeTel, setLitigeTel] = useState(user?.telephone || '+221 77 123 45 67');
  const [litigeBcRef, setLitigeBcRef] = useState('BC-2026-0002');
  const [litigePreuves, setLitigePreuves] = useState('');

  // Mediation discussion message field
  const [newMessageText, setNewMessageText] = useState('');
  const [newMessageProof, setNewMessageProof] = useState('');

  // Assignment field
  const [assignGestionnaireId, setAssignGestionnaireId] = useState('');

  // Proposal field
  const [proposalText, setProposalText] = useState('');
  const [proposalRefund, setProposalRefund] = useState(0);

  // Decision fields
  const [decisionStatut, setDecisionStatut] = useState<StatutLitige>('RESOLU');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [decisionRefund, setDecisionRefund] = useState(0);

  // Avis form fields
  const [avisNote, setAvisNote] = useState<number>(5);
  const [avisTitre, setAvisTitre] = useState('');
  const [avisCommentaire, setAvisCommentaire] = useState('');
  const [avisPhoto, setAvisPhoto] = useState<string>('');
  const [avisProduitId, setAvisProduitId] = useState('');
  const [avisCommandeRef, setAvisCommandeRef] = useState('REC-2026-0042');

  // Vendor reply & Report reasons
  const [vendorReplyText, setVendorReplyText] = useState('');
  const [reportReasonText, setReportReasonText] = useState('');

  // Queries
  const { data: litigesData, isLoading: isLoadingLitiges } = useQuery({
    queryKey: ['litiges', filterStatut, filterPriorite, searchLitige],
    queryFn: () =>
      litigesApi.getAll({
        statut: filterStatut || undefined,
        priorite: filterPriorite || undefined,
        search: searchLitige || undefined,
      }),
  });

  const { data: avisData, isLoading: isLoadingAvis } = useQuery({
    queryKey: ['avis', showSignalesOnly, showMyReviewsOnly],
    queryFn: () =>
      avisApi.getAll({
        signales: showSignalesOnly || undefined,
        myReviews: showMyReviewsOnly || undefined,
      }),
  });

  const { data: notifications = [] } = useQuery<NotificationLitige[]>({
    queryKey: ['litige-notifications'],
    queryFn: () => litigesApi.getNotifications(),
  });

  const { data: produits = [] } = useQuery<Produit[]>({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getProduits(),
  });

  const litigesList: Litige[] = litigesData?.litiges || [];
  const litigesStats = litigesData?.stats || { total: 0, ouverts: 0, enCours: 0, resolus: 0, urgents: 0, totalRemboursement: 0 };
  const gestionnairesDisponibles: any[] = litigesData?.gestionnairesDisponibles || [];

  const avisList: Avis[] = avisData?.avis || [];
  const avisStats = avisData?.stats || { total: 0, moyenne: 5.0, signales: 0, repartition: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };

  // ── Mutations ──
  const createLitigeMutation = useMutation({
    mutationFn: (data: any) => litigesApi.create(data),
    onSuccess: () => {
      toast.success('Litige ouvert et transmis au service médiation !');
      queryClient.invalidateQueries({ queryKey: ['litiges'] });
      setIsLitigeModalOpen(false);
      setLitigeTitre('');
      setLitigeDesc('');
      setLitigePreuves('');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error || 'Erreur lors de l’ouverture du litige.');
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => litigesApi.envoyerMessage(id, data),
    onSuccess: (newMsg) => {
      toast.success('Message envoyé dans le fil de médiation.');
      queryClient.invalidateQueries({ queryKey: ['litiges'] });
      setNewMessageText('');
      setNewMessageProof('');
      if (selectedLitigeForDiscussion) {
        setSelectedLitigeForDiscussion({
          ...selectedLitigeForDiscussion,
          messages: [...(selectedLitigeForDiscussion.messages || []), newMsg],
        });
      }
    },
    onError: () => toast.error('Erreur lors de l’envoi.'),
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => litigesApi.assigner(id, data),
    onSuccess: () => {
      toast.success('Litige affecté au gestionnaire avec succès !');
      queryClient.invalidateQueries({ queryKey: ['litiges'] });
      setSelectedLitigeForAssign(null);
    },
    onError: () => toast.error('Erreur lors de l’attribution.'),
  });

  const proposeSolutionMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => litigesApi.proposerSolution(id, data),
    onSuccess: () => {
      toast.success('Proposition de solution soumise au client et médiateur !');
      queryClient.invalidateQueries({ queryKey: ['litiges'] });
      setSelectedLitigeForProposal(null);
      setProposalText('');
    },
    onError: () => toast.error('Erreur proposition.'),
  });

  const decisionMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => litigesApi.validerDecision(id, data),
    onSuccess: () => {
      toast.success('Décision officielle validée et enregistrée !');
      queryClient.invalidateQueries({ queryKey: ['litiges'] });
      setSelectedLitigeForDecision(null);
      setDecisionNotes('');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error || 'Erreur lors de la validation.');
    },
  });

  const createAvisMutation = useMutation({
    mutationFn: (data: any) => avisApi.create(data),
    onSuccess: () => {
      toast.success('Avis publié après transaction vérifiée !');
      queryClient.invalidateQueries({ queryKey: ['avis'] });
      setIsAvisModalOpen(false);
      setAvisTitre('');
      setAvisCommentaire('');
      setAvisPhoto('');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error || 'Erreur publication avis.');
    },
  });

  const updateAvisMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => avisApi.update(id, data),
    onSuccess: () => {
      toast.success('Avis modifié avec succès.');
      queryClient.invalidateQueries({ queryKey: ['avis'] });
      setEditingAvis(null);
    },
  });

  const deleteAvisMutation = useMutation({
    mutationFn: (id: string) => avisApi.delete(id),
    onSuccess: () => {
      toast.success('Avis supprimé.');
      queryClient.invalidateQueries({ queryKey: ['avis'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error || 'Suppression impossible.');
    },
  });

  const reportAvisMutation = useMutation({
    mutationFn: ({ id, motif }: { id: string; motif: string }) => avisApi.signaler(id, motif),
    onSuccess: () => {
      toast.success('Avis signalé aux gestionnaires pour vérification.');
      queryClient.invalidateQueries({ queryKey: ['avis'] });
      setSelectedAvisForReport(null);
      setReportReasonText('');
    },
  });

  const replyVendorMutation = useMutation({
    mutationFn: ({ id, reponse }: { id: string; reponse: string }) => avisApi.repondreVendeur(id, reponse),
    onSuccess: () => {
      toast.success('Votre réponse publique de vendeur a été publiée.');
      queryClient.invalidateQueries({ queryKey: ['avis'] });
      setSelectedAvisForResponse(null);
      setVendorReplyText('');
    },
  });

  const moderateAvisMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => avisApi.moderer(id, data),
    onSuccess: () => {
      toast.success('Décision de modération appliquée.');
      queryClient.invalidateQueries({ queryKey: ['avis'] });
    },
  });

  const renderStars = (count: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} style={{ color: i < count ? '#f59e0b' : '#cbd5e1', fontSize: '1.15rem' }}>
        ★
      </span>
    ));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <PageHeader
        pageName="Avis Clients & Gestion des Litiges"
        badge="Qualité • Médiation • Traçabilité"
        icon="⚖️"
        description="Module complet de publication d'avis après transaction, ouverture et médiation des litiges chantiers selon les rôles (Clients, Vendeurs, Gestionnaires, Administrateurs)."
      >
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsAvisModalOpen(true)}
            style={{ borderRadius: '10px' }}
          >
            <span>⭐</span>
            <span>Publier un Avis</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsLitigeModalOpen(true)}
            style={{ borderRadius: '10px' }}
          >
            <span>🚨</span>
            <span>Ouvrir un Litige</span>
          </button>
        </div>
      </PageHeader>

      {/* Role-Specific Mode Indicator Banner */}
      <div
        className="glass-card"
        style={{
          padding: '0.85rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          borderLeft: `5px solid ${
            isAdmin ? '#4f46e5' : isGestionnaire ? '#059669' : isVendeur ? '#d97706' : '#2563eb'
          }`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>
            {isAdmin ? '👑' : isGestionnaire ? '📋' : isVendeur ? '🛒' : '👤'}
          </span>
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a' }}>
              {isAdmin
                ? 'Mode Administrateur • Vision Complète & Contrôle'
                : isGestionnaire
                ? 'Mode Gestionnaire • Médiation, Examen des Preuves & Conciliation'
                : isVendeur
                ? 'Mode Vendeur • Suivi de vos Ventes, Réponses & Solutions'
                : 'Mode Client BTP • Vos Achats, Avis & Réclamations'}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
              {isAdmin
                ? 'Attribution des dossiers aux gestionnaires, modération des avis signalés et validation finale.'
                : isGestionnaire
                ? 'Traitement des litiges attribués, échanges de preuves et examen des avis signalés.'
                : isVendeur
                ? 'Consultez les litiges de vos ventes, formulez des propositions et répondez publiquement aux avis.'
                : 'Publiez des avis suite à vos commandes confirmées, ouvrez des litiges avec pièces jointes et dialoguez en direct.'}
            </div>
          </div>
        </div>

        {/* Live Notification count badge */}
        {notifications.length > 0 && (
          <div
            style={{
              background: '#fef3c7',
              color: '#b45309',
              padding: '0.35rem 0.75rem',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <span>🔔</span>
            <span>{notifications.filter((n) => !n.lu).length} notification(s) de litige</span>
          </div>
        )}
      </div>

      {/* Segmented Control Tabs */}
      <div
        style={{
          display: 'inline-flex',
          background: '#f1f5f9',
          padding: '4px',
          borderRadius: '14px',
          border: '1px solid #e2e8f0',
          gap: '4px',
          alignSelf: 'flex-start',
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('litiges')}
          style={{
            padding: '0.65rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.88rem',
            borderRadius: '10px',
            color: activeTab === 'litiges' ? '#0f172a' : '#64748b',
            background: activeTab === 'litiges' ? '#ffffff' : 'transparent',
            boxShadow: activeTab === 'litiges' ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
            border: 'none',
            transition: 'all 0.2s ease',
          }}
        >
          <span>⚖️ Gestion des Litiges & Médiation</span>
          <span
            style={{
              background: activeTab === 'litiges' ? '#ecfdf5' : '#e2e8f0',
              color: activeTab === 'litiges' ? '#059669' : '#64748b',
              padding: '2px 7px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 800,
            }}
          >
            {litigesList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('avis')}
          style={{
            padding: '0.65rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.88rem',
            borderRadius: '10px',
            color: activeTab === 'avis' ? '#0f172a' : '#64748b',
            background: activeTab === 'avis' ? '#ffffff' : 'transparent',
            boxShadow: activeTab === 'avis' ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
            border: 'none',
            transition: 'all 0.2s ease',
          }}
        >
          <span>⭐ Avis Clients & Modération</span>
          <span
            style={{
              background: activeTab === 'avis' ? '#ecfdf5' : '#e2e8f0',
              color: activeTab === 'avis' ? '#059669' : '#64748b',
              padding: '2px 7px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 800,
            }}
          >
            {avisList.length}
          </span>
          {avisStats.signales > 0 && isGestionnaire && (
            <span
              style={{
                background: '#fee2e2',
                color: '#dc2626',
                padding: '2px 6px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 800,
              }}
              title="Avis signalés nécessitant modération"
            >
              ⚠️ {avisStats.signales}
            </span>
          )}
        </button>
      </div>

      {/* ──────────────── TAB 1: LITIGES & MEDIATION ──────────────── */}
      {activeTab === 'litiges' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* KPI Cards */}
          <div className="grid-cols-4">
            <div className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.35rem 1.5rem', borderRadius: '18px' }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(79, 70, 229, 0.1)', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                📁
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>TOTAL DOSSIERS</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', lineHeight: 1.15 }}>{litigesStats.total}</div>
              </div>
            </div>

            <div className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.35rem 1.5rem', borderRadius: '18px' }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(217, 119, 6, 0.1)', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                🟡
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#b45309', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>EN ATTENTE / OUVERTS</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#b45309', letterSpacing: '-0.02em', lineHeight: 1.15 }}>{litigesStats.ouverts}</div>
              </div>
            </div>

            <div className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.35rem 1.5rem', borderRadius: '18px' }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                🔵
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#1d4ed8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>EN MÉDIATION</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#1d4ed8', letterSpacing: '-0.02em', lineHeight: 1.15 }}>{litigesStats.enCours}</div>
              </div>
            </div>

            <div className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.35rem 1.5rem', borderRadius: '18px' }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(5, 150, 105, 0.1)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                ✅
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#15803d', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>RÉSOLUS & CLÔTURÉS</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#15803d', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                  {litigesStats.resolus} ({formatCFA(litigesStats.totalRemboursement)})
                </div>
              </div>
            </div>
          </div>

          {/* Filters Bar */}
          <div
            className="glass-card"
            style={{
              padding: '1rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: '0.75rem', flex: 1, minWidth: '260px' }}>
              <input
                type="text"
                className="input-field"
                placeholder="Rechercher par référence, déclarant, commande..."
                value={searchLitige}
                onChange={(e) => setSearchLitige(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <select
                className="select-field"
                style={{ width: 'auto' }}
                value={filterStatut}
                onChange={(e) => setFilterStatut(e.target.value)}
              >
                <option value="">Tous les statuts</option>
                <option value="OUVERT">🟡 Ouvert</option>
                <option value="EN_COURS">🔵 En cours de médiation</option>
                <option value="PROPOSITION_SOLUTION">💡 Proposition de solution</option>
                <option value="RESOLU">🟢 Résolu</option>
                <option value="CLOTURE">🔒 Clôturé définitivement</option>
                <option value="REOUVERT">🔄 Réouvert</option>
                <option value="REJETE">⚪ Rejeté</option>
              </select>

              <select
                className="select-field"
                style={{ width: 'auto' }}
                value={filterPriorite}
                onChange={(e) => setFilterPriorite(e.target.value)}
              >
                <option value="">Toutes les priorités</option>
                <option value="URGENTE">🔴 Urgente</option>
                <option value="MOYENNE">🟠 Moyenne</option>
                <option value="FAIBLE">🟢 Faible</option>
              </select>
            </div>
          </div>

          {/* Litiges List */}
          {isLoadingLitiges ? (
            <LoadingSpinner fullPage text="Chargement des litiges..." />
          ) : litigesList.length === 0 ? (
            <div className="glass-card" style={{ padding: '3.5rem', textAlign: 'center', color: '#64748b' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
              <h3>Aucun litige enregistré dans votre espace</h3>
              <p style={{ marginTop: '0.5rem' }}>Toutes les opérations se déroulent en conformité.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {litigesList.map((l) => {
                const typeInfo = TYPE_LITIGE_LABELS[l.type] || { label: l.type, icon: '📝' };
                const isUrgent = l.priorite === 'URGENTE';
                const isResolu = l.statut === 'RESOLU' || l.statut === 'CLOTURE';

                return (
                  <div
                    key={l.id}
                    className="glass-card"
                    style={{
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                      borderLeft: `5px solid ${
                        isResolu ? '#10b981' : isUrgent ? '#ef4444' : l.statut === 'EN_COURS' ? '#3b82f6' : '#f59e0b'
                      }`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                        <span
                          style={{
                            background: '#0f172a',
                            color: '#ffffff',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                          }}
                        >
                          {l.reference}
                        </span>
                        <span
                          style={{
                            background: '#f1f5f9',
                            color: '#334155',
                            fontWeight: 600,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                          }}
                        >
                          {typeInfo.icon} {typeInfo.label}
                        </span>
                        {l.bonCommandeRef && (
                          <span
                            style={{
                              background: '#eff6ff',
                              color: '#2563eb',
                              fontWeight: 600,
                              padding: '3px 8px',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                            }}
                          >
                            Commande: {l.bonCommandeRef}
                          </span>
                        )}
                        {l.gestionnaireNom ? (
                          <span
                            style={{
                              background: '#f0fdf4',
                              color: '#166534',
                              fontWeight: 600,
                              padding: '3px 8px',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                            }}
                          >
                            👨‍💼 Médiateur : {l.gestionnaireNom}
                          </span>
                        ) : (
                          <span
                            style={{
                              background: '#fef3c7',
                              color: '#b45309',
                              fontWeight: 600,
                              padding: '3px 8px',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                            }}
                          >
                            ⏳ Non assigné
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: isUrgent ? '#fee2e2' : l.priorite === 'MOYENNE' ? '#fef3c7' : '#dcfce7',
                            color: isUrgent ? '#dc2626' : l.priorite === 'MOYENNE' ? '#b45309' : '#15803d',
                          }}
                        >
                          {l.priorite}
                        </span>

                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background:
                              isResolu
                                ? '#dcfce7'
                                : l.statut === 'EN_COURS'
                                ? '#dbeafe'
                                : l.statut === 'PROPOSITION_SOLUTION'
                                ? '#fef3c7'
                                : '#f1f5f9',
                            color:
                              isResolu
                                ? '#15803d'
                                : l.statut === 'EN_COURS'
                                ? '#1d4ed8'
                                : l.statut === 'PROPOSITION_SOLUTION'
                                ? '#b45309'
                                : '#475569',
                          }}
                        >
                          {l.statut === 'OUVERT'
                            ? '🟡 Ouvert'
                            : l.statut === 'EN_COURS'
                            ? '🔵 En médiation'
                            : l.statut === 'PROPOSITION_SOLUTION'
                            ? '💡 Solution proposée'
                            : l.statut === 'RESOLU'
                            ? '🟢 Résolu'
                            : l.statut === 'CLOTURE'
                            ? '🔒 Clôturé'
                            : l.statut === 'REOUVERT'
                            ? '🔄 Réouvert'
                            : '⚪ Rejeté'}
                        </span>
                      </div>
                    </div>

                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{l.titre}</h4>
                    <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.5 }}>{l.description}</p>

                    {/* Preuves jointes */}
                    {l.preuves && (
                      <div
                        style={{
                          background: '#f8fafc',
                          border: '1px dashed #cbd5e1',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          color: '#334155',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                        }}
                      >
                        <span>📎 <strong>Preuve jointe :</strong> {l.preuves}</span>
                      </div>
                    )}

                    {/* Proposition de solution en attente de validation */}
                    {l.propositionSolution && l.statut === 'PROPOSITION_SOLUTION' && (
                      <div
                        style={{
                          background: '#fffbeb',
                          border: '1px solid #fef3c7',
                          borderRadius: '8px',
                          padding: '0.75rem',
                          fontSize: '0.82rem',
                          color: '#92400e',
                        }}
                      >
                        <strong>💡 Proposition commerciale en cours d’examen :</strong> {l.propositionSolution}
                        {l.remboursement && l.remboursement > 0 ? ` (Dédouanement : ${formatCFA(l.remboursement)})` : ''}
                      </div>
                    )}

                    {/* Résolution finale */}
                    {l.solutionNotes && isResolu && (
                      <div
                        style={{
                          background: '#f0fdf4',
                          border: '1px solid #bbf7d0',
                          borderRadius: '8px',
                          padding: '0.75rem',
                          fontSize: '0.82rem',
                          color: '#166534',
                        }}
                      >
                        <strong>✅ Décision validée :</strong> {l.solutionNotes}
                        {l.remboursement && l.remboursement > 0 ? (
                          <span style={{ fontWeight: 800, marginLeft: '0.5rem' }}>
                            [Indemnisation Wave / OM : {formatCFA(l.remboursement)}]
                          </span>
                        ) : null}
                      </div>
                    )}

                    {/* Footer with actions according to role */}
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.75rem',
                        paddingTop: '0.5rem',
                        borderTop: '1px solid #f1f5f9',
                        fontSize: '0.8rem',
                        color: '#64748b',
                      }}
                    >
                      <div>
                        <strong>Client :</strong> {l.declarantNom} {l.declarantTel && `• 📞 ${l.declarantTel}`}{' '}
                        • <em>Déclaré le {new Date(l.createdAt).toLocaleDateString('fr-FR')}</em>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {/* 1. Fil de discussion et médiation (accessible à tous les participants) */}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '0.78rem', borderRadius: '8px' }}
                          onClick={() => setSelectedLitigeForDiscussion(l)}
                        >
                          💬 Fil de Médiation ({l.messages?.length || 0})
                        </button>

                        {/* 2. Admin : Affecter à un gestionnaire */}
                        {isAdmin && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.78rem', borderRadius: '8px', color: '#4f46e5' }}
                            onClick={() => setSelectedLitigeForAssign(l)}
                          >
                            🎯 {l.gestionnaireId ? 'Réaffecter' : 'Affecter'}
                          </button>
                        )}

                        {/* 3. Vendeur ou Gestionnaire : Proposer une solution */}
                        {(isVendeur || isGestionnaire) && !isResolu && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.78rem', borderRadius: '8px', color: '#d97706' }}
                            onClick={() => {
                              setSelectedLitigeForProposal(l);
                              setProposalText(l.propositionSolution || '');
                              setProposalRefund(l.remboursement || 0);
                            }}
                          >
                            💡 Proposer une Solution
                          </button>
                        )}

                        {/* 4. Décision Finale / Clôture (Admin ou Gestionnaire selon règles) */}
                        {isGestionnaire && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ fontSize: '0.78rem', borderRadius: '8px' }}
                            onClick={() => {
                              setSelectedLitigeForDecision(l);
                              setDecisionStatut(l.statut);
                              setDecisionNotes(l.solutionNotes || '');
                              setDecisionRefund(l.remboursement || 0);
                            }}
                          >
                            ⚖️ {isAdmin ? 'Décision / Clôture Admin' : 'Valider Résolution'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ──────────────── TAB 2: AVIS & MODERATION ──────────────── */}
      {activeTab === 'avis' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Summary Card */}
          <div
            className="glass-card"
            style={{
              padding: '1.75rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '2rem',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderRadius: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center', minWidth: '130px' }}>
                <div style={{ fontSize: '3.25rem', fontWeight: 800, color: '#059669', lineHeight: 1, letterSpacing: '-0.03em' }}>
                  {avisStats.moyenne}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', margin: '0.4rem 0' }}>
                  {renderStars(Math.round(avisStats.moyenne))}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                  Basé sur {avisStats.total} avis certifiés
                </div>
              </div>

              <div style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.1rem' }}>🏆</span>
                  <span style={{ fontSize: '0.92rem', color: '#0f172a', fontWeight: 800 }}>
                    98% de Satisfaction Chantiers à Ziguinchor
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', maxWidth: '520px', lineHeight: 1.5 }}>
                  • Seuls les clients avec transaction réelle confirmée (Wave / OM / Espèces) peuvent publier un avis.<br />
                  • Droit de réponse public garanti aux vendeurs pour une transparence totale.<br />
                  • Modération proactive des propos injurieux par nos médiateurs.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {isGestionnaire && (
                <button
                  type="button"
                  className={`btn btn-sm ${showSignalesOnly ? 'btn-danger' : 'btn-secondary'}`}
                  onClick={() => setShowSignalesOnly(!showSignalesOnly)}
                  style={{ borderRadius: '10px' }}
                >
                  ⚠️ {showSignalesOnly ? 'Afficher tous les avis' : `Avis signalés (${avisStats.signales})`}
                </button>
              )}
              {isClient && (
                <button
                  type="button"
                  className={`btn btn-sm ${showMyReviewsOnly ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setShowMyReviewsOnly(!showMyReviewsOnly)}
                  style={{ borderRadius: '10px' }}
                >
                  👤 {showMyReviewsOnly ? 'Tous les avis' : 'Mes avis uniquement'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsAvisModalOpen(true)}
                style={{ borderRadius: '10px', boxShadow: '0 4px 14px rgba(5, 150, 105, 0.25)' }}
              >
                ✍️ Publier un Avis
              </button>
            </div>
          </div>

          {/* Avis Grid */}
          {isLoadingAvis ? (
            <LoadingSpinner fullPage text="Chargement des avis..." />
          ) : avisList.length === 0 ? (
            <div className="glass-card" style={{ padding: '3.5rem', textAlign: 'center', color: '#64748b', borderRadius: '18px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
              <h3>Aucun avis ne correspond aux filtres appliqués</h3>
            </div>
          ) : (
            <div className="grid-cols-3">
              {avisList.map((a) => {
                const isAuthor = user?.id === a.userId;
                return (
                  <div
                    key={a.id}
                    className="glass-card glass-card-hover"
                    style={{
                      padding: '1.4rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      borderRadius: '18px',
                      border: a.signale ? '2px solid #f87171' : '1px solid rgba(226, 232, 240, 0.9)',
                      background: a.signale ? '#fff5f5' : '#ffffff',
                    }}
                  >
                    <div>
                      {/* Flag alert if reported */}
                      {a.signale && (
                        <div
                          style={{
                            background: '#fee2e2',
                            color: '#b91c1c',
                            padding: '0.4rem 0.75rem',
                            borderRadius: '8px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            marginBottom: '0.75rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <span>⚠️ Signalé : {a.motifSignalement || 'Non conforme'}</span>
                          {isGestionnaire && (
                            <button
                              type="button"
                              onClick={() => moderateAvisMutation.mutate({ id: a.id, data: { leverSignalement: true } })}
                              style={{ background: 'none', border: 'none', color: '#b91c1c', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 800 }}
                            >
                              Lever
                            </button>
                          )}
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <div>{renderStars(a.note)}</div>
                        <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>
                          {new Date(a.createdAt).toLocaleDateString('fr-FR')}
                        </span>
                      </div>

                      <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.45rem', color: '#0f172a', lineHeight: 1.35 }}>
                        {a.titre}
                      </h4>

                      <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5, marginBottom: '0.5rem' }}>
                        « {a.commentaire} »
                      </p>

                      {/* Photo jointe à l'avis si présente */}
                      {a.photo && (
                        <div style={{ marginTop: '0.5rem', borderRadius: '10px', overflow: 'hidden', maxHeight: '130px', border: '1px solid #e2e8f0' }}>
                          <img src={a.photo} alt="Preuve avis" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      )}

                      {/* Transaction proof tag */}
                      {a.commandeRef && (
                        <div
                          style={{
                            fontSize: '0.7rem',
                            color: '#059669',
                            fontWeight: 700,
                            marginTop: '0.5rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            background: '#ecfdf5',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            border: '1px solid #a7f3d0',
                          }}
                        >
                          ✓ Achat vérifié ({a.commandeRef})
                        </div>
                      )}

                      {/* Réponse publique du vendeur */}
                      {a.reponseVendeur && (
                        <div
                          style={{
                            background: '#f8fafc',
                            borderLeft: '3px solid #059669',
                            padding: '0.75rem 0.95rem',
                            borderRadius: '8px',
                            marginTop: '0.85rem',
                            fontSize: '0.8rem',
                          }}
                        >
                          <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span>💬 {a.vendeurNom || 'Réponse de la quincaillerie'} :</span>
                          </div>
                          <div style={{ color: '#475569', lineHeight: 1.45 }}>{a.reponseVendeur}</div>
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        paddingTop: '0.85rem',
                        borderTop: '1px solid #f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a' }}>{a.auteurNom}</div>
                        <div style={{ fontSize: '0.7rem', color: '#059669', fontWeight: 700 }}>
                          ✓ {a.auteurRole || 'Client BTP'}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                        {/* Vendeur : Droit de réponse */}
                        {(isVendeur || isAdmin) && !a.reponseVendeur && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            title="Répondre publiquement"
                            style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 700, padding: '0.25rem 0.55rem' }}
                            onClick={() => setSelectedAvisForResponse(a)}
                          >
                            💬 Répondre
                          </button>
                        )}

                        {/* Signaler un avis abusif */}
                        {!a.signale && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            title="Signaler cet avis pour abus"
                            style={{ fontSize: '0.75rem', color: '#b45309', padding: '0.25rem 0.45rem' }}
                            onClick={() => setSelectedAvisForReport(a)}
                          >
                            🚩
                          </button>
                        )}

                        {/* Client : Modifier son propre avis */}
                        {isAuthor && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            title="Modifier mon avis"
                            onClick={() => {
                              setEditingAvis(a);
                              setAvisNote(a.note);
                              setAvisTitre(a.titre);
                              setAvisCommentaire(a.commentaire);
                            }}
                          >
                            ✏️
                          </button>
                        )}

                        {/* Client ou Admin : Supprimer */}
                        {(isAuthor || isAdmin) && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            title="Supprimer l'avis"
                            style={{ color: '#ef4444' }}
                            onClick={() => {
                              if (window.confirm('Supprimer définitivement cet avis ?')) {
                                deleteAvisMutation.mutate(a.id);
                              }
                            }}
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ──────────────── MODAL 1: OUVRIR UN LITIGE (CLIENT / TOUS) ──────────────── */}
      <Modal
        isOpen={isLitigeModalOpen}
        onClose={() => setIsLitigeModalOpen(false)}
        title="🚨 Ouvrir une Réclamation / Litige sur Commande"
        size="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!litigeTitre.trim() || !litigeDesc.trim()) {
              toast.error('Veuillez renseigner le titre et la description.');
              return;
            }
            createLitigeMutation.mutate({
              type: litigeType,
              priorite: litigePriorite,
              titre: litigeTitre,
              description: litigeDesc,
              declarantNom: litigeNom,
              declarantTel: litigeTel,
              bonCommandeRef: litigeBcRef || null,
              preuves: litigePreuves || null,
            });
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Type d’incident *</label>
              <select
                className="select-field"
                value={litigeType}
                onChange={(e) => setLitigeType(e.target.value as TypeLitige)}
              >
                <option value="PRODUIT_DEFECTUEUX">📦 Matériel Défectueux / Abîmé</option>
                <option value="RETARD_LIVRAISON">⏳ Retard de Livraison Chantier</option>
                <option value="QUANTITE_INCORRECTE">⚖️ Écart Quantité / Métrage</option>
                <option value="FACTURE_ERREUR">💳 Erreur Paiement Wave / Facture</option>
                <option value="CASSE_TRANSPORT">🚚 Casse durant le Transport</option>
                <option value="AUTRE">📝 Autre motif</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Niveau d’Urgence *</label>
              <select
                className="select-field"
                value={litigePriorite}
                onChange={(e) => setLitigePriorite(e.target.value as PrioriteLitige)}
              >
                <option value="FAIBLE">🟢 Faible (Information simple)</option>
                <option value="MOYENNE">🟠 Moyenne (À traiter sous 48h)</option>
                <option value="URGENTE">🔴 Urgente (Chantier bloqué / Remplacement immédiat)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Référence de Commande / Reçu d'achat *</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ex: BC-2026-0002 ou REC-2026-0042"
              value={litigeBcRef}
              onChange={(e) => setLitigeBcRef(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Objet / Titre du litige *</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ex: 5 sacs de ciment durcis par l'humidité, 2 barres fer manquantes..."
              value={litigeTitre}
              onChange={(e) => setLitigeTitre(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description détaillée du problème constaté *</label>
            <textarea
              className="input-field"
              rows={3}
              placeholder="Précisez ce qui a été reçu sur le chantier, l'heure de livraison, le chauffeur..."
              value={litigeDesc}
              onChange={(e) => setLitigeDesc(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Preuves / Pièces jointes (Description ou capture)</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ex: Photo sacs endommagés sur palette + Bon de livraison émargé"
              value={litigePreuves}
              onChange={(e) => setLitigePreuves(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Nom du Déclarant *</label>
              <input
                type="text"
                className="input-field"
                value={litigeNom}
                onChange={(e) => setLitigeNom(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Téléphone de contact</label>
              <input
                type="text"
                className="input-field"
                value={litigeTel}
                onChange={(e) => setLitigeTel(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsLitigeModalOpen(false)}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={createLitigeMutation.isPending}>
              {createLitigeMutation.isPending ? 'Enregistrement...' : 'Ouvrir la Réclamation'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ──────────────── MODAL 2: FIL DE MÉDIATION & MESSAGES (TOUS) ──────────────── */}
      {selectedLitigeForDiscussion && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedLitigeForDiscussion(null)}
          title={`💬 Médiation du Litige ${selectedLitigeForDiscussion.reference}`}
          size="lg"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '75vh' }}>
            {/* Dossier Header Info */}
            <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, color: '#0f172a' }}>{selectedLitigeForDiscussion.titre}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '6px', background: '#dcfce7', color: '#166534' }}>
                  Statut : {selectedLitigeForDiscussion.statut}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
                Déclarant: {selectedLitigeForDiscussion.declarantNom} • Commande: {selectedLitigeForDiscussion.bonCommandeRef || 'Quincaillerie'} • Médiateur: {selectedLitigeForDiscussion.gestionnaireNom || 'En attente'}
              </div>
            </div>

            {/* Messages Thread */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                padding: '0.5rem',
                maxHeight: '340px',
              }}
            >
              {(selectedLitigeForDiscussion.messages || []).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  Aucun message échangé pour le moment. Démarrez le dialogue ci-dessous.
                </div>
              ) : (
                selectedLitigeForDiscussion.messages?.map((m) => {
                  const isMe = m.auteurRole === user?.role;
                  const isGestionnaireMsg = m.auteurRole === 'GESTIONNAIRE' || m.auteurRole === 'ADMIN';

                  return (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: isMe ? 'flex-end' : 'flex-start',
                      }}
                    >
                      <div
                        style={{
                          maxWidth: '80%',
                          background: isGestionnaireMsg ? '#eff6ff' : isMe ? '#ecfdf5' : '#f1f5f9',
                          border: `1px solid ${isGestionnaireMsg ? '#bfdbfe' : isMe ? '#a7f3d0' : '#e2e8f0'}`,
                          borderRadius: '12px',
                          padding: '0.75rem 1rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.25rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.78rem', color: '#0f172a' }}>
                            {m.auteurNom} ({m.auteurRole})
                          </span>
                          <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                            {new Date(m.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#334155', lineHeight: 1.4 }}>{m.message}</div>
                        {m.piecesJointes && (
                          <div style={{ marginTop: '0.35rem', fontSize: '0.72rem', color: '#2563eb', fontWeight: 600 }}>
                            📎 {m.piecesJointes}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input to send a reply */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newMessageText.trim()) return;
                sendMessageMutation.mutate({
                  id: selectedLitigeForDiscussion.id,
                  data: {
                    message: newMessageText,
                    piecesJointes: newMessageProof || undefined,
                  },
                });
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem' }}
            >
              <textarea
                className="input-field"
                rows={2}
                placeholder="Rédigez votre message, posez une question ou formulez une réponse..."
                value={newMessageText}
                onChange={(e) => setNewMessageText(e.target.value)}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Pièce jointe / Preuve (ex: bordereau de livraison)"
                  style={{ maxWidth: '300px', fontSize: '0.78rem' }}
                  value={newMessageProof}
                  onChange={(e) => setNewMessageProof(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={sendMessageMutation.isPending}>
                  {sendMessageMutation.isPending ? 'Envoi...' : 'Envoyer la Réponse'}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {/* ──────────────── MODAL 3: AFFECTER UN LITIGE (ADMIN) ──────────────── */}
      {selectedLitigeForAssign && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedLitigeForAssign(null)}
          title={`🎯 Affectation du Litige ${selectedLitigeForAssign.reference}`}
          size="sm"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.85rem', color: '#475569' }}>
              Sélectionnez le gestionnaire chargé d'examiner les preuves et de mener la conciliation entre le client et le vendeur :
            </p>
            <div className="form-group">
              <label className="form-label">Gestionnaire Responsable *</label>
              <select
                className="select-field"
                value={assignGestionnaireId}
                onChange={(e) => setAssignGestionnaireId(e.target.value)}
              >
                <option value="">Sélectionner un gestionnaire...</option>
                {gestionnairesDisponibles.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.prenom ? `${g.prenom} ${g.nom}` : g.nom} ({g.role})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedLitigeForAssign(null)}>
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!assignGestionnaireId || assignMutation.isPending}
                onClick={() => {
                  const gest = gestionnairesDisponibles.find((g) => g.id === assignGestionnaireId);
                  assignMutation.mutate({
                    id: selectedLitigeForAssign.id,
                    data: {
                      gestionnaireId: assignGestionnaireId,
                      gestionnaireNom: gest ? `${gest.prenom} ${gest.nom}` : 'Gestionnaire',
                    },
                  });
                }}
              >
                Confirmer l'Affectation
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ──────────────── MODAL 4: PROPOSER UNE SOLUTION (VENDEUR / GESTIONNAIRE) ──────────────── */}
      {selectedLitigeForProposal && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedLitigeForProposal(null)}
          title={`💡 Proposition de Solution Commerciale (${selectedLitigeForProposal.reference})`}
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.85rem', color: '#475569' }}>
              Proposez une solution de conciliation au client (remplacement au dépôt, avoir ou remboursement Wave/OM) :
            </p>
            <div className="form-group">
              <label className="form-label">Solution Proposée *</label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Ex: Remplacement immédiat des 4 sacs de ciment au Dépôt Central de Boucotte..."
                value={proposalText}
                onChange={(e) => setProposalText(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Montant Dédouanement / Remboursement Proposé (FCFA)</label>
              <input
                type="number"
                className="input-field"
                min={0}
                value={proposalRefund}
                onChange={(e) => setProposalRefund(Number(e.target.value) || 0)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedLitigeForProposal(null)}>
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!proposalText.trim() || proposeSolutionMutation.isPending}
                onClick={() => {
                  proposeSolutionMutation.mutate({
                    id: selectedLitigeForProposal.id,
                    data: {
                      proposition: proposalText,
                      remboursementEstime: proposalRefund,
                    },
                  });
                }}
              >
                Soumettre la Proposition
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ──────────────── MODAL 5: DÉCISION FINALE / CLÔTURE (ADMIN / GESTIONNAIRE) ──────────────── */}
      {selectedLitigeForDecision && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedLitigeForDecision(null)}
          title={`⚖️ Décision Finale & Clôture Dossier ${selectedLitigeForDecision.reference}`}
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Statut Définitif du Dossier *</label>
              <select
                className="select-field"
                value={decisionStatut}
                onChange={(e) => setDecisionStatut(e.target.value as StatutLitige)}
              >
                <option value="RESOLU">🟢 Résolu (Accord trouvé & appliqué)</option>
                {isAdmin && <option value="CLOTURE">🔒 Clôturé définitivement (Admin)</option>}
                {isAdmin && <option value="REOUVERT">🔄 Réouvrir le dossier (Admin)</option>}
                <option value="REJETE">⚪ Rejeté (Réclamation non fondée)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Motif de la Décision & Mesures entreprises *</label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Ex: Remplacement effectué au Dépôt Central de Ziguinchor sans frais, avoir Wave validé..."
                value={decisionNotes}
                onChange={(e) => setDecisionNotes(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Montant Final Accordé / Remboursé (FCFA)</label>
              <input
                type="number"
                className="input-field"
                min={0}
                value={decisionRefund}
                onChange={(e) => setDecisionRefund(Number(e.target.value) || 0)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedLitigeForDecision(null)}>
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={decisionMutation.isPending}
                onClick={() => {
                  decisionMutation.mutate({
                    id: selectedLitigeForDecision.id,
                    data: {
                      statut: decisionStatut,
                      solutionNotes: decisionNotes,
                      remboursement: decisionRefund,
                    },
                  });
                }}
              >
                Valider la Décision Officielle
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ──────────────── MODAL 6: PUBLIER UN AVIS (CLIENT AVEC TRANSACTION) ──────────────── */}
      <Modal
        isOpen={isAvisModalOpen}
        onClose={() => setIsAvisModalOpen(false)}
        title="⭐ Publier un Avis Client Vérifié"
        size="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!avisTitre.trim() || !avisCommentaire.trim()) {
              toast.error('Veuillez saisir un titre et un commentaire.');
              return;
            }
            createAvisMutation.mutate({
              note: avisNote,
              titre: avisTitre,
              commentaire: avisCommentaire,
              photo: avisPhoto || undefined,
              produitId: avisProduitId || undefined,
              commandeRef: avisCommandeRef,
            });
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div style={{ textAlign: 'center', padding: '0.5rem' }}>
            <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.5rem' }}>
              Note globale sur les matériaux et le service de quincaillerie
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setAvisNote(star)}
                  style={{
                    fontSize: '2rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: star <= avisNote ? '#f59e0b' : '#cbd5e1',
                  }}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Référence de Commande Réalisée *</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ex: REC-2026-0042 ou BC-2026-0002"
              value={avisCommandeRef}
              onChange={(e) => setAvisCommandeRef(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Titre de votre Avis *</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ex: Ciment SOCOCIM haute adhérence, livraison rapide à Boucotte"
              value={avisTitre}
              onChange={(e) => setAvisTitre(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Commentaire & Témoignage Chantier *</label>
            <textarea
              className="input-field"
              rows={3}
              placeholder="Partagez votre retour sur la résistance, la qualité du matériau et le service..."
              value={avisCommentaire}
              onChange={(e) => setAvisCommentaire(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Article de Quincaillerie concerné (optionnel)</label>
            <select
              className="select-field"
              value={avisProduitId}
              onChange={(e) => setAvisProduitId(e.target.value)}
            >
              <option value="">Avis global sur la commande</option>
              {produits.slice(0, 15).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsAvisModalOpen(false)}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={createAvisMutation.isPending}>
              {createAvisMutation.isPending ? 'Vérification...' : 'Publier mon Avis'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ──────────────── MODAL 7: RÉPONSE DU VENDEUR ──────────────── */}
      {selectedAvisForResponse && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedAvisForResponse(null)}
          title={`💬 Réponse Publique du Vendeur`}
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 700, color: '#0f172a' }}>{selectedAvisForResponse.titre}</div>
              <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '0.25rem' }}>
                « {selectedAvisForResponse.commentaire} »
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Votre Réponse Publique *</label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Ex: Merci pour votre retour ! Nous accordons une grande importance à la qualité de stockage..."
                value={vendorReplyText}
                onChange={(e) => setVendorReplyText(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedAvisForResponse(null)}>
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!vendorReplyText.trim() || replyVendorMutation.isPending}
                onClick={() => {
                  replyVendorMutation.mutate({
                    id: selectedAvisForResponse.id,
                    reponse: vendorReplyText,
                  });
                }}
              >
                Publier la Réponse
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ──────────────── MODAL 8: SIGNALER UN AVIS ABUSIF ──────────────── */}
      {selectedAvisForReport && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedAvisForReport(null)}
          title={`🚩 Signaler un Avis Abusif`}
          size="sm"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.85rem', color: '#475569' }}>
              Précisez le motif du signalement pour examen par les gestionnaires et administrateurs :
            </p>
            <div className="form-group">
              <label className="form-label">Motif du Signalement *</label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Ex: Propos injurieux, diffamation, fausses allégations sans preuve d'achat..."
                value={reportReasonText}
                onChange={(e) => setReportReasonText(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedAvisForReport(null)}>
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={!reportReasonText.trim() || reportAvisMutation.isPending}
                onClick={() => {
                  reportAvisMutation.mutate({
                    id: selectedAvisForReport.id,
                    motif: reportReasonText,
                  });
                }}
              >
                Envoyer le Signalement
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default LitigesAvis;
