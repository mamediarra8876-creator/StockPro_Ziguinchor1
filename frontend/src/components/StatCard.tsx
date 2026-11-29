import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string | React.ReactNode;
  trend?: {
    value: number;
    label?: string;
  };
  variant?: 'primary' | 'accent' | 'warning' | 'danger';
  dangerThreshold?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  variant = 'primary',
  dangerThreshold = false,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'accent':
        return {
          iconBg: 'rgba(79, 70, 229, 0.1)',
          iconColor: '#4f46e5',
          borderHover: 'rgba(79, 70, 229, 0.3)',
          indicator: '#4f46e5',
        };
      case 'warning':
        return {
          iconBg: 'rgba(217, 119, 6, 0.1)',
          iconColor: '#d97706',
          borderHover: 'rgba(217, 119, 6, 0.3)',
          indicator: '#d97706',
        };
      case 'danger':
        return {
          iconBg: 'rgba(220, 38, 38, 0.1)',
          iconColor: '#dc2626',
          borderHover: 'rgba(220, 38, 38, 0.3)',
          indicator: '#dc2626',
        };
      case 'primary':
      default:
        return {
          iconBg: 'rgba(5, 150, 105, 0.1)',
          iconColor: '#059669',
          borderHover: 'rgba(5, 150, 105, 0.3)',
          indicator: '#059669',
        };
    }
  };

  const v = getVariantStyles();

  return (
    <div
      className="glass-card glass-card-hover stat-card"
      style={{
        background: '#ffffff',
        border: `1px solid ${dangerThreshold ? '#fecaca' : 'rgba(226, 232, 240, 0.9)'}`,
        borderRadius: '18px',
        padding: '1.35rem 1.5rem',
        boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#64748b',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: v.iconBg,
            color: v.iconColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
            boxShadow: `0 2px 8px ${v.iconBg}`,
          }}
        >
          {icon}
        </div>
      </div>

      <div
        style={{
          fontSize: '1.75rem',
          fontWeight: 800,
          color: dangerThreshold ? '#dc2626' : '#0f172a',
          letterSpacing: '-0.03em',
          lineHeight: 1.2,
          marginBottom: '0.5rem',
        }}
      >
        {value}
      </div>

      {trend ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem' }}>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '999px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '2px',
              background: trend.value >= 0 ? '#ecfdf5' : '#fef2f2',
              color: trend.value >= 0 ? '#059669' : '#dc2626',
              border: `1px solid ${trend.value >= 0 ? '#a7f3d0' : '#fecaca'}`,
            }}
          >
            {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
          <span style={{ color: '#94a3b8', fontWeight: 500 }}>
            {trend.label || 'vs mois dernier'}
          </span>
        </div>
      ) : (
        <div style={{ height: '1.25rem' }} />
      )}
    </div>
  );
};

export default StatCard;
