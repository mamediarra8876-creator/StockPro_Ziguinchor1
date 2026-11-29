import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { commandesApi, depotsApi } from '../services/api';
import { BonCommande, StatutCommande, Depot } from '../types';
import { StatCard } from '../components/StatCard';
import { Modal } from '../components/Modal';
import { WaveModal } from '../components/WaveModal';
import toast from 'react-hot-toast';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

export const CommandesDashboard: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [selectedCommande, setSelectedCommande] = useState<BonCommande | null>(null);

  // Mobile Payment modal state
  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    commandeId: string;
    reference: string;
    montant: number;
  }>({
    isOpen: false,
    commandeId: '',
    reference: '',
    montant: 0,
  });

  // Fetch all orders
  const { data: commandes = [], isLoading, refetch } = useQuery<BonCommande[]>({
    queryKey: ['commandes-gestionnaire'],
    queryFn: () => commandesApi.getCommandes(),
    refetchInterval: 15000,
  });

  // Fetch depots for order preparation assignment
  const { data: depots = [] } = useQuery<Depot[]>({
    queryKey: ['depots'],
    queryFn: () => depotsApi.getAll(),
  });

  // Mutation to advance/update status
  const updateStatutMutation = useMutation({
    mutationFn: ({ id, statut }: { id: string; statut: StatutCommande }) =>
      commandesApi.updateCommandeStatut(id, statut),
    onSuccess: (updated) => {
      toast.success(`Statut commande mis à jour : ${updated?.statut || 'Modifié'}`);
      queryClient.invalidateQueries({ queryKey: ['commandes-gestionnaire'] });
      if (selectedCommande) {
        setSelectedCommande(null);
      }
    },
    onError: () => toast.error('Erreur lors du changement de statut'),
  });

  // KPIs
  const totalCommandes = commandes.length;
  const enAttente = commandes.filter((c) => c.statut === 'EN_ATTENTE' || c.statut === 'BROUILLON').length;
  const enPreparation = commandes.filter((c) => c.statut === 'EN_PREPARATION' || c.statut === 'VALIDE').length;
  const livreesSoldes = commandes.filter((c) => c.statut === 'SOLDE' || c.statut === 'RECU' || c.statut === 'LIVRE').length;
  const montantTotalGlobal = commandes.reduce((sum, c) => sum + (c.montantTotal || 0), 0);

  // Filtered orders
  const filteredCommandes = commandes.filter((c) => {
    if (filterStatut === 'TOUS') return true;
    if (filterStatut === 'EN_ATTENTE') return c.statut === 'EN_ATTENTE' || c.statut === 'BROUILLON';
    if (filterStatut === 'EN_PREPARATION') return c.statut === 'EN_PREPARATION' || c.statut === 'VALIDE';
    if (filterStatut === 'LIVRE_SOLDE') return c.statut === 'SOLDE' || c.statut === 'RECU' || c.statut === 'LIVRE';
    return c.statut === filterStatut;
  });

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case 'EN_ATTENTE':
      case 'BROUILLON':
        return (
          <span
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#fef3c7',
              color: '#92400e',
              border: '1px solid #fde68a',
            }}
          >
            ⏳ En attente
          </span>
        );
      case 'VALIDE':
        return (
          <span
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#e0f2fe',
              color: '#0369a1',
              border: '1px solid #bae6fd',
            }}
          >
            📋 Validée
          </span>
        );
      case 'EN_PREPARATION':
        return (
          <span
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#ede9fe',
              color: '#6d28d9',
              border: '1px solid #ddd6fe',
            }}
          >
            📦 En préparation
          </span>
        );
      case 'LIVRE':
      case 'RECU':
        return (
          <span
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#dcfce7',
              color: '#15803d',
              border: '1px solid #bbf7d0',
            }}
          >
            🚚 Prête / Reçue
          </span>
        );
      case 'SOLDE':
        return (
          <span
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#dcfce7',
              color: '#166534',
              border: '1px solid #86efac',
            }}
          >
            ✅ Soldée & Payée
          </span>
        );
      case 'ANNULE':
        return (
          <span
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#fee2e2',
              color: '#991b1b',
              border: '1px solid #fecaca',
            }}
          >
            ❌ Annulée
          </span>
        );
      default:
        return <span className="badge badge-secondary">{statut}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Entête Dashboard Gestionnaire de Commandes ───────────────── */}
      <div
        className="glass-card"
        style={{
          padding: '1.5rem',
          background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.08) 0%, rgba(99, 102, 241, 0.06) 100%)',
          border: '1px solid #fed7aa',
          borderRadius: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #f97316 0%, #6366f1 100%)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                boxShadow: '0 8px 16px rgba(249, 115, 22, 0.25)',
              }}
            >
              📑
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: '#1e293b' }}>
                  Pilotage & Gestionnaire des Commandes
                </h1>
                <span
                  style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    background: '#fff7ed',
                    color: '#c2410c',
                    border: '1px solid #fed7aa',
                  }}
                >
                  Poste Opérationnel
                </span>
              </div>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                Suivi du cycle de vie complet des commandes, validation, préparation en dépôt et encaissement mobile.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/commandes')}
              className="btn btn-primary btn-sm"
              style={{ fontWeight: 700 }}
            >
              ➕ Nouvelle Commande
            </button>
            <button
              onClick={() => refetch()}
              className="btn btn-secondary btn-sm"
            >
              🔄 Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* ── Cartes KPIs ──────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '0.9rem' }}>
        <StatCard
          label="Total Commandes"
          title="Total Commandes"
          value={totalCommandes}
          icon="📑"
          subtitle="Toutes catégories"
          variant="primary"
        />

        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: enAttente > 0 ? '#fffbeb' : '#ffffff',
            border: enAttente > 0 ? '2px solid #f59e0b' : '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#92400e' }}>
              En Attente de Validation
            </span>
            <span style={{ fontSize: '1.25rem' }}>⏳</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#d97706', margin: '0.35rem 0' }}>
            {enAttente}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#b45309', fontWeight: 600 }}>
            {enAttente > 0 ? '⚠️ Traitement prioritaire' : '✅ Aucune commande en attente'}
          </span>
        </div>

        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#6d28d9' }}>
              En Cours de Préparation
            </span>
            <span style={{ fontSize: '1.25rem' }}>📦</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#7c3aed', margin: '0.35rem 0' }}>
            {enPreparation}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#8b5cf6' }}>
            Réservées dans les dépôts
          </span>
        </div>

        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#166534' }}>
              Livrées & Soldées
            </span>
            <span style={{ fontSize: '1.25rem' }}>✅</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#15803d', margin: '0.35rem 0' }}>
            {livreesSoldes}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#16a34a' }}>
            Commandes clôturées
          </span>
        </div>

        <StatCard
          title="Montant Total Commandes"
          value={formatCFA(montantTotalGlobal)}
          icon="💰"
          subtitle="Valorisation globale"
          color="success"
        />
      </div>

      {/* ── Bannière d'Alerte Commandes en Attente ──────────────────── */}
      {enAttente > 0 && (
        <div
          style={{
            padding: '1rem 1.25rem',
            background: '#fffbeb',
            border: '2px solid #fcd34d',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🔔</span>
            <div>
              <div style={{ fontWeight: 800, color: '#92400e', fontSize: '0.9375rem' }}>
                {enAttente} commande(s) en attente de votre validation !
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#b45309' }}>
                Vérifiez la disponibilité en stock dans les dépôts et passez la commande en préparation.
              </div>
            </div>
          </div>
          <button
            onClick={() => setFilterStatut('EN_ATTENTE')}
            className="btn btn-sm"
            style={{ background: '#d97706', color: '#fff', border: 'none', fontWeight: 700 }}
          >
            Traiter les commandes en attente →
          </button>
        </div>
      )}

      {/* ── Tableau de Gestion des Commandes ─────────────────────────── */}
      <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '16px' }}>
        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${filterStatut === 'TOUS' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatut('TOUS')}
            >
              Toutes ({totalCommandes})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterStatut === 'EN_ATTENTE' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatut('EN_ATTENTE')}
              style={{
                borderColor: enAttente > 0 ? '#f59e0b' : undefined,
                background: filterStatut === 'EN_ATTENTE' ? (enAttente > 0 ? '#d97706' : undefined) : undefined,
                color: filterStatut === 'EN_ATTENTE' ? '#fff' : (enAttente > 0 ? '#b45309' : undefined),
                fontWeight: enAttente > 0 ? 700 : 500,
              }}
            >
              ⏳ En Attente ({enAttente})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterStatut === 'EN_PREPARATION' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatut('EN_PREPARATION')}
            >
              📦 En Préparation ({enPreparation})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterStatut === 'LIVRE_SOLDE' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatut('LIVRE_SOLDE')}
            >
              ✅ Prêtes & Soldées ({livreesSoldes})
            </button>
          </div>

          <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>
            Affichage de <strong>{filteredCommandes.length}</strong> commande(s)
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Réf. Commande</th>
                <th>Date</th>
                <th>Destinataire / Tiers</th>
                <th>Articles</th>
                <th style={{ textAlign: 'right' }}>Montant Total</th>
                <th style={{ textAlign: 'center' }}>Statut Traitement</th>
                <th style={{ textAlign: 'center' }}>Paiement Wave/OM</th>
                <th style={{ textAlign: 'center' }}>Action Gestionnaire</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>
                    Chargement des commandes...
                  </td>
                </tr>
              ) : filteredCommandes.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                    Aucune commande trouvée pour ce statut.
                  </td>
                </tr>
              ) : (
                filteredCommandes.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 800, color: '#1e293b' }}>
                      {c.reference}
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>
                      {new Date(c.dateCommande || c.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{c.fournisseur?.nom || 'Client Partenaire'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {c.fournisseur?.telephone || '+221 77 ...'}
                      </div>
                    </td>
                    <td>
                      {c.lignes && c.lignes.length > 0 ? (
                        <div style={{ fontSize: '0.8125rem' }}>
                          <span style={{ fontWeight: 600 }}>{c.lignes.length} réf(s)</span>
                          <span style={{ color: '#64748b' }}> ({c.lignes[0]?.produit?.nom || 'Article'}...)</span>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Non spécifié</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#059669' }}>
                      {formatCFA(c.montantTotal)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {getStatutBadge(c.statut)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {c.paiement?.statut === 'PAYE' ? (
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#15803d' }}>
                          ✅ Payé ({c.paiement.waveRef || 'Wave'})
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ fontSize: '0.75rem', color: '#0284c7', fontWeight: 600 }}
                          onClick={() =>
                            setPaymentModal({
                              isOpen: true,
                              commandeId: c.id,
                              reference: c.reference,
                              montant: c.montantTotal,
                            })
                          }
                        >
                          📱 Encaisser Wave/OM
                        </button>
                      )}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.3rem 0.6rem' }}
                          onClick={() => setSelectedCommande(c)}
                        >
                          ⚙️ Traiter
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.5rem' }}
                          onClick={() => navigate(`/commandes/${c.id}`)}
                          title="Voir détail complet"
                        >
                          👁️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal Traitement & Avancement de la Commande ─────────────── */}
      {selectedCommande && (
        <Modal
          isOpen={!!selectedCommande}
          onClose={() => setSelectedCommande(null)}
          title={`⚙️ Traitement Commande : ${selectedCommande.reference}`}
          size="lg"
        >
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1rem',
                padding: '1rem',
                background: '#f8fafc',
                borderRadius: '10px',
                marginBottom: '1.25rem',
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Destinataire / Tiers</span>
                <div style={{ fontWeight: 700 }}>{selectedCommande.fournisseur?.nom}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Montant Total</span>
                <div style={{ fontWeight: 800, color: '#059669', fontSize: '1.125rem' }}>
                  {formatCFA(selectedCommande.montantTotal)}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Statut Actuel</span>
                <div style={{ marginTop: '0.2rem' }}>{getStatutBadge(selectedCommande.statut)}</div>
              </div>
            </div>

            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Articles de la commande :
            </h3>
            <div style={{ marginBottom: '1.25rem' }}>
              {selectedCommande.lignes?.map((l, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.75rem',
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    marginBottom: '0.35rem',
                    fontSize: '0.875rem',
                  }}
                >
                  <div>
                    <strong>{l.quantite}x</strong> {l.produit?.nom || 'Article'}
                  </div>
                  <div style={{ fontWeight: 700, color: '#059669' }}>
                    {formatCFA(l.sousTotal)}
                  </div>
                </div>
              ))}
            </div>

            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Action du Gestionnaire de Commandes :
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              {(selectedCommande.statut === 'BROUILLON' || selectedCommande.statut === 'EN_ATTENTE') && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    updateStatutMutation.mutate({ id: selectedCommande.id, statut: StatutCommande.VALIDE })
                  }
                  disabled={updateStatutMutation.isPending}
                >
                  ✅ Valider la Commande
                </button>
              )}

              {selectedCommande.statut === 'VALIDE' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ background: '#7c3aed', borderColor: '#7c3aed' }}
                  onClick={() =>
                    updateStatutMutation.mutate({
                      id: selectedCommande.id,
                      statut: 'EN_PREPARATION' as StatutCommande,
                    })
                  }
                  disabled={updateStatutMutation.isPending}
                >
                  📦 Lancer la Préparation en Dépôt
                </button>
              )}

              {selectedCommande.statut === 'EN_PREPARATION' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ background: '#0284c7', borderColor: '#0284c7' }}
                  onClick={() =>
                    updateStatutMutation.mutate({
                      id: selectedCommande.id,
                      statut: StatutCommande.RECU,
                    })
                  }
                  disabled={updateStatutMutation.isPending}
                >
                  🚚 Marquer Prête / Livrée
                </button>
              )}

              {selectedCommande.statut !== 'SOLDE' && selectedCommande.statut !== 'ANNULE' && (
                <button
                  type="button"
                  className="btn"
                  style={{ background: '#15803d', color: '#fff', border: 'none', fontWeight: 700 }}
                  onClick={() =>
                    updateStatutMutation.mutate({
                      id: selectedCommande.id,
                      statut: StatutCommande.SOLDE,
                    })
                  }
                  disabled={updateStatutMutation.isPending}
                >
                  💰 Marquer Soldée & Payée
                </button>
              )}

              {selectedCommande.statut !== 'SOLDE' && selectedCommande.statut !== 'ANNULE' && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ color: '#dc2626', borderColor: '#fca5a5' }}
                  onClick={() => {
                    if (window.confirm('Voulez-vous vraiment annuler cette commande ?')) {
                      updateStatutMutation.mutate({
                        id: selectedCommande.id,
                        statut: 'ANNULE' as StatutCommande,
                      });
                    }
                  }}
                  disabled={updateStatutMutation.isPending}
                >
                  ❌ Annuler la Commande
                </button>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedCommande(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Modal Simulation Paiement Wave / Orange Money ─────────────── */}
      {paymentModal.isOpen && (
        <WaveModal
          isOpen={paymentModal.isOpen}
          onClose={() => setPaymentModal({ ...paymentModal, isOpen: false })}
          commandeId={paymentModal.commandeId}
          reference={paymentModal.reference}
          montant={paymentModal.montant}
          onPaymentSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['commandes-gestionnaire'] });
            toast.success('Paiement enregistré avec succès !');
          }}
        />
      )}
    </div>
  );
};

export default CommandesDashboard;