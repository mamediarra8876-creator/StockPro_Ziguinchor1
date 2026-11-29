import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Users,
  ClipboardList,
  ShoppingCart,
  BarChart3,
  ArrowLeftRight,
  Repeat,
  Building2,
  Bell,
  FileText,
  UserCheck,
  MessageSquareWarning,
  Settings,
  MapPin,
  X,
  PlusCircle,
  Store,
  Truck,
  ShoppingBag,
} from 'lucide-react';
import { useAlerts } from '../hooks/useAlerts';
import { useAuth } from '../hooks/useAuth';
import { Role } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItemConfig {
  to: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { activeCount } = useAlerts();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const role = user?.role || Role.ADMIN;
  const alertBadge = activeCount > 0 ? activeCount : 5;

  // Distinct visual identity & navigation menu per role
  const getRoleThemeAndMenu = (): {
    workspaceTitle: string;
    subtitle: string;
    accentColor: string;
    activeBg: string;
    activeBorder: string;
    badgeBg: string;
    badgeText: string;
    quote: string;
    items: NavItemConfig[];
    quickAction?: { label: string; to: string };
  } => {
    switch (role) {
      case Role.GESTIONNAIRE:
        return {
          workspaceTitle: 'Espace Gestionnaire Stock',
          subtitle: 'Pilotage logistique, dépôts & inventaires',
          accentColor: '#1D4ED8',
          activeBg: '#EFF6FF',
          activeBorder: '#BFDBFE',
          badgeBg: '#DBEAFE',
          badgeText: '#1E40AF',
          quote: 'Maîtrise des flux & zéro rupture en entrepôt',
          quickAction: { label: 'Nouveau Produit', to: '/produits?nouveau=true' },
          items: [
            { to: '/dashboard', label: 'Pilotage des Stocks', icon: LayoutDashboard },
            { to: '/produits', label: 'Catalogue & Articles', icon: Package },
            { to: '/categories', label: 'Familles & Rayons', icon: FolderTree },
            { to: '/stock', label: 'État des Stocks', icon: BarChart3 },
            { to: '/mouvements', label: 'Entrées & Sorties', icon: ArrowLeftRight },
            { to: '/transferts', label: 'Transferts Dépôts', icon: Repeat },
            { to: '/depots', label: 'Entrepôts & Dépôts', icon: Building2 },
            { to: '/fournisseurs', label: 'Fournisseurs', icon: Users },
            { to: '/alertes', label: 'Centre des Alertes', icon: Bell, badge: alertBadge },
            { to: '/rapports', label: 'Rapports Inventaire', icon: FileText },
          ],
        };

      case Role.VENDEUR:
        return {
          workspaceTitle: 'Espace Vendeur & Caisse',
          subtitle: 'Ventes comptoir, encaissements & produits',
          accentColor: '#059669',
          activeBg: '#ECFDF5',
          activeBorder: '#A7F3D0',
          badgeBg: '#D1FAE5',
          badgeText: '#065F46',
          quote: 'Service client rapide & stock mis à jour en direct',
          quickAction: { label: 'Ajouter un Produit', to: '/produits?nouveau=true' },
          items: [
            { to: '/dashboard', label: 'Caisse & Comptoir', icon: Store },
            { to: '/ventes', label: 'Ventes & Tickets', icon: ShoppingCart },
            { to: '/produits', label: 'Produits & Ajout', icon: Package },
            { to: '/categories', label: 'Rayons & Familles', icon: FolderTree },
            { to: '/stock', label: 'Disponibilité Stocks', icon: BarChart3 },
            { to: '/litiges-avis', label: 'Avis Clients', icon: MessageSquareWarning },
          ],
        };

      case Role.GESTIONNAIRE_COMMANDES:
        return {
          workspaceTitle: 'Centrale des Commandes',
          subtitle: 'Approvisionnements & achats fournisseurs',
          accentColor: '#7C3AED',
          activeBg: '#F5F3FF',
          activeBorder: '#DDD6FE',
          badgeBg: '#EDE9FE',
          badgeText: '#5B21B6',
          quote: 'Approvisionnements fluides & suivi fournisseurs',
          items: [
            { to: '/dashboard', label: 'Tour de Contrôle CMD', icon: LayoutDashboard },
            { to: '/commandes', label: 'Bons de Commande', icon: ClipboardList },
            { to: '/fournisseurs', label: 'Fournisseurs Agréés', icon: Users },
            { to: '/produits', label: 'Catalogue Articles', icon: Package },
            { to: '/alertes', label: 'Alertes Réappro', icon: Bell, badge: alertBadge },
            { to: '/litiges-avis', label: 'Litiges Livraisons', icon: MessageSquareWarning },
          ],
        };

      case Role.FOURNISSEUR:
        return {
          workspaceTitle: 'Portail Fournisseur',
          subtitle: 'Suivi livraisons, ruptures & règlements',
          accentColor: '#B45309',
          activeBg: '#FFFBEB',
          activeBorder: '#FDE68A',
          badgeBg: '#FEF3C7',
          badgeText: '#92400E',
          quote: 'Partenariat BTP durable en Casamance',
          items: [
            { to: '/dashboard', label: 'Espace Partenaire', icon: Truck },
            { to: '/commandes', label: 'Commandes Reçues', icon: ClipboardList },
            { to: '/produits', label: 'Articles Référencés', icon: Package },
            { to: '/litiges-avis', label: 'Suivi & Réclamations', icon: MessageSquareWarning },
          ],
        };

      case Role.USER:
        return {
          workspaceTitle: 'Boutique Client BTP',
          subtitle: 'Commande matériaux & paiement Wave / OM',
          accentColor: '#0284C7',
          activeBg: '#F0F9FF',
          activeBorder: '#BAE6FD',
          badgeBg: '#E0F2FE',
          badgeText: '#075985',
          quote: 'Vos matériaux livrés à Ziguinchor en toute confiance',
          items: [
            { to: '/dashboard', label: 'Boutique Express', icon: ShoppingBag },
            { to: '/produits', label: 'Catalogue & Tarifs', icon: Package },
            { to: '/categories', label: 'Rayons Quincaillerie', icon: FolderTree },
            { to: '/litiges-avis', label: 'Avis & Réclamations', icon: MessageSquareWarning },
          ],
        };

      case Role.ADMIN:
      default:
        return {
          workspaceTitle: 'Direction & Supervision',
          subtitle: 'Gestion intelligente des stocks de quincaillerie',
          accentColor: '#C96C8E',
          activeBg: '#FDF2F6',
          activeBorder: '#F6D5E1',
          badgeBg: '#E8A5BD',
          badgeText: '#202747',
          quote: 'Construisons ensemble un avenir plus solide',
          items: [
            { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
            { to: '/produits', label: 'Produits', icon: Package },
            { to: '/categories', label: 'Catégories', icon: FolderTree },
            { to: '/fournisseurs', label: 'Fournisseurs', icon: Users },
            { to: '/commandes', label: 'Commandes', icon: ClipboardList },
            { to: '/ventes', label: 'Ventes', icon: ShoppingCart },
            { to: '/stock', label: 'Stocks', icon: BarChart3 },
            { to: '/mouvements', label: 'Mouvements', icon: ArrowLeftRight },
            { to: '/transferts', label: 'Transferts', icon: Repeat },
            { to: '/depots', label: 'Dépôts', icon: Building2 },
            { to: '/alertes', label: 'Alertes', icon: Bell, badge: alertBadge },
            { to: '/rapports', label: 'Rapports', icon: FileText },
            { to: '/utilisateurs', label: 'Utilisateurs', icon: UserCheck },
            { to: '/litiges-avis', label: 'Avis & Litiges', icon: MessageSquareWarning },
            { to: '/parametres', label: 'Paramètres', icon: Settings },
          ],
        };
    }
  };

  const config = getRoleThemeAndMenu();
  const isItemActive = (to: string) => location.pathname === to;

  return (
    <>
      {isOpen && <div className="mobile-overlay" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand Header + Distinct Role Workspace Pill */}
        <div
          className="sidebar-logo"
          style={{
            padding: '0.85rem 1rem 0.65rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 0,
            borderBottom: '1px solid #FAF0F4',
            background: '#FFFCFD',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <img
                src="/assets/logo_icon.jpg"
                alt="StockPro Logo"
                style={{ width: '26px', height: '30px', objectFit: 'contain', flexShrink: 0 }}
              />
              <div>
                <div
                  style={{
                    fontSize: '1.12rem',
                    fontWeight: 800,
                    letterSpacing: '-0.025em',
                    color: '#202747',
                    lineHeight: 1.08,
                  }}
                >
                  StockPro
                </div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: config.accentColor,
                    lineHeight: 1,
                    marginTop: '1px',
                  }}
                >
                  Ziguinchor
                </div>
              </div>
            </div>

            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={onClose}
              aria-label="Fermer le menu"
              style={{
                color: '#8A92A6',
                padding: '0.25rem',
                borderRadius: '6px',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Role Workspace Identity Badge */}
          <div
            style={{
              marginTop: '0.45rem',
              padding: '0.22rem 0.55rem',
              borderRadius: '6px',
              background: config.activeBg,
              border: `1px solid ${config.activeBorder}`,
              color: config.accentColor,
              fontSize: '0.66rem',
              fontWeight: 800,
              letterSpacing: '0.02em',
              width: '100%',
              textAlign: 'left',
            }}
          >
            {config.workspaceTitle}
          </div>
        </div>

        {/* Quick Action CTA for Vendeur / Gestionnaire */}
        {config.quickAction && (
          <div style={{ padding: '0.55rem 0.65rem 0.15rem 0.65rem', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => {
                navigate(config.quickAction!.to);
                if (window.innerWidth <= 1024) onClose();
              }}
              style={{
                width: '100%',
                padding: '0.48rem 0.75rem',
                borderRadius: '9px',
                background: config.accentColor,
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.12)',
              }}
            >
              <PlusCircle size={15} />
              <span>{config.quickAction.label}</span>
            </button>
          </div>
        )}

        {/* Role-Filtered Navigation List */}
        <nav
          className="sidebar-nav"
          style={{
            padding: '0.4rem 0.6rem',
            display: 'flex',
            flexDirection: 'column',
            gap: role === Role.ADMIN ? '0.1rem' : '0.25rem',
            overflowY: 'auto',
            flex: 1,
            background: 'transparent',
          }}
        >
          {config.items.map((item) => {
            const active = isItemActive(item.to);
            const IconComponent = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  if (window.innerWidth <= 1024) {
                    onClose();
                  }
                }}
                className={`nav-item ${active ? 'active' : ''}`}
                style={{
                  padding: role === Role.ADMIN ? '0.36rem 0.7rem' : '0.5rem 0.75rem',
                  fontSize: '0.8rem',
                  borderRadius: '9px',
                  background: active ? config.activeBg : 'transparent',
                  color: active ? config.accentColor : '#4A5568',
                  border: active ? `1px solid ${config.activeBorder}` : '1px solid transparent',
                  fontWeight: active ? 700 : 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
              >
                <div style={{ gap: '0.6rem', display: 'flex', alignItems: 'center', minWidth: 0 }}>
                  <IconComponent
                    size={15}
                    strokeWidth={active ? 2.3 : 1.9}
                    color={active ? config.accentColor : '#718096'}
                    style={{ flexShrink: 0 }}
                  />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.label}
                  </span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    style={{
                      background: config.badgeBg,
                      color: config.badgeText,
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Card */}
        <div style={{ padding: '0.5rem 0.65rem 0.65rem 0.65rem', marginTop: 'auto', flexShrink: 0 }}>
          <div
            style={{
              position: 'relative',
              height: '84px',
              borderRadius: '11px',
              overflow: 'hidden',
              boxShadow: '0 4px 12px rgba(32, 39, 71, 0.08)',
              border: `1px solid ${config.activeBorder}`,
            }}
          >
            <img
              src="/assets/sidebar_worker.jpg"
              alt="StockPro Ziguinchor"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to top, rgba(32, 39, 71, 0.92) 0%, rgba(32, 39, 71, 0.45) 60%, transparent 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '0.5rem 0.65rem',
              }}
            >
              <div
                style={{
                  color: '#FFFCFD',
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  lineHeight: 1.2,
                  fontStyle: 'italic',
                  marginBottom: '0.15rem',
                }}
              >
                {config.quote}
              </div>
              <div
                style={{
                  color: '#E9E1F5',
                  fontSize: '0.61rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                }}
              >
                <MapPin size={10} color={config.badgeBg} />
                <span>Ziguinchor, Sénégal</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
