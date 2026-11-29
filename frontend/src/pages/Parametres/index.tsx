import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Building2,
  Bell,
  CreditCard,
  ShieldCheck,
  Eye,
  EyeOff,
  Save,
  Download,
  Upload,
  RefreshCw,
  CheckCircle2,
  Lock,
  Smartphone,
  Mail,
  Store,
  MapPin,
  Phone,
  KeyRound,
  ShieldAlert,
  Sliders,
  ChevronRight,
  QrCode,
  Printer,
  Clock,
  Truck,
  Database,
  History,
  AlertTriangle,
  UserCheck,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

export const Parametres: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialTab = (): 'PROFIL' | 'ALERTES' | 'PAIEMENT' | 'SECURITE' => {
    const tabParam = searchParams.get('tab')?.toLowerCase();
    if (tabParam === 'alertes' || tabParam === 'alerte') return 'ALERTES';
    if (tabParam === 'paiement' || tabParam === 'paiements' || tabParam === 'wave') return 'PAIEMENT';
    if (tabParam === 'securite' || tabParam === 'sauvegardes' || tabParam === 'securite-sauvegardes') return 'SECURITE';
    return 'PROFIL';
  };

  const [activeTab, setActiveTab] = useState<'PROFIL' | 'ALERTES' | 'PAIEMENT' | 'SECURITE'>(getInitialTab);

  useEffect(() => {
    const tabParam = searchParams.get('tab')?.toLowerCase();
    if (tabParam === 'alertes' || tabParam === 'alerte') {
      setActiveTab('ALERTES');
    } else if (tabParam === 'paiement' || tabParam === 'paiements' || tabParam === 'wave') {
      setActiveTab('PAIEMENT');
    } else if (tabParam === 'securite' || tabParam === 'sauvegardes' || tabParam === 'securite-sauvegardes') {
      setActiveTab('SECURITE');
    } else if (tabParam === 'profil' || tabParam === 'quincaillerie') {
      setActiveTab('PROFIL');
    }
  }, [searchParams]);

  const handleTabChange = (newTab: 'PROFIL' | 'ALERTES' | 'PAIEMENT' | 'SECURITE') => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab.toLowerCase() });
  };

  // ─── TAB A: Profil de la quincaillerie ───────────────────────────────────────
  const [nomEntreprise, setNomEntreprise] = useState('StockPro Ziguinchor');
  const [adresse, setAdresse] = useState('Rue du Commerce, Quartier Escale, Ziguinchor, Sénégal');
  const [telephone, setTelephone] = useState('+221 33 991 12 34');
  const [telephoneMobile, setTelephoneMobile] = useState('+221 77 555 12 34');
  const [emailContact, setEmailContact] = useState('contact@stockpro-ziguinchor.sn');
  const [ville, setVille] = useState('Ziguinchor');
  const [region, setRegion] = useState('Casamance');
  const [rccm, setRccm] = useState('SN-ZIG-2024-B-1120');
  const [ninea, setNinea] = useState('009876543 2Y1');
  const [responsable, setResponsable] = useState('Aminata Diallo');
  const [devise, setDevise] = useState('FCFA (XOF)');
  const [tauxTva, setTauxTva] = useState('18 %');
  const [isSavingProfil, setIsSavingProfil] = useState(false);

  // Store QR Code
  const [storeQrUrl, setStoreQrUrl] = useState<string>('');

  useEffect(() => {
    QRCode.toDataURL('https://stockpro-ziguinchor.sn/etablissement/zig-01', {
      width: 180,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then(setStoreQrUrl)
      .catch((err) => console.error('Erreur QR:', err));
  }, []);

  const handleDownloadQr = () => {
    if (!storeQrUrl) return;
    const link = document.createElement('a');
    link.download = 'QR_StockPro_Ziguinchor.png';
    link.href = storeQrUrl;
    link.click();
    toast.success('Code QR officiel téléchargé avec succès !', { icon: '📥' });
  };

  const handlePrintQr = () => {
    toast.success('Code QR prêt pour impression comptoir !', { icon: '🖨️' });
  };

  // ─── TAB B: Règles des alertes ───────────────────────────────────────────────
  const [seuilParDefaut, setSeuilParDefaut] = useState<number>(10);
  const [alerteRupture, setAlerteRupture] = useState<boolean>(true);
  const [alerteStockFaible, setAlerteStockFaible] = useState<boolean>(true);
  const [alertePeremptionJ7, setAlertePeremptionJ7] = useState<boolean>(true);
  const [alertePeremptionJ30, setAlertePeremptionJ30] = useState<boolean>(true);
  const [notificationInApp, setNotificationInApp] = useState<boolean>(true);
  const [notificationEmail, setNotificationEmail] = useState<boolean>(true);
  const [emailAlerte, setEmailAlerte] = useState('alertes@stockpro-ziguinchor.sn');
  const [notificationSms, setNotificationSms] = useState<boolean>(true);
  const [smsAlerte, setSmsAlerte] = useState('+221 77 555 12 34');
  const [frequenceSynthese, setFrequenceSynthese] = useState('Quotidienne (08h00)');
  const [delaiReappro, setDelaiReappro] = useState(48);
  const [isSavingAlertes, setIsSavingAlertes] = useState(false);

  // ─── TAB C: Wave & Orange Money ─────────────────────────────────────────────
  const [waveActif, setWaveActif] = useState<boolean>(true);
  const [waveMerchantNumber, setWaveMerchantNumber] = useState('+221 77 555 12 34');
  const [waveApiKey, setWaveApiKey] = useState('wave_live_sn_8f9a2e4b6c1d');
  const [showWaveApiKey, setShowWaveApiKey] = useState<boolean>(false);

  const [omActif, setOmActif] = useState<boolean>(true);
  const [omMerchantCode, setOmMerchantCode] = useState('OM-ZIG-9942');
  const [omApiKey, setOmApiKey] = useState('om_sec_prod_991204857102');
  const [showOmApiKey, setShowOmApiKey] = useState<boolean>(false);

  const [modeSandbox, setModeSandbox] = useState<boolean>(true);
  const [isSavingPaiement, setIsSavingPaiement] = useState(false);

  const transactionsMobileMoney = [
    {
      id: 'tx1',
      date: '21/11/2024 10:30',
      client: 'Mamadou Diop',
      moyen: 'Wave',
      montant: '27 500 FCFA',
      statut: 'Validé',
      ref: 'WAV-SN-99824',
    },
    {
      id: 'tx2',
      date: '21/11/2024 09:15',
      client: 'Entreprise BTP Casamance',
      moyen: 'Orange Money',
      montant: '185 000 FCFA',
      statut: 'Validé',
      ref: 'OM-ZIG-44120',
    },
    {
      id: 'tx3',
      date: '20/11/2024 16:45',
      client: 'Quincaillerie Oussouye',
      moyen: 'Wave',
      montant: '64 000 FCFA',
      statut: 'Validé',
      ref: 'WAV-SN-99710',
    },
    {
      id: 'tx4',
      date: '20/11/2024 11:20',
      client: 'Fournisseur SOCOCIM',
      moyen: 'Wave',
      montant: '850 000 FCFA',
      statut: 'Validé',
      ref: 'WAV-SN-99645',
    },
  ];

  // ─── TAB D: Sécurité & Sauvegardes ──────────────────────────────────────────
  const [ancienMdp, setAncienMdp] = useState('');
  const [nouveauMdp, setNouveauMdp] = useState('');
  const [confirmationMdp, setConfirmationMdp] = useState('');
  const [showAncienMdp, setShowAncienMdp] = useState(false);
  const [showNouveauMdp, setShowNouveauMdp] = useState(false);
  const [showConfirmationMdp, setShowConfirmationMdp] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [derniereSauvegarde, setDerniereSauvegarde] = useState('21 novembre 2024 à 10:15');

  const getPasswordStrength = (pwd: string): { score: number; label: string; color: string } => {
    if (!pwd) return { score: 0, label: 'Vide', color: '#cbd5e1' };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    switch (score) {
      case 1:
        return { score: 25, label: 'Très faible', color: '#ef4444' };
      case 2:
        return { score: 50, label: 'Moyen', color: '#f59e0b' };
      case 3:
        return { score: 75, label: 'Fort', color: '#3b82f6' };
      case 4:
        return { score: 100, label: 'Excellent', color: '#10b981' };
      default:
        return { score: 15, label: 'Trop court', color: '#ef4444' };
    }
  };

  const pwdStrength = getPasswordStrength(nouveauMdp);

  // ─── HANDLERS ───────────────────────────────────────────────────────────────
  const handleSaveProfil = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfil(true);
    setTimeout(() => {
      setIsSavingProfil(false);
      toast.success('Profil de la quincaillerie mis à jour avec succès !', {
        icon: '🏢',
        style: {
          background: '#ecfdf5',
          color: '#065f46',
          border: '1px solid #a7f3d0',
        },
      });
    }, 600);
  };

  const handleSaveAlertes = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingAlertes(true);
    setTimeout(() => {
      setIsSavingAlertes(false);
      toast.success('Règles d’alertes enregistrées avec succès !', {
        icon: '🔔',
        style: {
          background: '#ecfdf5',
          color: '#065f46',
          border: '1px solid #a7f3d0',
        },
      });
    }, 600);
  };

  const handleSavePaiement = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPaiement(true);
    setTimeout(() => {
      setIsSavingPaiement(false);
      toast.success('Paramètres Wave & Orange Money synchronisés !', {
        icon: '💳',
        style: {
          background: '#ecfdf5',
          color: '#065f46',
          border: '1px solid #a7f3d0',
        },
      });
    }, 600);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ancienMdp) {
      toast.error('Veuillez saisir votre ancien mot de passe.');
      return;
    }
    if (nouveauMdp.length < 8) {
      toast.error('Le nouveau mot de passe doit comporter au moins 8 caractères.');
      return;
    }
    if (nouveauMdp !== confirmationMdp) {
      toast.error('Les mots de passe ne correspondent pas.');
      return;
    }

    setIsChangingPassword(true);
    setTimeout(() => {
      setIsChangingPassword(false);
      setAncienMdp('');
      setNouveauMdp('');
      setConfirmationMdp('');
      toast.success('Mot de passe administrateur modifié avec succès !', {
        icon: '🔒',
        style: {
          background: '#ecfdf5',
          color: '#065f46',
          border: '1px solid #a7f3d0',
        },
      });
    }, 800);
  };

  const handleCreateBackup = () => {
    setIsCreatingBackup(true);
    setTimeout(() => {
      setIsCreatingBackup(false);
      const now = new Date();
      const dateStr = now.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setDerniereSauvegarde(`${dateStr} à ${timeStr}`);
      toast.success('Nouvelle sauvegarde chiffrée générée avec succès !', {
        icon: '💾',
        style: {
          background: '#ecfdf5',
          color: '#065f46',
          border: '1px solid #a7f3d0',
        },
      });
    }, 1200);
  };

  const handleExportJSON = () => {
    const dataToExport = {
      app: 'StockPro Ziguinchor',
      exportDate: new Date().toISOString(),
      etablissement: {
        nom: nomEntreprise,
        adresse,
        telephone,
        email: emailContact,
        rccm,
        ninea,
      },
      alertes: {
        seuilParDefaut,
        alerteRupture,
        alerteStockFaible,
        alertePeremptionJ7,
        alertePeremptionJ30,
        emailAlerte,
        smsAlerte,
      },
      paiements: {
        waveActif,
        waveMerchantNumber,
        omActif,
        omMerchantCode,
        modeSandbox,
      },
      version: '1.0.0',
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sauvegarde_stockpro_ziguinchor_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Archive JSON téléchargée avec succès !', {
      icon: '📥',
      style: {
        background: '#ecfdf5',
        color: '#065f46',
        border: '1px solid #a7f3d0',
      },
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      setRestoreFile(files[0]);
      setIsRestoreModalOpen(true);
    }
  };

  const handleConfirmRestore = () => {
    setIsRestoring(true);
    setTimeout(() => {
      setIsRestoring(false);
      setIsRestoreModalOpen(false);
      setRestoreFile(null);
      toast.success('Restauration de la sauvegarde effectuée avec succès !', {
        icon: '✅',
        style: {
          background: '#ecfdf5',
          color: '#065f46',
          border: '1px solid #a7f3d0',
        },
      });
    }, 1000);
  };

  // Switch Toggle component
  const SwitchToggle = ({
    checked,
    onChange,
    label,
    description,
  }: {
    checked: boolean;
    onChange: (v: boolean) => void;
    label: string;
    description?: string;
  }) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.85rem 0',
        borderBottom: '1px solid #f8fafc',
      }}
    >
      <div>
        <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.875rem' }}>{label}</div>
        {description && (
          <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.15rem' }}>{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        style={{
          width: '46px',
          height: '26px',
          borderRadius: '9999px',
          background: checked ? '#e11d48' : '#e2e8f0',
          position: 'relative',
          transition: 'background 0.2s ease',
          border: 'none',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '3px',
            left: checked ? '23px' : '3px',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: '#ffffff',
            boxShadow: '0 2px 4px rgba(0,0,0,0.18)',
            transition: 'left 0.2s ease',
          }}
        />
      </button>
    </div>
  );

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        width: '100%',
        flex: 1,
      }}
    >
      {/* ─── Breadcrumb & Header ────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#64748b' }}>
          <span>Accueil</span>
          <ChevronRight size={13} color="#94a3b8" />
          <span style={{ color: '#e11d48', fontWeight: 600 }}>Paramètres</span>
        </div>

        <div>
          <h1
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              color: '#0f172a',
              letterSpacing: '-0.025em',
              margin: 0,
              lineHeight: 1.15,
            }}
          >
            Paramètres généraux
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.82rem', marginTop: '0.15rem', margin: 0 }}>
            Configurez votre plateforme et gérez vos préférences d'entreprise.
          </p>
        </div>
      </div>

      {/* ─── Tabs Navigation ────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          borderBottom: '1px solid #f1f0ee',
          paddingBottom: '0.35rem',
          overflowX: 'auto',
          width: '100%',
        }}
      >
        {[
          { id: 'PROFIL', label: 'Profil de la quincaillerie', icon: Building2 },
          { id: 'ALERTES', label: 'Règles des alertes', icon: Bell },
          { id: 'PAIEMENT', label: 'Wave & Orange Money', icon: CreditCard },
          { id: 'SECURITE', label: 'Sécurité & sauvegardes', icon: ShieldCheck },
        ].map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 0.95rem',
                borderRadius: '10px',
                background: active ? '#ffe4e6' : 'transparent',
                color: active ? '#e11d48' : '#64748b',
                fontWeight: active ? 700 : 500,
                fontSize: '0.84rem',
                border: active ? '1px solid #fecdd3' : '1px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.background = '#faf9f8';
                  e.currentTarget.style.color = '#0f172a';
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#64748b';
                }
              }}
            >
              <Icon size={16} strokeWidth={active ? 2.3 : 1.9} color={active ? '#e11d48' : '#94a3b8'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ─── TAB A: Profil de la quincaillerie ───────────────────────────────── */}
      {activeTab === 'PROFIL' && (
        <div className="settings-two-col">
          {/* Main Form Left Column */}
          <div
            className="glass-card"
            style={{
              padding: '1.25rem',
              borderRadius: '16px',
              border: '1px solid #f1f0ee',
              boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#ffe4e6',
                    color: '#e11d48',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Store size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Identité Commerciale & Siège
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                    Renseignez les coordonnées officielles de votre établissement à Ziguinchor.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveProfil} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                    Nom de l'établissement *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={nomEntreprise}
                    onChange={(e) => setNomEntreprise(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                    Adresse du Siège (Ziguinchor) *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={adresse}
                      onChange={(e) => setAdresse(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                      required
                    />
                    <MapPin
                      size={17}
                      style={{
                        position: 'absolute',
                        left: '0.85rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#94a3b8',
                      }}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Téléphone Fixe / Standard *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        className="form-input"
                        value={telephone}
                        onChange={(e) => setTelephone(e.target.value)}
                        style={{ paddingLeft: '2.5rem' }}
                        required
                      />
                      <Phone
                        size={17}
                        style={{
                          position: 'absolute',
                          left: '0.85rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Téléphone Mobile / Wave *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        className="form-input"
                        value={telephoneMobile}
                        onChange={(e) => setTelephoneMobile(e.target.value)}
                        style={{ paddingLeft: '2.5rem' }}
                      />
                      <Smartphone
                        size={17}
                        style={{
                          position: 'absolute',
                          left: '0.85rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                    Email Professionnel *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="email"
                      className="form-input"
                      value={emailContact}
                      onChange={(e) => setEmailContact(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                      required
                    />
                    <Mail
                      size={17}
                      style={{
                        position: 'absolute',
                        left: '0.85rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#94a3b8',
                      }}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Gérant / Responsable Légal
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        className="form-input"
                        value={responsable}
                        onChange={(e) => setResponsable(e.target.value)}
                        style={{ paddingLeft: '2.5rem' }}
                      />
                      <UserCheck
                        size={17}
                        style={{
                          position: 'absolute',
                          left: '0.85rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Devise Principale
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      value={devise}
                      onChange={(e) => setDevise(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Numéro RCCM
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      value={rccm}
                      onChange={(e) => setRccm(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Numéro NINEA
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      value={ninea}
                      onChange={(e) => setNinea(e.target.value)}
                    />
                  </div>
                </div>
              </form>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button
                type="button"
                onClick={handleSaveProfil}
                disabled={isSavingProfil}
                className="btn btn-primary"
                style={{
                  background: '#e11d48',
                  borderColor: '#e11d48',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 700,
                }}
              >
                <Save size={16} />
                <span>{isSavingProfil ? 'Enregistrement...' : 'Enregistrer les modifications'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Visual Card, Logo, QR Code & Dépôts Casamance */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', height: '100%' }}>
            {/* 1. Visual Store Card */}
            <div
              className="glass-card"
              style={{
                borderRadius: '18px',
                overflow: 'hidden',
                border: '1px solid #f1f0ee',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
              }}
            >
              <div style={{ position: 'relative', height: '150px' }}>
                <img
                  src="/assets/hero_manager.jpg"
                  alt="StockPro Quincaillerie Ziguinchor"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.2) 60%, transparent 100%)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: '1rem 1.25rem',
                  }}
                >
                  <div>
                    <span
                      style={{
                        background: '#10b981',
                        color: '#ffffff',
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        padding: '0.2rem 0.6rem',
                        borderRadius: '9999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <CheckCircle2 size={12} /> Établissement Agréé
                    </span>
                    <h4 style={{ color: '#ffffff', fontSize: '1.15rem', fontWeight: 800, margin: '0.25rem 0 0 0' }}>
                      {nomEntreprise}
                    </h4>
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.55rem',
                  fontSize: '0.82rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #f8fafc',
                    paddingBottom: '0.4rem',
                  }}
                >
                  <span style={{ color: '#64748b' }}>📍 Localisation :</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>
                    {ville}, {region}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #f8fafc',
                    paddingBottom: '0.4rem',
                  }}
                >
                  <span style={{ color: '#64748b' }}>🏢 Registre RCCM :</span>
                  <span style={{ fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>{rccm}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #f8fafc',
                    paddingBottom: '0.4rem',
                  }}
                >
                  <span style={{ color: '#64748b' }}>📑 N° NINEA :</span>
                  <span style={{ fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>{ninea}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>📞 Contact Direct :</span>
                  <span style={{ fontWeight: 700, color: '#e11d48' }}>{telephone}</span>
                </div>
              </div>
            </div>

            {/* 2. Official Store QR Code Card (Required by user) */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                borderRadius: '18px',
                border: '1px solid #f1f0ee',
                display: 'flex',
                alignItems: 'center',
                gap: '1.25rem',
                background: '#ffffff',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
              }}
            >
              <div
                style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '12px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  padding: '4px',
                }}
              >
                {storeQrUrl ? (
                  <img
                    src={storeQrUrl}
                    alt="QR Code Quincaillerie"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <QrCode size={40} color="#e11d48" />
                )}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span
                    style={{
                      background: '#ffe4e6',
                      color: '#e11d48',
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '999px',
                    }}
                  >
                    OFFICIEL
                  </span>
                  <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.9rem' }}>
                    Code QR Quincaillerie & Comptoir
                  </div>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem', lineHeight: 1.4 }}>
                  Scannable par les clients et équipes pour inventaires mobiles, bons de livraison et paiements express.
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem' }}>
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.72rem', padding: '0.35rem 0.65rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                  >
                    <Download size={13} /> Télécharger
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintQr}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.72rem', padding: '0.35rem 0.65rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                  >
                    <Printer size={13} /> Imprimer
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Logo Customization Card */}
            <div
              className="glass-card"
              style={{
                padding: '1rem 1.25rem',
                borderRadius: '18px',
                border: '1px solid #f1f0ee',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: '#ffe4e6',
                  border: '1px solid #fecdd3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <img
                  src="/assets/logo_icon.jpg"
                  alt="Logo"
                  style={{ width: '28px', height: '32px', objectFit: 'contain' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.85rem' }}>Logo Officiel</div>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Affiché sur les factures et devis.</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                onClick={() => toast.success('Format de logo validé (PNG/JPG max 2MB)')}
              >
                Changer
              </button>
            </div>

            {/* 4. Horaires & Dépôts Ziguinchor */}
            <div
              className="glass-card"
              style={{
                padding: '1.15rem 1.25rem',
                borderRadius: '18px',
                border: '1px solid #f1f0ee',
                background: '#faf9f8',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                fontSize: '0.8rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: '#0f172a' }}>
                <Clock size={16} color="#e11d48" />
                <span>Horaires d'Ouverture & Dépôts Casamance</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>🏪 Comptoir Magasin (Escale) :</span>
                <span style={{ fontWeight: 600 }}>08h00 - 19h00 (Lun - Sam)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>🏗️ Dépôt Matériaux Lourds (Port) :</span>
                <span style={{ fontWeight: 600 }}>07h30 - 18h00 (Lun - Ven)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>🚚 Livraisons Chantiers :</span>
                <span style={{ fontWeight: 600, color: '#059669' }}>Ziguinchor, Bignona, Cap Skirring</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB B: Règles des alertes ───────────────────────────────────────── */}
      {activeTab === 'ALERTES' && (
        <div className="settings-two-col">
          {/* Main Alert Rules Form */}
          <div
            className="glass-card"
            style={{
              padding: '1.25rem',
              borderRadius: '16px',
              border: '1px solid #f1f0ee',
              boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#ffe4e6',
                    color: '#e11d48',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sliders size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Seuils & Déclencheurs Automatiques
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                    Paramétrez les critères déclenchant les alertes de stocks et de péremptions.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveAlertes} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div
                  style={{
                    padding: '0.9rem 1rem',
                    borderRadius: '14px',
                    background: '#faf9f8',
                    border: '1px solid #f1f0ee',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.88rem' }}>
                      Seuil Minimal par Défaut
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.15rem' }}>
                      Appliqué à tout produit sans seuil personnalisé.
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="number"
                      min="1"
                      max="500"
                      className="form-input"
                      value={seuilParDefaut}
                      onChange={(e) => setSeuilParDefaut(parseInt(e.target.value) || 1)}
                      style={{ width: '80px', textAlign: 'center', fontWeight: 700 }}
                    />
                    <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>unités</span>
                  </div>
                </div>

                <SwitchToggle
                  checked={alerteRupture}
                  onChange={setAlerteRupture}
                  label="Alertes de Rupture Immédiate"
                  description="Notification d'urgence dès qu'un article atteint 0 unité dans un dépôt."
                />

                <SwitchToggle
                  checked={alerteStockFaible}
                  onChange={setAlerteStockFaible}
                  label="Alertes de Stock Faible"
                  description="Déclenchée lorsque le niveau de stock passe sous le seuil minimal."
                />

                <SwitchToggle
                  checked={alertePeremptionJ30}
                  onChange={setAlertePeremptionJ30}
                  label="Alerte Péremption Anticipée (J-30)"
                  description="Pour peintures, colles PVC et ciments : préavis 30 jours."
                />

                <SwitchToggle
                  checked={alertePeremptionJ7}
                  onChange={setAlertePeremptionJ7}
                  label="Alerte Péremption Critique (J-7)"
                  description="Alerte d'urgence 7 jours avant la date limite d'utilisation."
                />
              </form>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button
                type="button"
                onClick={handleSaveAlertes}
                disabled={isSavingAlertes}
                className="btn btn-primary"
                style={{
                  background: '#e11d48',
                  borderColor: '#e11d48',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 700,
                }}
              >
                <Save size={16} />
                <span>{isSavingAlertes ? 'Enregistrement...' : 'Enregistrer les règles d’alertes'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Canaux de Notification & Alertes Actives */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', height: '100%' }}>
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid #f1f0ee',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#f3e8ff',
                    color: '#9333ea',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Bell size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Canaux & Destinataires
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                    Sélectionnez les moyens de réception des alertes.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <SwitchToggle
                  checked={notificationInApp}
                  onChange={setNotificationInApp}
                  label="Notifications In-App (StockPro)"
                  description="Pastille rouge et bandeau d'alerte dans la barre de navigation."
                />

                <div style={{ borderTop: '1px solid #f8fafc', paddingTop: '0.75rem' }}>
                  <SwitchToggle
                    checked={notificationEmail}
                    onChange={setNotificationEmail}
                    label="Notifications par Email"
                    description="Rapports journaliers automatiques envoyés à la direction."
                  />
                  {notificationEmail && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <label className="form-label" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Adresse email de destination :
                      </label>
                      <input
                        type="email"
                        className="form-input"
                        value={emailAlerte}
                        onChange={(e) => setEmailAlerte(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                <div style={{ borderTop: '1px solid #f8fafc', paddingTop: '0.75rem' }}>
                  <SwitchToggle
                    checked={notificationSms}
                    onChange={setNotificationSms}
                    label="Envoi par SMS d'Urgence"
                    description="Réservé aux ruptures totales de produits critiques (ciment, fers)."
                  />
                  {notificationSms && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <label className="form-label" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Numéro Mobile SMS Sénégal (+221) :
                      </label>
                      <input
                        type="text"
                        className="form-input"
                        value={smsAlerte}
                        onChange={(e) => setSmsAlerte(e.target.value)}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Active alerts quick summary */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid #fecdd3',
                background: '#fff1f2',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: '#9f1239' }}>
                  <AlertTriangle size={18} color="#e11d48" />
                  <span>5 alertes prioritaires actives en stock</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/alertes')}
                  style={{
                    background: '#e11d48',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0.25rem 0.65rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Voir tout →
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.78rem' }}>
                {[
                  { name: 'Ciment 50 kg', status: 'Stock faible : 12 / 20 sacs', badge: 'Urgent', color: '#dc2626' },
                  { name: 'Tuyau PVC 32 mm', status: 'Stock faible : 18 / 30 barres', badge: 'Seuil', color: '#ea580c' },
                  { name: 'Peinture blanche 20 L', status: 'Péremption : 15/12/2024', badge: 'Péremption', color: '#f59e0b' },
                  { name: 'Huile moteur 1 L', status: 'Péremption : 20/12/2024', badge: 'Péremption', color: '#f59e0b' },
                  { name: 'Clous 5 cm', status: 'Stock faible : 8 / 15 boîtes', badge: 'Seuil', color: '#ea580c' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.35rem 0.6rem',
                      background: '#ffffff',
                      borderRadius: '8px',
                      border: '1px solid #fee2e2',
                    }}
                  >
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>{item.name}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ color: '#64748b' }}>{item.status}</span>
                      <span
                        style={{
                          background: item.color === '#dc2626' ? '#fee2e2' : '#ffedd5',
                          color: item.color,
                          fontWeight: 700,
                          fontSize: '0.68rem',
                          padding: '0.15rem 0.45rem',
                          borderRadius: '999px',
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB C: Wave & Orange Money ─────────────────────────────────────── */}
      {activeTab === 'PAIEMENT' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', width: '100%', flex: 1 }}>
          {/* Mode Sandbox Banner */}
          <div
            style={{
              padding: '0.85rem 1.15rem',
              borderRadius: '14px',
              background: modeSandbox
                ? 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)'
                : 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
              border: modeSandbox ? '1px solid #fecdd3' : '1px solid #a7f3d0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: modeSandbox ? '#e11d48' : '#10b981',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Smartphone size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem' }}>
                  {modeSandbox ? '🧪 Mode Test (Sandbox Sénégal) Activé' : '🟢 Mode Production Réel Activé'}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '0.1rem' }}>
                  {modeSandbox
                    ? 'Environnement sécurisé de simulation : les paiements Wave et Orange Money sont testés sans impact financier réel.'
                    : 'Les règlements effectués débitent les comptes réels des clients et fournisseurs.'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>Mode Sandbox :</span>
              <button
                type="button"
                role="switch"
                aria-checked={modeSandbox}
                onClick={() => setModeSandbox(!modeSandbox)}
                style={{
                  width: '50px',
                  height: '28px',
                  borderRadius: '9999px',
                  background: modeSandbox ? '#e11d48' : '#10b981',
                  position: 'relative',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: '3px',
                    left: modeSandbox ? '25px' : '3px',
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.18)',
                    transition: 'left 0.2s ease',
                  }}
                />
              </button>
            </div>
          </div>

          {/* Gateways Grid */}
          <div className="settings-two-col">
            {/* Wave Senegal Card */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid #f1f0ee',
                borderTop: '4px solid #0284c7',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: '#e0f2fe',
                        color: '#0284c7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '1.2rem',
                      }}
                    >
                      🌊
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                        Wave Sénégal
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.15rem' }}>
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            background: waveActif ? '#10b981' : '#94a3b8',
                          }}
                        />
                        <span style={{ fontSize: '0.75rem', color: waveActif ? '#059669' : '#64748b', fontWeight: 600 }}>
                          {waveActif ? 'Connecté (Sandbox API)' : 'Désactivé'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWaveActif(!waveActif)}
                    style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: waveActif ? '#dcfce7' : '#f1f5f9',
                      color: waveActif ? '#15803d' : '#64748b',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {waveActif ? 'Actif' : 'Désactivé'}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Numéro Marchand Wave Sénégal *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      value={waveMerchantNumber}
                      onChange={(e) => setWaveMerchantNumber(e.target.value)}
                      disabled={!waveActif}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Clé Secrète API Wave (Sandbox / Live) *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showWaveApiKey ? 'text' : 'password'}
                        className="form-input"
                        value={waveApiKey}
                        onChange={(e) => setWaveApiKey(e.target.value)}
                        style={{ paddingRight: '2.5rem', fontFamily: showWaveApiKey ? 'inherit' : 'monospace' }}
                        disabled={!waveActif}
                      />
                      <button
                        type="button"
                        onClick={() => setShowWaveApiKey(!showWaveApiKey)}
                        style={{
                          position: 'absolute',
                          right: '0.75rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      >
                        {showWaveApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#f8fafc',
                      padding: '0.75rem',
                      borderRadius: '10px',
                      fontSize: '0.75rem',
                      color: '#64748b',
                    }}
                  >
                    Génération instantanée de <strong>QR Code Wave</strong> au comptoir pour chaque vente.
                  </div>
                </div>
              </div>
            </div>

            {/* Orange Money Card */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid #f1f0ee',
                borderTop: '4px solid #ea580c',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: '#ffedd5',
                        color: '#ea580c',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '1.2rem',
                      }}
                    >
                      🟠
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                        Orange Money Sénégal
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.15rem' }}>
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            background: omActif ? '#10b981' : '#94a3b8',
                          }}
                        />
                        <span style={{ fontSize: '0.75rem', color: omActif ? '#059669' : '#64748b', fontWeight: 600 }}>
                          {omActif ? 'Connecté (OM WebPay)' : 'Désactivé'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOmActif(!omActif)}
                    style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: omActif ? '#dcfce7' : '#f1f5f9',
                      color: omActif ? '#15803d' : '#64748b',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {omActif ? 'Actif' : 'Désactivé'}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Code Marchand Orange Money *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      value={omMerchantCode}
                      onChange={(e) => setOmMerchantCode(e.target.value)}
                      disabled={!omActif}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                      Clé Secrète API Orange Money *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showOmApiKey ? 'text' : 'password'}
                        className="form-input"
                        value={omApiKey}
                        onChange={(e) => setOmApiKey(e.target.value)}
                        style={{ paddingRight: '2.5rem', fontFamily: showOmApiKey ? 'inherit' : 'monospace' }}
                        disabled={!omActif}
                      />
                      <button
                        type="button"
                        onClick={() => setShowOmApiKey(!showOmApiKey)}
                        style={{
                          position: 'absolute',
                          right: '0.75rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      >
                        {showOmApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#f8fafc',
                      padding: '0.75rem',
                      borderRadius: '10px',
                      fontSize: '0.75rem',
                      color: '#64748b',
                    }}
                  >
                    Validation par notification USSD push ou code OTP au client.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Mobile Money Transactions */}
          <div
            className="glass-card"
            style={{
              padding: '1.25rem',
              borderRadius: '16px',
              border: '1px solid #f1f0ee',
              width: '100%',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  Dernières Transactions Mobile Money (Simulées en Sandbox)
                </h4>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.15rem' }}>
                  Historique récent des règlements clients et fournisseurs à Ziguinchor.
                </div>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                onClick={() => toast.success('Transactions synchronisées')}
              >
                <RefreshCw size={14} style={{ marginRight: '0.35rem' }} /> Actualiser
              </button>
            </div>

            <div style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #f1f0ee', textAlign: 'left', color: '#64748b' }}>
                    <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>Date & Heure</th>
                    <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>Référence Transaction</th>
                    <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>Client / Bénéficiaire</th>
                    <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>Moyen</th>
                    <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>Montant (FCFA)</th>
                    <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {transactionsMobileMoney.map((tx) => (
                    <tr key={tx.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                      <td style={{ padding: '0.75rem', color: '#64748b' }}>{tx.date}</td>
                      <td style={{ padding: '0.75rem', fontFamily: 'monospace', fontWeight: 600, color: '#0f172a' }}>
                        {tx.ref}
                      </td>
                      <td style={{ padding: '0.75rem', fontWeight: 600, color: '#0f172a' }}>{tx.client}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <span
                          style={{
                            padding: '0.2rem 0.6rem',
                            borderRadius: '999px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            background: tx.moyen === 'Wave' ? '#e0f2fe' : '#ffedd5',
                            color: tx.moyen === 'Wave' ? '#0284c7' : '#ea580c',
                          }}
                        >
                          {tx.moyen}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem', fontWeight: 800, color: '#0f172a' }}>{tx.montant}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <span
                          style={{
                            padding: '0.2rem 0.6rem',
                            borderRadius: '999px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            background: '#dcfce7',
                            color: '#15803d',
                          }}
                        >
                          ✓ {tx.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button
                type="button"
                onClick={handleSavePaiement}
                disabled={isSavingPaiement}
                className="btn btn-primary"
                style={{
                  background: '#e11d48',
                  borderColor: '#e11d48',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 700,
                }}
              >
                <Save size={16} />
                <span>{isSavingPaiement ? 'Enregistrement...' : 'Enregistrer les paramètres de paiement'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB D: Sécurité & sauvegardes (2 cartes distinctes) ─────────────── */}
      {activeTab === 'SECURITE' && (
        <div className="settings-two-col">
          {/* CARTE 1 : Sécurité du compte */}
          <div
            className="glass-card"
            style={{
              padding: '1.25rem',
              borderRadius: '16px',
              border: '1px solid #f1f0ee',
              boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#ffe4e6',
                    color: '#e11d48',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Lock size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Carte 1 : Sécurité du Compte
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                    Mettez à jour vos identifiants d'accès administrateur.
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                {/* Ancien mot de passe: Toujours vide à l'ouverture ! */}
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                    Ancien mot de passe *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showAncienMdp ? 'text' : 'password'}
                      className="form-input"
                      placeholder="Saisissez votre mot de passe actuel..."
                      value={ancienMdp}
                      onChange={(e) => setAncienMdp(e.target.value)}
                      autoComplete="off"
                      style={{ paddingRight: '2.5rem' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowAncienMdp(!showAncienMdp)}
                      style={{
                        position: 'absolute',
                        right: '0.75rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#94a3b8',
                      }}
                    >
                      {showAncienMdp ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Nouveau mot de passe */}
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                    Nouveau mot de passe *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showNouveauMdp ? 'text' : 'password'}
                      className="form-input"
                      placeholder="Minimum 8 caractères (lettres, chiffres, symboles)..."
                      value={nouveauMdp}
                      onChange={(e) => setNouveauMdp(e.target.value)}
                      autoComplete="new-password"
                      style={{ paddingRight: '2.5rem' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNouveauMdp(!showNouveauMdp)}
                      style={{
                        position: 'absolute',
                        right: '0.75rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#94a3b8',
                      }}
                    >
                      {showNouveauMdp ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {/* Indicateur de force */}
                  {nouveauMdp && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                        <span style={{ color: '#64748b' }}>Robustesse du mot de passe :</span>
                        <span style={{ fontWeight: 700, color: pwdStrength.color }}>{pwdStrength.label}</span>
                      </div>
                      <div style={{ width: '100%', height: '5px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${pwdStrength.score}%`,
                            height: '100%',
                            background: pwdStrength.color,
                            transition: 'all 0.3s ease',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirmation nouveau mot de passe */}
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, color: '#334155' }}>
                    Confirmer le nouveau mot de passe *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showConfirmationMdp ? 'text' : 'password'}
                      className="form-input"
                      placeholder="Retapez le nouveau mot de passe..."
                      value={confirmationMdp}
                      onChange={(e) => setConfirmationMdp(e.target.value)}
                      autoComplete="new-password"
                      style={{ paddingRight: '2.5rem' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmationMdp(!showConfirmationMdp)}
                      style={{
                        position: 'absolute',
                        right: '0.75rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#94a3b8',
                      }}
                    >
                      {showConfirmationMdp ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Sessions actives */}
                <div
                  style={{
                    background: '#faf9f8',
                    padding: '0.85rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid #f1f0ee',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.825rem' }}>
                      Session active : Navigateur actuel
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Connecté en tant que <strong>{user?.email || 'admin@stockpro-ziguinchor.sn'}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', color: '#dc2626' }}
                    onClick={() => toast.success('Toutes les autres sessions ont été déconnectées !')}
                  >
                    Déconnecter les autres
                  </button>
                </div>
              </form>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={isChangingPassword}
                className="btn btn-primary"
                style={{
                  background: '#e11d48',
                  borderColor: '#e11d48',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 700,
                }}
              >
                <KeyRound size={16} />
                <span>{isChangingPassword ? 'Modification...' : 'Modifier le mot de passe'}</span>
              </button>
            </div>
          </div>

          {/* CARTE 2 : Sauvegarde et restauration */}
          <div
            className="glass-card"
            style={{
              padding: '1.25rem',
              borderRadius: '16px',
              border: '1px solid #f1f0ee',
              boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#f3e8ff',
                    color: '#9333ea',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Database size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Carte 2 : Sauvegarde & Restauration
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                    Sécurisez et restaurez les données complètes de StockPro Ziguinchor.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                {/* Last backup info */}
                <div
                  style={{
                    padding: '1rem',
                    borderRadius: '14px',
                    background: '#faf9f8',
                    border: '1px solid #f1f0ee',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Date de la dernière sauvegarde :</div>
                    <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem', marginTop: '0.15rem' }}>
                      {derniereSauvegarde}
                    </div>
                  </div>
                  <span
                    style={{
                      background: '#dcfce7',
                      color: '#15803d',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.25rem 0.65rem',
                      borderRadius: '999px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                    }}
                  >
                    <CheckCircle2 size={13} /> Intègre (1.8 MB)
                  </span>
                </div>

                {/* Backup actions */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleCreateBackup}
                    disabled={isCreatingBackup}
                    className="btn btn-primary"
                    style={{
                      flex: 1,
                      minWidth: '180px',
                      padding: '0.75rem 1rem',
                      borderRadius: '12px',
                      background: '#e11d48',
                      borderColor: '#e11d48',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                    }}
                  >
                    <RefreshCw size={16} className={isCreatingBackup ? 'spin' : ''} />
                    <span>{isCreatingBackup ? 'Génération...' : 'Créer une sauvegarde'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="btn btn-secondary"
                    style={{
                      flex: 1,
                      minWidth: '180px',
                      padding: '0.75rem 1rem',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                    }}
                  >
                    <Download size={16} />
                    <span>Exporter les données en JSON</span>
                  </button>
                </div>

                {/* Restoration box */}
                <div
                  style={{
                    padding: '1.1rem',
                    borderRadius: '14px',
                    border: '2px dashed #fecdd3',
                    background: '#fff1f2',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>📦</div>
                  <div style={{ fontWeight: 700, color: '#9f1239', fontSize: '0.9rem' }}>
                    Restaurer une sauvegarde existante
                  </div>
                  <p style={{ fontSize: '0.78rem', color: '#881337', margin: '0.3rem 0 0.85rem 0', lineHeight: 1.4 }}>
                    Sélectionnez un fichier JSON de sauvegarde officiel. Une confirmation de sécurité vous sera demandée avant d'écraser la base.
                  </p>

                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.5rem 1.15rem',
                      borderRadius: '10px',
                      background: '#ffffff',
                      border: '1px solid #fecdd3',
                      color: '#e11d48',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(225, 29, 72, 0.08)',
                    }}
                  >
                    <Upload size={14} />
                    <span>Choisir un fichier de restauration...</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileSelect}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', padding: '0.75rem 1rem', borderRadius: '12px', background: '#faf9f8', border: '1px solid #f1f0ee', fontSize: '0.76rem', color: '#64748b' }}>
              🔒 <strong>Chiffrement AES-256 :</strong> Vos sauvegardes sont chiffrées selon les standards de sécurité bancaire avant archivage.
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL CONFIRMATION RESTAURATION ─────────────────────────────────── */}
      {isRestoreModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            className="glass-card"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              maxWidth: '480px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#dc2626', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: '#fee2e2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShieldAlert size={22} color="#dc2626" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  Confirmer la restauration
                </h3>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Fichier : {restoreFile?.name}</span>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              Êtes-vous absolument sûr de vouloir restaurer cette sauvegarde ?
            </p>

            <div
              style={{
                background: '#fff1f2',
                border: '1px solid #fecdd3',
                borderRadius: '10px',
                padding: '0.85rem',
                fontSize: '0.78rem',
                color: '#9f1239',
                marginBottom: '1.5rem',
              }}
            >
              ⚠️ <strong>Attention :</strong> Cette opération remplacera les données actuelles de la quincaillerie par celles contenues dans l'archive. Cette action est irréversible.
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setIsRestoreModalOpen(false);
                  setRestoreFile(null);
                }}
                disabled={isRestoring}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: '#dc2626', borderColor: '#dc2626' }}
                onClick={handleConfirmRestore}
                disabled={isRestoring}
              >
                {isRestoring ? 'Restauration en cours...' : 'Oui, restaurer les données'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Footer matching mockup ────────────────────────────────────────── */}
      <div
        style={{
          marginTop: '0.75rem',
          paddingTop: '0.65rem',
          paddingBottom: '0.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.8rem',
          color: '#94a3b8',
          borderTop: '1px solid #f1f0ee',
          flexWrap: 'wrap',
          gap: '0.5rem',
          width: '100%',
        }}
      >
        <div>© 2024 StockPro Ziguinchor. Tous droits réservés.</div>
        <div style={{ color: '#e11d48', fontStyle: 'italic', fontWeight: 600 }}>
          Plus de contrôle, moins de pertes, plus de profits 💕
        </div>
      </div>
    </div>
  );
};

export default Parametres;
