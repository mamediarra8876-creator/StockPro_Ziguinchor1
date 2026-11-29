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

export const Mouvements: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [typeFilter, setTypeFilter] = useState<string>('TOUS');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<TypeMouvement>(TypeMouvement.ENTREE);

  // Form states
  const [selectedProduitId, setSelectedProduitId] = useState('');
  const [selectedDepotId, setSelectedDepotId] = useState('');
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

  const resetForm = () => {
    setSelectedProduitId('');
    setSelectedDepotId('');
    setQuantite(1);
    setMotif('');
    setReferenceDoc('');
  };

  const openMovementModal = (mode: TypeMouvement) => {
    setModalMode(mode);
    resetForm();
    setIsModalOpen(true);
  };

  const entreeMutation = useMutation({
    mutationFn: (data: object) => mouvementsApi.entree(data),
    onSuccess: () => {
      toast.success('Entrée de stock enregistrée avec succès !');
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: () => toast.error("Erreur lors de l'enregistréement de l'entrée."),
  });

  const sortieMutation = useMutation({
    mutationFn: (data: object) => mouvementsApi.sortie(data),
    onSuccess: () => {
      toast.success('Sortie de stock enregistrée avec succès !');
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: () => toast.error('Erreur lors de la déclaration de sortie.'),
  });

  const ajustementMutation = useMutation({
    mutationFn: (data: object) => mouvementsApi.ajustement(data),
    onSuccess: () => {
      toast.success("Régularisation d'inventaire validée !");
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: () => toast.error("Erreur lors de l'ajustement du stock."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduitId) {
      toast.error('Veuillez sélectionner un article');
      return;
    }
    if (!selectedDepotId) {
      toast.error('Veuillez sélectionner le dépôt concerné');
      return;
    }
    if (quantite <= 0) {
      toast.error('La quantité doit être supérieure à zéro');
      return;
    }

    const payload = {
      produitId: selectedProduitId,
      depotId: selectedDepotId,
      quantite: Number(quantite),
      motif: motif || `${modalMode} de stock`,
      referenceDoc,
    };

    if (modalMode === TypeMouvement.ENTREE) {
      entreeMutation.mutate(payload);
    } else if (modalMode === TypeMouvement.SORTIE) {
      sortieMutation.mutate(payload);
    } else if (modalMode === TypeMouvement.AJUSTEMENT) {
      ajustementMutation.mutate(payload);
    }
  };

  const isSubmitting =
    entreeMutation.isPending || sortieMutation.isPending || ajustementMutation.isPending;

  // Filtered movements
  const filteredMouvements = mouvements.filter((m) => {
    const matchesType = typeFilter === 'TOUS' || m.type === typeFilter;
    const matchesSearch =
      !searchTerm ||
      (m.produit?.nom && m.produit.nom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.motif && m.motif.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.referenceDoc && m.referenceDoc.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesType && matchesSearch;
  });

  // Calculate statistics
  const countEntrees = mouvements.filter((m) => m.type === TypeMouvement.ENTREE).length;
  const countSorties = mouvements.filter((m) => m.type === TypeMouvement.SORTIE).length;
  const countAjustements = mouvements.filter((m) => m.type === TypeMouvement.AJUSTEMENT).length;
  const countTransferts = mouvements.filter((m) => m.type === TypeMouvement.TRANSFERT).length;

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
      key: 'type',
      label: 'Type Flux',
      render: (row) => {
        const type = row.type as TypeMouvement;
        const config = {
          [TypeMouvement.ENTREE]: { bg: '#dcfce7', text: '#15803d', icon: '📥', label: 'ENTRÉE' },
          [TypeMouvement.SORTIE]: { bg: '#fee2e2', text: '#b91c1c', icon: '📤', label: 'SORTIE' },
          [TypeMouvement.AJUSTEMENT]: { bg: '#fef3c7', text: '#b45309', icon: '↻', label: 'AJUSTEMENT' },
          [TypeMouvement.TRANSFERT]: { bg: '#e0e7ff', text: '#4338ca', icon: '⇄', label: 'TRANSFERT' },
        }[type] || { bg: '#f1f5f9', text: '#475569', icon: '•', label: type };

        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.25rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: config.bg,
              color: config.text,
            }}
          >
            <span>{config.icon}</span>
            <span>{config.label}</span>
          </span>
        );
      },
    },
    {
      key: 'produit',
      label: 'Article / Quincaillerie',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0f172a' }}>{row.produit?.nom ?? row.produitId}</div>
          {row.produit?.codeBarres && (
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontFamily: 'monospace' }}>
              Ref: {row.produit.codeBarres}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'quantite',
      label: 'Quantité',
      render: (row) => {
        const isSortie = row.type === TypeMouvement.SORTIE;
        const isTransfert = row.type === TypeMouvement.TRANSFERT;
        const prefix = isSortie ? '-' : isTransfert ? '' : '+';
        const color = isSortie ? '#dc2626' : isTransfert ? '#4f46e5' : '#16a34a';

        return (
          <span style={{ fontWeight: 700, fontSize: '0.9rem', color }}>
            {prefix}{row.quantite} {row.quantite > 1 ? 'unités' : 'unité'}
          </span>
        );
      },
    },
    {
      key: 'motif',
      label: 'Motif & Document',
      render: (row) => (
        <div>
          <div style={{ color: '#334155', fontWeight: 500 }}>{row.motif || 'Mouvement standard'}</div>
          {row.referenceDoc && (
            <div style={{ fontSize: '0.75rem', color: '#6366f1', fontWeight: 600 }}>
              Doc: {row.referenceDoc}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'utilisateur',
      label: 'Traçabilité (Auteur)',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.85rem' }}>👤</span>
          <span style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>
            {row.utilisateur?.prenom ? `${row.utilisateur.prenom} ${row.utilisateur.nom}` : user?.prenom ? `${user.prenom} ${user.nom}` : 'Aminata Diallo'}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <PageHeader
        pageName="Journal des Mouvements de Stock"
        badge="Traçabilité Complète (L3)"
        icon="🔄"
        description="Historique horodaté et inviolable de tous les flux de stock : réceptions fournisseurs, sorties de caisse, casse et régularisations."
      />

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #16a34a' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Total Réceptions / Entrées</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#16a34a', marginTop: '0.25rem' }}>
            {countEntrees}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Bons de livraison validés</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #dc2626' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Total Sorties & Ventes</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#dc2626', marginTop: '0.25rem' }}>
            {countSorties}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Ventes comptoir, casse, vol</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #d97706' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Ajustements d'inventaire</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#d97706', marginTop: '0.25rem' }}>
            {countAjustements}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Régularisations physiques</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #4f46e5' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Transferts Inter-Dépôts</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#4f46e5', marginTop: '0.25rem' }}>
            {countTransferts}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Mouvements entre sites</div>
        </div>
      </div>

      {/* Action toolbar */}
      <div
        className="glass-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Rechercher par article, motif ou n° document..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ maxWidth: '340px' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Filtrer:</span>
            <select
              className="form-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="TOUS">Tous les types</option>
              <option value="ENTREE">📥 Entrées uniquement</option>
              <option value="SORTIE">📤 Sorties uniquement</option>
              <option value="AJUSTEMENT">↻ Ajustements uniquement</option>
              <option value="TRANSFERT">⇄ Transferts inter-dépôts</option>
            </select>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ background: '#16a34a', borderColor: '#16a34a' }}
            onClick={() => openMovementModal(TypeMouvement.ENTREE)}
          >
            ➕ Réception / Entrée
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ color: '#dc2626', borderColor: '#fca5a5' }}
            onClick={() => openMovementModal(TypeMouvement.SORTIE)}
          >
            ➖ Sortie de Stock
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => openMovementModal(TypeMouvement.AJUSTEMENT)}
          >
            ↻ Régularisation
          </button>
        </div>
      </div>

      {/* Movement Table */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <DataTable<Mouvement>
          columns={columns}
          data={filteredMouvements}
          loading={loadingMouvements}
          emptyMessage="Aucun mouvement de stock enregistré avec ces critères."
        />
      </div>

      {/* Movement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalMode === TypeMouvement.ENTREE
            ? '📥 Déclarer une Entrée de Stock (Réception)'
            : modalMode === TypeMouvement.SORTIE
            ? '📤 Déclarer une Sortie de Stock'
            : '↻ Ajustement / Régularisation d’Inventaire'
        }
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Article / Produit de Quincaillerie *</label>
            <select
              className="form-select"
              value={selectedProduitId}
              onChange={(e) => setSelectedProduitId(e.target.value)}
              required
            >
              <option value="">Sélectionner un article...</option>
              {produits.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom} {p.codeBarres ? `(${p.codeBarres})` : ''} — Stock total: {p.stockTotal ?? 0} u
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Dépôt concerné à Ziguinchor *</label>
            <select
              className="form-select"
              value={selectedDepotId}
              onChange={(e) => setSelectedDepotId(e.target.value)}
              required
            >
              <option value="">Sélectionner un dépôt...</option>
              {depots.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nom} ({d.localisation || d.type})
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Quantité *</label>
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
              <label className="form-label">N° Bon / Pièce justificative</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: BL-2026-089, FA-9921"
                value={referenceDoc}
                onChange={(e) => setReferenceDoc(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Motif de l'opération *</label>
            <input
              type="text"
              className="form-input"
              placeholder={
                modalMode === TypeMouvement.ENTREE
                  ? 'Ex: Réception livraison ciment Sococim'
                  : modalMode === TypeMouvement.SORTIE
                  ? 'Ex: Vente comptoir chantier Escale / Casse'
                  : "Ex: Écart constaté lors de l'inventaire mensuel"
              }
              value={motif}
              onChange={(e) => setMotif(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <LoadingSpinner size="sm" text="Validation..." /> : 'Confirmer le Mouvement'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Mouvements;
