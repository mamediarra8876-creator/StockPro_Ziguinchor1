import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { produitsApi, depotsApi, mouvementsApi } from '../../services/api';
import { Produit, Depot, Mouvement, TypeMouvement } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { Modal } from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

export const Transferts: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [selectedProduitId, setSelectedProduitId] = useState('');
  const [depotSourceId, setDepotSourceId] = useState('');
  const [depotDestId, setDepotDestId] = useState('');
  const [quantite, setQuantite] = useState<number>(1);
  const [motif, setMotif] = useState('');
  const [referenceDoc, setReferenceDoc] = useState('');

  const { data: produitsData, isLoading: loadingProduits } = useQuery({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getAll(),
  });
  const produits: Produit[] = produitsData?.data ?? [];

  const { data: depots = [], isLoading: loadingDepots } = useQuery<Depot[]>({
    queryKey: ['depots'],
    queryFn: async () => {
      const res = await depotsApi.getAll();
      return res.data;
    },
  });

  const { data: mouvementsData, isLoading: loadingMouvements } = useQuery({
    queryKey: ['mouvements'],
    queryFn: () => mouvementsApi.getAll(),
  });
  const mouvements: Mouvement[] = mouvementsData?.data ?? [];

  // Filter only transfer movements
  const transfertsList = mouvements.filter((m) => m.type === TypeMouvement.TRANSFERT);

  const resetForm = () => {
    setSelectedProduitId('');
    setDepotSourceId('');
    setDepotDestId('');
    setQuantite(1);
    setMotif('');
    setReferenceDoc('');
  };

  const transfertMutation = useMutation({
    mutationFn: (data: object) => mouvementsApi.transfert(data),
    onSuccess: () => {
      toast.success('Transfert inter-dépôts validé avec succès !');
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: () => toast.error('Erreur lors du transfert entre les dépôts.'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduitId) {
      toast.error('Veuillez sélectionner un article');
      return;
    }
    if (!depotSourceId || !depotDestId) {
      toast.error('Veuillez sélectionner le dépôt source et le dépôt de destination');
      return;
    }
    if (depotSourceId === depotDestId) {
      toast.error('Le dépôt source et le dépôt destination doivent être distincts');
      return;
    }
    if (quantite <= 0) {
      toast.error('La quantité transférée doit être supérieure à 0');
      return;
    }

    transfertMutation.mutate({
      produitId: selectedProduitId,
      depotDepartId: depotSourceId,
      depotArriveeId: depotDestId,
      quantite: Number(quantite),
      motif: motif || 'Transfert inter-sites Ziguinchor',
      referenceDoc: referenceDoc || `TRF-${Date.now().toString().slice(-6)}`,
    });
  };

  const filteredTransferts = transfertsList.filter((t) => {
    return (
      !searchTerm ||
      (t.produit?.nom && t.produit.nom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.motif && t.motif.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.referenceDoc && t.referenceDoc.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  const columns: Column<Mouvement>[] = [
    {
      key: 'createdAt',
      label: 'Date & Heure',
      sortable: true,
      render: (row) => {
        try {
          return (
            <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: 500 }}>
              {new Date(row.createdAt).toLocaleString('fr-FR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          );
        } catch {
          return <span>{row.createdAt ?? '—'}</span>;
        }
      },
    },
    {
      key: 'referenceDoc',
      label: 'N° Bordereau',
      render: (row) => (
        <span
          style={{
            fontFamily: 'monospace',
            fontWeight: 700,
            color: '#4f46e5',
            backgroundColor: '#eef2ff',
            padding: '0.2rem 0.5rem',
            borderRadius: '6px',
            fontSize: '0.8rem',
          }}
        >
          {row.referenceDoc || 'TRF-AUTO'}
        </span>
      ),
    },
    {
      key: 'produit',
      label: 'Article transféré',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0f172a' }}>{row.produit?.nom ?? row.produitId}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
            Réf: {row.produit?.codeBarres ?? 'N/A'}
          </div>
        </div>
      ),
    },
    {
      key: 'quantite',
      label: 'Quantité',
      render: (row) => (
        <span style={{ fontWeight: 700, color: '#4f46e5', fontSize: '0.95rem' }}>
          ⇄ {row.quantite} {row.quantite > 1 ? 'unités' : 'unité'}
        </span>
      ),
    },
    {
      key: 'trajet',
      label: 'Trajet Inter-Sites',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
          <span style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>
            🏪 {row.depotDepart?.nom || 'Magasin Escale'}
          </span>
          <span style={{ color: '#6366f1', fontWeight: 700 }}>➔</span>
          <span style={{ background: '#ecfdf5', color: '#065f46', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>
            🏢 {row.depotArrivee?.nom || 'Entrepôt Boutout'}
          </span>
        </div>
      ),
    },
    {
      key: 'motif',
      label: 'Motif',
      render: (row) => <span style={{ color: '#475569', fontSize: '0.85rem' }}>{row.motif || 'Réapprovisionnement'}</span>,
    },
    {
      key: 'statut',
      label: 'Statut',
      render: () => (
        <span
          style={{
            background: '#dcfce7',
            color: '#15803d',
            padding: '0.2rem 0.6rem',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}
        >
          ✓ Effectué
        </span>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <PageHeader
        pageName="Transferts Inter-Dépôts"
        badge="Multi-Dépôts Ziguinchor"
        icon="⇄"
        description="Gestion et régularisation des transferts de marchandises entre les sites : Magasin Principal Escale, Entrepôt Gros Boutout et Dépôt Tilène."
      />

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #4f46e5' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Total Transferts Réalisés</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#4f46e5', marginTop: '0.25rem' }}>
            {transfertsList.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Flux inter-sites tracés</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #0284c7' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Site Source Principal</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
            Magasin Escale (Centre)
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>68% des envois</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #16a34a' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Site Réceptionnaire</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
            Entrepôt Boutout (Zone Ind.)
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Stocks de gros & réserve</div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div
        className="glass-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <input
          type="text"
          className="form-input"
          placeholder="🔍 Rechercher un transfert par article, motif ou n°..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ maxWidth: '340px' }}
        />

        <button
          type="button"
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
        >
          <span>⇄</span> Nouveau Transfert Inter-Dépôts
        </button>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <DataTable<Mouvement>
          columns={columns}
          data={filteredTransferts}
          loading={loadingMouvements}
          emptyMessage="Aucun transfert inter-dépôts enregistré pour le moment."
        />
      </div>

      {/* Transfer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="⇄ Émettre un Transfert Inter-Dépôts"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Article / Quincaillerie à transférer *</label>
            <select
              className="form-select"
              value={selectedProduitId}
              onChange={(e) => setSelectedProduitId(e.target.value)}
              required
            >
              <option value="">Sélectionner un produit...</option>
              {produits.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom} {p.codeBarres ? `(${p.codeBarres})` : ''} — Stock total: {p.stockTotal ?? 0} u
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Dépôt Expéditeur (Départ) *</label>
              <select
                className="form-select"
                value={depotSourceId}
                onChange={(e) => setDepotSourceId(e.target.value)}
                required
              >
                <option value="">Sélectionner source...</option>
                {depots.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nom} ({d.localisation || d.type})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Dépôt Destinataire (Arrivée) *</label>
              <select
                className="form-select"
                value={depotDestId}
                onChange={(e) => setDepotDestId(e.target.value)}
                required
              >
                <option value="">Sélectionner destination...</option>
                {depots.map((d) => (
                  <option key={d.id} value={d.id} disabled={d.id === depotSourceId}>
                    {d.nom} ({d.localisation || d.type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Quantité à transférer *</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={quantite}
                onChange={(e) => setQuantite(Math.max(1, parseInt(e.target.value) || 1))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">N° Bordereau de Transfert</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: BT-ZIG-2026-01"
                value={referenceDoc}
                onChange={(e) => setReferenceDoc(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Motif du transfert</label>
            <input
              type="text"
              className="form-input"
              placeholder="Ex: Réapprovisionnement urgent pour vente comptoir"
              value={motif}
              onChange={(e) => setMotif(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={transfertMutation.isPending}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={transfertMutation.isPending}>
              {transfertMutation.isPending ? <LoadingSpinner size="sm" text="Validation..." /> : 'Confirmer le Transfert'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Transferts;
