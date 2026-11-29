// ─── Enums ────────────────────────────────────────────────────────────────────
export enum Role {
  ADMIN = 'ADMIN',
  GESTIONNAIRE = 'GESTIONNAIRE',
  GESTIONNAIRE_COMMANDES = 'GESTIONNAIRE_COMMANDES',
  VENDEUR = 'VENDEUR',
  USER = 'USER',
  FOURNISSEUR = 'FOURNISSEUR',
}

export enum TypeDepot {
  MAGASIN = 'MAGASIN',
  ENTREPOT = 'ENTREPOT',
}

export enum TypeMouvement {
  ENTREE = 'ENTREE',
  SORTIE = 'SORTIE',
  AJUSTEMENT = 'AJUSTEMENT',
  TRANSFERT = 'TRANSFERT',
}

export enum StatutCommande {
  BROUILLON = 'BROUILLON',
  EN_ATTENTE = 'EN_ATTENTE',
  VALIDE = 'VALIDE',
  EN_PREPARATION = 'EN_PREPARATION',
  LIVRE = 'LIVRE',
  RECU = 'RECU',
  SOLDE = 'SOLDE',
  ANNULE = 'ANNULE',
}

export enum StatutPaiement {
  EN_ATTENTE = 'EN_ATTENTE',
  PAYE = 'PAYE',
  LITIGE = 'LITIGE',
}

export enum TypeAlerte {
  STOCK_MIN = 'STOCK_MIN',
  PEREMPTION = 'PEREMPTION',
}

// ─── Entities ─────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  nom: string;
  prenom?: string;
  telephone?: string;
  email: string;
  role: Role;
  actif: boolean;
  depotId?: string;
  depot?: Depot;
  fournisseurId?: string;
  fournisseur?: Fournisseur;
  totalDepense?: number;
  totalArticles?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AchatUtilisateur {
  id: string;
  userId: string;
  user?: User;
  produitId: string;
  produit?: Produit;
  quantite: number;
  prixUnitaire: number;
  montantTotal: number;
  modePaiement: string;
  referenceDoc?: string;
  dateAchat: string;
  depotId?: string;
  depot?: Depot;
  notes?: string;
  createdAt: string;
}

export interface ProduitFournisseur {
  id: string;
  nom: string;
  codeBarres?: string;
  prixAchat: number;
  prixVente: number;
  stockMin: number;
  stockTotal: number;
  valeurStock: number;
  statut: 'RUPTURE' | 'CRITIQUE' | 'DISPONIBLE';
  famille?: Famille;
  stockDepots: { depot: Depot; quantite: number }[];
  mouvementsRecents: Mouvement[];
}

export interface Famille {
  id: string;
  nom: string;
  sousFamilles?: SousFamille[];
  _count?: { produits: number };
}

export interface SousFamille {
  id: string;
  nom: string;
  familleId: string;
  famille?: Famille;
}

export interface Produit {
  id: string;
  nom: string;
  description?: string;
  codeBarres?: string;
  photo?: string;
  prixAchat: number;
  prixVente: number;
  stockMin: number;
  datePeremption?: string;
  familleId?: string;
  famille?: Famille;
  sousFamilleId?: string;
  sousFamille?: SousFamille;
  fournisseurId?: string;
  fournisseur?: Fournisseur;
  stockDepots?: StockDepot[];
  actif: boolean;
  createdAt: string;
  updatedAt: string;
  stockTotal?: number;
}

export interface Depot {
  id: string;
  nom: string;
  type: TypeDepot;
  localisation?: string;
  createdAt: string;
  _count?: { stockDepots: number };
}

export interface StockDepot {
  id: string;
  produitId: string;
  produit?: Produit;
  depotId: string;
  depot?: Depot;
  quantite: number;
  updatedAt: string;
}

export interface Fournisseur {
  id: string;
  nom: string;
  contact?: string;
  adresse?: string;
  email?: string;
  telephone?: string;
  createdAt: string;
  updatedAt: string;
  _count?: { bonsCommande: number };
}

export interface BonCommande {
  id: string;
  reference: string;
  fournisseurId: string;
  fournisseur?: Fournisseur;
  statut: StatutCommande;
  dateCommande: string;
  dateLivraison?: string;
  montantTotal: number;
  notes?: string;
  lignes?: LigneCommande[];
  paiement?: PaiementWave;
  createdAt: string;
  updatedAt: string;
}

export interface LigneCommande {
  id: string;
  bonCommandeId: string;
  produitId: string;
  produit?: Produit;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
}

export interface Mouvement {
  id: string;
  produitId: string;
  produit?: Produit;
  depotId: string;
  depot?: Depot;
  type: TypeMouvement;
  quantite: number;
  motif?: string;
  referenceDoc?: string;
  userId: string;
  user?: User;
  createdAt: string;
}

export interface Alerte {
  id: string;
  produitId: string;
  produit?: Produit;
  type: TypeAlerte;
  seuil?: number;
  joursAvant?: number;
  active: boolean;
  notifEmail: boolean;
  notifSMS: boolean;
  lastTriggered?: string;
  createdAt: string;
  historique?: HistoriqueAlerte[];
}

export interface HistoriqueAlerte {
  id: string;
  alerteId: string;
  message: string;
  sentAt: string;
  channels: string[];
}

export interface PaiementWave {
  id: string;
  bonCommandeId: string;
  montant: number;
  statut: StatutPaiement;
  waveRef?: string;
  telephone?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardKPI {
  valeurStock: number;
  alertesActives: number;
  caJournalier: number;
  produitsRupture: number;
  caMensuel: number;
  mouvementsAujourdhui: number;
}

export interface TendanceItem {
  date: string;
  ca: number;
  ventes: number;
}

export interface TopProduit {
  id: string;
  nom: string;
  totalVendu: number;
  ca: number;
}

export interface StockParDepot {
  depotId: string;
  depotNom: string;
  type: TypeDepot;
  totalProduits: number;
  valeurStock: number;
}

export interface DashboardData {
  kpis: DashboardKPI;
  tendances: TendanceItem[];
  topProduits: TopProduit[];
  stockParDepot: StockParDepot[];
  alertesRecentes: Alerte[];
}

// ─── API Response ─────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Form types ───────────────────────────────────────────────────────────────
export interface LoginForm {
  email: string;
  password: string;
}

export interface ProduitForm {
  nom: string;
  description?: string;
  codeBarres?: string;
  prixAchat: number;
  prixVente: number;
  stockMin: number;
  datePeremption?: string;
  familleId?: string;
  sousFamilleId?: string;
  fournisseurId?: string;
}

export interface MouvementForm {
  produitId: string;
  depotId: string;
  quantite: number;
  motif?: string;
  referenceDoc?: string;
  depotDestinationId?: string;
}

export interface FournisseurForm {
  nom: string;
  contact?: string;
  adresse?: string;
  email?: string;
  telephone?: string;
}

export interface CommandeForm {
  fournisseurId: string;
  dateLivraison?: string;
  notes?: string;
  lignes: {
    produitId: string;
    quantite: number;
    prixUnitaire: number;
  }[];
}

// ─── Avis & Litiges ───────────────────────────────────────────────────────────
export interface Avis {
  id: string;
  userId?: string;
  auteurNom: string;
  auteurRole?: string;
  produitId?: string;
  produit?: {
    id: string;
    nom: string;
    photo?: string;
    codeBarres?: string;
  };
  fournisseurId?: string;
  commandeRef?: string;
  note: number;
  titre: string;
  commentaire: string;
  photo?: string;
  statut: 'PUBLIE' | 'MASQUE' | 'SUPPRIME';
  signale?: boolean;
  signalementsCount?: number;
  motifSignalement?: string;
  dateSignalement?: string;
  signaleParNom?: string;
  reponseVendeur?: string;
  dateReponseVendeur?: string;
  vendeurNom?: string;
  vendeurId?: string;
  createdAt: string;
  updatedAt?: string;
}

export type TypeLitige =
  | 'PRODUIT_DEFECTUEUX'
  | 'RETARD_LIVRAISON'
  | 'QUANTITE_INCORRECTE'
  | 'FACTURE_ERREUR'
  | 'CASSE_TRANSPORT'
  | 'AUTRE';

export type PrioriteLitige = 'FAIBLE' | 'MOYENNE' | 'URGENTE';
export type StatutLitige =
  | 'OUVERT'
  | 'EN_COURS'
  | 'PROPOSITION_SOLUTION'
  | 'RESOLU'
  | 'CLOTURE'
  | 'REOUVERT'
  | 'REJETE';

export interface LitigeMessage {
  id: string;
  litigeId: string;
  auteurId?: string;
  auteurNom: string;
  auteurRole: 'CLIENT' | 'VENDEUR' | 'GESTIONNAIRE' | 'ADMIN' | string;
  message: string;
  piecesJointes?: string;
  type?: 'MESSAGE' | 'PROPOSITION_SOLUTION' | 'DECISION' | string;
  createdAt: string;
}

export interface LitigeHistorique {
  id: string;
  litigeId: string;
  action: string;
  details: string;
  auteurNom: string;
  auteurRole: string;
  createdAt: string;
}

export interface NotificationLitige {
  id: string;
  userId?: string;
  roleCible?: string;
  litigeId?: string;
  titre: string;
  message: string;
  lu: boolean;
  createdAt: string;
}

export interface Litige {
  id: string;
  reference: string;
  type: TypeLitige;
  titre: string;
  description: string;
  priorite: PrioriteLitige;
  statut: StatutLitige;
  declarantId?: string;
  declarantNom: string;
  declarantEmail?: string;
  declarantTel?: string;
  vendeurId?: string;
  vendeurNom?: string;
  gestionnaireId?: string;
  gestionnaireNom?: string;
  produitId?: string;
  bonCommandeRef?: string;
  preuves?: string;
  propositionSolution?: string;
  solutionNotes?: string;
  remboursement?: number;
  dateResolution?: string;
  dateCloture?: string;
  messages?: LitigeMessage[];
  historique?: LitigeHistorique[];
  createdAt: string;
  updatedAt: string;
}

