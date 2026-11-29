import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { produitsApi, famillesApi } from '../../services/api';
import { Produit, Famille } from '../../types';
import { ProduitForm } from './ProduitForm';
import { QRCodeModal } from '../../components/QRCodeModal';
import { WaveModal } from '../../components/WaveModal';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

export const Produits: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const [selectedFamille, setSelectedFamille] = useState<string>('');
  const [stockBasFilter, setStockBasFilter] = useState<boolean>(false);
  const [perimesFilter, setPerimesFilter] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(() => {
    return new URLSearchParams(window.location.search).get('nouveau') === 'true';
  });
  const [editingProduit, setEditingProduit] = useState<Produit | null>(null);
  const [selectedProductForQr, setSelectedProductForQr] = useState<Produit | null>(null);
  const [paymentModalData, setPaymentModalData] = useState<{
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

  const {
    isAdmin,
    isGestionnaire,
    isGestionnaireCommandes,
    isVendeur,
    isFournisseur,
    canAddProduct,
    isUtilisateur,
  } = useAuth();
  const navigate = useNavigate();

  const searchKeyword = searchParams.get('q') || '';

  useEffect(() => {
    const filtre = searchParams.get('filtre');
    if (filtre === 'rupture' || filtre === 'stockBas') {
      setStockBasFilter(true);
    } else if (filtre === 'disponible') {
      setStockBasFilter(false);
    }
    const fam = searchParams.get('famille');
    if (fam) {
      setSelectedFamille(fam);
    }
    if (searchParams.get('nouveau') === 'true') {
      setIsModalOpen(true);
    }
  }, [searchParams]);

  const { data: familles = [] } = useQuery<Famille[]>({
    queryKey: ['familles'],
    queryFn: () => famillesApi.getFamilles(),
  });

  const {
    data: produits = [],
    isLoading,
    isError,
  } = useQuery<Produit[]>({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getProduits(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => produitsApi.deleteProduit(id),
    onSuccess: () => {
      toast.success('Produit supprimé avec succès');
      queryClient.invalidateQueries({ queryKey: ['produits'] });
    },
    onError: () => {
      toast.error('Erreur lors de la suppression du produit');
    },
  });

  const handleDelete = (id: string, nom: string) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le produit "${nom}" ?`)) {
      deleteMutation.mutate(id);
    }
  };

  // Filter products locally or on backend
  const filteredProduits = useMemo(() => {
    return produits.filter((p) => {
      const matchSearch =
        !searchKeyword ||
        p.nom.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        p.codeBarres.toLowerCase().includes(searchKeyword.toLowerCase());

      const matchFamille = !selectedFamille || p.familleId === selectedFamille;

      const totalStock =
        p.stockTotal ??
        (p.stocks?.reduce((acc, curr) => acc + curr.quantite, 0) || 0);

      const matchStockBas = !stockBasFilter || totalStock <= p.stockMin;

      const isPerime =
        p.datePeremption && new Date(p.datePeremption).getTime() <= Date.now();
      const matchPerime = !perimesFilter || isPerime;

      return matchSearch && matchFamille && matchStockBas && matchPerime;
    }).sort((a, b) => {
      // Prioritize products with photo, then recently added
      const photoA = a.photo ? 1 : 0;
      const photoB = b.photo ? 1 : 0;
      if (photoB !== photoA) return photoB - photoA;
      return (new Date(b.createdAt || 0).getTime()) - (new Date(a.createdAt || 0).getTime());
    });
  }, [produits, searchKeyword, selectedFamille, stockBasFilter, perimesFilter]);

  const itemsPerPage = 48;
  const totalPages = Math.max(1, Math.ceil(filteredProduits.length / itemsPerPage));
  const paginatedProduits = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProduits.slice(start, start + itemsPerPage);
  }, [filteredProduits, currentPage]);

  const getStockStatus = (p: Produit) => {
    const total =
      p.stockTotal ??
      (p.stocks?.reduce((acc, curr) => acc + curr.quantite, 0) || 0);

    if (total === 0) {
      return { label: 'Rupture', className: 'badge-critique', count: 0 };
    }
    if (total <= p.stockMin) {
      return { label: `Stock Bas (${total})`, className: 'badge-warning', count: total };
    }
    return { label: `En Stock (${total})`, className: 'badge-solde', count: total };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Role-Specific Catalogue Header */}
      <PageHeader
        pageName={
          isVendeur
            ? 'Espace Vendeur • Catalogue & Ajout de Produits'
            : isGestionnaire
            ? 'Espace Gestionnaire • Catalogue & Seuils de Stock'
            : isGestionnaireCommandes
            ? "Centrale d'Achats • Articles & Réapprovisionnement"
            : isFournisseur
            ? 'Portail Fournisseur • Articles Référencés'
            : isUtilisateur
            ? 'Boutique Quincaillerie BTP • Catalogue & Tarifs'
            : 'Administration • Catalogue Général des Produits'
        }
        badge={
          isVendeur
            ? 'Ajout Produits & Ventes Comptoir'
            : isGestionnaire
            ? 'Contrôle Logistique'
            : isGestionnaireCommandes
            ? 'Approvisionnements'
            : isFournisseur
            ? 'Espace Partenaire'
            : isUtilisateur
            ? 'Commande en Ligne Wave / OM'
            : 'Supervision Catalogue'
        }
        icon="📦"
        description={
          isVendeur
            ? 'Ajoutez librement de nouveaux produits de quincaillerie au catalogue, mettez à jour les fiches et lancez les ventes comptoir.'
            : isGestionnaire
            ? 'Pilotez les références, les seuils minimaux de sécurité et les entrées/sorties en entrepôt.'
            : isGestionnaireCommandes
            ? 'Consultez les niveaux de réserve et émettez des bons de commande vers les fournisseurs agréés.'
            : isFournisseur
            ? 'Suivez la disponibilité en temps réel de vos références distribuées par StockPro Ziguinchor.'
            : isUtilisateur
            ? 'Consultez les articles disponibles en temps réel et réglez vos commandes par Wave ou Orange Money.'
            : 'Catalogue général StockPro Ziguinchor : ajout de nouveaux articles, supervision des stocks, prix et suppressions.'
        }
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {isVendeur && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/ventes')}
            >
              <span>⚡</span>
              <span>Aller à la Caisse</span>
            </button>
          )}
          {canAddProduct && (
            <button
              type="button"
              className="btn btn-primary"
              style={
                isVendeur
                  ? {
                      background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                      boxShadow: '0 4px 14px rgba(5, 150, 105, 0.25)',
                    }
                  : undefined
              }
              onClick={() => {
                setEditingProduit(null);
                setIsModalOpen(true);
              }}
            >
              <span>➕</span>
              <span>Nouveau Produit</span>
            </button>
          )}
        </div>
      </PageHeader>

      {/* Filter Toolbar */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', flex: 1, minWidth: '280px' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
            <span
              style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-dim)',
              }}
            >
              🔍
            </span>
            <input
              type="text"
              className="input-field"
              style={{ paddingLeft: '2.25rem' }}
              placeholder="Rechercher par nom, code-barres..."
              value={searchKeyword}
              onChange={(e) => {
                const val = e.target.value;
                setSearchParams(val ? { q: val } : {});
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            className="select-field"
            style={{ width: 'auto', minWidth: '180px' }}
            value={selectedFamille}
            onChange={(e) => {
              setSelectedFamille(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Toutes les familles</option>
            {familles.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nom}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${stockBasFilter ? 'btn-danger' : 'btn-secondary'}`}
            onClick={() => {
              setStockBasFilter(!stockBasFilter);
              setCurrentPage(1);
            }}
          >
            ⚠️ Stock Bas
          </button>
          <button
            type="button"
            className={`btn btn-sm ${perimesFilter ? 'btn-danger' : 'btn-secondary'}`}
            onClick={() => {
              setPerimesFilter(!perimesFilter);
              setCurrentPage(1);
            }}
          >
            ⏰ Périmés
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {isLoading ? (
        <LoadingSpinner fullPage text="Chargement des produits..." />
      ) : isError ? (
        <div
          className="glass-card"
          style={{ padding: '3rem', textAlign: 'center', color: 'var(--danger)' }}
        >
          Erreur lors du chargement des produits.
        </div>
      ) : filteredProduits.length === 0 ? (
        <div
          className="glass-card"
          style={{ padding: '4rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
          <h3 style={{ marginBottom: '0.5rem' }}>Aucun produit trouvé</h3>
          <p style={{ maxWidth: '400px', margin: '0 auto 1.5rem' }}>
            Aucun article ne correspond aux filtres appliqués. Modifiez vos critères ou ajoutez un nouvel article.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setSearchParams({});
              setSelectedFamille('');
              setStockBasFilter(false);
              setPerimesFilter(false);
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <>
          <div className="grid-cols-4">
            {paginatedProduits.map((p) => {
              const status = getStockStatus(p);
              return (
                <div
                  key={p.id}
                  className="product-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
                    overflow: 'hidden',
                    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 14px 28px -4px rgba(15, 23, 42, 0.1), 0 0 0 1px rgba(5, 150, 105, 0.25)';
                    e.currentTarget.style.borderColor = 'rgba(5, 150, 105, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 10px rgba(15, 23, 42, 0.05)';
                    e.currentTarget.style.borderColor = '#e2e8f0';
                  }}
                >
                  {/* Image banner */}
                  <div
                    style={{
                      height: '160px',
                      background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      borderBottom: '1px solid #f1f5f9',
                      padding: '0.75rem',
                      overflow: 'hidden',
                    }}
                  >
                    {p.photo ? (
                      <img
                        src={p.photo}
                        alt={p.nom}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          transition: 'transform 0.3s ease',
                        }}
                      />
                    ) : (
                      <div style={{ fontSize: '3.5rem', opacity: 0.6 }}>📦</div>
                    )}

                    {/* Stock status pill floating top-right */}
                    <div style={{ position: 'absolute', top: '0.65rem', right: '0.65rem' }}>
                      <span
                        className={`badge ${status.className}`}
                        style={{
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                          backdropFilter: 'blur(8px)',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          padding: '0.3rem 0.65rem',
                        }}
                      >
                        {status.label}
                      </span>
                    </div>

                    {/* Ref tag floating top-left */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '0.65rem',
                        left: '0.65rem',
                        background: 'rgba(15, 23, 42, 0.75)',
                        backdropFilter: 'blur(6px)',
                        color: '#f8fafc',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '6px',
                        fontSize: '0.68rem',
                        fontWeight: 600,
                        letterSpacing: '0.03em',
                      }}
                    >
                      Ref: {p.codeBarres?.slice(-6) || 'STD'}
                    </div>
                  </div>

                  {/* Body content */}
                  <div style={{ padding: '1.15rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          color: '#059669',
                          background: 'rgba(5, 150, 105, 0.08)',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '6px',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {p.famille?.nom || 'Quincaillerie & BTP'}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                        Min: {p.stockMin} u.
                      </span>
                    </div>

                    <h3
                      style={{
                        fontSize: '0.98rem',
                        fontWeight: 700,
                        marginBottom: '0.4rem',
                        lineHeight: 1.35,
                        color: '#0f172a',
                        minHeight: '2.6rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                      title={p.nom}
                    >
                      {p.nom}
                    </h3>

                    {p.description && (
                      <p
                        style={{
                          fontSize: '0.76rem',
                          color: '#64748b',
                          marginBottom: '0.75rem',
                          lineHeight: 1.35,
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                        title={p.description}
                      >
                        {p.description}
                      </p>
                    )}

                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: '0.85rem',
                        borderTop: '1px solid #f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                          Prix de vente
                        </div>
                        <div
                          style={{
                            fontSize: '1.18rem',
                            fontWeight: 800,
                            color: '#059669',
                            letterSpacing: '-0.02em',
                          }}
                        >
                          {formatCFA(p.prixVente)}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        {!isUtilisateur && !isFournisseur && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm btn-icon"
                            title="Code QR & Étiquette rayon"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              border: '1px solid #fecdd3',
                              background: '#fff1f2',
                              color: '#e11d48',
                            }}
                            onClick={() => setSelectedProductForQr(p)}
                          >
                            📱
                          </button>
                        )}
                        {canAddProduct && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm btn-icon"
                            title="Modifier le produit"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              border: '1px solid #e2e8f0',
                              background: '#f8fafc',
                            }}
                            onClick={() => {
                              setEditingProduit(p);
                              setIsModalOpen(true);
                            }}
                          >
                            ✏️
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm btn-icon"
                            title="Supprimer (Admin uniquement)"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              border: '1px solid #fee2e2',
                              background: '#fef2f2',
                              color: '#dc2626',
                            }}
                            onClick={() => handleDelete(p.id, p.nom)}
                          >
                            🗑️
                          </button>
                        )}
                        {isVendeur && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.35rem 0.65rem',
                              borderRadius: '8px',
                              fontWeight: 700,
                              background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                            }}
                            onClick={() => navigate('/ventes')}
                            title="Encaisser une vente comptoir"
                          >
                            ⚡ Vendre
                          </button>
                        )}
                        {isGestionnaire && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.35rem 0.65rem',
                              borderRadius: '8px',
                              fontWeight: 700,
                              color: '#1D4ED8',
                              borderColor: '#BFDBFE',
                              background: '#EFF6FF',
                            }}
                            onClick={() => navigate('/mouvements')}
                            title="Enregistrer une entrée ou sortie de stock"
                          >
                            📥 Mouvement
                          </button>
                        )}
                        {isGestionnaireCommandes && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.35rem 0.65rem',
                              borderRadius: '8px',
                              fontWeight: 700,
                              color: '#7C3AED',
                              borderColor: '#DDD6FE',
                              background: '#F5F3FF',
                            }}
                            onClick={() => navigate('/commandes')}
                            title="Émettre un bon de commande fournisseur"
                          >
                            📋 Réappro
                          </button>
                        )}
                        {isFournisseur && (
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              padding: '0.3rem 0.6rem',
                              borderRadius: '8px',
                              background: '#FFFBEB',
                              color: '#B45309',
                              border: '1px solid #FDE68A',
                            }}
                          >
                            🏭 Référencé
                          </span>
                        )}
                        {isUtilisateur && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.35rem 0.65rem',
                              borderRadius: '8px',
                              fontWeight: 700,
                              background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
                            }}
                            onClick={() => {
                              setPaymentModalData({
                                isOpen: true,
                                commandeId: 'cmd-' + p.id,
                                reference: `ACHAT-${p.nom.slice(0, 8).toUpperCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`,
                                montant: p.prixVente,
                              });
                            }}
                            title="Commander et payer par Wave ou Orange Money"
                          >
                            🛒 Acheter
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination glass-card" style={{ marginTop: '0.5rem' }}>
              <div>
                Page {currentPage} sur {totalPages} ({filteredProduits.length} articles)
              </div>
              <div className="pagination-controls">
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Précédent
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal Form */}
      <ProduitForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        produit={editingProduit}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['produits'] });
        }}
      />

      {/* Product QR Code Modal */}
      {selectedProductForQr && (
        <QRCodeModal
          isOpen={!!selectedProductForQr}
          onClose={() => setSelectedProductForQr(null)}
          title={`Code QR • ${selectedProductForQr.nom}`}
          value={`https://stockpro-ziguinchor.sn/produit/${selectedProductForQr.codeBarres || selectedProductForQr.id}`}
          productName={selectedProductForQr.nom}
          reference={selectedProductForQr.codeBarres || `CIM-${selectedProductForQr.id.slice(-6)}`}
          price={selectedProductForQr.prixVente}
        />
      )}

      {/* Mobile Money Payment Modal */}
      {paymentModalData.isOpen && (
        <WaveModal
          isOpen={paymentModalData.isOpen}
          onClose={() => setPaymentModalData((prev) => ({ ...prev, isOpen: false }))}
          commandeId={paymentModalData.commandeId}
          referenceCommande={paymentModalData.reference}
          montant={paymentModalData.montant}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['produits'] });
            queryClient.invalidateQueries({ queryKey: ['commandes'] });
            toast.success('Paiement enregistré avec succès !');
          }}
        />
      )}
    </div>
  );
};
