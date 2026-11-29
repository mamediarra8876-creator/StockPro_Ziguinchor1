import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Package, LogIn, CheckCircle2, XCircle, Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface PublicProduct {
  id: string;
  nom: string;
  description?: string | null;
  prixVente: number;
  imageUrl?: string | null;
  famille?: { id: string; nom: string } | null;
  disponible: boolean;
}

interface PublicFamille {
  id: string;
  nom: string;
}

const formatCFA = (val: number) => `${new Intl.NumberFormat('fr-FR').format(val || 0)} FCFA`;

export const PublicCatalogue: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [produits, setProduits] = useState<PublicProduct[]>([]);
  const [familles, setFamilles] = useState<PublicFamille[]>([]);
  const [selectedFamille, setSelectedFamille] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchPublicCatalog = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (selectedFamille) params.set('familleId', selectedFamille);
        const query = params.toString() ? `?${params.toString()}` : '';
        const res = await fetch(`/api/produits/public${query}`);
        if (!res.ok) throw new Error('Impossible de charger le catalogue');
        const data = await res.json();
        if (active) {
          setProduits(data.produits || []);
          if (data.familles && familles.length === 0) {
            setFamilles(data.familles);
          }
        }
      } catch {
        if (active) setError('Erreur lors du chargement des produits.');
      } finally {
        if (active) setLoading(false);
      }
    };
    const timer = setTimeout(fetchPublicCatalog, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, selectedFamille]);

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', color: '#0F172A' }}>
      {/* Top public header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          padding: '0.85rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.1rem',
            }}
          >
            SP
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0F172A', lineHeight: 1.15 }}>
              StockPro Ziguinchor
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
              Catalogue Public Quincaillerie & Matériaux BTP
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.6rem 1.15rem',
            borderRadius: '10px',
            background: '#059669',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.85rem',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
          }}
        >
          <LogIn size={16} />
          <span>{isAuthenticated ? 'Accéder à Mon Espace' : 'Connexion / Inscription'}</span>
        </button>
      </header>

      {/* Main container */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.75rem 1.25rem 3rem' }}>
        {/* Info banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #ECFDF5 0%, #F0F9FF 100%)',
            border: '1px solid #A7F3D0',
            borderRadius: '14px',
            padding: '1.15rem 1.35rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#064E3B', margin: '0 0 0.25rem' }}>
              Nos Produits de Quincaillerie
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#334155', margin: 0 }}>
              Consultez librement nos articles et tarifs. Pour voir vos informations, commander ou gérer les stocks, connectez-vous.
            </p>
          </div>
          {!isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/login')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.55rem 1rem',
                borderRadius: '9px',
                background: '#FFFFFF',
                border: '1px solid #10B981',
                color: '#047857',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              <Lock size={14} />
              <span>Se connecter pour accéder à mon compte</span>
            </button>
          )}
        </div>

        {/* Search & Category filters */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '420px' }}>
            <Search
              size={16}
              color="#64748B"
              style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un produit (ciment, peinture, PVC...)"
              style={{
                width: '100%',
                padding: '0.65rem 1rem 0.65rem 2.4rem',
                borderRadius: '10px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontSize: '0.875rem',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <button
              type="button"
              onClick={() => setSelectedFamille('')}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: '999px',
                border: selectedFamille === '' ? '1px solid #059669' : '1px solid #CBD5E1',
                background: selectedFamille === '' ? '#059669' : '#FFFFFF',
                color: selectedFamille === '' ? '#FFFFFF' : '#334155',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Tous ({produits.length})
            </button>
            {familles.map((fam) => (
              <button
                key={fam.id}
                type="button"
                onClick={() => setSelectedFamille(fam.id)}
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '999px',
                  border: selectedFamille === fam.id ? '1px solid #059669' : '1px solid #CBD5E1',
                  background: selectedFamille === fam.id ? '#059669' : '#FFFFFF',
                  color: selectedFamille === fam.id ? '#FFFFFF' : '#334155',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {fam.nom}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
            Chargement du catalogue...
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#DC2626', background: '#FEF2F2', borderRadius: '12px' }}>
            {error}
          </div>
        ) : produits.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748B', background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
            Aucun produit trouvé pour votre recherche.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1.15rem',
            }}
          >
            {produits.map((p) => (
              <div
                key={p.id}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid #E2E8F0',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div
                  style={{
                    height: '135px',
                    background: '#F1F5F9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.nom}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Package size={42} color="#94A3B8" />
                  )}
                  {p.famille && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '0.6rem',
                        left: '0.6rem',
                        background: 'rgba(15, 23, 42, 0.78)',
                        color: '#FFFFFF',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.55rem',
                        borderRadius: '999px',
                      }}
                    >
                      {p.famille.nom}
                    </span>
                  )}
                </div>

                <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#0F172A', margin: '0 0 0.35rem' }}>
                    {p.nom}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.8rem',
                      color: '#64748B',
                      margin: '0 0 0.9rem',
                      lineHeight: 1.45,
                      flex: 1,
                    }}
                  >
                    {p.description || 'Article de quincaillerie professionnelle disponible chez StockPro Ziguinchor.'}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid #F1F5F9',
                    }}
                  >
                    <span style={{ fontSize: '1.02rem', fontWeight: 800, color: '#059669' }}>
                      {formatCFA(p.prixVente)}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.73rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.55rem',
                        borderRadius: '999px',
                        background: p.disponible ? '#DCFCE7' : '#FEE2E2',
                        color: p.disponible ? '#15803D' : '#B91C1C',
                      }}
                    >
                      {p.disponible ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                      <span>{p.disponible ? 'Disponible' : 'Rupture'}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default PublicCatalogue;
