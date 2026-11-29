import React from 'react';
import { useAuth } from '../hooks/useAuth';

interface PageHeaderProps {
  pageName: string;
  badge?: string;
  description: string;
  icon?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  pageName,
  badge = 'StockPro Ziguinchor',
  description,
  icon = '📦',
  children,
}) => {
  const { user, isAdmin } = useAuth();

  const getRoleBadge = () => {
    switch (user?.role) {
      case 'ADMIN':
        return { label: '👑 Administrateur', bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
      case 'GESTIONNAIRE':
        return { label: '📋 Gestionnaire Stock', bg: '#e0e7ff', color: '#4338ca', border: '#c7d2fe' };
      case 'GESTIONNAIRE_COMMANDES':
        return { label: '📑 Gest. Commandes', bg: '#faf5ff', color: '#7e22ce', border: '#e9d5ff' };
      case 'FOURNISSEUR':
        return { label: '🏭 Fournisseur BTP', bg: '#fdf2f8', color: '#be185d', border: '#fbcfe8' };
      case 'VENDEUR':
        return { label: '🛒 Vendeur Comptoir', bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
      default:
        return { label: '👤 Espace Client BTP', bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
    }
  };

  const roleInfo = getRoleBadge();

  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: '20px',
        padding: '1.4rem 1.85rem',
        border: '1px solid rgba(226, 232, 240, 0.9)',
        boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.02)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.25rem',
        marginBottom: '1.5rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top ambient highlight line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, #059669 0%, #3b82f6 50%, #4f46e5 100%)',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', minWidth: '280px' }}>
        <div
          style={{
            width: '52px',
            height: '52px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(5, 150, 105, 0.12) 0%, rgba(79, 70, 229, 0.08) 100%)',
            border: '1px solid rgba(5, 150, 105, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.65rem',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(5, 150, 105, 0.08)',
          }}
        >
          {icon}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
            <span
              style={{
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                fontWeight: 700,
                color: '#059669',
                background: '#ecfdf5',
                padding: '0.2rem 0.55rem',
                borderRadius: '6px',
                border: '1px solid #a7f3d0',
              }}
            >
              Accueil • {badge}
            </span>

            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                color: roleInfo.color,
                background: roleInfo.bg,
                padding: '0.2rem 0.6rem',
                borderRadius: '6px',
                border: `1px solid ${roleInfo.border}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: roleInfo.color }} />
              {roleInfo.label}
            </span>
          </div>

          <h1
            style={{
              fontSize: '1.55rem',
              fontWeight: 800,
              color: '#0f172a',
              margin: '0 0 0.15rem 0',
              letterSpacing: '-0.025em',
              lineHeight: 1.25,
            }}
          >
            {pageName}
          </h1>

          <p style={{ fontSize: '0.825rem', color: '#64748b', margin: 0, fontWeight: 500 }}>
            {description}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginLeft: 'auto', flexWrap: 'wrap' }}>
        {children}
        <div
          style={{
            fontSize: '0.75rem',
            color: '#475569',
            background: '#f8fafc',
            padding: '0.45rem 0.85rem',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#10b981',
              display: 'inline-block',
              boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)',
            }}
          />
          <span>{user?.email || 'admin@stockpro.sn'}</span>
        </div>
      </div>
    </div>
  );
};

export default PageHeader;
