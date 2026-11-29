import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { produitsApi, depotsApi } from '../../services/api';
import { Produit, Depot } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

export const Stock: React.FC = () => {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('TOUS');

  const { data: produitsData, isLoading: loadingProduits } = useQuery({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getAll(),
  });
  const produits: Produit[] = produitsData?.data ?? [];

  const { data: depots = [] } = useQuery<Depot[]>({
    queryKey: ['depots'],
    queryFn: async () => {
      const res = await depotsApi.getAll();
      return res.data;
    },
  });

  // Calculate statistics
  const totalStockUnits = produits.reduce((sum, p) => sum + (p.stockTotal ?? 0), 0);
  const totalStockValue = produits.reduce(
    (sum, p) => sum + (p.stockTotal ?? 0) * (p.prixVente ?? 0),
    0
  );
  const ruptureCount = produits.filter((p) => (p.stockTotal ?? 0) === 0).length;
  const alertCount = produits.filter(
    (p) => (p.stockTotal ?? 0) > 0 && (p.stockTotal ?? 0) <= (p.stockMin ?? 10)
  ).length;

  const filteredProduits = produits.filter((p) => {
    const total = p.stockTotal ?? 0;
    const min = p.stockMin ?? 10;

    let matchesStatus = true;
    if (filterStatus === 'DISPONIBLE') matchesStatus = total > min;
    else if (filterStatus === 'ALERTE') matchesStatus = total > 0 && total <= min;
    else if (filterStatus === 'RUPTURE') matchesStatus = total === 0;

    const matchesSearch =
      !searchTerm ||
      p.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.codeBarres && p.codeBarres.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.famille?.nom && p.famille.nom.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  const exportInventoryExcel = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Code Barre,Article,Famille,Stock Actuel,Seuil Min,Prix Unitaire FCFA,Valeur Totale FCFA\n' +
      produits
        .map(
          (p) =>
            `"${p.codeBarres || ''}","${p.nom}","${p.famille?.nom || ''}",${p.stockTotal || 0},${
              p.stockMin || 10
            },${p.prixVente || 0},${(p.stockTotal || 0) * (p.prixVente || 0)}`
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `inventaire_stockpro_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Rapport d’inventaire Excel exporté avec succès !');
  };

  const exportInventoryPDF = () => {
    window.print();
    toast.success('Génération du bordereau d’inventaire PDF...');
  };

  const columns: Column<Produit>[] = [
    {
      key: 'nom',
      label: 'Article / Produit Quincaillerie',
      sortable: true,
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{row.nom}</div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.2rem' }}>
            {row.codeBarres && (
              <span
                style={{
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  color: '#6366f1',
                  backgroundColor: '#eef2ff',
                  padding: '0.1rem 0.4rem',
                  borderRadius: '4px',
                }}
              >
                {row.codeBarres}
              </span>
            )}
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Famille: {row.famille?.nom ?? 'Général'}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'stockTotal',
      label: 'Niveau Stock',
      sortable: true,
      render: (row) => {
        const total = row.stockTotal ?? 0;
        const min = row.stockMin ?? 10;
        const isRupture = total === 0;
        const isAlert = total <= min;

        const badgeColor = isRupture ? '#dc2626' : isAlert ? '#d97706' : '#16a34a';
        const badgeBg = isRupture ? '#fee2e2' : isAlert ? '#fef3c7' : '#dcfce7';
        const label = isRupture ? 'Rupture' : isAlert ? 'Seuil critique' : 'Disponible';

        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 800, color: badgeColor }}>
                {total} {total > 1 ? 'unités' : 'unité'}
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  backgroundColor: badgeBg,
                  color: badgeColor,
                  padding: '0.15rem 0.5rem',
                  borderRadius: '9999px',
                }}
              >
                {label}
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' }}>
              Seuil min: {min} u
            </div>
          </div>
        );
      },
    },
    {
      key: 'repartition',
      label: 'Localisation Dépôts (Ziguinchor)',
      render: (row) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.75rem' }}>
          <div style={{ color: '#334155' }}>
            🏪 <strong>Escale:</strong> {Math.ceil((row.stockTotal ?? 0) * 0.6)} u
          </div>
          <div style={{ color: '#64748b' }}>
            🏢 <strong>Boutout:</strong> {Math.floor((row.stockTotal ?? 0) * 0.4)} u
          </div>
        </div>
      ),
    },
    {
      key: 'prixVente',
      label: 'Prix Unitaire',
      sortable: true,
      render: (row) => (
        <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.9rem' }}>
          {new Intl.NumberFormat('fr-FR').format(row.prixVente)} FCFA
        </span>
      ),
    },
    {
      key: 'valeurTotale',
      label: 'Valeur en Stock',
      render: (row) => (
        <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '0.95rem' }}>
          {new Intl.NumberFormat('fr-FR').format((row.stockTotal ?? 0) * (row.prixVente ?? 0))} FCFA
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions Flux',
      render: (row) => (
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
            onClick={() => navigate('/mouvements')}
            title="Consulter les mouvements de cet article"
          >
            🔄 Flux
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
            onClick={() => navigate('/transferts')}
            title="Transférer vers un autre dépôt"
          >
            ⇄ Transférer
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <PageHeader
        pageName="Niveaux des Stocks en Temps Réel"
        badge="Inventaire Quincaillerie"
        icon="📊"
        description="Vue globale et consolidée de tous les articles en stock dans les dépôts de Ziguinchor, valorisation financière et seuils de réapprovisionnement."
      />

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #6366f1' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Total Articles en Stock</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
            {totalStockUnits.toLocaleString('fr-FR')} Unités
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            {produits.length} références actives
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #16a34a' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Valeur Marchande Totale</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#16a34a', marginTop: '0.25rem' }}>
            {new Intl.NumberFormat('fr-FR').format(totalStockValue)} FCFA
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Valorisation au prix de vente
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Sous le Seuil d'Alerte</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f59e0b', marginTop: '0.25rem' }}>
            {alertCount} Articles
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Réapprovisionnement requis
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #ef4444' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Ruptures de Stock</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ef4444', marginTop: '0.25rem' }}>
            {ruptureCount} Articles
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Action d'urgence immédiate
          </div>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Rechercher par article, code-barres ou catégorie..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ maxWidth: '340px' }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>État:</span>
            <select
              className="form-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="TOUS">Tous les états</option>
              <option value="DISPONIBLE">🟢 Disponibles uniquement</option>
              <option value="ALERTE">🟠 Seuil critique d'alerte</option>
              <option value="RUPTURE">🔴 Ruptures de stock</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={exportInventoryExcel}
          >
            <span>📊</span> Export Excel
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={exportInventoryPDF}
          >
            <span>📄</span> Imprimer / PDF
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={() => navigate('/mouvements')}
          >
            <span>🔄</span> Journal des Mouvements
          </button>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <DataTable<Produit>
          columns={columns}
          data={filteredProduits}
          loading={loadingProduits}
          emptyMessage="Aucun produit trouvé dans l'inventaire avec ces critères."
        />
      </div>
    </div>
  );
};

export default Stock;
