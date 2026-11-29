import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authApi } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

export const Login: React.FC = () => {
  // Tabs: 'login' | 'register'
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Login form state
  const [email, setEmail] = useState('admin@stockpro.sn');
  const [password, setPassword] = useState('Admin123!');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Register form state
  const [regPrenom, setRegPrenom] = useState('');
  const [regNom, setRegNom] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regTelephone, setRegTelephone] = useState('+221 ');
  const [regRole, setRegRole] = useState<'USER' | 'VENDEUR' | 'GESTIONNAIRE' | 'GESTIONNAIRE_COMMANDES' | 'FOURNISSEUR'>('USER');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const { login, switchDemoRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setError('Veuillez renseigner votre email et mot de passe');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie ! Bienvenue sur StockPro.');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const errMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Identifiants incorrects ou compte non encore validé par l’Administrateur.';
      setError(errMessage);
      toast.error(errMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!regNom.trim() || !regEmail.trim() || !regPassword) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (regPassword.length < 6) {
      setError('Le mot de passe doit comporter au moins 6 caractères');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authApi.register({
        prenom: regPrenom.trim(),
        nom: regNom.trim(),
        email: regEmail.trim(),
        motDePasse: regPassword,
        role: regRole,
        telephone: regTelephone.trim(),
      } as any);

      const message =
        res.data?.message ||
        "Demande d'inscription enregistrée avec succès ! Votre compte est en attente de validation par l'Administrateur.";

      toast.success("Demande d'inscription envoyée !");
      setSuccessMsg(message);

      // Switch to login tab and prefill
      setEmail(regEmail.trim());
      setPassword('');
      setRegPrenom('');
      setRegNom('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
      setActiveTab('login');
    } catch (err: unknown) {
      const errMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Erreur lors de l'enregistréement de l'inscription. Veuillez réessayer.";
      setError(errMessage);
      toast.error(errMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillCredentials = async (demoEmail: string, demoPass: string) => {
    setActiveTab('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setIsSubmitting(true);
    try {
      await login(demoEmail, demoPass);
      toast.success('Connexion réussie ! Bienvenue sur StockPro.');
      navigate('/dashboard', { replace: true });
    } catch {
      const roleMap: Record<string, string> = {
        'admin@stockpro.sn': 'ADMIN',
        'gestionnaire@stockpro.sn': 'GESTIONNAIRE',
        'vendeur@stockpro.sn': 'VENDEUR',
        'fournisseur@sococim.sn': 'FOURNISSEUR',
        'commandes@stockpro.sn': 'GESTIONNAIRE_COMMANDES',
        'client@gmail.com': 'USER',
      };
      const r = roleMap[demoEmail] || 'ADMIN';
      switchDemoRole(r);
      navigate('/dashboard', { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background:
          'radial-gradient(circle at 10% 10%, rgba(16, 185, 129, 0.12) 0%, transparent 50%), radial-gradient(circle at 90% 90%, rgba(99, 102, 241, 0.1) 0%, transparent 50%), #f8fafc',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glow effects */}
      <div
        style={{
          position: 'absolute',
          top: '-15%',
          left: '30%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-15%',
          right: '25%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="glass-card animate-fade-in-up"
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '2.25rem 2rem',
          position: 'relative',
          zIndex: 1,
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          boxShadow: '0 20px 50px rgba(15, 23, 42, 0.08)',
        }}
      >
        {/* Logo and Brand */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(37, 99, 235, 0.2) 100%)',
              border: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.875rem',
              margin: '0 auto 0.75rem',
              boxShadow: '0 8px 16px rgba(245, 158, 11, 0.15)',
            }}
          >
            🏗️
          </div>
          <h1
            style={{
              fontSize: '1.65rem',
              fontWeight: 800,
              background: 'linear-gradient(135deg, #0f172a 0%, #2563eb 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '0.2rem',
            }}
          >
            StockPro Ziguinchor
          </h1>
          <p style={{ fontSize: '0.8125rem', color: '#64748b', fontWeight: 600 }}>
            Gestion Intelligente des Stocks de Quincaillerie & Matériaux (3 Rôles)
          </p>
        </div>

        {/* Tab Switcher: Connexion vs Inscription */}
        <div
          style={{
            display: 'flex',
            background: '#f1f5f9',
            padding: '4px',
            borderRadius: '12px',
            marginBottom: '1.5rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab('login');
              setError(null);
            }}
            style={{
              flex: 1,
              padding: '0.55rem 0',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'login' ? '#ffffff' : 'transparent',
              color: activeTab === 'login' ? '#0f172a' : '#64748b',
              fontWeight: activeTab === 'login' ? 700 : 500,
              fontSize: '0.875rem',
              cursor: 'pointer',
              boxShadow: activeTab === 'login' ? '0 2px 8px rgba(15, 23, 42, 0.08)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('register');
              setError(null);
            }}
            style={{
              flex: 1,
              padding: '0.55rem 0',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'register' ? '#ffffff' : 'transparent',
              color: activeTab === 'register' ? '#0f172a' : '#64748b',
              fontWeight: activeTab === 'register' ? 700 : 500,
              fontSize: '0.875rem',
              cursor: 'pointer',
              boxShadow: activeTab === 'register' ? '0 2px 8px rgba(15, 23, 42, 0.08)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            Demande d'accès / Inscription
          </button>
        </div>

        {/* Alerts & Feedback */}
        {error && (
          <div
            className="animate-fade-in-up"
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            className="animate-fade-in-up"
            style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span>✅</span>
            <span>{successMsg}</span>
          </div>
        )}

        {activeTab === 'login' ? (
          /* Formulaire de Connexion */
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label">
                Adresse Email <span className="required">*</span>
              </label>
              <input
                type="email"
                className="input-field"
                placeholder="votre.email@stockpro.sn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Mot de passe <span className="required">*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  style={{ paddingRight: '2.5rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-dim)',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    padding: '0.25rem',
                  }}
                  tabIndex={-1}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.875rem', fontSize: '0.9375rem' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <LoadingSpinner size="sm" text="Connexion en cours..." />
              ) : (
                'Se Connecter'
              )}
            </button>

            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '0.8125rem', color: '#059669', fontWeight: 600 }}
                onClick={() => {
                  setActiveTab('register');
                  setError(null);
                }}
              >
                Pas encore de compte ? S'inscrire ici →
              </button>
            </div>
          </form>
        ) : (
          /* Formulaire d'Inscription */
          <form onSubmit={handleRegisterSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">
                  Prénom <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Ex: Aminata"
                  value={regPrenom}
                  onChange={(e) => setRegPrenom(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Nom de famille <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Ex: Fall"
                  value={regNom}
                  onChange={(e) => setRegNom(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Adresse Email <span className="required">*</span>
              </label>
              <input
                type="email"
                className="input-field"
                placeholder="votre.email@domaine.sn"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Téléphone (Wave / OM)
              </label>
              <input
                type="tel"
                className="input-field"
                placeholder="+221 77 000 00 00"
                value={regTelephone}
                onChange={(e) => setRegTelephone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Rôle au sein de la quincaillerie</label>
              <select
                className="select-field"
                value={regRole}
                onChange={(e) => setRegRole(e.target.value as any)}
              >
                <option value="VENDEUR">🛒 Vendeur Commercial (Ajout produits, caisse & ventes comptoir)</option>
                <option value="GESTIONNAIRE">📋 Gestionnaire de Stock (Gestion dépôts & réceptions)</option>
                <option value="ADMIN">👑 Administrateur (Supervision globale & audit)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Mot de passe (min. 6 caractères) <span className="required">*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                  style={{ paddingRight: '2.5rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-dim)',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    padding: '0.25rem',
                  }}
                  tabIndex={-1}
                >
                  {showRegPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Confirmer le mot de passe <span className="required">*</span>
              </label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.875rem', fontSize: '0.9375rem' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <LoadingSpinner size="sm" text="Envoi de l'inscription..." />
              ) : (
                'Envoyer ma demande d\'inscription'
              )}
            </button>

            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '0.8125rem', color: '#6366f1', fontWeight: 600 }}
                onClick={() => {
                  setActiveTab('login');
                  setError(null);
                }}
              >
                Déjà un compte approuvé ? Se connecter →
              </button>
            </div>
          </form>
        )}

        {/* Demo Fast Logins (shown on login tab) */}
        {activeTab === 'login' && (
          <div
            style={{
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: '0.75rem',
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 700,
                marginBottom: '0.75rem',
              }}
            >
              Comptes Démonstration Quincaillerie (Profils & Espaces Métiers)
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '0.5rem',
                fontSize: '0.8125rem',
              }}
            >
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{
                  justifyContent: 'space-between',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  color: '#0f172a',
                  fontWeight: 600,
                  padding: '0.6rem 0.75rem',
                  borderRadius: '10px',
                }}
                onClick={() => handleFillCredentials('admin@stockpro.sn', 'Admin123!')}
              >
                <span>👑 <strong>Admin :</strong> Aminata Diallo</span>
                <span style={{ color: '#2563eb', fontSize: '0.72rem', fontWeight: 700 }}>Supervision →</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{
                  justifyContent: 'space-between',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#1d4ed8',
                  fontWeight: 600,
                  padding: '0.6rem 0.75rem',
                  borderRadius: '10px',
                }}
                onClick={() => handleFillCredentials('gestionnaire@stockpro.sn', 'Gestionnaire123!')}
              >
                <span>📋 <strong>Gest. Stock :</strong> F. Sow</span>
                <span style={{ color: '#1d4ed8', fontSize: '0.72rem', fontWeight: 700 }}>Stocks Dépôts →</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{
                  justifyContent: 'space-between',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#15803d',
                  fontWeight: 600,
                  padding: '0.6rem 0.75rem',
                  borderRadius: '10px',
                }}
                onClick={() => handleFillCredentials('vendeur@stockpro.sn', 'Vendeur123!')}
              >
                <span>🛒 <strong>Vendeur :</strong> O. Fall</span>
                <span style={{ color: '#15803d', fontSize: '0.72rem', fontWeight: 700 }}>Caisse & + Produits →</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{
                  justifyContent: 'space-between',
                  background: '#fdf2f8',
                  border: '1px solid #fbcfe8',
                  color: '#be185d',
                  fontWeight: 600,
                  padding: '0.6rem 0.75rem',
                  borderRadius: '10px',
                }}
                onClick={() => handleFillCredentials('fournisseur@sococim.sn', 'Fournisseur123!')}
              >
                <span>🏭 <strong>Fournisseur :</strong> SOCOCIM</span>
                <span style={{ color: '#be185d', fontSize: '0.72rem', fontWeight: 700 }}>Suivi Ruptures →</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{
                  justifyContent: 'space-between',
                  background: '#faf5ff',
                  border: '1px solid #e9d5ff',
                  color: '#7e22ce',
                  fontWeight: 600,
                  padding: '0.6rem 0.75rem',
                  borderRadius: '10px',
                }}
                onClick={() => handleFillCredentials('commandes@stockpro.sn', 'Commandes123!')}
              >
                <span>📑 <strong>Gest. Commandes :</strong> A. Ba</span>
                <span style={{ color: '#7e22ce', fontSize: '0.72rem', fontWeight: 700 }}>Traitement CMD →</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{
                  justifyContent: 'space-between',
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  color: '#b45309',
                  fontWeight: 600,
                  padding: '0.6rem 0.75rem',
                  borderRadius: '10px',
                }}
                onClick={() => handleFillCredentials('client@gmail.com', 'Client123!')}
              >
                <span>👤 <strong>Client BTP :</strong> C. T. Sène</span>
                <span style={{ color: '#b45309', fontSize: '0.72rem', fontWeight: 700 }}>Espace Client →</span>
              </button>
            </div>
            <div
              style={{
                marginTop: '1rem',
                padding: '0.625rem 0.875rem',
                borderRadius: '8px',
                background: '#f8fafc',
                border: '1px dashed #cbd5e1',
                fontSize: '0.75rem',
                color: '#64748b',
                lineHeight: 1.4,
              }}
            >
              🛡️ <strong>Sécurité Plateforme :</strong> Seul l'Administrateur peut valider et activer la connexion des utilisateurs. Les utilisateurs non-validés ne peuvent pas accéder au système.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default Login;