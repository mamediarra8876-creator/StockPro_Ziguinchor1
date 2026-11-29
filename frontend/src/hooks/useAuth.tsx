import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, setAccessToken } from '../services/api';
import type { User } from '../types';
import { Role } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  isGestionnaire: boolean;
  isGestionnaireCommandes: boolean;
  isVendeur: boolean;
  isUtilisateur: boolean;
  isClient: boolean;
  isFournisseur: boolean;
  canAddProduct: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  switchDemoRole: (role: Role | string) => void;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const DEMO_PROFILES: Record<string, User> = {
  ADMIN: {
    id: 'cmwntlx960004134oydakdjd3',
    prenom: 'Aminata',
    nom: 'Diallo',
    email: 'admin@stockpro.sn',
    role: Role.ADMIN,
    actif: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  GESTIONNAIRE: {
    id: 'cmwntlxac0006134oz348thml',
    prenom: 'Fatou',
    nom: 'Sow',
    email: 'gestionnaire@stockpro.sn',
    role: Role.GESTIONNAIRE,
    actif: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  VENDEUR: {
    id: 'cmwntlxb30008134ov99bhz8z',
    prenom: 'Ousmane',
    nom: 'Fall',
    email: 'vendeur@stockpro.sn',
    role: Role.VENDEUR,
    actif: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  GESTIONNAIRE_COMMANDES: {
    id: 'cmwnu6rod0003sgwy1otappjt',
    prenom: 'Amadou',
    nom: 'Ba',
    email: 'commandes@stockpro.sn',
    role: Role.GESTIONNAIRE_COMMANDES,
    actif: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  FOURNISSEUR: {
    id: 'cmwnu6rnp0001sgwy8jjjalea',
    prenom: 'Partenaire',
    nom: 'SOCOCIM Industries',
    email: 'fournisseur@sococim.sn',
    role: Role.FOURNISSEUR,
    actif: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  USER: {
    id: 'cmwnu6roo0004sgwyg76ovzmz',
    prenom: 'Cheikh Tidiane',
    nom: 'Sène',
    email: 'client@gmail.com',
    role: Role.USER,
    actif: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

function resolveDemoProfile(rawRole: string): User {
  const normalized = rawRole.trim().toUpperCase();
  if (normalized === 'CLIENT') return DEMO_PROFILES.USER;
  if (normalized === 'COMMANDES') return DEMO_PROFILES.GESTIONNAIRE_COMMANDES;
  return DEMO_PROFILES[normalized] || DEMO_PROFILES.ADMIN;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const urlRole = new URLSearchParams(window.location.search).get('demoRole');
      if (urlRole) {
        const profile = resolveDemoProfile(urlRole);
        setAccessToken(null);
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('loggedOut');
        localStorage.setItem('demoRole', profile.role);
        localStorage.setItem('user', JSON.stringify(profile));
        return profile;
      }

      if (localStorage.getItem('loggedOut') === 'true') {
        return null;
      }

      const saved = localStorage.getItem('user');
      if (saved) {
        const parsed = JSON.parse(saved);
        const unwrapped = parsed?.user || parsed;
        if (unwrapped && unwrapped.role) {
          return unwrapped;
        }
      }

      const persistedDemoRole = localStorage.getItem('demoRole');
      if (persistedDemoRole) {
        return resolveDemoProfile(persistedDemoRole);
      }

      return DEMO_PROFILES.ADMIN;
    } catch {
      return DEMO_PROFILES.ADMIN;
    }
  });

  const [isLoading, setIsLoading] = useState(false);

  // Sync URL demoRole changes or verify real JWT session on mount
  useEffect(() => {
    let mounted = true;
    const restore = async () => {
      const urlRole = new URLSearchParams(window.location.search).get('demoRole');
      if (urlRole) {
        const profile = resolveDemoProfile(urlRole);
        setAccessToken(null);
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('loggedOut');
        localStorage.setItem('demoRole', profile.role);
        localStorage.setItem('user', JSON.stringify(profile));
        if (mounted) setUser(profile);
        return;
      }

      if (localStorage.getItem('loggedOut') === 'true') {
        if (mounted) setUser(null);
        return;
      }

      if (localStorage.getItem('demoRole') && !localStorage.getItem('accessToken')) {
        const profile = resolveDemoProfile(localStorage.getItem('demoRole')!);
        if (mounted) setUser(profile);
        return;
      }

      const token = localStorage.getItem('accessToken');
      if (!token) {
        return;
      }

      try {
        setAccessToken(token);
        const { data } = await authApi.me();
        const profile = (data as any)?.user || data;
        if (mounted && profile && profile.role) {
          setUser(profile);
          localStorage.setItem('user', JSON.stringify(profile));
        }
      } catch {
        // Keep current saved user if valid; otherwise clear invalid token
        setAccessToken(null);
        localStorage.removeItem('refreshToken');
      }
    };
    restore();

    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await authApi.login(email, password);
    const profile = (data as any)?.user || data;
    localStorage.removeItem('loggedOut');
    localStorage.removeItem('demoRole');
    setAccessToken(data.accessToken);
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(profile));
    setUser(profile);
  }, []);

  const switchDemoRole = useCallback((role: Role | string) => {
    const profile = resolveDemoProfile(String(role));
    localStorage.removeItem('loggedOut');
    setAccessToken(null);
    localStorage.removeItem('refreshToken');
    localStorage.setItem('demoRole', profile.role);
    localStorage.setItem('user', JSON.stringify(profile));
    setUser(profile);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* ignore */
    }
    setAccessToken(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('demoRole');
    localStorage.setItem('loggedOut', 'true');
    setUser(null);
  }, []);

  const hasRole = useCallback(
    (...roles: Role[]) => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user]
  );

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    isAdmin: user?.role === Role.ADMIN,
    isGestionnaire: user?.role === Role.GESTIONNAIRE,
    isGestionnaireCommandes: user?.role === Role.GESTIONNAIRE_COMMANDES,
    isVendeur: user?.role === Role.VENDEUR,
    isFournisseur: user?.role === Role.FOURNISSEUR,
    isUtilisateur: user?.role === Role.USER,
    isClient: user?.role === Role.USER,
    canAddProduct:
      user?.role === Role.ADMIN ||
      user?.role === Role.GESTIONNAIRE ||
      user?.role === Role.VENDEUR,
    login,
    logout,
    switchDemoRole,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
