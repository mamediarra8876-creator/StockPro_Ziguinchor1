import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Role } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner fullPage text="Vérification de la session..." />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '70vh',
          textAlign: 'center',
          padding: '2rem',
        }}
      >
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⛔</div>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem', color: 'var(--danger)' }}>
          403 - Accès Refusé
        </h1>
        <p style={{ maxWidth: '480px', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          Vous n'avez pas les autorisations nécessaires pour accéder à cette section ({user.role}).
          Veuillez contacter votre administrateur StockPro.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          Retour au Tableau de Bord
        </Link>
      </div>
    );
  }

  return <>{children}</>;
};
