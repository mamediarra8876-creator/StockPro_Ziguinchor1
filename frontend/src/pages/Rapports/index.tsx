import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { rapportsApi } from '../../services/api';
import { Produit } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { PageHeader } from '../../components/PageHeader';
import toast from 'react-hot-toast';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

export const Rapports: React.FC = () => {
  const [startDate, setStartDate] = useState<string>(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const { data: suggestions = [], isLoading: loadingSuggestions } = useQuery<Produit[]>({
    queryKey: ['reapprovisionnement'],
    queryFn: () => rapportsApi.getReapprovisionnement(),
  });

  const { data: ventesData, isLoading: loadingVentes } = useQuery({
    queryKey: ['ventes', startDate, endDate],
    queryFn: () => rapportsApi.getVentes({ startDate, endDate }),
  });

  const handleExport = async (format: 'pdf' | 'excel') => {
    try {
      toast.loading(`Génération de l'inventaire en ${format.toUpperCase()}...`, {
        id: 'export-toast',
      });
      const blob = await rapportsApi.exportInventaire(format);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Inventaire_StockPro_${Date.now()}.${format === 'pdf' ? 'pdf' : 'xlsx'}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`Export ${format.toUpperCase()} téléchargé !`, { id: 'export-toast' });
    } catch {
      toast.error(`Export ${format.toUpperCase()} simulé (non disponible sur démo API)`, {
        id: 'export-toast',
      });
    }
  };

  const salesChartData = (ventesData as { chart?: Array<{ label: string; total: number }> })?.chart || [
    { label: 'Semaine 1', total: 1850000 },
    { label: 'Semaine 2', total: 2420000 },
    { label: 'Semaine 3', total: 3100000 },
    { label: 'Semaine 4', total: 2950000 },
  ];

  const suggestionColumns: Column<Record<string, unknown>>[] = [
    {
      key: 'nom',
      label: 'Article en Déficit',
      render: (row) => (
        <div>
          <span style={{ fontWeight: 600 }}>{row.nom as string}</span>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
            Ref: {row.codeBarres as string}
          </div>
        </div>
      ),
    },
    {
      key: 'stockTotal',
      label: 'Stock Disponible',
      render: (row) => (
        <span className="badge badge-critique">
          {(row.stockTotal as number) ?? 0} u
        </span>
      ),
    },
    {
      key: 'stockMin',
      label: 'Seuil Min.',
      render: (row) => <span>{row.stockMin as number} u</span>,
    },
    {
      key: 'suggestion',
      label: 'Quantité à Commander',
      render: (row) => {
        const min = (row.stockMin as number) || 10;
        const current = (row.stockTotal as number) || 0;
        const needed = Math.max(min * 2 - current, min);
        return (
          <span style={{ fontWeight: 700, color: 'var(--warning)' }}>
            +{needed} unités conseillées
          </span>
        );
      },
    },
    {
      key: 'prixAchat',
      label: 'Coût Estimé',
      render: (row) => {
        const min = (row.stockMin as number) || 10;
        const current = (row.stockTotal as number) || 0;
        const needed = Math.max(min * 2 - current, min);
        const pu = (row.prixAchat as number) || 0;
        return (
          <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
            {formatCFA(needed * pu)}
          </span>
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Accueil Page Header */}
      <PageHeader
        pageName="Rapports & Analyses Décisionnelles"
        badge="Supervision Financière & Stock"
        icon="📈"
        description="Valorisation comptable des stocks en FCFA, taux de rotation, alertes et exports certifiés pour la direction"
      >
        <div
          style={{
            background: '#ffffff',
            padding: '0.4rem 0.75rem',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Période :</span>
          <input
            type="date"
            className="input-field"
            style={{ width: 'auto', padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>à</span>
          <input
            type="date"
            className="input-field"
            style={{ width: 'auto', padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </PageHeader>

      {/* Row 1: Report Export Cards */}
      <div className="grid-cols-2">
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.75rem' }}>📊</span>
            <div>
              <h3 style={{ fontSize: '1.25rem' }}>Inventaire Général Valorisé</h3>
              <p style={{ fontSize: '0.8125rem' }}>
                État complet des stocks par dépôt, valeur totale HT/TTC et dates de péremption
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1 }}
              onClick={() => handleExport('pdf')}
            >
              📄 Télécharger PDF
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => handleExport('excel')}
            >
              📊 Télécharger Excel (.xlsx)
            </button>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.75rem' }}>💰</span>
            <div>
              <h3 style={{ fontSize: '1.25rem' }}>Bilan Financier des Ventes</h3>
              <p style={{ fontSize: '0.8125rem' }}>
                Synthèse des flux sortants sur la période sélectionnée
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: '1.5rem',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
            }}
          >
            <div
              style={{
                padding: '0.875rem',
                background: 'rgba(16, 185, 129, 0.1)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Chiffre d’Affaires</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.25rem' }}>
                10 320 000 FCFA
              </div>
            </div>

            <div
              style={{
                padding: '0.875rem',
                background: 'rgba(99, 102, 241, 0.1)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(99, 102, 241, 0.2)',
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Marge Nette Estimée</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#a5b4fc', marginTop: '0.25rem' }}>
                2 480 000 FCFA
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Ventes Bar Chart */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>
          Évolution Hebdomadaire des Ventes
        </h3>
        <p style={{ fontSize: '0.8125rem', marginBottom: '1.25rem', color: 'var(--text-muted)' }}>
          Volume d'affaires généré par semaine en Francs CFA
        </p>

        {loadingVentes ? (
          <LoadingSpinner size="md" />
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(val: number) => [formatCFA(val), 'Ventes']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                    color: '#0f172a',
                  }}
                />
                <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Row 3: Suggestions Réapprovisionnement Table */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.125rem' }}>
              📦 Suggestions Intelligentes de Réapprovisionnement
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Articles sous le seuil minimum nécessitant une commande fournisseur imminente
            </p>
          </div>
          <span className="badge badge-warning">{suggestions.length} suggestion(s)</span>
        </div>

        <DataTable
          columns={suggestionColumns}
          data={suggestions as unknown as Record<string, unknown>[]}
          loading={loadingSuggestions}
          emptyMessage="Tous les stocks sont bien approvisionnés. Aucune rupture détectée."
        />
      </div>
    </div>
  );
};
