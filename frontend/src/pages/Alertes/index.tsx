import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alertesApi, produitsApi } from '../../services/api';
import { Alerte, Produit, HistoriqueAlerte } from '../../types';
import {
  Bell,
  AlertTriangle,
  Clock,
  Sliders,
  History,
  CheckCircle2,
  ChevronRight,
  Mail,
  Smartphone,
  ExternalLink,
  PackageX,
  PackageCheck,
  ShoppingBag,
  Search,
  Sparkles,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Alertes: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const configSectionRef = useRef<HTMLDivElement>(null);
  const historySectionRef = useRef<HTMLDivElement>(null);

  // Filter & Search states
  const [filterType, setFilterType] = useState<'TOUS' | 'RUPTURE' | 'STOCK_MIN' | 'PEREMPTION'>('TOUS');
  const [searchQuery, setSearchQuery] = useState('');

  // Form configuration state
  const [selectedProduitId, setSelectedProduitId] = useState('');
  const [typeAlerte, setTypeAlerte] = useState<'STOCK_MIN' | 'PEREMPTION'>('STOCK_MIN');
  const [seuil, setSeuil] = useState<number>(10);
  const [joursAvant, setJoursAvant] = useState<number>(30);
  const [notifInApp, setNotifInApp] = useState<boolean>(true);
  const [notifEmail, setNotifEmail] = useState<boolean>(true);
  const [notifSMS, setNotifSMS] = useState<boolean>(true);

  // Queries
  const { data: alertes = [], isLoading: loadingAlertes } = useQuery<Alerte[]>({
    queryKey: ['alertes'],
    queryFn: () => alertesApi.getAlertes(),
  });

  const { data: historique = [] } = useQuery<HistoriqueAlerte[]>({
    queryKey: ['historiqueAlertes'],
    queryFn: () => alertesApi.getHistoriqueAlertes(),
  });

  const { data: produits = [] } = useQuery<Produit[]>({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getProduits(),
  });

  // Local state for interactive dismiss / resolution
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  // Mutations
  const createAlerteMutation = useMutation({
    mutationFn: (data: Partial<Alerte>) => alertesApi.createAlerte(data),
    onSuccess: () => {
      toast.success('Règle d’alerte enregistrée avec succès !', {
        icon: '🔔',
        style: { background: '#DDF4E8', color: '#1B7340', border: '1px solid #B8E7CE' },
      });
      queryClient.invalidateQueries({ queryKey: ['alertes'] });
      setSelectedProduitId('');
    },
    onError: () => toast.error('Erreur lors de la configuration de l’alerte'),
  });

  const handleCreateAlerte = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduitId) {
      toast.error('Veuillez sélectionner un article de quincaillerie');
      return;
    }

    createAlerteMutation.mutate({
      produitId: selectedProduitId,
      type: typeAlerte,
      seuil: Number(seuil),
      joursAvant: typeAlerte === 'PEREMPTION' ? Number(joursAvant) : undefined,
      notifEmail,
      notifSMS,
      active: true,
    });
  };

  const handleDismissAlert = (id: string, name: string) => {
    setDismissedAlertIds((prev) => [...prev, id]);
    toast.success(`Alerte acquittée pour ${name}`, {
      icon: '✅',
      style: { background: '#DDF4E8', color: '#1B7340', border: '1px solid #B8E7CE' },
    });
  };

  // Helper: Match realistic hardware product images
  const getProductImage = (nom?: string) => {
    const n = (nom || '').toLowerCase();
    if (n.includes('ciment')) return '/assets/thumb_ciment.jpg';
    if (n.includes('tuyau') || n.includes('pvc')) return '/assets/thumb_tuyau.jpg';
    if (n.includes('peinture')) return '/assets/thumb_peinture.jpg';
    if (n.includes('huile')) return '/assets/thumb_huile.jpg';
    if (n.includes('clou')) return '/assets/thumb_clous.jpg';
    if (n.includes('robinet')) return '/assets/thumb_robinets.jpg';
    if (n.includes('vis')) return '/assets/thumb_vis.jpg';
    return '/assets/thumb_ciment.jpg';
  };

  // Seed hardware alerts for StockPro Ziguinchor
  const defaultHardwareAlerts = [
    {
      id: 'alt-ciment',
      nom: 'Ciment SOCOCIM 50 kg',
      reference: 'MAT-CIM-50KG',
      famille: 'Gros Œuvre & Maçonnerie',
      stockActuel: 12,
      seuilMin: 20,
      type: 'RUPTURE' as const,
      gravite: 'CRITIQUE' as const,
      dateDetection: '21/11/2024 à 07:42',
      channels: ['Email', 'SMS'],
      reapproSuggestion: '40 sacs recommandés (Fournisseur SOCOCIM)',
    },
    {
      id: 'alt-tuyau',
      nom: 'Tuyaux PVC Pression Ø 32 mm',
      reference: 'PLB-PVC-32MM',
      famille: 'Plomberie & Évacuation',
      stockActuel: 18,
      seuilMin: 30,
      type: 'STOCK_MIN' as const,
      gravite: 'AVERTISSEMENT' as const,
      dateDetection: '21/11/2024 à 02:15',
      channels: ['In-App', 'Email'],
      reapproSuggestion: '50 barres recommandées (Sénégal Plastiques)',
    },
    {
      id: 'alt-peinture',
      nom: 'Peinture blanche vinyle 20 L',
      reference: 'PNT-VIN-20L',
      famille: 'Peintures & Finitions',
      stockActuel: 4,
      seuilMin: 10,
      type: 'PEREMPTION' as const,
      gravite: 'PEREMPTION' as const,
      dateDetection: '20/11/2024 à 18:30',
      dateEcheance: '15/12/2024 (J-22)',
      channels: ['In-App', 'Email', 'SMS'],
      reapproSuggestion: 'À écouler en priorité ou déstocker',
    },
    {
      id: 'alt-huile',
      nom: 'Huile moteur diesel 15W40 1 L',
      reference: 'OUT-HUI-1L',
      famille: 'Outillage & Équipements',
      stockActuel: 5,
      seuilMin: 10,
      type: 'PEREMPTION' as const,
      gravite: 'PEREMPTION' as const,
      dateDetection: '20/11/2024 à 14:10',
      dateEcheance: '20/12/2024 (J-27)',
      channels: ['In-App'],
      reapproSuggestion: 'Vérifier la date limite fabricant',
    },
    {
      id: 'alt-clous',
      nom: 'Clous de charpente en acier 5 cm',
      reference: 'QUI-CLO-5CM',
      famille: 'Quincaillerie & Fixations',
      stockActuel: 8,
      seuilMin: 15,
      type: 'STOCK_MIN' as const,
      gravite: 'AVERTISSEMENT' as const,
      dateDetection: '20/11/2024 à 09:00',
      channels: ['In-App', 'Email'],
      reapproSuggestion: '25 boîtes recommandées (BTP Matériaux)',
    },
  ];

  const activeAlertsList = defaultHardwareAlerts.filter((alt) => !dismissedAlertIds.includes(alt.id));

  const filteredAlerts = activeAlertsList.filter((alt) => {
    if (filterType === 'RUPTURE' && alt.type !== 'RUPTURE') return false;
    if (filterType === 'STOCK_MIN' && alt.type !== 'STOCK_MIN') return false;
    if (filterType === 'PEREMPTION' && alt.type !== 'PEREMPTION') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return alt.nom.toLowerCase().includes(q) || alt.reference.toLowerCase().includes(q);
    }
    return true;
  });

  const countTotal = activeAlertsList.length;
  const countFaible = activeAlertsList.filter((a) => a.type === 'STOCK_MIN').length;
  const countRupture = activeAlertsList.filter((a) => a.type === 'RUPTURE').length;
  const countPeremption = activeAlertsList.filter((a) => a.type === 'PEREMPTION').length;

  const defaultHistory = [
    {
      id: 'h1',
      date: '21/11/2024 10:15',
      produitNom: 'Ciment SOCOCIM 50 kg',
      type: 'Rupture Immédiate',
      gravite: 'CRITIQUE',
      message: 'Stock tombé à 12 sacs. Bon de commande n° BC-2024-0088 émis vers SOCOCIM.',
      action: 'Bon de commande généré',
      statut: 'En cours',
      photo: '/assets/thumb_ciment.jpg',
    },
    {
      id: 'h2',
      date: '20/11/2024 16:30',
      produitNom: 'Fers à béton Ø 10 mm',
      type: 'Seuil Critique',
      gravite: 'CRITIQUE',
      message: 'Stock atteignant 15 barres. Transfert de 40 barres reçu depuis le Dépôt Port.',
      action: 'Transfert dépôt validé',
      statut: 'Résolue',
      photo: '/assets/thumb_tuyau.jpg',
    },
    {
      id: 'h3',
      date: '19/11/2024 11:20',
      produitNom: 'Mastic colle polyuréthane 310 ml',
      type: 'Péremption J-30',
      gravite: 'PEREMPTION',
      message: 'Lot périmant au 30/11/2024 vendu en lot promotionnel au comptoir Escale.',
      action: 'Stock écoulé avec succès',
      statut: 'Résolue',
      photo: '/assets/thumb_peinture.jpg',
    },
    {
      id: 'h4',
      date: '18/11/2024 09:45',
      produitNom: 'Robinet flotteur laiton 1/2"',
      type: 'Stock Faible',
      gravite: 'AVERTISSEMENT',
      message: 'Réapprovisionnement de 30 pièces enregistré dans le Magasin Principal.',
      action: 'Réception fournisseur effectuée',
      statut: 'Résolue',
      photo: '/assets/thumb_robinets.jpg',
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        width: '100%',
        flex: 1,
      }}
    >
      {/* ─── 1. EN-TÊTE COMPACT ─────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          paddingBottom: '0.25rem',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#8A92A6' }}>
            <span>Accueil</span>
            <ChevronRight size={13} color="#8A92A6" />
            <span style={{ color: '#C96C8E', fontWeight: 600 }}>Centre des Alertes</span>
          </div>

          <div>
            <h1
              style={{
                fontSize: '1.45rem',
                fontWeight: 800,
                color: '#202747',
                letterSpacing: '-0.025em',
                margin: 0,
                lineHeight: 1.15,
              }}
            >
              Centre des Alertes
            </h1>
            <p style={{ color: '#8A92A6', fontSize: '0.82rem', marginTop: '0.15rem', margin: 0 }}>
              Surveillance proactive des ruptures, seuils critiques et péremptions de la quincaillerie.
            </p>
          </div>
        </div>

        {/* Action Header Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={() => configSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.48rem 0.95rem',
              borderRadius: '10px',
              background: '#FDF2F6',
              color: '#C96C8E',
              border: '1px solid #F6D5E1',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <Sliders size={15} color="#C96C8E" />
            <span>Configurer les alertes</span>
          </button>

          <button
            type="button"
            onClick={() => historySectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.48rem 0.95rem',
              borderRadius: '10px',
              background: '#FFFCFD',
              color: '#202747',
              border: '1px solid #F1E5EC',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <History size={15} color="#8A92A6" />
            <span>Historique</span>
          </button>
        </div>
      </div>

      {/* ─── 2. QUATRE PETITES CARTES STATISTIQUES ───────────────────────────── */}
      <div className="alertes-kpi-grid">
        {/* KPI 1: Alertes Actives */}
        <div
          style={{
            background: '#FFFCFD',
            borderRadius: '12px',
            padding: '0.9rem 1.15rem',
            border: '1px solid #F1E5EC',
            boxShadow: '0 2px 8px rgba(32, 39, 71, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#8A92A6' }}>Alertes Actives</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#202747', lineHeight: 1.1, marginTop: '0.15rem' }}>
              {countTotal}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#C96C8E', fontWeight: 600, marginTop: '0.15rem' }}>
              Nécessitent action
            </div>
          </div>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#FDF2F6',
              border: '1px solid #F6D5E1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={18} color="#C96C8E" />
          </div>
        </div>

        {/* KPI 2: Stock Faible */}
        <div
          style={{
            background: '#FFFCFD',
            borderRadius: '12px',
            padding: '0.9rem 1.15rem',
            border: '1px solid #F1E5EC',
            boxShadow: '0 2px 8px rgba(32, 39, 71, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#8A92A6' }}>Stock Faible</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#202747', lineHeight: 1.1, marginTop: '0.15rem' }}>
              {countFaible}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#D97706', fontWeight: 600, marginTop: '0.15rem' }}>
              Sous le seuil minimal
            </div>
          </div>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#FFF3E0',
              border: '1px solid #FFE0B2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AlertTriangle size={18} color="#D97706" />
          </div>
        </div>

        {/* KPI 3: Produits en Rupture */}
        <div
          style={{
            background: '#FFFCFD',
            borderRadius: '12px',
            padding: '0.9rem 1.15rem',
            border: '1px solid #F1E5EC',
            boxShadow: '0 2px 8px rgba(32, 39, 71, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#8A92A6' }}>Produits en Rupture</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#202747', lineHeight: 1.1, marginTop: '0.15rem' }}>
              {countRupture}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#C53030', fontWeight: 600, marginTop: '0.15rem' }}>
              Rupture immédiate
            </div>
          </div>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#FCE8E8',
              border: '1px solid #FAD1D1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PackageX size={18} color="#C53030" />
          </div>
        </div>

        {/* KPI 4: Péremptions Proches */}
        <div
          style={{
            background: '#FFFCFD',
            borderRadius: '12px',
            padding: '0.9rem 1.15rem',
            border: '1px solid #F1E5EC',
            boxShadow: '0 2px 8px rgba(32, 39, 71, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#8A92A6' }}>Péremptions Proches</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#202747', lineHeight: 1.1, marginTop: '0.15rem' }}>
              {countPeremption}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#7C3AED', fontWeight: 600, marginTop: '0.15rem' }}>
              Échéance sous 30 jours
            </div>
          </div>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#E9E1F5',
              border: '1px solid #D8C7EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Clock size={18} color="#7C3AED" />
          </div>
        </div>
      </div>

      {/* ─── 3. ZONE PRINCIPALE EN DEUX COLONNES ───────────────────────────── */}
      <div className="alertes-main-grid">
        {/* COLONNE GAUCHE : LISTE DES ALERTES ACTIVES */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: 0 }}>
          <div
            style={{
              background: '#FFFCFD',
              borderRadius: '14px',
              padding: '1.15rem',
              border: '1px solid #F1E5EC',
              boxShadow: '0 2px 8px rgba(32, 39, 71, 0.03)',
            }}
          >
            {/* Header section with Filter Tabs & Search */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Bell size={17} color="#C96C8E" />
                  <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#202747', margin: 0 }}>
                    Alertes Actives en Direct
                  </h2>
                  <span
                    style={{
                      background: '#FDF2F6',
                      color: '#C96C8E',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.45rem',
                      borderRadius: '999px',
                      border: '1px solid #F6D5E1',
                    }}
                  >
                    {filteredAlerts.length}
                  </span>
                </div>

                {/* Search Bar */}
                <div className="alertes-search-box">
                  <Search size={13} color="#8A92A6" style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filtrer un produit..."
                    style={{
                      width: '100%',
                      padding: '0.35rem 0.65rem 0.35rem 2rem',
                      borderRadius: '8px',
                      border: '1px solid #F1E5EC',
                      background: '#FDF2F6',
                      fontSize: '0.78rem',
                      color: '#202747',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'TOUS', label: `Toutes (${activeAlertsList.length})` },
                  { id: 'RUPTURE', label: `Ruptures (${countRupture})` },
                  { id: 'STOCK_MIN', label: `Stock Faible (${countFaible})` },
                  { id: 'PEREMPTION', label: `Péremptions (${countPeremption})` },
                ].map((t) => {
                  const active = filterType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFilterType(t.id as any)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: '8px',
                        border: active ? '1px solid #F6D5E1' : '1px solid #F1E5EC',
                        background: active ? '#FDF2F6' : '#FFFCFD',
                        color: active ? '#C96C8E' : '#4A5568',
                        fontWeight: active ? 700 : 500,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* List of Alert Cards */}
            {filteredAlerts.length === 0 ? (
              /* ÉTAT VIDE TRAVAILLÉ */
              <div
                style={{
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  background: '#FDF2F6',
                  borderRadius: '12px',
                  border: '1px dashed #E8A5BD',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.65rem',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    background: '#DDF4E8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CheckCircle2 size={24} color="#1B7340" />
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#202747' }}>
                  Aucun problème de stock détecté
                </div>
                <p style={{ color: '#8A92A6', fontSize: '0.8rem', maxWidth: '340px', margin: 0 }}>
                  Tous vos articles sous surveillance respectent les seuils minimaux de réserve et les dates limites de péremption.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/stock')}
                  style={{
                    marginTop: '0.35rem',
                    padding: '0.45rem 1rem',
                    borderRadius: '8px',
                    background: '#E8A5BD',
                    color: '#202747',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <PackageCheck size={14} color="#202747" />
                  <span>Consulter les stocks</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {filteredAlerts.map((item) => {
                  const percent = Math.min(100, Math.round((item.stockActuel / item.seuilMin) * 100));
                  const isRupture = item.type === 'RUPTURE';
                  const isPeremption = item.type === 'PEREMPTION';

                  const badgeBg = isRupture ? '#FCE8E8' : isPeremption ? '#E9E1F5' : '#FFF3E0';
                  const badgeColor = isRupture ? '#C53030' : isPeremption ? '#7C3AED' : '#D97706';
                  const badgeLabel = isRupture ? 'Rupture Imminente' : isPeremption ? 'Péremption Proche' : 'Stock Faible';

                  return (
                    <div
                      key={item.id}
                      style={{
                        background: '#FFFCFD',
                        borderRadius: '12px',
                        border: '1px solid #F1E5EC',
                        padding: '0.85rem 1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.6rem',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0, flex: '1 1 200px' }}>
                          <img
                            src={getProductImage(item.nom)}
                            alt={item.nom}
                            style={{
                              width: '44px',
                              height: '44px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              border: '1px solid #F1E5EC',
                              flexShrink: 0,
                            }}
                          />
                          <div>
                            <div style={{ fontSize: '0.875rem', fontWeight: 800, color: '#202747' }}>
                              {item.nom}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.15rem' }}>
                              <span style={{ fontSize: '0.7rem', color: '#8A92A6', fontFamily: 'monospace' }}>
                                {item.reference}
                              </span>
                              <span style={{ fontSize: '0.7rem', color: '#8A92A6' }}>•</span>
                              <span style={{ fontSize: '0.7rem', color: '#8A92A6' }}>{item.famille}</span>
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
                            background: badgeBg,
                            color: badgeColor,
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '0.2rem 0.55rem',
                            borderRadius: '999px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {badgeLabel}
                        </span>
                      </div>

                      {/* Stock Level Bar */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                          <span style={{ color: '#4A5568' }}>
                            Quantité actuelle : <strong style={{ color: badgeColor }}>{item.stockActuel} unités</strong> / Seuil minimal : {item.seuilMin}
                          </span>
                          <span style={{ fontWeight: 700, color: badgeColor }}>{percent}%</span>
                        </div>
                        <div
                          style={{
                            width: '100%',
                            height: '5px',
                            borderRadius: '999px',
                            background: '#F1E5EC',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${percent}%`,
                              height: '100%',
                              background: badgeColor,
                              borderRadius: '999px',
                              transition: 'width 0.3s ease',
                            }}
                          />
                        </div>
                      </div>

                      {/* Advice / Echéance */}
                      <div
                        style={{
                          fontSize: '0.74rem',
                          color: '#4A5568',
                          background: '#FDF2F6',
                          padding: '0.35rem 0.65rem',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                        }}
                      >
                        <div>
                          <span style={{ color: '#C96C8E', fontWeight: 600 }}>💡 Conseil réappro : </span>
                          <span>{item.reapproSuggestion}</span>
                        </div>
                        {item.dateEcheance && (
                          <span style={{ color: '#7C3AED', fontWeight: 700, whiteSpace: 'nowrap' }}>
                            Expire : {item.dateEcheance}
                          </span>
                        )}
                      </div>

                      {/* Footer row: Date detection & Action Buttons */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                          paddingTop: '0.35rem',
                          borderTop: '1px solid #FAF0F4',
                        }}
                      >
                        <div style={{ fontSize: '0.7rem', color: '#8A92A6', display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <span>Détectée le {item.dateDetection}</span>
                          <span>•</span>
                          <span style={{ color: '#C96C8E', fontWeight: 600 }}>{item.channels.join(' / ')}</span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => navigate('/produits')}
                            style={{
                              padding: '0.3rem 0.65rem',
                              borderRadius: '6px',
                              background: '#FFFCFD',
                              border: '1px solid #F1E5EC',
                              color: '#202747',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                            }}
                          >
                            <ExternalLink size={12} />
                            <span>Voir produit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => navigate('/commandes')}
                            style={{
                              padding: '0.3rem 0.65rem',
                              borderRadius: '6px',
                              background: '#FDF2F6',
                              border: '1px solid #F6D5E1',
                              color: '#C96C8E',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                            }}
                          >
                            <ShoppingBag size={12} />
                            <span>Réappro</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDismissAlert(item.id, item.nom)}
                            style={{
                              padding: '0.3rem 0.65rem',
                              borderRadius: '6px',
                              background: '#DDF4E8',
                              border: '1px solid #B8E7CE',
                              color: '#1B7340',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                            }}
                          >
                            <CheckCircle2 size={12} />
                            <span>Acquitter</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* COLONNE DROITE : FORMULAIRE DE CONFIGURATION DES ALERTES & POLITIQUE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: 0 }}>
          {/* Form Card */}
          <div
            ref={configSectionRef}
            style={{
              background: '#FFFCFD',
              borderRadius: '14px',
              padding: '1.15rem',
              border: '1px solid #F1E5EC',
              boxShadow: '0 2px 8px rgba(32, 39, 71, 0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
              <Sliders size={17} color="#C96C8E" />
              <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#202747', margin: 0 }}>
                Paramétrer une Alerte
              </h2>
            </div>
            <p style={{ color: '#8A92A6', fontSize: '0.78rem', margin: '0 0 1rem 0' }}>
              Définissez les seuils de surveillance automatique pour chaque article du catalogue.
            </p>

            <form onSubmit={handleCreateAlerte} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {/* Product Selector */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#202747', marginBottom: '0.3rem' }}>
                  ARTICLE DE QUINCAILLERIE CIBLE *
                </label>
                <select
                  value={selectedProduitId}
                  onChange={(e) => setSelectedProduitId(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #F1E5EC',
                    background: '#FDF2F6',
                    fontSize: '0.8rem',
                    color: '#202747',
                    outline: 'none',
                  }}
                >
                  <option value="">Sélectionner un produit dans le catalogue...</option>
                  {produits.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom} ({p.codeBarres || 'Sans code'})
                    </option>
                  ))}
                  {produits.length === 0 && (
                    <>
                      <option value="p-ciment">Ciment SOCOCIM 50 kg</option>
                      <option value="p-tuyau">Tuyaux PVC Pression Ø 32 mm</option>
                      <option value="p-peinture">Peinture blanche vinyle 20 L</option>
                      <option value="p-clous">Clous de charpente en acier 5 cm</option>
                    </>
                  )}
                </select>
              </div>

              {/* Alert Type Interactive Tiles */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#202747', marginBottom: '0.3rem' }}>
                  TYPE DE DÉTECTION AUTOMATIQUE *
                </label>
                <div className="alertes-type-grid">
                  <div
                    onClick={() => setTypeAlerte('STOCK_MIN')}
                    style={{
                      padding: '0.65rem',
                      borderRadius: '8px',
                      border: typeAlerte === 'STOCK_MIN' ? '1.5px solid #E8A5BD' : '1px solid #F1E5EC',
                      background: typeAlerte === 'STOCK_MIN' ? '#FDF2F6' : '#FFFCFD',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.2rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#202747' }}>Stock Minimum</span>
                      {typeAlerte === 'STOCK_MIN' && <CheckCircle2 size={13} color="#C96C8E" />}
                    </div>
                    <span style={{ fontSize: '0.68rem', color: '#8A92A6' }}>Alerte dès que le stock passe sous la réserve.</span>
                  </div>

                  <div
                    onClick={() => setTypeAlerte('PEREMPTION')}
                    style={{
                      padding: '0.65rem',
                      borderRadius: '8px',
                      border: typeAlerte === 'PEREMPTION' ? '1.5px solid #E8A5BD' : '1px solid #F1E5EC',
                      background: typeAlerte === 'PEREMPTION' ? '#FDF2F6' : '#FFFCFD',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.2rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#202747' }}>Péremption</span>
                      {typeAlerte === 'PEREMPTION' && <CheckCircle2 size={13} color="#C96C8E" />}
                    </div>
                    <span style={{ fontSize: '0.68rem', color: '#8A92A6' }}>Préavis avant expiration (peintures, colles).</span>
                  </div>
                </div>
              </div>

              {/* Threshold inputs */}
              {typeAlerte === 'STOCK_MIN' ? (
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#202747', marginBottom: '0.3rem' }}>
                    SEUIL DE DÉCLENCHEMENT (UNITÉS RESTANTES) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={seuil}
                    onChange={(e) => setSeuil(Math.max(1, parseInt(e.target.value) || 1))}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #F1E5EC',
                      background: '#FDF2F6',
                      fontSize: '0.82rem',
                      color: '#202747',
                      outline: 'none',
                    }}
                  />
                  <span style={{ fontSize: '0.68rem', color: '#8A92A6', marginTop: '0.2rem', display: 'block' }}>
                    Une notification sera envoyée dès que le stock atteint ce seuil ou moins.
                  </span>
                </div>
              ) : (
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#202747', marginBottom: '0.3rem' }}>
                    DÉLAI DE PRÉAVIS (JOURS AVANT PÉREMPTION) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={joursAvant}
                    onChange={(e) => setJoursAvant(Math.max(1, parseInt(e.target.value) || 1))}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #F1E5EC',
                      background: '#FDF2F6',
                      fontSize: '0.82rem',
                      color: '#202747',
                      outline: 'none',
                    }}
                  />
                  <span style={{ fontSize: '0.68rem', color: '#8A92A6', marginTop: '0.2rem', display: 'block' }}>
                    Conseillé : 30 jours (J-30) ou 7 jours (J-7) pour les liants et produits chimiques.
                  </span>
                </div>
              )}

              {/* Notification channels checkboxes */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#202747', marginBottom: '0.35rem' }}>
                  CANAUX DE TRANSMISSION AUTORISÉS
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#4A5568', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={notifInApp}
                      onChange={(e) => setNotifInApp(e.target.checked)}
                      style={{ accentColor: '#E8A5BD' }}
                    />
                    <span>Notification In-App (Pastille bandeau et cloche)</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#4A5568', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={notifEmail}
                      onChange={(e) => setNotifEmail(e.target.checked)}
                      style={{ accentColor: '#E8A5BD' }}
                    />
                    <span>Email automatique aux gestionnaires de stock</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#4A5568', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={notifSMS}
                      onChange={(e) => setNotifSMS(e.target.checked)}
                      style={{ accentColor: '#E8A5BD' }}
                    />
                    <span>SMS d’urgence Sénégal (+221)</span>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={createAlerteMutation.isPending}
                style={{
                  marginTop: '0.35rem',
                  padding: '0.6rem 1rem',
                  borderRadius: '10px',
                  background: '#E8A5BD',
                  color: '#202747',
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '0.825rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  boxShadow: '0 2px 8px rgba(232, 165, 189, 0.35)',
                  transition: 'opacity 0.15s ease',
                }}
              >
                <Plus size={16} color="#202747" strokeWidth={2.5} />
                <span>{createAlerteMutation.isPending ? 'Enregistrement...' : 'Enregistrer la Règle d’Alerte'}</span>
              </button>
            </form>
          </div>

          {/* Policy summary card to balance column heights */}
          <div
            style={{
              background: '#FFFCFD',
              borderRadius: '14px',
              padding: '1rem',
              border: '1px solid #F1E5EC',
              boxShadow: '0 2px 8px rgba(32, 39, 71, 0.03)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <ShieldCheck size={16} color="#C96C8E" />
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#202747' }}>
                Politique d'Alertes StockPro Ziguinchor
              </div>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#4A5568', lineHeight: 1.45 }}>
              • Fréquence des vérifications : <strong>En temps réel (60s)</strong>
              <br />
              • Passerelle SMS d'urgence : <strong>+221 77 555 12 34</strong>
              <br />
              • Email d'expédition rapports : <strong>alertes@stockpro-ziguinchor.sn</strong>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 4. TROISIÈME SECTION : HISTORIQUE DES ALERTES ─────────────────── */}
      <div
        ref={historySectionRef}
        style={{
          background: '#FFFCFD',
          borderRadius: '14px',
          padding: '1.15rem',
          border: '1px solid #F1E5EC',
          boxShadow: '0 2px 8px rgba(32, 39, 71, 0.03)',
          width: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <History size={17} color="#C96C8E" />
            <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#202747', margin: 0 }}>
              Historique des Incidents & Résolutions
            </h2>
          </div>
          <span
            style={{
              fontSize: '0.72rem',
              color: '#8A92A6',
              fontWeight: 500,
            }}
          >
            Registre d'audit quincaillerie
          </span>
        </div>

        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #F1E5EC', textAlign: 'left', color: '#8A92A6' }}>
                <th style={{ padding: '0.5rem 0.65rem', fontWeight: 700 }}>DATE & HEURE</th>
                <th style={{ padding: '0.5rem 0.65rem', fontWeight: 700 }}>PRODUIT CONCERNÉ</th>
                <th style={{ padding: '0.5rem 0.65rem', fontWeight: 700 }}>TYPE D'INCIDENT</th>
                <th style={{ padding: '0.5rem 0.65rem', fontWeight: 700 }}>DÉTAILS DU MESSAGE</th>
                <th style={{ padding: '0.5rem 0.65rem', fontWeight: 700 }}>ACTION EFFECTUÉE</th>
                <th style={{ padding: '0.5rem 0.65rem', fontWeight: 700, textAlign: 'center' }}>STATUT</th>
              </tr>
            </thead>
            <tbody>
              {defaultHistory.map((h) => {
                const isCritique = h.gravite === 'CRITIQUE';
                const isResolved = h.statut === 'Résolue';
                return (
                  <tr key={h.id} style={{ borderBottom: '1px solid #FAF0F4' }}>
                    <td style={{ padding: '0.65rem', color: '#8A92A6', whiteSpace: 'nowrap' }}>
                      {h.date}
                    </td>
                    <td style={{ padding: '0.65rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <img
                          src={h.photo}
                          alt={h.produitNom}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            objectFit: 'cover',
                            border: '1px solid #F1E5EC',
                          }}
                        />
                        <strong style={{ color: '#202747' }}>{h.produitNom}</strong>
                      </div>
                    </td>
                    <td style={{ padding: '0.65rem' }}>
                      <span
                        style={{
                          background: isCritique ? '#FCE8E8' : '#FFF3E0',
                          color: isCritique ? '#C53030' : '#D97706',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.45rem',
                          borderRadius: '6px',
                        }}
                      >
                        {h.type}
                      </span>
                    </td>
                    <td style={{ padding: '0.65rem', color: '#4A5568', maxWidth: '300px' }}>
                      {h.message}
                    </td>
                    <td style={{ padding: '0.65rem', color: '#202747', fontWeight: 600 }}>
                      {h.action}
                    </td>
                    <td style={{ padding: '0.65rem', textAlign: 'center' }}>
                      <span
                        style={{
                          background: isResolved ? '#DDF4E8' : '#FFF3E0',
                          color: isResolved ? '#1B7340' : '#D97706',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.5rem',
                          borderRadius: '999px',
                        }}
                      >
                        {h.statut}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── FOOTER ATTACHÉ SANS ESPACE VIDE ───────────────────────────────── */}
      <footer
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          padding: '0.65rem 0.25rem',
          borderTop: '1px solid #F1E5EC',
          color: '#8A92A6',
          fontSize: '0.72rem',
          marginTop: '0.5rem',
        }}
      >
        <div>© 2024 StockPro Ziguinchor. Tous droits réservés.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <span>Plus de contrôle, moins de pertes, plus de profits</span>
          <span style={{ color: '#E8A5BD' }}>💕</span>
        </div>
      </footer>
    </div>
  );
};

export default Alertes;
