import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import Login from './pages/Login';
import PublicCatalogue from './pages/PublicCatalogue';
import Dashboard from './pages/Dashboard';
import { Produits as ProduitsPage } from './pages/Produits';
import { Categories as CategoriesPage } from './pages/Categories';
import { Fournisseurs as FournisseursPage } from './pages/Fournisseurs';
import { Commandes as CommandesPage } from './pages/Commandes';
import { CommandeDetail } from './pages/Commandes/CommandeDetail';
import { Ventes as VentesPage } from './pages/Ventes';
import { Stock as StockPage } from './pages/Stock';
import { Mouvements as MouvementsPage } from './pages/Mouvements';
import { Transferts as TransfertsPage } from './pages/Transferts';
import { Depots as DepotsPage } from './pages/Depots';
import { Alertes as AlertesPage } from './pages/Alertes';
import { Rapports as RapportsPage } from './pages/Rapports';
import { Utilisateurs as UtilisateursPage } from './pages/Utilisateurs';
import { LitigesAvis as LitigesAvisPage } from './pages/LitigesAvis';
import { Parametres as ParametresPage } from './pages/Parametres';
import { Role } from './types';
import LoadingSpinner from './components/LoadingSpinner';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: Role[] }> = ({ children, roles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const navigate = useNavigate();

  if (isLoading) return <LoadingSpinner fullscreen text="Chargement..." />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (roles && user && !roles.includes(user.role)) {
    return (
      <div
        style={{
          padding: '2.5rem 2rem',
          textAlign: 'center',
          maxWidth: '500px',
          margin: '3rem auto',
          background: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 8px 28px rgba(15, 23, 42, 0.06)',
        }}
      >
        <div
          style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            background: '#FEF2F2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
          }}
        >
          <ShieldAlert size={26} color="#DC2626" />
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
          Accès Réservé à un Autre Profil
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: 1.55 }}>
          Cette rubrique est strictement réservée aux profils <strong>{roles.join(', ')}</strong>. Votre session actuelle correspond à l'espace <strong>{user.role}</strong>.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft size={16} />
            <span>Retourner à Mon Espace</span>
          </button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isLoading, isAuthenticated } = useAuth();
  if (isLoading) return <LoadingSpinner fullscreen text="Initialisation..." />;

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/catalogue" element={<PublicCatalogue />} />
      <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/produits" element={<ProduitsPage />} />
        <Route
          path="/categories"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE, Role.VENDEUR, Role.USER]}>
              <CategoriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fournisseurs"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE, Role.GESTIONNAIRE_COMMANDES]}>
              <FournisseursPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/commandes"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE, Role.GESTIONNAIRE_COMMANDES, Role.FOURNISSEUR]}>
              <CommandesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/commandes/:id"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE, Role.GESTIONNAIRE_COMMANDES, Role.FOURNISSEUR]}>
              <CommandeDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ventes"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.VENDEUR]}>
              <VentesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stock"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE, Role.VENDEUR]}>
              <StockPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mouvements"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE]}>
              <MouvementsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transferts"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE]}>
              <TransfertsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/depots"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE]}>
              <DepotsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/litiges-avis" element={<LitigesAvisPage />} />
        <Route
          path="/alertes"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE, Role.GESTIONNAIRE_COMMANDES]}>
              <AlertesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rapports"
          element={
            <ProtectedRoute roles={[Role.ADMIN, Role.GESTIONNAIRE]}>
              <RapportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/utilisateurs"
          element={
            <ProtectedRoute roles={[Role.ADMIN]}>
              <UtilisateursPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parametres"
          element={
            <ProtectedRoute roles={[Role.ADMIN]}>
              <ParametresPage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
