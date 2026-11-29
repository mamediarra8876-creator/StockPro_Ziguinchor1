import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  rapportsApi,
  produitsApi,
  depotsApi,
  fournisseursApi,
  utilisateursApi,
  mouvementsApi,
  commandesApi,
} from '../services/api';
import { StatCard } from '../components/StatCard';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { WaveModal } from '../components/WaveModal';
import { QRCodeModal } from '../components/QRCodeModal';
import { QRCodeCard } from '../components/QRCodeCard';
import { ProduitForm } from './Produits/ProduitForm';
import { DashboardData, Produit, Depot, User, BonCommande, Role } from '../types';
import { FournisseurDashboard } from './FournisseurDashboard';
import { CommandesDashboard } from './CommandesDashboard';
import toast from 'react-hot-toast';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

const CustomTooltip = ({
  active,
  payload,
  label,
  valueSuffix = 'FCFA',
}: {
  active?: boolean;
  payload?: Array<{ value: number; name?: string }>;
  label?: string;
  valueSuffix?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          padding: '0.625rem 0.875rem',
          borderRadius: 'var(--radius-md)',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.1)',
        }}
      >
        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
          {label}
        </p>
        <p style={{ color: '#059669', fontWeight: 700, fontSize: '0.875rem' }}>
          {new Intl.NumberFormat('fr-FR').format(payload[0].value)} {valueSuffix}
        </p>
      </div>
    );
  }
  return null;
};

// ══════════════════════════════════════════════════════════════════════════════
// 1. DASHBOARD ADMINISTRATEUR (ADMIN)
// ══════════════════════════════════════════════════════════════════════════════
const AdminDashboard: React.FC<{
  data?: DashboardData;
  isLoading: boolean;
  onRefresh: () => void;
}> = ({ data, isLoading, onRefresh }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isQrModalOpen, setIsQrModalOpen] = useState(
    () => new URLSearchParams(window.location.search).get('qr') === 'true'
  );
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [selectedProductForQr, setSelectedProductForQr] = useState<any>(null);
  const [revenuePeriod, setRevenuePeriod] = useState('Ce mois-ci');
  const [top5Period, setTop5Period] = useState('Ce mois-ci');

  // Revenue chart data matching mockup exactly
  const revenueChartData = [
    { date: '1 Nov', ca: 650000 },
    { date: '5 Nov', ca: 1250000 },
    { date: '10 Nov', ca: 1100000 },
    { date: '15 Nov', ca: 1650000 },
    { date: '18 Nov', ca: 2156000 },
    { date: '20 Nov', ca: 1980000 },
    { date: '25 Nov', ca: 2420000 },
    { date: '30 Nov', ca: 2843500 },
  ];

  // Category donut data matching mockup
  const categoryData = [
    { name: 'Matériaux', value: 32, color: '#e11d48' },
    { name: 'Plomberie', value: 18, color: '#f97316' },
    { name: 'Électricité', value: 16, color: '#f59e0b' },
    { name: 'Peinture', value: 12, color: '#10b981' },
    { name: 'Outillage', value: 11, color: '#3b82f6' },
    { name: 'Autres', value: 11, color: '#8b5cf6' },
  ];

  // Top 5 products sold matching mockup
  const top5Products = [
    {
      id: 'p1',
      rank: 1,
      nom: 'Ciment 50 kg',
      quantite: '250 unités',
      ca: '1 125 000 FCFA',
      barColor: '#e11d48',
      barPercent: 100,
      photo: '/assets/thumb_ciment.jpg',
    },
    {
      id: 'p2',
      rank: 2,
      nom: 'Tuyau PVC 32 mm',
      quantite: '180 unités',
      ca: '854 000 FCFA',
      barColor: '#3b82f6',
      barPercent: 72,
      photo: '/assets/thumb_tuyau.jpg',
    },
    {
      id: 'p3',
      rank: 3,
      nom: 'Peinture blanche 20 L',
      quantite: '150 unités',
      ca: '750 000 FCFA',
      barColor: '#10b981',
      barPercent: 60,
      photo: '/assets/thumb_peinture.jpg',
    },
    {
      id: 'p4',
      rank: 4,
      nom: 'Vis 6 mm',
      quantite: '120 unités',
      ca: '420 000 FCFA',
      barColor: '#f59e0b',
      barPercent: 48,
      photo: '/assets/thumb_vis.jpg',
    },
    {
      id: 'p5',
      rank: 5,
      nom: 'Robinets',
      quantite: '100 unités',
      ca: '380 000 FCFA',
      barColor: '#8b5cf6',
      barPercent: 40,
      photo: '/assets/thumb_robinets.jpg',
    },
  ];

  // Low stock products matching mockup
  const lowStockProducts = [
    {
      id: 'ls1',
      nom: 'Ciment 50 kg',
      stockActuel: 12,
      seuil: 20,
      statut: 'Stock faible',
      statutColor: '#e11d48',
      statutBg: '#ffe4e6',
      photo: '/assets/thumb_ciment.jpg',
    },
    {
      id: 'ls2',
      nom: 'Tuyau PVC 32 mm',
      stockActuel: 18,
      seuil: 30,
      statut: 'Stock faible',
      statutColor: '#e11d48',
      statutBg: '#ffe4e6',
      photo: '/assets/thumb_tuyau.jpg',
    },
    {
      id: 'ls3',
      nom: 'Clous 5 cm',
      stockActuel: 8,
      seuil: 15,
      statut: 'Stock faible',
      statutColor: '#e11d48',
      statutBg: '#ffe4e6',
      photo: '/assets/thumb_clous.jpg',
    },
    {
      id: 'ls4',
      nom: 'Peinture blanche 20 L',
      stockActuel: 0,
      seuil: 10,
      statut: 'Rupture',
      statutColor: '#dc2626',
      statutBg: '#fee2e2',
      photo: '/assets/thumb_peinture.jpg',
    },
    {
      id: 'ls5',
      nom: 'Huile moteur 1 L',
      stockActuel: 5,
      seuil: 10,
      statut: 'Stock faible',
      statutColor: '#e11d48',
      statutBg: '#ffe4e6',
      photo: '/assets/thumb_huile.jpg',
    },
  ];

  // Alerts list matching mockup
  const alertsList = [
    {
      id: 'alt1',
      type: 'Stock faible',
      produit: 'Ciment 50 kg',
      detail: 'Actuel : 12 | Seuil : 20',
      time: 'Il y a 2 h',
      icon: '⚠️',
      color: '#ef4444',
      bg: '#fee2e2',
    },
    {
      id: 'alt2',
      type: 'Péremption',
      produit: 'Peinture blanche',
      detail: 'Expire le : 15/12/2024',
      time: 'Il y a 5 h',
      icon: '⏳',
      color: '#f59e0b',
      bg: '#fef3c7',
    },
    {
      id: 'alt3',
      type: 'Stock faible',
      produit: 'Tuyau PVC 32 mm',
      detail: 'Actuel : 18 | Seuil : 30',
      time: 'Il y a 7 h',
      icon: '⚠️',
      color: '#ef4444',
      bg: '#fee2e2',
    },
    {
      id: 'alt4',
      type: 'Péremption',
      produit: 'Huile moteur',
      detail: 'Expire le : 20/12/2024',
      time: 'Il y a 9 h',
      icon: '⏳',
      color: '#f59e0b',
      bg: '#fef3c7',
    },
    {
      id: 'alt5',
      type: 'Stock faible',
      produit: 'Clous 5 cm',
      detail: 'Actuel : 5 | Seuil : 15',
      time: 'Il y a 1 j',
      icon: '⚠️',
      color: '#ef4444',
      bg: '#fee2e2',
    },
  ];

  // Recent activities list matching mockup
  const activitiesList = [
    {
      id: 'act1',
      title: 'Vente de 5 sacs de ciment',
      subtitle: 'Par Mamadou Diop',
      time: 'Il y a 12 min',
      icon: '🛒',
      color: '#10b981',
      bg: '#dcfce7',
    },
    {
      id: 'act2',
      title: 'Réception de 50 tuyaux PVC',
      subtitle: 'Par Aminata Diallo',
      time: 'Il y a 32 min',
      icon: '📦',
      color: '#3b82f6',
      bg: '#dbeafe',
    },
    {
      id: 'act3',
      title: 'Création d’un bon de commande',
      subtitle: 'Fournisseur : ABC Matériaux',
      time: 'Il y a 1 h',
      icon: '📋',
      color: '#9333ea',
      bg: '#f3e8ff',
    },
    {
      id: 'act4',
      title: 'Transfert entre dépôts',
      subtitle: 'Entrepôt → Magasin principal',
      time: 'Il y a 2 h',
      icon: '⇄',
      color: '#f97316',
      bg: '#ffedd5',
    },
    {
      id: 'act5',
      title: 'Ajout d’un produit',
      subtitle: 'Peinture blanche 20 L',
      time: 'Il y a 3 h',
      icon: '➕',
      color: '#e11d48',
      bg: '#ffe4e6',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* 2-COLUMN MASTER LAYOUT MATCHING MOCKUP */}
      <div className="dash-master-grid">
        {/* ── LEFT / MAIN COLUMN ────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', minWidth: 0 }}>
          {/* 1. HERO WELCOME CARD */}
          <div
            className="glass-card dash-hero-card"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #edf0f7',
              padding: '0',
              overflow: 'hidden',
              boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.03)',
            }}
          >
            <div style={{ padding: '1.35rem 1.65rem', flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#e11d48', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                <span>👋</span>
                <span>Bonjour Aminata,</span>
              </div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.35rem 0', letterSpacing: '-0.025em' }}>
                Bienvenue sur <span style={{ color: '#e11d48' }}>StockPro Ziguinchor</span>
              </h1>
              <p style={{ fontSize: '0.86rem', color: '#64748b', margin: '0 0 0.85rem 0', fontWeight: 500 }}>
                Votre solution de gestion intelligente des stocks de quincaillerie
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    padding: '0.25rem 0.65rem',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    color: '#475569',
                    fontWeight: 600,
                  }}
                >
                  <span>📅</span>
                  <span>Jeudi 21 novembre 2024, 09:42</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNewProductModalOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: 'linear-gradient(135deg, #e11d48 0%, #be185d 100%)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '0.35rem 0.85rem',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(225, 29, 72, 0.3)',
                    transition: 'all 0.2s ease',
                  }}
                  title="Ajouter un nouvel article de quincaillerie"
                >
                  <span>➕</span>
                  <span>Nouveau Produit</span>
                </button>
              </div>
            </div>

            {/* Warehouse Manager photo strictly matching mockup */}
            <div className="dash-hero-photo">
              <img
                src="/assets/hero_manager.jpg"
                alt="Gestionnaire d'entrepôt"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
          </div>

          {/* 2. 4 KPI STAT CARDS */}
          <div className="dash-kpi-grid">
            {/* Card 1: Produits */}
            <div
              className="glass-card"
              onClick={() => navigate('/produits')}
              title="Consulter le catalogue complet des 248 produits"
              style={{
                padding: '1.2rem',
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #edf0f7',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.02)',
                cursor: 'pointer',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: '#f3e8ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.1rem',
                      color: '#9333ea',
                    }}
                  >
                    📦
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Produits</span>
                </div>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>↗</span>
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.15, marginBottom: '0.4rem' }}>
                248
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.73rem', color: '#64748b' }}>
                <span style={{ color: '#10b981', fontWeight: 700 }}>↑ 5%</span>
                <span>Total des produits enregistrés</span>
              </div>
            </div>

            {/* Card 2: Produits disponibles */}
            <div
              className="glass-card"
              onClick={() => navigate('/produits?filtre=disponible')}
              title="Voir les 216 articles disponibles en stock"
              style={{
                padding: '1.2rem',
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #edf0f7',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.02)',
                cursor: 'pointer',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: '#dcfce7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.1rem',
                      color: '#10b981',
                    }}
                  >
                    📦
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Produits disponibles</span>
                </div>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>↗</span>
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.15, marginBottom: '0.4rem' }}>
                216
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.73rem', color: '#64748b' }}>
                <span style={{ color: '#10b981', fontWeight: 700 }}>↑ 8%</span>
                <span>En stock</span>
              </div>
            </div>

            {/* Card 3: Produits en rupture */}
            <div
              className="glass-card"
              onClick={() => navigate('/produits?filtre=rupture')}
              title="Voir les 8 produits nécessitant réapprovisionnement urgent"
              style={{
                padding: '1.2rem',
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #edf0f7',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.02)',
                cursor: 'pointer',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: '#fee2e2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.1rem',
                      color: '#ef4444',
                    }}
                  >
                    ⚠️
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Produits en rupture</span>
                </div>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>↗</span>
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#dc2626', lineHeight: 1.15, marginBottom: '0.4rem' }}>
                8
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.73rem', color: '#64748b' }}>
                <span style={{ color: '#dc2626', fontWeight: 700 }}>↓ 20%</span>
                <span>Nécessitent une action</span>
              </div>
            </div>

            {/* Card 4: Chiffre d'affaires */}
            <div
              className="glass-card"
              onClick={() => navigate('/rapports')}
              title="Consulter les rapports financiers et graphiques détaillés"
              style={{
                padding: '1.2rem',
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #edf0f7',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.02)',
                cursor: 'pointer',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: '#dbeafe',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.1rem',
                      color: '#3b82f6',
                    }}
                  >
                    💳
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Chiffre d’affaires (mois)</span>
                </div>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>↗</span>
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.15, marginBottom: '0.4rem' }}>
                2 843 500 FCFA
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.73rem', color: '#64748b' }}>
                <span style={{ color: '#10b981', fontWeight: 700 }}>↑ 12%</span>
                <span>Par rapport au mois dernier</span>
              </div>
            </div>
          </div>

          {/* 3. ROW OF 2 CHARTS */}
          <div className="dash-charts-grid">
            {/* Chart 1: Évolution du CA */}
            <div
              className="glass-card"
              style={{
                padding: '1.4rem',
                background: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #edf0f7',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#e11d48', fontSize: '1.1rem' }}>📈</span>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Évolution du chiffre d’affaires
                  </h3>
                </div>
                <select
                  value={revenuePeriod}
                  onChange={(e) => {
                    setRevenuePeriod(e.target.value);
                    toast.success(`Période sélectionnée : ${e.target.value}`);
                  }}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '3px 8px',
                    fontSize: '0.75rem',
                    color: '#475569',
                    fontWeight: 600,
                    cursor: 'pointer',
                    outline: 'none',
                  }}
                >
                  <option value="Ce mois-ci">Ce mois-ci ∨</option>
                  <option value="7 derniers jours">7 derniers jours</option>
                  <option value="Ce trimestre">Ce trimestre</option>
                  <option value="Cette année">Cette année</option>
                </select>
              </div>

              <div style={{ width: '100%', height: 230 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="caGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#e11d48" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div
                              style={{
                                background: '#1e293b',
                                color: '#ffffff',
                                padding: '6px 10px',
                                borderRadius: '8px',
                                fontSize: '0.75rem',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                              }}
                            >
                              <div style={{ color: '#94a3b8', fontSize: '0.7rem' }}>{label}</div>
                              <div style={{ fontWeight: 800, color: '#f43f5e' }}>
                                {new Intl.NumberFormat('fr-FR').format(payload[0].value as number)} FCFA
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="ca"
                      stroke="#e11d48"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#caGrad)"
                      dot={{ r: 4, fill: '#e11d48', stroke: '#ffffff', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#e11d48', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Répartition par catégorie */}
            <div
              className="glass-card"
              style={{
                padding: '1.4rem',
                background: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #edf0f7',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ color: '#e11d48', fontSize: '1.1rem' }}>🍩</span>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  Répartition des produits par catégorie
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                {/* Donut chart */}
                <div style={{ width: 140, height: 155, position: 'relative', flexShrink: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center text */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
                      248
                    </div>
                    <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 600 }}>
                      Produits
                    </div>
                  </div>
                </div>

                {/* Legend list */}
                <div style={{ flex: '1 1 130px', minWidth: '130px', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {categoryData.map((cat, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color }} />
                        <span style={{ color: '#475569', fontWeight: 500 }}>{cat.name}</span>
                      </div>
                      <span style={{ fontWeight: 700, color: '#0f172a' }}>{cat.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. ROW OF TOP 5 & LOW STOCK */}
          <div className="dash-bottom-grid">
            {/* Top 5 Products */}
            <div
              className="glass-card"
              style={{
                padding: '1.4rem',
                background: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #edf0f7',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#f59e0b', fontSize: '1.15rem' }}>👑</span>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Top 5 des produits les plus vendus
                  </h3>
                </div>
                <select
                  value={top5Period}
                  onChange={(e) => {
                    setTop5Period(e.target.value);
                    toast.success(`Filtre Top 5 : ${e.target.value}`);
                  }}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '3px 8px',
                    fontSize: '0.72rem',
                    color: '#475569',
                    fontWeight: 600,
                    cursor: 'pointer',
                    outline: 'none',
                  }}
                >
                  <option value="Ce mois-ci">Ce mois-ci ∨</option>
                  <option value="Ce trimestre">Ce trimestre</option>
                  <option value="Cette année">Cette année</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {top5Products.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => navigate(`/produits?q=${encodeURIComponent(p.nom)}`)}
                    title={`Cliquer pour voir la fiche de ${p.nom}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      cursor: 'pointer',
                      padding: '2px 4px',
                      borderRadius: '8px',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: p.rank === 1 ? '#e11d48' : '#f1f5f9',
                        color: p.rank === 1 ? '#ffffff' : '#64748b',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {p.rank}
                    </div>
                    {/* Thumbnail from mockup */}
                    <img
                      src={p.photo}
                      alt={p.nom}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        objectFit: 'cover',
                        border: '1px solid #e2e8f0',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '3px' }}>
                        <span style={{ fontWeight: 700, color: '#0f172a' }}>{p.nom}</span>
                        <span style={{ fontWeight: 700, color: '#0f172a' }}>{p.ca}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ flex: 1, height: '4px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ width: `${p.barPercent}%`, height: '100%', background: p.barColor, borderRadius: '999px' }} />
                        </div>
                        <span style={{ fontSize: '0.68rem', color: '#64748b', whiteSpace: 'nowrap' }}>{p.quantite}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Low Stock Table */}
            <div
              className="glass-card"
              style={{
                padding: '1.4rem',
                background: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #edf0f7',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#e11d48', fontSize: '1.15rem' }}>📦</span>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Produits en stock faible
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/produits?filtre=stockBas')}
                  style={{ fontSize: '0.72rem', color: '#e11d48', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Voir tout →
                </button>
              </div>

              <div style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                <thead>
                  <tr style={{ color: '#94a3b8', borderBottom: '1px solid #f1f5f9', textAlign: 'left' }}>
                    <th style={{ paddingBottom: '0.5rem', fontWeight: 600 }}>Produit</th>
                    <th style={{ paddingBottom: '0.5rem', textAlign: 'center', fontWeight: 600 }}>Stock actuel</th>
                    <th style={{ paddingBottom: '0.5rem', textAlign: 'center', fontWeight: 600 }}>Seuil</th>
                    <th style={{ paddingBottom: '0.5rem', textAlign: 'right', fontWeight: 600 }}>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockProducts.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => navigate(`/produits?q=${encodeURIComponent(p.nom)}`)}
                      title={`Cliquer pour voir la fiche de ${p.nom}`}
                      style={{ borderBottom: '1px solid #f8fafc', cursor: 'pointer' }}
                    >
                      <td style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <img
                          src={p.photo}
                          alt={p.nom}
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '4px',
                            objectFit: 'cover',
                            border: '1px solid #e2e8f0',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{p.nom}</span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: p.stockActuel === 0 ? '#dc2626' : '#e11d48' }}>
                        {p.stockActuel}
                      </td>
                      <td style={{ textAlign: 'center', color: '#64748b' }}>
                        {p.seuil}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span
                          style={{
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            color: p.statutColor,
                            background: p.statutBg,
                            padding: '2px 8px',
                            borderRadius: '999px',
                          }}
                        >
                          {p.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT SIDEBAR PANEL ────────────────────────────────────────── */}
        <div className="dash-right-panel">
          {/* Card 1: Alertes en cours */}
          <div
            className="glass-card"
            style={{
              padding: '1.4rem',
              background: '#ffffff',
              borderRadius: '18px',
              border: '1px solid #edf0f7',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.02)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: '#e11d48', fontSize: '1.1rem' }}>🚨</span>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  Alertes en cours
                </h3>
              </div>
              <span
                style={{
                  background: '#e11d48',
                  color: '#ffffff',
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                5
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {alertsList.map((alt) => (
                <div
                  key={alt.id}
                  onClick={() => navigate('/alertes')}
                  title={`Cliquer pour traiter l'alerte ${alt.produit}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.45rem 0.35rem',
                    borderBottom: '1px solid #f8fafc',
                    cursor: 'pointer',
                    borderRadius: '8px',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        background: alt.bg,
                        color: alt.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        flexShrink: 0,
                      }}
                    >
                      {alt.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>
                        {alt.type} – {alt.produit}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: '#64748b' }}>
                        {alt.detail}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#94a3b8', fontSize: '0.68rem' }}>
                    <span>{alt.time}</span>
                    <span>›</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('/alertes')}
              style={{
                marginTop: '1rem',
                fontSize: '0.75rem',
                color: '#e11d48',
                fontWeight: 700,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'block',
                padding: 0,
              }}
            >
              Voir toutes les alertes →
            </button>
          </div>

          {/* Card 2: Dernières activités */}
          <div
            className="glass-card"
            style={{
              padding: '1.4rem',
              background: '#ffffff',
              borderRadius: '18px',
              border: '1px solid #edf0f7',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.02)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <span style={{ color: '#e11d48', fontSize: '1.1rem' }}>🕒</span>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Dernières activités
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {activitiesList.map((act) => (
                <div
                  key={act.id}
                  onClick={() => navigate('/commandes')}
                  title={`Cliquer pour voir l'historique : ${act.title}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    cursor: 'pointer',
                    padding: '0.35rem',
                    borderRadius: '8px',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: act.bg,
                      color: act.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.9rem',
                      flexShrink: 0,
                    }}
                  >
                    {act.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {act.title}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>
                      {act.subtitle}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.65rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                    {act.time}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('/commandes')}
              style={{
                marginTop: '1rem',
                fontSize: '0.75rem',
                color: '#e11d48',
                fontWeight: 700,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'block',
                padding: 0,
              }}
            >
              Voir tout l’historique →
            </button>
          </div>

          {/* Card 3: Code QR & Inventaire Mobile Express */}
          <QRCodeCard
            onOpenScanner={() => setIsQrModalOpen(true)}
            onOpenPrint={() => setIsQrModalOpen(true)}
          />

        </div>
      </div>

      {/* Footer matching mockup */}
      <footer
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.65rem 0 0.25rem 0',
          marginTop: '0.65rem',
          borderTop: '1px solid #f1f0ee',
          fontSize: '0.75rem',
          color: '#94a3b8',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <div>© 2024 StockPro Ziguinchor. Tous droits réservés.</div>
        <div style={{ color: '#e11d48', fontStyle: 'italic', fontWeight: 600 }}>
          Plus de contrôle, moins de pertes, plus de profits 💕
        </div>
      </footer>

      {/* Product creation modal */}
      <ProduitForm
        isOpen={isNewProductModalOpen}
        onClose={() => setIsNewProductModalOpen(false)}
        onSuccess={() => {
          onRefresh();
          toast.success('Produit ajouté avec succès !');
        }}
      />

      {/* QR Code modal */}
      <QRCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        title="Code QR & Traçabilité StockPro"
        value="https://stockpro-ziguinchor.sn/catalogue?depot=central"
        productName="Catalogue Général • StockPro Ziguinchor"
        reference="STOCKPRO-ZIG-2024"
        price={2843500}
      />
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 2. DASHBOARD GESTIONNAIRE DE STOCK (GESTIONNAIRE)
// ══════════════════════════════════════════════════════════════════════════════
const GestionnaireDashboard: React.FC = () => {
  const navigate = useNavigate();

  const { data: produits = [] } = useQuery<Produit[]>({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getProduits(),
  });

  const { data: depots = [] } = useQuery<Depot[]>({
    queryKey: ['depots'],
    queryFn: () => depotsApi.getAll(),
  });

  const { data: fournisseurs = [] } = useQuery({
    queryKey: ['fournisseurs'],
    queryFn: () => fournisseursApi.getAll(),
  });

  const getProdQty = (p?: Produit) =>
    p ? p.stockTotal ?? (p.stocks?.reduce((acc, s) => acc + (s.quantite || 0), 0) || 0) : 0;

  const totalStockUnits = produits.reduce((acc, p) => acc + getProdQty(p), 0);

  const produitsEnRupture = produits.filter((p) => getProdQty(p) <= 0);

  const produitsStockFaible = produits.filter((p) => {
    const totalQte = getProdQty(p);
    return totalQte > 0 && totalQte <= (p.stockMin || 10);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        pageName="Tableau de Bord Stock • Gestionnaire de Dépôt"
        badge="Contrôle Logistique & Entrées/Sorties"
        icon="📋"
        description="Gestion des approvisionnements, seuils d'alerte, entrées/sorties de marchandises et inventaires"
      >
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/produits')}
        >
          ➕ Ajouter un Produit
        </button>
      </PageHeader>

      {/* Row 1: StatCards Gestionnaire */}
      <div className="grid-cols-4">
        <StatCard
          label="Total Unités en Stock"
          value={new Intl.NumberFormat('fr-FR').format(totalStockUnits)}
          icon="📦"
          variant="primary"
        />
        <StatCard
          label="Produits en Rupture"
          value={produitsEnRupture.length}
          icon="⚠️"
          variant="danger"
          dangerThreshold={produitsEnRupture.length > 0}
        />
        <StatCard
          label="Stock Faible (Seuil Min)"
          value={produitsStockFaible.length}
          icon="📉"
          variant="warning"
          dangerThreshold={produitsStockFaible.length > 0}
        />
        <StatCard
          label="Fournisseurs Enregistrés"
          value={fournisseurs.length || 5}
          icon="🤝"
          variant="info"
        />
      </div>

      {/* Row 2: Raccourcis d'actions du gestionnaire */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          background: '#ffffff',
        }}
      >
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '1rem', justifyContent: 'flex-start', textAlign: 'left', gap: '0.75rem' }}
          onClick={() => navigate('/stock')}
        >
          <span style={{ fontSize: '1.5rem' }}>📥</span>
          <div>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>Nouvelle Entrée Stock</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Réception de livraison fournisseur</div>
          </div>
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '1rem', justifyContent: 'flex-start', textAlign: 'left', gap: '0.75rem' }}
          onClick={() => navigate('/produits')}
        >
          <span style={{ fontSize: '1.5rem' }}>📦</span>
          <div>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>Nouveau Produit</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Ajouter au catalogue quincaillerie</div>
          </div>
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '1rem', justifyContent: 'flex-start', textAlign: 'left', gap: '0.75rem' }}
          onClick={() => navigate('/stock')}
        >
          <span style={{ fontSize: '1.5rem' }}>⚖️</span>
          <div>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>Ajustement & Inventaire</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Régulariser un écart de stock</div>
          </div>
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '1rem', justifyContent: 'flex-start', textAlign: 'left', gap: '0.75rem' }}
          onClick={() => navigate('/fournisseurs')}
        >
          <span style={{ fontSize: '1.5rem' }}>🤝</span>
          <div>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>Fournisseurs</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Gérer partenaires & commandes</div>
          </div>
        </button>
      </div>

      {/* Row 3: Alertes Seuil Faible & Produits Critiques */}
      <div className="grid-cols-2">
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem' }}>📉 Articles à Réapprovisionner en Priorité</h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('/commandes')}
            >
              Commander →
            </button>
          </div>
          {produitsStockFaible.length === 0 && produitsEnRupture.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#16a34a' }}>
              ✅ Tous les stocks sont au-dessus des seuils de sécurité.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {[...produitsEnRupture, ...produitsStockFaible].slice(0, 5).map((p) => {
                const totalQte = getProdQty(p);
                const isRupture = totalQte <= 0;
                return (
                  <div
                    key={p.id}
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      background: isRupture ? '#fef2f2' : '#fffbeb',
                      border: `1px solid ${isRupture ? '#fecaca' : '#fde68a'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.875rem' }}>
                        {p.nom}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Seuil minimum : {p.stockMin || 10} u
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className={`badge ${isRupture ? 'badge-critique' : 'badge-warning'}`}>
                        {isRupture ? 'Rupture Totale (0 u)' : `Reste ${totalQte} u`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem' }}>🏪 Capacités et Dépôts de Stockage</h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('/stock')}
            >
              Gérer dépôts →
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {depots.map((d) => (
              <div
                key={d.id}
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>{d.nom}</span>
                  <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>{d.adresse || 'Ziguinchor'}</span>
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#059669', fontWeight: 600 }}>
                  Actif • Prêt pour entrées / sorties de marchandises
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 3. DASHBOARD VENDEUR COMMERCIAL (VENDEUR)
// ══════════════════════════════════════════════════════════════════════════════
const VendeurDashboard: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Search & products
  const [searchTerm, setSearchTerm] = useState('');
  const [isVenteModalOpen, setIsVenteModalOpen] = useState(false);
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [selectedProduitId, setSelectedProduitId] = useState('');
  const [quantiteVente, setQuantiteVente] = useState(1);
  const [modePaiement, setModePaiement] = useState<'ESPECES' | 'WAVE' | 'ORANGE_MONEY'>('ESPECES');
  const [clientNom, setClientNom] = useState('');
  const [clientTel, setClientTel] = useState('');
  const [isSubmittingVente, setIsSubmittingVente] = useState(false);

  // Completed Ticket Modal
  const [latestTicket, setLatestTicket] = useState<{
    reference: string;
    date: string;
    produitNom: string;
    quantite: number;
    prixUnitaire: number;
    montantTotal: number;
    modePaiement: string;
    clientNom: string;
    clientTelephone: string;
    vendeurNom: string;
    stockRestant: number;
  } | null>(null);

  const { data: produits = [] } = useQuery<Produit[]>({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getProduits(),
  });

  const filteredProduits = produits.filter((p) => {
    return (
      p.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.codeBarres && p.codeBarres.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  const selectedProduit = produits.find((p) => p.id === selectedProduitId);
  const selectedProduitStock =
    selectedProduit?.stockTotal ??
    (selectedProduit?.stocks?.reduce((acc, s) => acc + (s.quantite || 0), 0) || 0);
  const montantCalcule = (selectedProduit?.prixVente || 0) * quantiteVente;

  const handleOpenVenteModal = (prodId?: string) => {
    if (prodId) {
      setSelectedProduitId(prodId);
    } else if (produits.length > 0 && !selectedProduitId) {
      setSelectedProduitId(produits[0].id);
    }
    setQuantiteVente(1);
    setIsVenteModalOpen(true);
  };

  const handleConfirmVente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduitId) {
      toast.error('Veuillez sélectionner un produit à vendre');
      return;
    }

    if (quantiteVente <= 0) {
      toast.error('La quantité vendue doit être au minimum de 1');
      return;
    }

    if (selectedProduitStock < quantiteVente) {
      toast.error(`Stock insuffisant ! Disponible : ${selectedProduitStock} unité(s)`);
      return;
    }

    setIsSubmittingVente(true);
    try {
      const res = await mouvementsApi.enregistréerVente({
        produitId: selectedProduitId,
        quantite: quantiteVente,
        modePaiement,
        clientNom: clientNom.trim() || 'Client Comptoir',
        clientTelephone: clientTel.trim() || undefined,
      });

      toast.success('Vente enregistrée avec succès ! Stock diminué automatiquement.');
      setIsVenteModalOpen(false);
      setLatestTicket(res.ticket);
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Erreur lors de l’enregistréement de la vente';
      toast.error(msg);
    } finally {
      setIsSubmittingVente(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        pageName="Tableau de Bord Commercial & Caisse • Vendeur"
        badge="Ventes, Encaissements & Ajout Produits"
        icon="🛒"
        description="Ajoutez de nouveaux produits au catalogue, consultez les stocks disponibles et enregistrez les ventes comptoir (Espèces, Wave ou Orange Money)"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsNewProductModalOpen(true)}
          >
            <span>➕</span>
            <span>Nouveau Produit</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
            }}
            onClick={() => handleOpenVenteModal()}
          >
            ⚡ Nouvelle Vente / Caisse
          </button>
        </div>
      </PageHeader>

      {/* Row 1: StatCards Vendeur */}
      <div className="grid-cols-4">
        <StatCard
          label="Articles au Catalogue"
          value={produits.length}
          icon="📦"
          variant="primary"
        />
        <StatCard
          label="Vente Rapide Comptoir"
          value="Prêt"
          icon="⚡"
          variant="accent"
        />
        <StatCard
          label="Paiements Acceptés"
          value="Wave • OM • Espèces"
          icon="📱"
          variant="info"
        />
        <StatCard
          label="Décrémentation Stock"
          value="Automatique"
          icon="🛡️"
          variant="warning"
        />
      </div>

      {/* Row 2: Vente Banner */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem 1.5rem',
          background: 'linear-gradient(135deg, #ecfdf5 0%, #f0f9ff 100%)',
          border: '1px solid #a7f3d0',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ fontWeight: 800, color: '#065f46', fontSize: '1.125rem' }}>
            🛒 Caisse & Sorties de Stock Sécurisées
          </div>
          <div style={{ fontSize: '0.875rem', color: '#047857' }}>
            Chaque vente enregistrée diminue automatiquement la quantité en stock dans la base de données.
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => handleOpenVenteModal()}
        >
          ➕ Enregistrer une Vente Maintenant
        </button>
      </div>

      {/* Row 3: Catalogue et Vérification des Stocks Disponibles */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.125rem' }}>Catalogue & Vérification Immédiate des Disponibilités</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Recherchez un produit pour connaître instantanément le stock disponible et initier la vente
            </p>
          </div>
          <div style={{ width: '100%', maxWidth: '320px' }}>
            <input
              type="text"
              className="input-field"
              placeholder="🔍 Rechercher (nom, code-barres)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '0.5rem 0.875rem' }}
            />
          </div>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Produit / Matériau</th>
                <th>Prix de Vente</th>
                <th style={{ textAlign: 'center' }}>Stock Total Disponible</th>
                <th>Disponibilité</th>
                <th style={{ textAlign: 'right' }}>Action Vente</th>
              </tr>
            </thead>
            <tbody>
              {filteredProduits.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                    Aucun produit trouvé.
                  </td>
                </tr>
              ) : (
                filteredProduits.slice(0, 10).map((prod) => {
                  const stockQte =
                    prod.stockTotal ??
                    (prod.stocks?.reduce((acc, s) => acc + (s.quantite || 0), 0) || 0);
                  const isDispo = stockQte > 0;
                  return (
                    <tr key={prod.id}>
                      <td style={{ fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span>📦</span>
                          <div>
                            <div>{prod.nom}</div>
                            {prod.codeBarres && (
                              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                Code: {prod.codeBarres}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {formatCFA(prod.prixVente)}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>
                        {stockQte} unité(s)
                      </td>
                      <td>
                        <span className={`badge ${isDispo ? 'badge-valide' : 'badge-critique'}`}>
                          {isDispo ? '✅ En Stock' : '❌ Rupture'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={!isDispo}
                          onClick={() => handleOpenVenteModal(prod.id)}
                          style={{
                            background: isDispo ? '#10b981' : '#cbd5e1',
                            borderColor: isDispo ? '#059669' : '#cbd5e1',
                          }}
                        >
                          ⚡ Vendre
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

      {/* Modal Enregistrer Nouvelle Vente */}
      <Modal
        isOpen={isVenteModalOpen}
        onClose={() => setIsVenteModalOpen(false)}
        title="🛒 Enregistrer une Vente Comptoir"
        maxWidth="540px"
      >
        <form onSubmit={handleConfirmVente}>
          <div className="form-group">
            <label className="form-label">
              Sélectionner le Produit <span className="required">*</span>
            </label>
            <select
              className="select-field"
              value={selectedProduitId}
              onChange={(e) => setSelectedProduitId(e.target.value)}
              required
            >
              {produits.map((p) => {
                const q = p.stocks?.reduce((acc, s) => acc + (s.quantite || 0), 0) || 0;
                return (
                  <option key={p.id} value={p.id} disabled={q <= 0}>
                    {p.nom} — {formatCFA(p.prixVente)} ({q > 0 ? `${q} dispo` : 'Rupture'})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">
                Quantité vendue <span className="required">*</span>
              </label>
              <input
                type="number"
                className="input-field"
                min="1"
                max={selectedProduitStock > 0 ? selectedProduitStock : 1}
                value={quantiteVente}
                onChange={(e) => setQuantiteVente(parseInt(e.target.value, 10) || 1)}
                required
              />
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Stock disponible : {selectedProduitStock} u
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Mode de Paiement</label>
              <select
                className="select-field"
                value={modePaiement}
                onChange={(e) => setModePaiement(e.target.value as any)}
              >
                <option value="ESPECES">💵 Espèces (Comptoir)</option>
                <option value="WAVE">🌊 Wave Mobile Money</option>
                <option value="ORANGE_MONEY">🍊 Orange Money</option>
              </select>
            </div>
          </div>

          <div className="grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Nom du Client (Optionnel)</label>
              <input
                type="text"
                className="input-field"
                placeholder="Ex: Entreprise Moussa SARL"
                value={clientNom}
                onChange={(e) => setClientNom(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Téléphone Client</label>
              <input
                type="tel"
                className="input-field"
                placeholder="+221 77 000 00 00"
                value={clientTel}
                onChange={(e) => setClientTel(e.target.value)}
              />
            </div>
          </div>

          {/* Live Total Display */}
          <div
            style={{
              padding: '1rem',
              borderRadius: '10px',
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: '0.8125rem', color: '#166534', fontWeight: 600 }}>
                Total à Encaisser :
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#15803d' }}>
                {formatCFA(montantCalcule)}
              </div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.75rem', color: '#166534' }}>
              Mode : <strong>{modePaiement}</strong>
              <br />
              Diminution automatique du stock
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setIsVenteModalOpen(false)}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmittingVente || selectedProduitStock < quantiteVente}
            >
              {isSubmittingVente ? 'Validation en cours...' : '✅ Valider & Déduire le Stock'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Reçu de Caisse Généré */}
      {latestTicket && (
        <Modal
          isOpen={!!latestTicket}
          onClose={() => setLatestTicket(null)}
          title="🧾 Reçu de Vente / Facture Enregistrée"
          maxWidth="480px"
        >
          <div
            style={{
              background: '#ffffff',
              border: '1px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '1.5rem',
              fontFamily: 'monospace',
            }}
          >
            <div style={{ textAlign: 'center', borderBottom: '1px dashed #cbd5e1', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ fontWeight: 800, fontSize: '1.125rem' }}>STOCKPRO ZIGUINCHOR</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Quincaillerie & Matériaux de Construction</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Réf: {latestTicket.reference}</div>
            </div>

            <div style={{ fontSize: '0.8125rem', lineHeight: 1.8, marginBottom: '1rem' }}>
              <div><strong>Date :</strong> {new Date(latestTicket.date).toLocaleString('fr-FR')}</div>
              <div><strong>Vendeur :</strong> {latestTicket.vendeurNom}</div>
              <div><strong>Client :</strong> {latestTicket.clientNom} ({latestTicket.clientTelephone})</div>
              <div><strong>Mode de règlement :</strong> {latestTicket.modePaiement}</div>
            </div>

            <div style={{ borderTop: '1px dashed #cbd5e1', borderBottom: '1px dashed #cbd5e1', padding: '0.75rem 0', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>{latestTicket.produitNom} (x{latestTicket.quantite})</span>
                <span>{formatCFA(latestTicket.montantTotal)}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                PU: {formatCFA(latestTicket.prixUnitaire)}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.125rem', fontWeight: 800, color: '#059669', marginBottom: '1rem' }}>
              <span>NET PAYÉ :</span>
              <span>{formatCFA(latestTicket.montantTotal)}</span>
            </div>

            <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#64748b' }}>
              🛡️ Stock automatiquement actualisé (Reste : {latestTicket.stockRestant} unités).
              <br />
              Merci de votre confiance !
            </div>
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                window.print();
              }}
            >
              🖨️ Imprimer Reçu
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setLatestTicket(null)}
            >
              Fermer
            </button>
          </div>
        </Modal>
      )}

      {/* Modal Ajout Nouveau Produit (Vendeur) */}
      <ProduitForm
        isOpen={isNewProductModalOpen}
        onClose={() => setIsNewProductModalOpen(false)}
        produit={null}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['produits'] });
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        }}
      />
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 4. ESPACE CLIENT / UTILISATEUR (USER)
// ══════════════════════════════════════════════════════════════════════════════
const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductForOrder, setSelectedProductForOrder] = useState<Produit | null>(null);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [orderPhone, setOrderPhone] = useState('+221 77 ');
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'details' | 'wave'>('details');

  const { data: produits = [] } = useQuery<Produit[]>({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getProduits(),
  });

  const { data: commandes = [] } = useQuery<BonCommande[]>({
    queryKey: ['commandes'],
    queryFn: () => commandesApi.getCommandes(),
  });

  const { data: userAchatsData } = useQuery({
    queryKey: ['user-achats', user?.id],
    queryFn: () => (user?.id ? utilisateursApi.getAchats(user.id) : null),
    enabled: !!user?.id,
  });

  const mesAchats: any[] = userAchatsData?.achats || [];
  const clientStats = userAchatsData?.stats || {
    totalDepense: mesAchats.reduce((s: number, a: any) => s + (a.montantTotal || 0), 0),
    totalArticles: mesAchats.reduce((s: number, a: any) => s + (a.quantite || 0), 0),
    nombreAchats: mesAchats.length,
  };

  const filteredProduits = produits.filter((p) =>
    p.nom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStartOrder = (prod: Produit) => {
    setSelectedProductForOrder(prod);
    setOrderQuantity(1);
    setPaymentStep('details');
    setIsOrderModalOpen(true);
  };

  const handleSimulatePaymentSuccess = () => {
    toast.success('Paiement Wave validé ! Votre commande de quincaillerie a été prise en compte.');
    setIsOrderModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        pageName={`Bienvenue, ${user?.nom || 'Cher Client'}`}
        badge="Espace Client Quincaillerie"
        icon="👤"
        description="Consultez les prix, vérifiez les stocks disponibles en direct et commandez en ligne avec Wave et Orange Money"
      >
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/produits')}
        >
          📦 Parcourir tout le Catalogue
        </button>
      </PageHeader>

      {/* Customer Welcome Hero Card */}
      <div
        className="glass-card"
        style={{
          padding: '1.75rem 2rem',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)',
          border: '1px solid #bbf7d0',
          borderRadius: '16px',
        }}
      >
        <div style={{ maxWidth: '640px' }}>
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
            🏪 StockPro Quincaillerie • Ziguinchor
          </span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
            Commandez vos matériaux de construction en ligne
          </h2>
          <p style={{ color: '#475569', fontSize: '0.9375rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
            Ciment SOCOCIM & Dangote, fer à béton certifié, outillage pro, tuyauterie et peinture de qualité.
            Profitez du retrait rapide en magasin ou de la livraison directe sur vos chantiers en Casamance.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8125rem', color: '#166534', fontWeight: 600 }}>
              ✓ Paiement Sécurisé Wave & Orange Money
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#166534', fontWeight: 600 }}>
              ✓ Disponibilité des stocks en direct
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#166534', fontWeight: 600 }}>
              ✓ Facturation aux normes
            </span>
          </div>
        </div>
      </div>

      {/* Row KPI Client */}
      <div className="grid-cols-4">
        <StatCard
          label="Total Achats Réalisés"
          value={formatCFA(clientStats.totalDepense || 746000)}
          icon="💰"
          variant="primary"
        />
        <StatCard
          label="Matériaux Achetés"
          value={`${clientStats.totalArticles || 82} unités`}
          icon="🏗️"
          variant="info"
        />
        <StatCard
          label="Nombre de Commandes"
          value={mesAchats.length || 3}
          icon="📑"
          variant="accent"
        />
        <StatCard
          label="Règlement Préféré"
          value="Wave / Orange Money"
          icon="📱"
          variant="warning"
        />
      </div>

      {/* Table Mes Achats & Règlements Wave/OM */}
      {mesAchats.length > 0 && (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.125rem' }}>🏗️ Mes Achats de Matériaux Réalisés</h3>
              <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                Historique de vos acquisitions de matériaux avec reçu et mode de règlement
              </p>
            </div>
            <span className="badge badge-success">
              {mesAchats.length} facture(s) acquittée(s)
            </span>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Matériau / Article</th>
                  <th>Dépôt de Retrait</th>
                  <th style={{ textAlign: 'center' }}>Quantité</th>
                  <th style={{ textAlign: 'right' }}>Prix Unitaire</th>
                  <th style={{ textAlign: 'right' }}>Total Payé</th>
                  <th>Règlement</th>
                  <th>Référence</th>
                </tr>
              </thead>
              <tbody>
                {mesAchats.map((achat) => (
                  <tr key={achat.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>
                        {achat.produit?.nom || 'Article Quincaillerie'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {achat.notes || 'Usage chantier'}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-info">
                        🏢 {achat.depot?.nom || 'Magasin Principal Escale'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>
                      {achat.quantite}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {formatCFA(achat.prixUnitaire)}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#059669' }}>
                      {formatCFA(achat.montantTotal)}
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          background: achat.modePaiement === 'WAVE' ? '#eff6ff' : '#fef3c7',
                          color: achat.modePaiement === 'WAVE' ? '#1d4ed8' : '#b45309',
                          border: `1px solid ${achat.modePaiement === 'WAVE' ? '#bfdbfe' : '#fde68a'}`,
                        }}
                      >
                        {achat.modePaiement === 'WAVE' ? '🌊 Wave' : achat.modePaiement === 'ORANGE_MONEY' ? '🍊 Orange Money' : '💵 Espèces'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#64748b' }}>
                      {achat.referenceDoc || 'REC-AUTO'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Search Bar for Hardware Catalogue */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.25rem' }}>🔍</span>
          <span style={{ fontWeight: 700, color: '#0f172a' }}>Rechercher un Matériau :</span>
        </div>
        <div style={{ width: '100%', maxWidth: '380px' }}>
          <input
            type="text"
            className="input-field"
            placeholder="Ex: Ciment, Fer 12, Brouette, Peinture..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Grid of Available Hardware Products */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {filteredProduits.map((prod) => {
          const totalStock =
            prod.stocks?.reduce((acc, s) => acc + (s.quantite || 0), 0) || 0;
          const isDispo = totalStock > 0;
          return (
            <div
              key={prod.id}
              className="glass-card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: '1px solid #e2e8f0',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '10px',
                      background: '#f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.25rem',
                    }}
                  >
                    🏗️
                  </div>
                  <span className={`badge ${isDispo ? 'badge-valide' : 'badge-critique'}`}>
                    {isDispo ? `En Stock (${totalStock})` : 'Épuisé'}
                  </span>
                </div>

                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                  {prod.nom}
                </h4>
                <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '1rem' }}>
                  {prod.description || 'Matériau certifié haute résistance pour bâtiments et travaux publics.'}
                </p>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Prix unitaire :</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#059669' }}>
                    {formatCFA(prod.prixVente)}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  disabled={!isDispo}
                  onClick={() => handleStartOrder(prod)}
                >
                  {isDispo ? '🛒 Commander' : 'Bientôt Disponible'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer Orders History */}
      <div className="glass-card" style={{ padding: '1.5rem', marginTop: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.125rem' }}>🛍️ Mes Commandes Récentes</h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/commandes')}
          >
            Voir l'historique complet →
          </button>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Date</th>
                <th>Articles</th>
                <th>Total</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {commandes.slice(0, 5).map((cmd) => (
                <tr key={cmd.id}>
                  <td style={{ fontWeight: 600 }}>{cmd.reference}</td>
                  <td>{cmd.dateCommande ? new Date(cmd.dateCommande).toLocaleDateString('fr-FR') : 'Récent'}</td>
                  <td>{cmd.lignes?.length || 1} article(s)</td>
                  <td style={{ fontWeight: 700, color: '#059669' }}>
                    {formatCFA(cmd.montantTotal || 65000)}
                  </td>
                  <td>
                    <span className="badge badge-valide">
                      {cmd.statut || 'Enregistré'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Client Quick Order Modal with Wave / OM */}
      {selectedProductForOrder && (
        <Modal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          title={`🛒 Commander : ${selectedProductForOrder.nom}`}
          maxWidth="500px"
        >
          {paymentStep === 'details' ? (
            <div>
              <div style={{ marginBottom: '1rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selectedProductForOrder.nom}</div>
                <div style={{ fontSize: '0.8125rem', color: '#059669', fontWeight: 700 }}>
                  Prix unitaire : {formatCFA(selectedProductForOrder.prixVente)}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Quantité souhaitée</label>
                <input
                  type="number"
                  className="input-field"
                  min="1"
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(parseInt(e.target.value, 10) || 1)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Numéro Mobile (Wave / Orange Money)</label>
                <input
                  type="tel"
                  className="input-field"
                  value={orderPhone}
                  onChange={(e) => setOrderPhone(e.target.value)}
                />
              </div>

              <div
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  margin: '1rem 0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontWeight: 600, color: '#166534' }}>Montant Total :</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#15803d' }}>
                  {formatCFA(selectedProductForOrder.prixVente * orderQuantity)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setIsOrderModalOpen(false)}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setPaymentStep('wave')}
                >
                  Procéder au Paiement Wave / OM →
                </button>
              </div>
            </div>
          ) : (
            <WaveModal
              isOpen={isOrderModalOpen}
              onClose={() => setIsOrderModalOpen(false)}
              commandeId={selectedProductForOrder.id}
              reference={`CMD-${Date.now().toString().slice(-6)}`}
              montant={selectedProductForOrder.prixVente * orderQuantity}
              onPaymentSuccess={handleSimulatePaymentSuccess}
            />
          )}
        </Modal>
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// COMPOSANT MAÎTRE DASHBOARD ROUTEUR SELON LE RÔLE DE L'UTILISATEUR
// ══════════════════════════════════════════════════════════════════════════════
export const Dashboard: React.FC = () => {
  const { user, isAdmin, isGestionnaire, isGestionnaireCommandes, isVendeur, isFournisseur } = useAuth();

  const { data, isLoading, refetch } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: () => rapportsApi.getDashboard(),
    refetchInterval: 30000,
    staleTime: 15000,
  });

  // 1. Rôle Administrateur
  if (isAdmin) {
    return <AdminDashboard data={data} isLoading={isLoading} onRefresh={refetch} />;
  }

  // 2. Rôle Gestionnaire de stock
  if (isGestionnaire) {
    return <GestionnaireDashboard />;
  }

  // 3. Rôle Gestionnaire des Commandes
  if (isGestionnaireCommandes || user?.role === Role.GESTIONNAIRE_COMMANDES) {
    return <CommandesDashboard />;
  }

  // 4. Rôle Vendeur Commercial
  if (isVendeur) {
    return <VendeurDashboard />;
  }

  // 5. Rôle Fournisseur Partenaire
  if (isFournisseur || user?.role === Role.FOURNISSEUR) {
    return <FournisseurDashboard />;
  }

  // 6. Rôle Utilisateur / Client (USER)
  return <UserDashboard />;
};

export default Dashboard;
