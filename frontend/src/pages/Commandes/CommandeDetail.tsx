import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { commandesApi } from '../../services/api';
import { BonCommande, StatutCommande } from '../../types';
import { WaveModal } from '../../components/WaveModal';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

const STATUT_SEQUENCE: Record<StatutCommande, StatutCommande | null> = {
  BROUILLON: 'VALIDE',
  VALIDE: 'RECU',
  RECU: 'SOLDE',
  SOLDE: null,
  ANNULE: null,
};

export const CommandeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isWaveModalOpen, setIsWaveModalOpen] = useState(false);

  const { data: commande, isLoading, isError } = useQuery<BonCommande>({
    queryKey: ['commande', id],
    queryFn: () => commandesApi.getCommande(id!),
    enabled: !!id,
  });

  const updateStatutMutation = useMutation({
    mutationFn: (newStatut: StatutCommande) =>
      commandesApi.updateCommandeStatut(id!, newStatut),
    onSuccess: (updated) => {
      toast.success(`Statut mis à jour : ${updated.statut}`);
      queryClient.invalidateQueries({ queryKey: ['commande', id] });
      queryClient.invalidateQueries({ queryKey: ['commandes'] });
    },
    onError: () => toast.error('Erreur lors du changement de statut'),
  });

  const handleDownloadPDF = async () => {
    if (!id || !commande) return;
    try {
      toast.loading('Téléchargement du bon PDF...', { id: 'pdf-toast' });
      const blob = await commandesApi.downloadCommandePDF(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Bon_Commande_${commande.reference}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Téléchargement terminé !', { id: 'pdf-toast' });
    } catch {
      toast.error('Génération du PDF indisponible (simulation démo)', { id: 'pdf-toast' });
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullPage text="Chargement du bon de commande..." />;
  }

  if (isError || !commande) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Bon de commande introuvable</h2>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ marginTop: '1rem' }}
          onClick={() => navigate('/commandes')}
        >
          ← Retour à la liste
        </button>
      </div>
    );
  }

  const nextStatut = STATUT_SEQUENCE[commande.statut];
  const isPayable = commande.statut !== 'BROUILLON' && commande.statut !== 'ANNULE';
  const paymentStatus = commande.paiement?.statut || 'EN_ATTENTE';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header bar with Back button and Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/commandes')}
          >
            ← Retour
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
                Bon n° {commande.reference}
              </h1>
              <span className={`badge badge-${commande.statut.toLowerCase()}`}>
                {commande.statut}
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Émis le {commande.date}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleDownloadPDF}
          >
            📄 Télécharger PDF
          </button>
          {nextStatut && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => updateStatutMutation.mutate(nextStatut)}
              disabled={updateStatutMutation.isPending}
            >
              ⏩ Avancer vers {nextStatut}
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Details + Payment */}
      <div className="grid-cols-3">
        {/* Fournisseur Card */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Partenaire Fournisseur
          </h3>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            {commande.fournisseur?.nom || 'Fournisseur Inconnu'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            <div>📞 {commande.fournisseur?.telephone || '-'}</div>
            <div>✉️ {commande.fournisseur?.email || '-'}</div>
            <div>📍 {commande.fournisseur?.ville || 'Ziguinchor'}</div>
          </div>
        </div>

        {/* Workflow Progression */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Workflow de Validation
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(['BROUILLON', 'VALIDE', 'RECU', 'SOLDE'] as const).map((step, idx) => {
              const currentStepIdx = ['BROUILLON', 'VALIDE', 'RECU', 'SOLDE'].indexOf(commande.statut);
              const isPassed = currentStepIdx >= idx;
              const isCurrent = commande.statut === step;

              return (
                <div
                  key={step}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    color: isCurrent ? 'var(--primary)' : isPassed ? 'var(--text)' : 'var(--text-dim)',
                    fontWeight: isCurrent ? 700 : 500,
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: isCurrent ? 'var(--primary)' : isPassed ? 'var(--surface2)' : 'rgba(255,255,255,0.05)',
                      color: isCurrent ? '#ffffff' : 'inherit',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                    }}
                  >
                    {isPassed ? '✓' : idx + 1}
                  </span>
                  <span>{step}</span>
                  {isCurrent && <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>(Actuel)</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Summary */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
              Statut du Règlement
            </h3>
            <div style={{ marginBottom: '1rem' }}>
              <span
                className={`badge ${
                  paymentStatus === 'PAYE'
                    ? 'badge-solde'
                    : paymentStatus === 'LITIGE'
                    ? 'badge-critique'
                    : 'badge-warning'
                }`}
              >
                Paiement: {paymentStatus}
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Montant Total Net :</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.25rem' }}>
              {formatCFA(commande.montantTotal)}
            </div>
          </div>

          {isPayable && (
            <button
              type="button"
              className="btn wave-btn"
              style={{ marginTop: '1.25rem', width: '100%' }}
              onClick={() => setIsWaveModalOpen(true)}
            >
              🌊 Régler via Wave ({formatCFA(commande.montantTotal)})
            </button>
          )}
        </div>
      </div>

      {/* Articles Lines Table */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>
          Articles et Lignes de Commande
        </h3>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th style={{ textAlign: 'right' }}>Quantité</th>
                <th style={{ textAlign: 'right' }}>Prix Unitaire</th>
                <th style={{ textAlign: 'right' }}>Sous-Total</th>
              </tr>
            </thead>
            <tbody>
              {commande.lignes?.map((ligne, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600 }}>
                    {ligne.produit?.nom || `Article Réf. #${ligne.produitId}`}
                  </td>
                  <td style={{ textAlign: 'right' }}>{ligne.quantite} u</td>
                  <td style={{ textAlign: 'right' }}>{formatCFA(ligne.prixUnitaire)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--primary)' }}>
                    {formatCFA(ligne.sousTotal ?? ligne.quantite * ligne.prixUnitaire)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: 'rgba(15, 23, 42, 0.4)' }}>
                <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700, fontSize: '1rem' }}>
                  Total Général :
                </td>
                <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>
                  {formatCFA(commande.montantTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Wave Payment Modal */}
      <WaveModal
        isOpen={isWaveModalOpen}
        onClose={() => setIsWaveModalOpen(false)}
        commandeId={commande.id}
        referenceCommande={commande.reference}
        montant={commande.montantTotal}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['commande', id] });
        }}
      />
    </div>
  );
};
