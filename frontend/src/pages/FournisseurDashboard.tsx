import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { fournisseursApi } from '../services/api';
import { StatCard } from '../components/StatCard';
import { Modal } from '../components/Modal';
import { Fournisseur, ProduitFournisseur, BonCommande, Mouvement } from '../types';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

export const FournisseurDashboard: React.FC = () => {
  const { user } = useAuth();
  const [selectedFamille, setSelectedFamille] = useState<string>('TOUS');
  const [selectedStatus, setSelectedStatus] = useState<string>('TOUS');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'produits' | 'alertes' | 'commandes'>('produits');
  const [selectedProductHistory, setSelectedProductHistory] = useState<ProduitFournisseur | null>(null);

  // Fetch supplier products & stock summary
  const {
    data: supplierData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['fournisseur-mes-produits', user?.fournisseurId, selectedFamille, selectedStatus],
    queryFn: async () => {
      return await fournisseursApi.getMesProduits(user?.fournisseurId, {
        familleId: selectedFamille !== 'TOUS' ? selectedFamille : undefined,
        statut: selectedStatus !== 'TOUS' ? selectedStatus : undefined,
      });
    },
    refetchInterval: 30000,
  });

  // Fetch supplier purchase orders / restock history
  const { data: approData } = useQuery({
    queryKey: ['fournisseur-historique-appro', user?.fournisseurId],
    queryFn: async () => {
      return await fournisseursApi.getHistoriqueAppro(user?.fournisseurId);
    },
  });

  const fournisseur: Fournisseur | undefined = supplierData?.fournisseur || user?.fournisseur;
  const rawStats = supplierData?.stats || supplierData?.kpis || {};
  const kpis = {
    totalProduits: rawStats.totalProduits || 0,
    produitsRupture: rawStats.produitsRupture || 0,
    produitsCritiques: rawStats.produitsCritique || rawStats.produitsCritiques || 0,
    produitsDisponibles: rawStats.produitsDisponibles || 0,
    valeurStockTotal: rawStats.valeurStockEstimee || rawStats.valeurStockTotal || 0,
  };
  const produits: ProduitFournisseur[] = (supplierData?.produits || []).map((p: any) => ({
    ...p,
    statut: p.statutStock || p.statut || (p.stockTotal === 0 ? 'RUPTURE' : p.stockTotal <= p.stockMin ? 'CRITIQUE' : 'DISPONIBLE'),
  }));
  const alertes: ProduitFournisseur[] = produits.filter((p) => p.statut === 'RUPTURE' || p.statut === 'CRITIQUE');
  const commandes: BonCommande[] = approData?.commandes || [];

  // Filter products by local search term
  const filteredProduits = produits.filter((p) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      p.nom.toLowerCase().includes(term) ||
      (p.codeBarres && p.codeBarres.toLowerCase().includes(term)) ||
      (p.famille?.nom && p.famille.nom.toLowerCase().includes(term))
    );
  });

  // Distinct families for dropdown filter
  const families = Array.from(
    new Map(
      produits
        .filter((p) => p.famille)
        .map((p) => [p.famille!.id, p.famille!.nom])
    ).entries()
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Entête Profil Fournisseur ─────────────────────────────────── */}
      <div
        className="glass-card"
        style={{
          padding: '1.5rem',
          background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.08) 0%, rgba(99, 102, 241, 0.06) 100%)',
          border: '1px solid #fbcfe8',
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
                background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                boxShadow: '0 8px 16px rgba(236, 72, 153, 0.25)',
              }}
            >
              🏭
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: '#1e293b' }}>
                  {fournisseur?.nom || 'Espace Fournisseur Partenaire'}
                </h1>
                <span
                  style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    background: '#fdf2f8',
                    color: '#db2777',
                    border: '1px solid #fbcfe8',
                  }}
                >
                  Partenaire Agréé StockPro
                </span>
              </div>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                Supervision en temps réel des stocks déposés, alertes de ruptures imminentes et historique des réapprovisionnements.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div
              style={{
                padding: '0.5rem 0.875rem',
                borderRadius: '8px',
                background: '#fff',
                border: '1px solid #e2e8f0',
                fontSize: '0.8125rem',
                color: '#334155',
              }}
            >
              📞 <strong>Contact :</strong> {fournisseur?.contact || 'Direction Commerciale'} (
              {fournisseur?.telephone || '+221 77 123 45 67'})
            </div>
            <button
              onClick={() => refetch()}
              className="btn btn-secondary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            >
              🔄 Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '0.9rem' }}>
        <StatCard
          label="Mes Produits Référencés"
          title="Mes Produits Référencés"
          value={kpis.totalProduits}
          icon="📦"
          subtitle="Toutes familles confondues"
          variant="primary"
        />

        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: kpis.produitsRupture > 0 ? '#fef2f2' : '#ffffff',
            border: kpis.produitsRupture > 0 ? '2px solid #ef4444' : '1px solid #e2e8f0',
            boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#991b1b' }}>
              En Rupture Immédiate
            </span>
            <span style={{ fontSize: '1.25rem' }}>🔴</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#dc2626', margin: '0.35rem 0' }}>
            {kpis.produitsRupture}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#b91c1c', fontWeight: 600 }}>
            {kpis.produitsRupture > 0 ? '⚠️ Réapprovisionnement urgent' : '✅ Aucune rupture'}
          </span>
        </div>

        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: kpis.produitsCritiques > 0 ? '#fffbeb' : '#ffffff',
            border: kpis.produitsCritiques > 0 ? '1px solid #f59e0b' : '1px solid #e2e8f0',
            boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#92400e' }}>
              Stock Critique / Bas
            </span>
            <span style={{ fontSize: '1.25rem' }}>🟠</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#d97706', margin: '0.35rem 0' }}>
            {kpis.produitsCritiques}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#b45309' }}>
            Sous le seuil minimum de sécurité
          </span>
        </div>

        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#166534' }}>
              Stock Disponible Normal
            </span>
            <span style={{ fontSize: '1.25rem' }}>🟢</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#15803d', margin: '0.35rem 0' }}>
            {kpis.produitsDisponibles}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#16a34a' }}>
            Niveau conforme aux ventes
          </span>
        </div>

        <StatCard
          title="Valeur Totale du Stock"
          value={formatCFA(kpis.valeurStockTotal)}
          icon="💰"
          subtitle="Valorisation prix d'achat"
          color="success"
        />
      </div>

      {/* ── Bannière d'Alerte Ruptures ───────────────────────────────── */}
      {kpis.produitsRupture > 0 && (
        <div
          className="animate-pulse"
          style={{
            padding: '1rem 1.25rem',
            background: '#fef2f2',
            border: '2px solid #f87171',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.75rem' }}>🚨</span>
            <div>
              <div style={{ fontWeight: 800, color: '#991b1b', fontSize: '0.9375rem' }}>
                ALERTE RUPTURE IMMINENTE : {kpis.produitsRupture} produit(s) épuisé(s) dans les dépôts de Ziguinchor !
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#b91c1c' }}>
                Les clients et vendeurs ne peuvent plus commander ces articles. Veuillez planifier une livraison de réapprovisionnement.
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedStatus('RUPTURE');
              setActiveTab('produits');
            }}
            className="btn btn-sm"
            style={{ background: '#dc2626', color: '#fff', border: 'none', fontWeight: 700 }}
          >
            Voir les produits épuisés →
          </button>
        </div>
      )}

      {/* ── Onglets de Navigation Espace Fournisseur ───────────────────── */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.5rem' }}>
        <button
          onClick={() => setActiveTab('produits')}
          className={`btn btn-sm ${activeTab === 'produits' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ fontWeight: 700 }}
        >
          📦 Mes Produits & Disponibilités ({produits.length})
        </button>
        <button
          onClick={() => setActiveTab('alertes')}
          className={`btn btn-sm ${activeTab === 'alertes' ? 'btn-primary' : 'btn-ghost'}`}
          style={{
            fontWeight: 700,
            color: activeTab !== 'alertes' && alertes.length > 0 ? '#dc2626' : undefined,
          }}
        >
          🔔 Alertes & Ruptures ({alertes.length})
        </button>
        <button
          onClick={() => setActiveTab('commandes')}
          className={`btn btn-sm ${activeTab === 'commandes' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ fontWeight: 700 }}
        >
          📑 Bons de Commande & Réapprovisionnements ({commandes.length})
        </button>
      </div>

      {/* ── Contenu Onglet 1 : Produits & Stocks ───────────────────────── */}
      {activeTab === 'produits' && (
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '16px' }}>
          {/* Barres de filtre */}
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Rechercher par nom, code..."
                className="input-field"
                style={{ width: '240px' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              {/* Filtre Famille */}
              <select
                className="select-field"
                style={{ width: '200px' }}
                value={selectedFamille}
                onChange={(e) => setSelectedFamille(e.target.value)}
              >
                <option value="TOUS">Toutes les Familles</option>
                {families.map(([id, nom]) => (
                  <option key={id} value={id}>
                    {nom}
                  </option>
                ))}
              </select>

              {/* Filtre Statut */}
              <select
                className="select-field"
                style={{ width: '180px' }}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="TOUS">Tous les statuts</option>
                <option value="RUPTURE">🔴 Ruptures de stock</option>
                <option value="CRITIQUE">🟠 Stock critique</option>
                <option value="DISPONIBLE">🟢 Stock normal</option>
              </select>
            </div>

            <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>
              Affichage de <strong>{filteredProduits.length}</strong> produit(s)
            </div>
          </div>

          {/* Tableau des produits du fournisseur */}
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code / Ref</th>
                  <th>Désignation Produit</th>
                  <th>Famille</th>
                  <th>Prix Fournisseur</th>
                  <th>Prix Vente Public</th>
                  <th style={{ textAlign: 'center' }}>Magasin Principal</th>
                  <th style={{ textAlign: 'center' }}>Entrepôt Central</th>
                  <th style={{ textAlign: 'center' }}>Stock Total</th>
                  <th style={{ textAlign: 'center' }}>Seuil Min</th>
                  <th style={{ textAlign: 'center' }}>État Disponibilité</th>
                  <th style={{ textAlign: 'center' }}>Historique</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: '2rem' }}>
                      Chargement des stocks fournisseur...
                    </td>
                  </tr>
                ) : filteredProduits.length === 0 ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                      Aucun produit trouvé selon vos critères.
                    </td>
                  </tr>
                ) : (
                  filteredProduits.map((p) => {
                    const stockMagasin =
                      p.stockDepots?.find((s) => s.depot.nom.toLowerCase().includes('magasin'))?.quantite || 0;
                    const stockEntrepot =
                      p.stockDepots?.find((s) => s.depot.nom.toLowerCase().includes('entrepôt') || s.depot.nom.toLowerCase().includes('entrepot'))?.quantite || 0;

                    return (
                      <tr key={p.id} style={{ background: p.statut === 'RUPTURE' ? '#fef2f2' : undefined }}>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem', fontWeight: 600 }}>
                          {p.codeBarres || 'REF-' + p.id.slice(-6).toUpperCase()}
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: '#1e293b' }}>{p.nom}</div>
                        </td>
                        <td>
                          <span
                            style={{
                              padding: '0.2rem 0.5rem',
                              borderRadius: '6px',
                              background: '#f1f5f9',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                            }}
                          >
                            {p.famille?.nom || 'Général'}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600, color: '#475569' }}>{formatCFA(p.prixAchat)}</td>
                        <td style={{ fontWeight: 700, color: '#059669' }}>{formatCFA(p.prixVente)}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>
                          {stockMagasin}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>
                          {stockEntrepot}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span
                            style={{
                              fontSize: '1rem',
                              fontWeight: 800,
                              color:
                                p.statut === 'RUPTURE'
                                  ? '#dc2626'
                                  : p.statut === 'CRITIQUE'
                                  ? '#d97706'
                                  : '#15803d',
                            }}
                          >
                            {p.stockTotal}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center', color: '#64748b', fontSize: '0.8125rem' }}>
                          {p.stockMin}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {p.statut === 'RUPTURE' && (
                            <span
                              style={{
                                padding: '0.25rem 0.6rem',
                                borderRadius: '12px',
                                background: '#fee2e2',
                                color: '#991b1b',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                border: '1px solid #fecaca',
                              }}
                            >
                              🔴 RUPTURE (0)
                            </span>
                          )}
                          {p.statut === 'CRITIQUE' && (
                            <span
                              style={{
                                padding: '0.25rem 0.6rem',
                                borderRadius: '12px',
                                background: '#fef3c7',
                                color: '#92400e',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                border: '1px solid #fde68a',
                              }}
                            >
                              🟠 CRITIQUE (≤ {p.stockMin})
                            </span>
                          )}
                          {p.statut === 'DISPONIBLE' && (
                            <span
                              style={{
                                padding: '0.25rem 0.6rem',
                                borderRadius: '12px',
                                background: '#dcfce7',
                                color: '#166534',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                border: '1px solid #bbf7d0',
                              }}
                            >
                              🟢 DISPONIBLE
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            onClick={() => setSelectedProductHistory(p)}
                            className="btn btn-ghost btn-sm"
                            style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6366f1' }}
                            title="Consulter l'historique des entrées, sorties et ventes"
                          >
                            📊 Mouvements
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Contenu Onglet 2 : Alertes & Ruptures Exclusives ───────────── */}
      {activeTab === 'alertes' && (
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '16px' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, margin: 0, color: '#991b1b' }}>
              🚨 Centre des Alertes Ruptures & Stocks Bas ({alertes.length})
            </h2>
            <p style={{ fontSize: '0.8125rem', color: '#64748b', margin: '0.25rem 0 0' }}>
              Liste des produits nécessitant une action d'approvisionnement auprès de vos dépôts et entrepôts.
            </p>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Niveau d'urgence</th>
                  <th>Produit</th>
                  <th>Famille</th>
                  <th>Stock Actuel</th>
                  <th>Seuil d'Alerte</th>
                  <th>Déficit à Combler</th>
                  <th>Action Recommandée</th>
                </tr>
              </thead>
              <tbody>
                {alertes.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#166534' }}>
                      ✅ Tous vos produits disposent actuellement d'un stock suffisant !
                    </td>
                  </tr>
                ) : (
                  alertes.map((p) => {
                    const deficit = Math.max(0, p.stockMin * 2 - p.stockTotal);
                    return (
                      <tr key={p.id}>
                        <td>
                          {p.statut === 'RUPTURE' ? (
                            <span
                              style={{
                                padding: '0.35rem 0.75rem',
                                borderRadius: '12px',
                                background: '#dc2626',
                                color: '#fff',
                                fontWeight: 800,
                                fontSize: '0.75rem',
                              }}
                            >
                              URGENT : RUPTURE
                            </span>
                          ) : (
                            <span
                              style={{
                                padding: '0.35rem 0.75rem',
                                borderRadius: '12px',
                                background: '#d97706',
                                color: '#fff',
                                fontWeight: 800,
                                fontSize: '0.75rem',
                              }}
                            >
                              ATTENTION : STOCK BAS
                            </span>
                          )}
                        </td>
                        <td style={{ fontWeight: 700 }}>{p.nom}</td>
                        <td>{p.famille?.nom || 'Général'}</td>
                        <td style={{ fontWeight: 800, color: p.statut === 'RUPTURE' ? '#dc2626' : '#d97706' }}>
                          {p.stockTotal} unités
                        </td>
                        <td>{p.stockMin} unités</td>
                        <td style={{ fontWeight: 700, color: '#2563eb' }}>+ {deficit} unités requises</td>
                        <td>
                          <button
                            onClick={() => setSelectedProductHistory(p)}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.75rem', fontWeight: 600 }}
                          >
                            Détails & Mouvements
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Contenu Onglet 3 : Bons de Commande & Réapprovisionnements ─── */}
      {activeTab === 'commandes' && (
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '16px' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, margin: 0, color: '#1e293b' }}>
              📑 Historique des Commandes d'Approvisionnement Reçues
            </h2>
            <p style={{ fontSize: '0.8125rem', color: '#64748b', margin: '0.25rem 0 0' }}>
              Commandes passées par la quincaillerie StockPro Ziguinchor auprès de vos services.
            </p>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Réf. Commande</th>
                  <th>Date d'émission</th>
                  <th>Articles commandés</th>
                  <th>Montant Total</th>
                  <th>Statut</th>
                  <th>Règlement Mobile</th>
                </tr>
              </thead>
              <tbody>
                {commandes.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                      Aucun bon de commande d'approvisionnement enregistré pour le moment.
                    </td>
                  </tr>
                ) : (
                  commandes.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>{c.reference}</td>
                      <td>{new Date(c.dateCommande || c.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td>
                        {c.lignes?.map((l, i) => (
                          <div key={i} style={{ fontSize: '0.8125rem' }}>
                            • {l.quantite}x {l.produit?.nom || 'Article'} ({formatCFA(l.prixUnitaire)})
                          </div>
                        ))}
                      </td>
                      <td style={{ fontWeight: 800, color: '#059669' }}>{formatCFA(c.montantTotal)}</td>
                      <td>
                        <span
                          style={{
                            padding: '0.2rem 0.6rem',
                            borderRadius: '12px',
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            background:
                              c.statut === 'SOLDE'
                                ? '#dcfce7'
                                : c.statut === 'RECU'
                                ? '#e0f2fe'
                                : '#fef3c7',
                            color:
                              c.statut === 'SOLDE'
                                ? '#166534'
                                : c.statut === 'RECU'
                                ? '#0369a1'
                                : '#92400e',
                          }}
                        >
                          {c.statut}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {c.paiement?.statut === 'PAYE' ? '✅ Réglé (Wave/OM)' : '⏳ En attente'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Modal Historique & Mouvements d'un Produit Fournisseur ─────── */}
      {selectedProductHistory && (
        <Modal
          isOpen={!!selectedProductHistory}
          onClose={() => setSelectedProductHistory(null)}
          title={`📊 Historique & Mouvements : ${selectedProductHistory.nom}`}
          size="lg"
        >
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '0.75rem',
                marginBottom: '1.25rem',
                padding: '1rem',
                background: '#f8fafc',
                borderRadius: '10px',
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Famille</span>
                <div style={{ fontWeight: 700 }}>{selectedProductHistory.famille?.nom || 'Général'}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Stock Total Actuel</span>
                <div
                  style={{
                    fontWeight: 800,
                    fontSize: '1.125rem',
                    color:
                      selectedProductHistory.stockTotal === 0
                        ? '#dc2626'
                        : selectedProductHistory.stockTotal <= selectedProductHistory.stockMin
                        ? '#d97706'
                        : '#15803d',
                  }}
                >
                  {selectedProductHistory.stockTotal} unités
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Seuil d'alerte min</span>
                <div style={{ fontWeight: 700 }}>{selectedProductHistory.stockMin} unités</div>
              </div>
            </div>

            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Répartition dans les dépôts :
            </h3>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
              {selectedProductHistory.stockDepots?.map((s, idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#fff',
                  }}
                >
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>
                    {s.depot.nom}
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#059669', marginTop: '0.25rem' }}>
                    {s.quantite} unités
                  </div>
                </div>
              ))}
            </div>

            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Derniers Mouvements enregistrés (Entrées, Sorties, Ventes) :
            </h3>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Quantité</th>
                    <th>Dépôt</th>
                    <th>Motif / Réf</th>
                  </tr>
                </thead>
                <tbody>
                  {!selectedProductHistory.mouvementsRecents || selectedProductHistory.mouvementsRecents.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b' }}>
                        Aucun mouvement récent enregistré sur cet article.
                      </td>
                    </tr>
                  ) : (
                    selectedProductHistory.mouvementsRecents.map((m: Mouvement, i: number) => (
                      <tr key={i}>
                        <td>{new Date(m.createdAt).toLocaleDateString('fr-FR')}</td>
                        <td>
                          <span
                            style={{
                              padding: '0.2rem 0.5rem',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background:
                                m.type === 'ENTREE'
                                  ? '#dcfce7'
                                  : m.type === 'SORTIE'
                                  ? '#fee2e2'
                                  : '#f1f5f9',
                              color:
                                m.type === 'ENTREE'
                                  ? '#166534'
                                  : m.type === 'SORTIE'
                                  ? '#991b1b'
                                  : '#475569',
                            }}
                          >
                            {m.type}
                          </span>
                        </td>
                        <td style={{ fontWeight: 700 }}>
                          {m.type === 'SORTIE' ? `-${m.quantite}` : `+${m.quantite}`}
                        </td>
                        <td>{m.depot?.nom || 'Dépôt principal'}</td>
                        <td style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                          {m.motif || m.referenceDoc || 'Opération stock'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedProductHistory(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
export default FournisseurDashboard;