import axios from 'axios';
import type {
  User, Produit, Famille, SousFamille, Fournisseur, BonCommande,
  Mouvement, Alerte, HistoriqueAlerte, Depot, StockDepot,
  DashboardData, PaginatedResponse, StatutCommande,
} from '../types';

const BASE_URL = (import.meta as any).env?.VITE_API_URL || '/api';

let accessToken: string | null = localStorage.getItem('accessToken');

export const setAccessToken = (token: string | null) => {
  accessToken = token;
  if (token) localStorage.setItem('accessToken', token);
  else localStorage.removeItem('accessToken');
};

export const api = axios.create({ baseURL: BASE_URL });

// Helper to ensure universal compatibility with array/data expectations
function wrapArray<T>(raw: any): any {
  let arr: T[] = [];
  if (Array.isArray(raw)) {
    arr = raw;
  } else if (raw && typeof raw === 'object') {
    const candidate = Object.values(raw).find((v) => Array.isArray(v));
    if (candidate) arr = candidate as T[];
  }
  const result: any = [...arr];
  result.data = arr;
  result.total = arr.length;
  result.page = 1;
  result.limit = 100;
  result.totalPages = 1;
  return result;
}

// ── Request interceptor ──────────────────────────────────────────────────────
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  } else {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed?.role) config.headers['x-user-role'] = parsed.role;
        if (parsed?.email) config.headers['x-user-email'] = parsed.email;
        if (parsed?.id) config.headers['x-user-id'] = parsed.id;
      }
    } catch {}
  }
  return config;
});

// ── Response interceptor (auto-refresh on 401) ───────────────────────────────
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        setAccessToken(data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        setAccessToken(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ accessToken: string; refreshToken: string; user: User }>('/auth/login', { email, password }),
  register: (data: { nom: string; email: string; motDePasse: string; role?: string; telephone?: string }) =>
    api.post<{ message: string; user: User }>('/auth/register', data),
  refresh: (refreshToken: string) =>
    api.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me').then((r) => ({ ...r, data: (r.data?.user || r.data) as User })),
};

// ── Produits ─────────────────────────────────────────────────────────────────
export const produitsApi = {
  getAll: async (params?: { search?: string; familleId?: string; stockBas?: boolean; perimes?: boolean; page?: number }) => {
    const res = await api.get('/produits', { params });
    return wrapArray<Produit>(res.data?.produits || res.data?.data || res.data);
  },
  getProduits: async (params?: { search?: string; familleId?: string; stockBas?: boolean; perimes?: boolean; page?: number }) => {
    const res = await api.get('/produits', { params });
    return wrapArray<Produit>(res.data?.produits || res.data?.data || res.data);
  },
  getById: (id: string) => api.get<Produit>(`/produits/${id}`).then((r) => r.data?.produit || r.data),
  create: (data: any) => {
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    return api.post<Produit>('/produits', data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
      .then((r) => r.data?.produit || r.data?.data || r.data);
  },
  createProduit: (data: any) => {
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    return api.post<Produit>('/produits', data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
      .then((r) => r.data?.produit || r.data?.data || r.data);
  },
  update: (id: string, data: any) => {
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    return api.put<Produit>(`/produits/${id}`, data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
      .then((r) => r.data?.produit || r.data?.data || r.data);
  },
  updateProduit: (id: string, data: any) => {
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    return api.put<Produit>(`/produits/${id}`, data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
      .then((r) => r.data?.produit || r.data?.data || r.data);
  },
  delete: (id: string) => api.delete(`/produits/${id}`).then((r) => r.data),
  deleteProduit: (id: string) => api.delete(`/produits/${id}`).then((r) => r.data),
  getFamilles: async () => {
    const res = await api.get('/produits/familles');
    return wrapArray<Famille>(res.data?.familles || res.data?.data || res.data);
  },
  createFamille: (nom: string) => api.post<Famille>('/produits/familles', { nom }).then((r) => r.data),
  getSousFamilles: async (familleId: string) => {
    const res = await api.get(`/produits/familles/${familleId}/sous-familles`);
    return wrapArray<SousFamille>(res.data?.sousFamilles || res.data?.data || res.data);
  },
  createSousFamille: (familleId: string, nom: string) =>
    api.post<SousFamille>(`/produits/familles/${familleId}/sous-familles`, { nom }).then((r) => r.data),
};

// ── Familles ─────────────────────────────────────────────────────────────────
export const famillesApi = {
  getFamilles: () => produitsApi.getFamilles(),
  createFamille: (nom: string) => produitsApi.createFamille(nom),
  getSousFamilles: (familleId: string) => produitsApi.getSousFamilles(familleId),
  createSousFamille: (familleId: string, nom: string) => produitsApi.createSousFamille(familleId, nom),
};

// ── Fournisseurs ─────────────────────────────────────────────────────────────
export const fournisseursApi = {
  getAll: async () => {
    const res = await api.get('/fournisseurs');
    return wrapArray<Fournisseur>(res.data?.fournisseurs || res.data?.data || res.data);
  },
  getFournisseurs: async () => {
    const res = await api.get('/fournisseurs');
    return wrapArray<Fournisseur>(res.data?.fournisseurs || res.data?.data || res.data);
  },
  getById: (id: string) => api.get<Fournisseur>(`/fournisseurs/${id}`).then((r) => r.data?.fournisseur || r.data),
  create: (data: Partial<Fournisseur>) => api.post<Fournisseur>('/fournisseurs', data).then((r) => r.data?.fournisseur || r.data),
  createFournisseur: (data: Partial<Fournisseur>) => api.post<Fournisseur>('/fournisseurs', data).then((r) => r.data?.fournisseur || r.data),
  update: (id: string, data: Partial<Fournisseur>) => api.put<Fournisseur>(`/fournisseurs/${id}`, data).then((r) => r.data?.fournisseur || r.data),
  updateFournisseur: (id: string, data: Partial<Fournisseur>) => api.put<Fournisseur>(`/fournisseurs/${id}`, data).then((r) => r.data?.fournisseur || r.data),
  delete: (id: string) => api.delete(`/fournisseurs/${id}`).then((r) => r.data),
  deleteFournisseur: (id: string) => api.delete(`/fournisseurs/${id}`).then((r) => r.data),
  getCommandes: async (id: string) => {
    const res = await api.get(`/fournisseurs/${id}/commandes`);
    return wrapArray<BonCommande>(res.data?.commandes || res.data?.data || res.data);
  },
  getMesProduits: async (fournisseurId?: string, params?: { familleId?: string; statut?: string }) => {
    const res = await api.get('/fournisseurs/espace/mes-produits', { params: { fournisseurId, ...params } });
    return res.data;
  },
  getAlertesRuptures: async (fournisseurId?: string) => {
    const res = await api.get('/fournisseurs/espace/alertes-ruptures', { params: { fournisseurId } });
    return res.data;
  },
  getHistoriqueAppro: async (fournisseurId?: string) => {
    const res = await api.get('/fournisseurs/espace/historique-approvisionnements', { params: { fournisseurId } });
    return res.data;
  },
};

// ── Bons de commande ──────────────────────────────────────────────────────────
export const commandesApi = {
  getAll: async (params?: { statut?: string }) => {
    const res = await api.get('/commandes', { params });
    return wrapArray<BonCommande>(res.data?.commandes || res.data?.data || res.data);
  },
  getCommandes: async (params?: { statut?: string }) => {
    const res = await api.get('/commandes', { params });
    return wrapArray<BonCommande>(res.data?.commandes || res.data?.data || res.data);
  },
  getBonsCommande: async (params?: { statut?: string }) => {
    const res = await api.get('/commandes', { params });
    return wrapArray<BonCommande>(res.data?.commandes || res.data?.data || res.data);
  },
  getById: (id: string) => api.get<BonCommande>(`/commandes/${id}`).then((r) => r.data?.commande || r.data),
  create: (data: object) => api.post<BonCommande>('/commandes', data).then((r) => r.data?.commande || r.data),
  createCommande: (data: object) => api.post<BonCommande>('/commandes', data).then((r) => r.data?.commande || r.data),
  update: (id: string, data: object) => api.put<BonCommande>(`/commandes/${id}`, data).then((r) => r.data?.commande || r.data),
  delete: (id: string) => api.delete(`/commandes/${id}`).then((r) => r.data),
  updateStatut: (id: string, statut: StatutCommande) =>
    api.patch<BonCommande>(`/commandes/${id}/statut`, { statut }).then((r) => r.data?.bonCommande || r.data?.commande || r.data),
  updateCommandeStatut: (id: string, statut: StatutCommande) =>
    api.patch<BonCommande>(`/commandes/${id}/statut`, { statut }).then((r) => r.data?.bonCommande || r.data?.commande || r.data),
  initierPaiement: (id: string, telephone: string, methode: string = 'WAVE', simulerResultat?: string) =>
    api.post(`/commandes/${id}/paiement`, { telephone, methode, simulerResultat }).then((r) => r.data),
  initiateWavePayment: (id: string, telephone: string, methode: string = 'WAVE', simulerResultat?: string) =>
    api.post(`/commandes/${id}/paiement`, { telephone, methode, simulerResultat }).then((r) => r.data),
  initiateMobilePayment: (id: string, telephone: string, methode: string = 'WAVE', simulerResultat?: string) =>
    api.post(`/commandes/${id}/paiement`, { telephone, methode, simulerResultat }).then((r) => r.data),
  getStatutPaiement: (id: string) =>
    api.get(`/commandes/${id}`).then((r) => r.data?.commande?.paiement || r.data?.bonCommande?.paiement || r.data?.paiement),
  simulerPaiement: (id: string, statut: 'PAYE' | 'LITIGE', telephone?: string, methode: string = 'WAVE') =>
    api.post(`/commandes/${id}/paiement`, { simulerResultat: statut, telephone: telephone || '+221771234567', methode }).then((r) => r.data),
  simulatePayment: (id: string, statut: 'PAYE' | 'LITIGE', telephone?: string, methode: string = 'WAVE') =>
    api.post(`/commandes/${id}/paiement`, { simulerResultat: statut, telephone: telephone || '+221771234567', methode }).then((r) => r.data),
  downloadPDF: (id: string) =>
    api.get(`/commandes/${id}/pdf`, { responseType: 'blob' }).then((r) => r.data),
  downloadCommandePDF: (id: string) =>
    api.get(`/commandes/${id}/pdf`, { responseType: 'blob' }).then((r) => r.data),
};

// ── Mouvements ───────────────────────────────────────────────────────────────
export const mouvementsApi = {
  getAll: async (params?: { type?: string; produitId?: string; depotId?: string; debut?: string; fin?: string; page?: number }) => {
    const res = await api.get('/mouvements', { params });
    return wrapArray<Mouvement>(res.data?.mouvements || res.data?.data || res.data);
  },
  getMovements: async (params?: { type?: string; produitId?: string; depotId?: string; debut?: string; fin?: string; page?: number }) => {
    const res = await api.get('/mouvements', { params });
    return wrapArray<Mouvement>(res.data?.mouvements || res.data?.data || res.data);
  },
  getMouvements: async (params?: { type?: string; produitId?: string; depotId?: string; debut?: string; fin?: string; page?: number }) => {
    const res = await api.get('/mouvements', { params });
    return wrapArray<Mouvement>(res.data?.mouvements || res.data?.data || res.data);
  },
  entree: (data: object) => api.post<Mouvement>('/mouvements/entree', data).then((r) => r.data),
  sortie: (data: object) => api.post<Mouvement>('/mouvements/sortie', data).then((r) => r.data),
  ajustement: (data: object) => api.post<Mouvement>('/mouvements/ajustement', data).then((r) => r.data),
  transfert: (data: object) => api.post<Mouvement>('/mouvements/transfert', data).then((r) => r.data),
  createEntree: (data: object) => api.post<Mouvement>('/mouvements/entree', data).then((r) => r.data),
  createSortie: (data: object) => api.post<Mouvement>('/mouvements/sortie', data).then((r) => r.data),
  createAjustement: (data: object) => api.post<Mouvement>('/mouvements/ajustement', data).then((r) => r.data),
  createTransfert: (data: object) => api.post<Mouvement>('/mouvements/transfert', data).then((r) => r.data),
  enregistréerVente: (data: {
    produitId: string;
    depotId?: string;
    quantite: number;
    prixUnitaire?: number;
    modePaiement?: 'ESPECES' | 'WAVE' | 'ORANGE_MONEY';
    clientNom?: string;
    clientTelephone?: string;
  }) => api.post('/mouvements/vente', data).then((r) => r.data),
};

// ── Dépôts ───────────────────────────────────────────────────────────────────
export const depotsApi = {
  getAll: async () => {
    const res = await api.get('/depots');
    return wrapArray<Depot>(res.data?.depots || res.data?.data || res.data);
  },
  getDepots: async () => {
    const res = await api.get('/depots');
    return wrapArray<Depot>(res.data?.depots || res.data?.data || res.data);
  },
  getById: (id: string) => api.get<Depot>(`/depots/${id}`).then((r) => r.data?.depot || r.data),
  create: (data: object) => api.post<Depot>('/depots', data).then((r) => r.data?.depot || r.data),
  update: (id: string, data: object) => api.put<Depot>(`/depots/${id}`, data).then((r) => r.data?.depot || r.data),
  delete: (id: string) => api.delete(`/depots/${id}`).then((r) => r.data),
  getStock: async (id: string) => {
    const res = await api.get(`/depots/${id}/stock`);
    return wrapArray<StockDepot>(res.data?.stocks || res.data?.stock || res.data?.data || res.data);
  },
};

// ── Alertes ──────────────────────────────────────────────────────────────────
export const alertesApi = {
  getAll: async () => {
    const res = await api.get('/alertes');
    return wrapArray<Alerte>(res.data?.alertes || res.data?.data || res.data);
  },
  getAlertes: async () => {
    const res = await api.get('/alertes');
    return wrapArray<Alerte>(res.data?.alertes || res.data?.data || res.data);
  },
  getById: (id: string) => api.get<Alerte>(`/alertes/${id}`).then((r) => r.data?.alerte || r.data),
  create: (data: object) => api.post<Alerte>('/alertes', data).then((r) => r.data?.alerte || r.data),
  createAlerte: (data: object) => api.post<Alerte>('/alertes', data).then((r) => r.data?.alerte || r.data),
  update: (id: string, data: object) => api.put<Alerte>(`/alertes/${id}`, data).then((r) => r.data?.alerte || r.data),
  delete: (id: string) => api.delete(`/alertes/${id}`).then((r) => r.data),
  deleteAlerte: (id: string) => api.delete(`/alertes/${id}`).then((r) => r.data),
  getHistorique: async () => {
    const res = await api.get('/alertes/historique');
    return wrapArray<HistoriqueAlerte>(res.data?.historique || res.data?.data || res.data);
  },
  getHistoriqueAlertes: async () => {
    const res = await api.get('/alertes/historique');
    return wrapArray<HistoriqueAlerte>(res.data?.historique || res.data?.data || res.data);
  },
  checkNow: () => api.post('/alertes/check-now').then((r) => r.data),
};

// ── Rapports ─────────────────────────────────────────────────────────────────
export const rapportsApi = {
  getDashboard: async () => {
    const res = await api.get('/rapports/dashboard');
    return res.data;
  },
  getInventaire: async (params?: { debut?: string; fin?: string }) => {
    const res = await api.get('/rapports/inventaire', { params });
    return res.data?.inventaire || res.data?.data || res.data;
  },
  exportInventaire: (format: 'pdf' | 'excel') =>
    api.get(`/rapports/inventaire/export?format=${format}`, { responseType: 'blob' }).then((r) => r.data),
  getVentes: async (params?: { debut?: string; fin?: string }) => {
    const res = await api.get('/rapports/ventes', { params });
    return res.data?.ventes || res.data?.data || res.data;
  },
  getReapprovisionnement: async () => {
    const res = await api.get('/rapports/reapprovisionnement');
    return wrapArray<Produit>(res.data?.produits || res.data?.data || res.data);
  },
};

// ── Utilisateurs ─────────────────────────────────────────────────────────────
export const utilisateursApi = {
  getAll: async () => {
    const res = await api.get('/utilisateurs');
    return wrapArray<User>(res.data?.users || res.data?.utilisateurs || res.data?.data || res.data);
  },
  getUsers: async () => {
    const res = await api.get('/utilisateurs');
    return wrapArray<User>(res.data?.users || res.data?.utilisateurs || res.data?.data || res.data);
  },
  getUtilisateurs: async () => {
    const res = await api.get('/utilisateurs');
    return wrapArray<User>(res.data?.users || res.data?.utilisateurs || res.data?.data || res.data);
  },
  getById: (id: string) => api.get<User>(`/utilisateurs/${id}`).then((r) => r.data?.user || r.data),
  create: (data: object) => api.post<User>('/utilisateurs', data).then((r) => r.data?.user || r.data),
  createUser: (data: object) => api.post<User>('/utilisateurs', data).then((r) => r.data?.user || r.data),
  update: (id: string, data: object) => api.put<User>(`/utilisateurs/${id}`, data).then((r) => r.data?.user || r.data),
  updateUser: (id: string, data: object) => api.put<User>(`/utilisateurs/${id}`, data).then((r) => r.data?.user || r.data),
  delete: (id: string) => api.delete(`/utilisateurs/${id}`).then((r) => r.data),
  deleteUser: (id: string) => api.delete(`/utilisateurs/${id}`).then((r) => r.data),
  getAchats: async (id: string) => {
    const res = await api.get(`/utilisateurs/${id}/achats`);
    return res.data;
  },
  createAchat: (id: string, data: object) => api.post(`/utilisateurs/${id}/achats`, data).then((r) => r.data),
};

// ── Avis Clients ─────────────────────────────────────────────────────────────
export const avisApi = {
  getAll: async (params?: { produitId?: string; statut?: string; signales?: boolean; myReviews?: boolean }) => {
    const res = await api.get('/avis', { params });
    return res.data;
  },
  create: (data: {
    auteurNom?: string;
    note: number;
    titre: string;
    commentaire: string;
    photo?: string;
    produitId?: string;
    commandeRef?: string;
  }) => api.post('/avis', data).then((r) => r.data),
  update: (id: string, data: {
    note?: number;
    titre?: string;
    commentaire?: string;
    photo?: string;
  }) => api.put(`/avis/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/avis/${id}`).then((r) => r.data),
  signaler: (id: string, motif: string) => api.post(`/avis/${id}/signaler`, { motif }).then((r) => r.data),
  repondreVendeur: (id: string, reponse: string, vendeurNom?: string) =>
    api.post(`/avis/${id}/reponse-vendeur`, { reponse, vendeurNom }).then((r) => r.data),
  moderer: (id: string, data: { statut?: string; leverSignalement?: boolean }) =>
    api.put(`/avis/${id}/moderer`, data).then((r) => r.data),
};

// ── Litiges & Signalements ───────────────────────────────────────────────────
export const litigesApi = {
  getAll: async (params?: { statut?: string; priorite?: string; type?: string; search?: string }) => {
    const res = await api.get('/litiges', { params });
    return res.data;
  },
  getById: (id: string) => api.get(`/litiges/${id}`).then((r) => r.data),
  create: (data: {
    type: string;
    titre: string;
    description: string;
    priorite?: string;
    declarantNom?: string;
    declarantEmail?: string;
    declarantTel?: string;
    bonCommandeRef?: string;
    produitId?: string;
    preuves?: string;
  }) => api.post('/litiges', data).then((r) => r.data),
  envoyerMessage: (id: string, data: {
    message: string;
    piecesJointes?: string;
    type?: string;
  }) => api.post(`/litiges/${id}/messages`, data).then((r) => r.data),
  assigner: (id: string, data: { gestionnaireId: string; gestionnaireNom?: string }) =>
    api.put(`/litiges/${id}/assigner`, data).then((r) => r.data),
  proposerSolution: (id: string, data: { proposition: string; remboursementEstime?: number }) =>
    api.put(`/litiges/${id}/proposition`, data).then((r) => r.data),
  validerDecision: (id: string, data: {
    statut: string;
    solutionNotes?: string;
    remboursement?: number;
  }) => api.put(`/litiges/${id}/decision`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/litiges/${id}`).then((r) => r.data),
  getNotifications: () => api.get('/litiges/notifications').then((r) => r.data),
  marquerNotificationLue: (id: string) => api.put(`/litiges/notifications/${id}/lu`).then((r) => r.data),
};
