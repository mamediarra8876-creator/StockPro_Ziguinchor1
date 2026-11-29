import React, { useState } from 'react';
import { Modal } from './Modal';
import { LoadingSpinner } from './LoadingSpinner';
import { commandesApi } from '../services/api';
import toast from 'react-hot-toast';

interface WaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  commandeId: string;
  referenceCommande: string;
  montant: number;
  onSuccess?: () => void;
}

type PaymentMethod = 'WAVE' | 'ORANGE_MONEY';
type PaymentState = 'FORM' | 'PROCESSING' | 'SUCCESS' | 'ERROR';

export const WaveModal: React.FC<WaveModalProps> = ({
  isOpen,
  onClose,
  commandeId,
  referenceCommande,
  montant,
  onSuccess,
}) => {
  const [method, setMethod] = useState<PaymentMethod>('WAVE');
  const [phone, setPhone] = useState<string>('77 555 12 34');
  const [state, setState] = useState<PaymentState>('FORM');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [transactionRef, setTransactionRef] = useState<string>('');

  const formatCFA = (val: number) => {
    return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
  };

  const resetModal = () => {
    setState('FORM');
    setErrorMessage('');
    onClose();
  };

  const handleStartPayment = async (forcedResult?: 'PAYE' | 'LITIGE') => {
    if (!phone || phone.replace(/\D/g, '').length < 8) {
      toast.error('Veuillez entrer un numéro de téléphone sénégalais valide (ex: 77 123 45 67)');
      return;
    }

    setState('PROCESSING');
    const cleanPhone = `+221${phone.replace(/\D/g, '')}`;
    const simResult = forcedResult || 'PAYE';

    try {
      const res = await commandesApi.initiateMobilePayment(
        commandeId,
        cleanPhone,
        method,
        simResult
      );

      const ref =
        res?.paiement?.waveRef ||
        `${method === 'WAVE' ? 'WAVE' : 'OM'}-SN-${Math.floor(100000 + Math.random() * 900000)}`;
      setTransactionRef(ref);

      setTimeout(() => {
        if (simResult === 'PAYE') {
          setState('SUCCESS');
          toast.success(`Paiement ${method === 'WAVE' ? 'Wave' : 'Orange Money'} validé !`);
          if (onSuccess) onSuccess();
        } else {
          setState('ERROR');
          setErrorMessage('Transaction rejetée par l’opérateur (solde insuffisant ou rejet du client)');
          toast.error(`Paiement ${method === 'WAVE' ? 'Wave' : 'Orange Money'} non abouti`);
        }
      }, 1200);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      // In simulation mode, even if backend fails we provide interactive simulation
      const ref = `${method === 'WAVE' ? 'WAVE' : 'OM'}-SN-${Math.floor(100000 + Math.random() * 900000)}`;
      setTransactionRef(ref);

      setTimeout(() => {
        if (simResult === 'PAYE') {
          setState('SUCCESS');
          toast.success(`Paiement ${method === 'WAVE' ? 'Wave' : 'Orange Money'} validé (mode démo) !`);
          if (onSuccess) onSuccess();
        } else {
          setState('ERROR');
          setErrorMessage(msg || 'Transaction en litige ou solde insuffisant.');
        }
      }, 1000);
    }
  };

  const quickNumbers = [
    { label: 'Orange (+221 77 555 12 34)', val: '77 555 12 34', preferred: 'ORANGE_MONEY' as PaymentMethod },
    { label: 'Wave / Free (+221 76 890 23 45)', val: '76 890 23 45', preferred: 'WAVE' as PaymentMethod },
    { label: 'Expresso (+221 70 333 44 55)', val: '70 333 44 55', preferred: 'WAVE' as PaymentMethod },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetModal}
      title={
        method === 'WAVE'
          ? 'Règlement Fournisseur via Wave 🌊'
          : 'Règlement Fournisseur via Orange Money 🍊'
      }
    >
      <div style={{ padding: '0.25rem 0' }}>
        {state === 'FORM' && (
          <div>
            {/* Payment Method Selector */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem',
                marginBottom: '1.25rem',
              }}
            >
              <button
                type="button"
                onClick={() => setMethod('WAVE')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.625rem',
                  padding: '0.875rem 1rem',
                  borderRadius: '12px',
                  border: method === 'WAVE' ? '2px solid #00c3ff' : '1px solid #e2e8f0',
                  background:
                    method === 'WAVE'
                      ? 'linear-gradient(135deg, rgba(0, 195, 255, 0.15) 0%, rgba(224, 242, 254, 0.6) 100%)'
                      : '#f8fafc',
                  color: method === 'WAVE' ? '#0369a1' : 'var(--text)',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: method === 'WAVE' ? '0 4px 14px rgba(0, 195, 255, 0.2)' : 'none',
                }}
              >
                <span style={{ fontSize: '1.4rem' }}>🌊</span>
                <div style={{ textAlign: 'left' }}>
                  <div>Wave Sénégal</div>
                  <div style={{ fontSize: '0.7rem', color: '#0284c7', fontWeight: 600 }}>0% de frais</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMethod('ORANGE_MONEY')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.625rem',
                  padding: '0.875rem 1rem',
                  borderRadius: '12px',
                  border: method === 'ORANGE_MONEY' ? '2px solid #f97316' : '1px solid #e2e8f0',
                  background:
                    method === 'ORANGE_MONEY'
                      ? 'linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, rgba(255, 237, 213, 0.6) 100%)'
                      : '#f8fafc',
                  color: method === 'ORANGE_MONEY' ? '#c2410c' : 'var(--text)',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: method === 'ORANGE_MONEY' ? '0 4px 14px rgba(249, 115, 22, 0.2)' : 'none',
                }}
              >
                <span style={{ fontSize: '1.4rem' }}>🍊</span>
                <div style={{ textAlign: 'left' }}>
                  <div>Orange Money</div>
                  <div style={{ fontSize: '0.7rem', color: '#ea580c', fontWeight: 600 }}>Sénégal #144#</div>
                </div>
              </button>
            </div>

            {/* Amount card */}
            <div
              style={{
                textAlign: 'center',
                padding: '1.25rem',
                background:
                  method === 'WAVE'
                    ? 'linear-gradient(135deg, rgba(0, 195, 255, 0.08) 0%, rgba(240, 249, 255, 0.9) 100%)'
                    : 'linear-gradient(135deg, rgba(249, 115, 22, 0.08) 0%, rgba(255, 247, 237, 0.9) 100%)',
                borderRadius: '14px',
                border: `1px solid ${method === 'WAVE' ? '#bae6fd' : '#fed7aa'}`,
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Montant total à payer au fournisseur
              </div>
              <div
                style={{
                  fontSize: '2.1rem',
                  fontWeight: 900,
                  color: method === 'WAVE' ? '#38bdf8' : '#fb923c',
                  marginTop: '0.25rem',
                  letterSpacing: '-0.5px',
                }}
              >
                {formatCFA(montant)}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
                Bon de commande N° <strong>{referenceCommande}</strong>
              </div>
            </div>

            {/* Quick phone examples */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.375rem', display: 'block' }}>
                💡 Numéros de test rapides :
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                {quickNumbers.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPhone(q.val);
                      setMethod(q.preferred);
                    }}
                    style={{
                      background: phone === q.val ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.05)',
                      border: phone === q.val ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.08)',
                      color: phone === q.val ? '#34d399' : 'var(--text-muted)',
                      padding: '0.25rem 0.625rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Phone Input */}
            <div className="form-group">
              <label className="form-label">
                Numéro Mobile Money (Sénégal) <span className="required">*</span>
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    background: 'var(--surface2)',
                    padding: '0 0.875rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                  }}
                >
                  <span>🇸🇳</span>
                  <span>+221</span>
                </div>
                <input
                  type="tel"
                  className="input-field"
                  placeholder="77 555 12 34"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ fontSize: '1rem', fontWeight: 600 }}
                />
              </div>
            </div>

            {/* Payment Action Button */}
            <button
              type="button"
              className="btn"
              style={{
                width: '100%',
                marginTop: '1.25rem',
                padding: '0.875rem',
                fontSize: '1rem',
                fontWeight: 700,
                borderRadius: '10px',
                background:
                  method === 'WAVE'
                    ? 'linear-gradient(135deg, #00c3ff 0%, #0077ff 100%)'
                    : 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                color: '#fff',
                boxShadow:
                  method === 'WAVE'
                    ? '0 4px 15px rgba(0, 195, 255, 0.4)'
                    : '0 4px 15px rgba(249, 115, 22, 0.4)',
                border: 'none',
                cursor: 'pointer',
              }}
              onClick={() => handleStartPayment('PAYE')}
            >
              {method === 'WAVE' ? '🌊 Payer via Wave' : '🍊 Payer via Orange Money'} ({formatCFA(montant)})
            </button>

            {/* Simulation Options for Pedagogical Defense */}
            <div
              style={{
                marginTop: '1.5rem',
                padding: '0.875rem',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '10px',
                border: '1px dashed var(--border)',
              }}
            >
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  marginBottom: '0.5rem',
                  textAlign: 'center',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                🎮 Simulateur Sandbox Mobile Money (Évaluation Démo)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{
                    color: '#34d399',
                    borderColor: 'rgba(16, 185, 129, 0.4)',
                    background: 'rgba(16, 185, 129, 0.08)',
                    fontWeight: 600,
                  }}
                  onClick={() => handleStartPayment('PAYE')}
                >
                  ✓ Simuler Succès (PAYÉ)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{
                    color: '#f87171',
                    borderColor: 'rgba(239, 68, 68, 0.4)',
                    background: 'rgba(239, 68, 68, 0.08)',
                    fontWeight: 600,
                  }}
                  onClick={() => handleStartPayment('LITIGE')}
                >
                  ✗ Simuler Rejet (LITIGE)
                </button>
              </div>
            </div>
          </div>
        )}

        {state === 'PROCESSING' && (
          <div
            style={{
              padding: '3rem 1rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LoadingSpinner size="lg" />
            <h4 style={{ marginTop: '1.25rem', marginBottom: '0.5rem', fontSize: '1.1rem' }}>
              Communication avec la passerelle {method === 'WAVE' ? 'Wave' : 'Orange Money'}...
            </h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Validation du prélèvement sur le numéro +221 {phone}
            </p>
          </div>
        )}

        {state === 'SUCCESS' && (
          <div
            style={{
              padding: '1.5rem 1rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.2)',
                color: '#34d399',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                border: '2px solid #10b981',
                marginBottom: '1rem',
              }}
            >
              ✓
            </div>
            <h3 style={{ color: '#34d399', marginBottom: '0.5rem', fontSize: '1.35rem' }}>
              Règlement validé avec succès !
            </h3>
            <p style={{ fontSize: '0.875rem', marginBottom: '1.25rem', color: 'var(--text-muted)' }}>
              Le paiement de <strong>{formatCFA(montant)}</strong> a été transféré au fournisseur via{' '}
              <strong>{method === 'WAVE' ? 'Wave Sénégal' : 'Orange Money'}</strong>.
            </p>

            {/* Digital Receipt */}
            <div
              style={{
                width: '100%',
                background: 'rgba(15, 23, 42, 0.6)',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
                padding: '1rem',
                textAlign: 'left',
                fontSize: '0.85rem',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Opérateur :</span>
                <span style={{ fontWeight: 700, color: method === 'WAVE' ? '#38bdf8' : '#fb923c' }}>
                  {method === 'WAVE' ? '🌊 Wave Sénégal' : '🍊 Orange Money'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Réf. Transaction :</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{transactionRef}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Commande :</span>
                <span>{referenceCommande}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Nouveau statut :</span>
                <span className="badge badge-solde">SOLDÉ</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.75rem' }}
              onClick={resetModal}
            >
              Terminer et afficher la liste
            </button>
          </div>
        )}

        {state === 'ERROR' && (
          <div
            style={{
              padding: '1.5rem 1rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.2)',
                color: '#f87171',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                border: '2px solid #ef4444',
                marginBottom: '1rem',
              }}
            >
              ✕
            </div>
            <h3 style={{ color: '#f87171', marginBottom: '0.5rem', fontSize: '1.35rem' }}>
              Paiement en échec ou litige
            </h3>
            <p style={{ fontSize: '0.875rem', marginBottom: '1.5rem', color: '#fca5a5' }}>
              {errorMessage || 'Une erreur est survenue lors de la transaction Mobile Money.'}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', width: '100%' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setState('FORM')}
              >
                Réessayer
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{ flex: 1 }}
                onClick={resetModal}
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default WaveModal;
