import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';

interface QRCodeCardProps {
  onOpenScanner?: () => void;
  onOpenPrint?: () => void;
}

export const QRCodeCard: React.FC<QRCodeCardProps> = ({ onOpenScanner, onOpenPrint }) => {
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    QRCode.toDataURL('https://stockpro-ziguinchor.sn/inventaire?scan=live', {
      width: 140,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    }).then(setQrUrl).catch(console.error);
  }, []);

  return (
    <div
      className="glass-card"
      style={{
        padding: '1.25rem',
        background: '#ffffff',
        borderRadius: '18px',
        border: '1px solid rgba(226, 232, 240, 0.9)',
        boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.875rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: '#ffe4e6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
            }}
          >
            📱
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 800, color: '#0f172a' }}>
              Code QR Inventaire
            </h4>
            <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Scan mobile express</span>
          </div>
        </div>
        <span
          style={{
            fontSize: '0.65rem',
            fontWeight: 700,
            color: '#e11d48',
            background: '#fff1f2',
            padding: '2px 8px',
            borderRadius: '999px',
            border: '1px solid #fecdd3',
          }}
        >
          Actif
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#f8fafc', padding: '0.75rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '0.875rem' }}>
        <div style={{ background: '#ffffff', padding: '6px', borderRadius: '8px', boxShadow: '0 2px 6px rgba(0,0,0,0.05)', flexShrink: 0 }}>
          {qrUrl ? (
            <img src={qrUrl} alt="QR Code" style={{ width: '64px', height: '64px', display: 'block' }} />
          ) : (
            <div style={{ width: '64px', height: '64px' }} />
          )}
        </div>
        <div style={{ fontSize: '0.75rem', color: '#475569', lineHeight: 1.35 }}>
          Scannez avec un smartphone pour vérifier le stock d'un produit ou enregistréer un mouvement direct au dépôt.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={onOpenScanner}
          className="btn btn-secondary btn-sm"
          style={{ fontSize: '0.75rem', padding: '0.45rem', justifyContent: 'center' }}
        >
          📷 Scanner QR
        </button>
        <button
          type="button"
          onClick={onOpenPrint}
          className="btn btn-primary btn-sm"
          style={{
            fontSize: '0.75rem',
            padding: '0.45rem',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #e11d48 0%, #be185d 100%)',
            borderColor: '#e11d48',
          }}
        >
          🖨️ Imprimer
        </button>
      </div>
    </div>
  );
};

export default QRCodeCard;
