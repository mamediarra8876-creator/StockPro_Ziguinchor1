import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Modal } from './Modal';
import toast from 'react-hot-toast';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  value?: string;
  productName?: string;
  reference?: string;
  price?: number;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  title = 'Code QR Produit & Traçabilité',
  value = 'https://stockpro-ziguinchor.sn/produit/CIM001',
  productName = 'Ciment SOCOCIM 50kg CPJ 45',
  reference = 'CIM-50KG-SN',
  price = 4500,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'view' | 'scan'>('view');
  const [scannedCode, setScannedCode] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);

  useEffect(() => {
    if (value) {
      QRCode.toDataURL(value, {
        width: 250,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Erreur génération QR code:', err));
    }
  }, [value]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = `QR_${reference || 'StockPro'}.png`;
    link.href = qrDataUrl;
    link.click();
    toast.success('Code QR téléchargé avec succès !');
  };

  const simulateScan = (barcode: string) => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScannedCode(barcode);
      toast.success(`Produit scanné : ${barcode}`);
    }, 1200);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', background: '#f1f5f9', padding: '4px', borderRadius: '12px' }}>
        <button
          type="button"
          onClick={() => setActiveTab('view')}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: '9px',
            border: 'none',
            fontSize: '0.85rem',
            fontWeight: 700,
            cursor: 'pointer',
            background: activeTab === 'view' ? '#ffffff' : 'transparent',
            color: activeTab === 'view' ? '#e11d48' : '#64748b',
            boxShadow: activeTab === 'view' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
            transition: 'all 0.2s ease',
          }}
        >
          📱 Afficher / Imprimer QR
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('scan')}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: '9px',
            border: 'none',
            fontSize: '0.85rem',
            fontWeight: 700,
            cursor: 'pointer',
            background: activeTab === 'scan' ? '#ffffff' : 'transparent',
            color: activeTab === 'scan' ? '#e11d48' : '#64748b',
            boxShadow: activeTab === 'scan' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
            transition: 'all 0.2s ease',
          }}
        >
          📷 Scanner Code QR
        </button>
      </div>

      {activeTab === 'view' ? (
        <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
          <div
            style={{
              display: 'inline-block',
              background: '#ffffff',
              padding: '1.25rem',
              borderRadius: '20px',
              border: '2px dashed #f43f5e',
              boxShadow: '0 8px 30px rgba(225, 29, 72, 0.08)',
              marginBottom: '1rem',
            }}
          >
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="QR Code" style={{ width: '200px', height: '200px', display: 'block' }} />
            ) : (
              <div style={{ width: '200px', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                Chargement...
              </div>
            )}
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#e11d48', marginTop: '0.5rem', letterSpacing: '0.05em' }}>
              STOCKPRO ZIGUINCHOR
            </div>
          </div>

          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.25rem 0' }}>
            {productName}
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>
            Réf : <strong style={{ color: '#0f172a' }}>{reference}</strong> • Prix : <strong style={{ color: '#10b981' }}>{new Intl.NumberFormat('fr-FR').format(price)} FCFA</strong>
          </p>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
            Donnée encodée : <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{value}</code>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleDownload}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <span>💾</span>
              <span>Télécharger PNG</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePrint}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'linear-gradient(135deg, #e11d48 0%, #be185d 100%)',
                borderColor: '#e11d48',
              }}
            >
              <span>🖨️</span>
              <span>Imprimer Étiquette</span>
            </button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <div
            style={{
              width: '100%',
              height: '220px',
              background: '#0f172a',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              marginBottom: '1rem',
            }}
          >
            {/* Animated Laser line */}
            <div
              style={{
                position: 'absolute',
                top: isScanning ? '50%' : '15%',
                left: '10%',
                right: '10%',
                height: '2px',
                background: '#ef4444',
                boxShadow: '0 0 10px #ef4444, 0 0 20px #ef4444',
                transition: 'top 1s ease-in-out',
              }}
            />
            <div
              style={{
                width: '140px',
                height: '140px',
                border: '2px solid rgba(255, 255, 255, 0.4)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem',
              }}
            >
              📷
            </div>
            <div style={{ color: '#ffffff', fontSize: '0.8rem', marginTop: '0.75rem', fontWeight: 600 }}>
              {isScanning ? 'Scan en cours...' : 'Pointez la caméra vers un Code QR ou Code-Barres'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Ou simulez un scan rapide d’article en stock :
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => simulateScan('CIM-SOCOCIM-50KG')}
              >
                🏗️ Sac Ciment 50kg
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => simulateScan('FER-BETON-12MM')}
              >
                ⚙️ Barre Fer 12mm
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => simulateScan('TUYAU-PVC-110')}
              >
                🚰 Tuyau PVC 110
              </button>
            </div>
          </div>

          {scannedCode && (
            <div
              style={{
                marginTop: '1rem',
                padding: '0.75rem',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '12px',
                color: '#065f46',
                fontSize: '0.85rem',
                fontWeight: 700,
              }}
            >
              ✅ Code détecté avec succès : <span style={{ color: '#047857' }}>{scannedCode}</span>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

export default QRCodeModal;
