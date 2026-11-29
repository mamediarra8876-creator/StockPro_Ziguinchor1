import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Settings,
  LogOut,
  PlusCircle,
  ShoppingCart,
  Package,
  ClipboardList,
  Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAlerts } from '../hooks/useAlerts';
import { Role } from '../types';
import toast from 'react-hot-toast';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const { user, logout, switchDemoRole } = useAuth();
  const { activeCount } = useAlerts();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const role = user?.role || Role.ADMIN;

  const roleStyle = (() => {
    switch (role) {
      case Role.GESTIONNAIRE:
        return {
          label: 'Gestionnaire Stock',
          accent: '#1D4ED8',
          pillBg: '#EFF6FF',
          pillBorder: '#BFDBFE',
          avatarBg: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
          searchPlaceholder: 'Rechercher un article en dépôt, code-barres, mouvement...',
        };
      case Role.VENDEUR:
        return {
          label: 'Vendeur Comptoir',
          accent: '#059669',
          pillBg: '#ECFDF5',
          pillBorder: '#A7F3D0',
          avatarBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
          searchPlaceholder: 'Scanner ou rechercher un article à vendre ou ajouter...',
        };
      case Role.GESTIONNAIRE_COMMANDES:
        return {
          label: 'Gest. Commandes',
          accent: '#7C3AED',
          pillBg: '#F5F3FF',
          pillBorder: '#DDD6FE',
          avatarBg: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
          searchPlaceholder: 'Rechercher un bon de commande, fournisseur, article...',
        };
      case Role.FOURNISSEUR:
        return {
          label: 'Fournisseur Agréé',
          accent: '#B45309',
          pillBg: '#FFFBEB',
          pillBorder: '#FDE68A',
          avatarBg: 'linear-gradient(135deg, #F59E0B 0%, #B45309 100%)',
          searchPlaceholder: 'Rechercher parmi vos articles référencés et commandes...',
        };
      case Role.USER:
        return {
          label: 'Client BTP',
          accent: '#0284C7',
          pillBg: '#F0F9FF',
          pillBorder: '#BAE6FD',
          avatarBg: 'linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)',
          searchPlaceholder: 'Rechercher du ciment, tuyaux PVC, peinture, outillage...',
        };
      case Role.ADMIN:
      default:
        return {
          label: 'Administrateur',
          accent: '#C96C8E',
          pillBg: '#FDF2F6',
          pillBorder: '#F1E5EC',
          avatarBg: 'linear-gradient(135deg, #E8A5BD 0%, #C96C8E 100%)',
          searchPlaceholder: 'Rechercher un produit, un lot, un bon de commande...',
        };
    }
  })();

  const displayName = user
    ? `${user.prenom || ''} ${user.nom || ''}`.trim() || user.email
    : 'Aminata Diallo';

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'SP';

  const canSeeAlerts =
    role === Role.ADMIN || role === Role.GESTIONNAIRE || role === Role.GESTIONNAIRE_COMMANDES;

  const handleToggleTheme = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    if (nextMode) {
      document.documentElement.classList.add('dark');
      toast.success('Mode sombre activé');
    } else {
      document.documentElement.classList.remove('dark');
      toast.success('Mode clair activé');
    }
  };

  const handleLogout = async () => {
    setShowDropdown(false);
    try {
      await logout();
      toast.success('Déconnexion réussie');
      navigate('/login', { replace: true });
    } catch {
      navigate('/login', { replace: true });
    }
  };

  const handleQuickSwitchRole = (targetRole: Role, label: string) => {
    setShowDropdown(false);
    switchDemoRole(targetRole);
    toast.success(`Interface activée : ${label}`);
    navigate('/dashboard');
  };

  return (
    <header
      className="navbar"
      style={{
        height: '62px',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        background: '#FFFCFD',
        borderBottom: '1px solid #F1E5EC',
        padding: '0 1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: 1, minWidth: 0, maxWidth: '640px' }}>
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={onToggleSidebar}
          aria-label="Ouvrir le menu"
          style={{
            background: roleStyle.pillBg,
            border: `1px solid ${roleStyle.pillBorder}`,
            borderRadius: '8px',
            color: '#202747',
            cursor: 'pointer',
            padding: '0.35rem',
            flexShrink: 0,
          }}
        >
          <Menu size={19} />
        </button>

        {/* Role-contextual search bar */}
        <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <span
            style={{
              position: 'absolute',
              left: '0.85rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94A3B8',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Search size={15} />
          </span>
          <input
            type="text"
            size={1}
            className="input-field"
            placeholder={roleStyle.searchPlaceholder}
            style={{
              width: '100%',
              minWidth: 0,
              height: '38px',
              paddingLeft: '2.4rem',
              paddingRight: '1rem',
              background: roleStyle.pillBg,
              border: `1px solid ${roleStyle.pillBorder}`,
              borderRadius: '999px',
              fontSize: '0.82rem',
              color: '#202747',
              transition: 'all 0.2s ease',
              outline: 'none',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = roleStyle.accent;
              e.currentTarget.style.background = '#FFFFFF';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = roleStyle.pillBorder;
              e.currentTarget.style.background = roleStyle.pillBg;
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const target = e.target as HTMLInputElement;
                if (target.value.trim()) {
                  navigate(`/produits?q=${encodeURIComponent(target.value.trim())}`);
                }
              }
            }}
          />
        </div>
      </div>

      {/* Right side controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexShrink: 0, marginLeft: '0.5rem' }}>
        {/* Vendeur Quick Add Product button right in Navbar */}
        {role === Role.VENDEUR && (
          <button
            type="button"
            onClick={() => navigate('/produits?nouveau=true')}
            title="Ajouter un nouveau produit au catalogue"
            className="navbar-user-info"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.75rem',
              borderRadius: '999px',
              background: '#059669',
              color: '#FFFFFF',
              fontSize: '0.75rem',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <PlusCircle size={14} />
            <span>+ Nouveau Produit</span>
          </button>
        )}

        {/* Notifications Bell (Admin, Gestionnaire Stock, Gestionnaire Commandes) */}
        {canSeeAlerts && (
          <button
            type="button"
            onClick={() => navigate('/alertes')}
            title="Consulter le Centre des Alertes"
            style={{
              position: 'relative',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: roleStyle.pillBg,
              border: `1px solid ${roleStyle.pillBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#202747',
              transition: 'all 0.15s ease',
            }}
          >
            <Bell size={17} color="#202747" />
            <span
              style={{
                position: 'absolute',
                top: '-3px',
                right: '-3px',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: role === Role.ADMIN ? '#E8A5BD' : roleStyle.accent,
                color: role === Role.ADMIN ? '#202747' : '#FFFFFF',
                fontSize: '0.65rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {activeCount > 0 ? activeCount : 5}
            </span>
          </button>
        )}

        {/* Theme light/dark toggle */}
        <button
          type="button"
          onClick={handleToggleTheme}
          title="Basculer Mode clair / sombre"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: roleStyle.pillBg,
            border: `1px solid ${roleStyle.pillBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#202747',
            transition: 'all 0.15s ease',
          }}
        >
          {isDarkMode ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        {/* Distinct Role Profile Pill */}
        <div style={{ position: 'relative' }}>
          <div
            onClick={() => setShowDropdown(!showDropdown)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.25rem 0.6rem',
              borderRadius: '999px',
              background: roleStyle.pillBg,
              border: `1px solid ${roleStyle.pillBorder}`,
              cursor: 'pointer',
              userSelect: 'none',
              transition: 'all 0.15s ease',
            }}
          >
            {role === Role.ADMIN ? (
              <img
                src="/assets/avatar_aminata.jpg"
                alt={displayName}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '1.5px solid #E8A5BD',
                  flexShrink: 0,
                }}
              />
            ) : (
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: roleStyle.avatarBg,
                  color: '#FFFFFF',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  letterSpacing: '0.02em',
                }}
              >
                {initials}
              </div>
            )}

            <div className="navbar-user-info" style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#202747', whiteSpace: 'nowrap' }}>
                {displayName}
              </span>
              <span style={{ fontSize: '0.66rem', color: roleStyle.accent, fontWeight: 700, whiteSpace: 'nowrap' }}>
                {roleStyle.label}
              </span>
            </div>
            <ChevronDown size={14} color="#8A92A6" />
          </div>

          {showDropdown && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '115%',
                background: '#FFFCFD',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 14px 32px rgba(32, 39, 71, 0.14)',
                padding: '0.55rem',
                minWidth: '255px',
                zIndex: 200,
              }}
            >
              <div style={{ padding: '0.45rem 0.65rem', borderBottom: '1px solid #F1F5F9', marginBottom: '0.35rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#202747' }}>
                  {displayName}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#64748B' }}>
                  {user?.email || 'admin@stockpro.sn'} • <strong style={{ color: roleStyle.accent }}>{roleStyle.label}</strong>
                </div>
              </div>

              {/* Role-specific contextual shortcuts */}
              {role === Role.ADMIN && (
                <button
                  type="button"
                  onClick={() => {
                    setShowDropdown(false);
                    navigate('/parametres');
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.45rem 0.7rem',
                    fontSize: '0.78rem',
                    color: '#202747',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <Settings size={14} color="#C96C8E" />
                  <span>Paramètres Généraux</span>
                </button>
              )}

              {(role === Role.VENDEUR || role === Role.GESTIONNAIRE || role === Role.ADMIN) && (
                <button
                  type="button"
                  onClick={() => {
                    setShowDropdown(false);
                    navigate('/produits?nouveau=true');
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.45rem 0.7rem',
                    fontSize: '0.78rem',
                    color: '#202747',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <PlusCircle size={14} color={roleStyle.accent} />
                  <span>Ajouter un Nouveau Produit</span>
                </button>
              )}

              {role === Role.VENDEUR && (
                <button
                  type="button"
                  onClick={() => {
                    setShowDropdown(false);
                    navigate('/ventes');
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.45rem 0.7rem',
                    fontSize: '0.78rem',
                    color: '#202747',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <ShoppingCart size={14} color="#059669" />
                  <span>Ventes & Caisse Comptoir</span>
                </button>
              )}

              {(role === Role.FOURNISSEUR || role === Role.GESTIONNAIRE_COMMANDES) && (
                <button
                  type="button"
                  onClick={() => {
                    setShowDropdown(false);
                    navigate('/commandes');
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.45rem 0.7rem',
                    fontSize: '0.78rem',
                    color: '#202747',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <ClipboardList size={14} color={roleStyle.accent} />
                  <span>Bons de Commande</span>
                </button>
              )}

              {role === Role.USER && (
                <button
                  type="button"
                  onClick={() => {
                    setShowDropdown(false);
                    navigate('/produits');
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.45rem 0.7rem',
                    fontSize: '0.78rem',
                    color: '#202747',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <Package size={14} color="#0284C7" />
                  <span>Catalogue Boutique BTP</span>
                </button>
              )}

              {/* Quick 1-click Role Switcher for testing all 6 interfaces */}
              <div style={{ borderTop: '1px solid #F1F5F9', margin: '0.4rem 0 0.3rem 0', paddingTop: '0.35rem' }}>
                <div
                  style={{
                    fontSize: '0.64rem',
                    fontWeight: 800,
                    color: '#94A3B8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    padding: '0.15rem 0.65rem 0.3rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  <Users size={11} />
                  <span>Basculer d'Espace Métier</span>
                </div>

                {[
                  { r: Role.ADMIN, name: 'Admin • Aminata Diallo', color: '#C96C8E' },
                  { r: Role.GESTIONNAIRE, name: 'Gest. Stock • Fatou Sow', color: '#1D4ED8' },
                  { r: Role.VENDEUR, name: 'Vendeur • Ousmane Fall', color: '#059669' },
                  { r: Role.GESTIONNAIRE_COMMANDES, name: 'Commandes • Amadou Ba', color: '#7C3AED' },
                  { r: Role.FOURNISSEUR, name: 'Fournisseur • SOCOCIM', color: '#B45309' },
                  { r: Role.USER, name: 'Client BTP • C. T. Sène', color: '#0284C7' },
                ].map((opt) => {
                  const isCurrent = role === opt.r;
                  return (
                    <button
                      key={opt.r}
                      type="button"
                      onClick={() => handleQuickSwitchRole(opt.r, opt.name)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.35rem 0.65rem',
                        fontSize: '0.74rem',
                        fontWeight: isCurrent ? 800 : 500,
                        color: isCurrent ? opt.color : '#475569',
                        background: isCurrent ? '#F8FAFC' : 'none',
                        borderRadius: '7px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            background: opt.color,
                          }}
                        />
                        <span>{opt.name}</span>
                      </span>
                      {isCurrent && <span style={{ fontSize: '0.65rem' }}>Actif</span>}
                    </button>
                  );
                })}
              </div>

              <div style={{ borderTop: '1px solid #F1F5F9', margin: '0.3rem 0' }} />

              <button
                type="button"
                onClick={handleLogout}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.45rem 0.7rem',
                  fontSize: '0.78rem',
                  color: '#C53030',
                  fontWeight: 700,
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <LogOut size={14} color="#C53030" />
                <span>Changer de compte / Déconnexion</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
