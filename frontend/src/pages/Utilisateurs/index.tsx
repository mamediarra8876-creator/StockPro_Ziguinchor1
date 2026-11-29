import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { utilisateursApi, depotsApi, fournisseursApi, produitsApi } from '../../services/api';
import { User, Depot, Fournisseur, Produit, Role, AchatUtilisateur } from '../../types';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import DataTable from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import toast from 'react-hot-toast';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

const userSchema = z.object({
  prenom: z.string().optional().nullable(),
  nom: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Adresse email invalide'),
  telephone: z.string().optional().nullable(),
  motDePasse: z.string().optional(),
  role: z.enum(['ADMIN', 'GESTIONNAIRE', 'GESTIONNAIRE_COMMANDES', 'VENDEUR', 'USER', 'FOURNISSEUR']),
  depotId: z.string().optional().nullable(),
  fournisseurId: z.string().optional().nullable(),
});

type UserFormData = z.infer<typeof userSchema>;

export const Utilisateurs: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [filterStatus, setFilterStatus] = useState<'TOUS' | 'EN_ATTENTE' | 'ACTIF' | 'CLIENTS' | 'COMMANDES' | 'FOURNISSEURS'>('TOUS');

  // State for user details & purchases modal
  const [selectedUserForAchats, setSelectedUserForAchats] = useState<User | null>(null);

  // State for recording a new client purchase
  const [isAddAchatOpen, setIsAddAchatOpen] = useState(false);
  const [achatProduitId, setAchatProduitId] = useState('');
  const [achatQuantite, setAchatQuantite] = useState(1);
  const [achatPrixUnitaire, setAchatPrixUnitaire] = useState(0);
  const [achatModePaiement, setAchatModePaiement] = useState<'ESPECES' | 'WAVE' | 'ORANGE_MONEY'>('WAVE');
  const [achatDepotId, setAchatDepotId] = useState('');
  const [achatNotes, setAchatNotes] = useState('');
  const [isSubmittingAchat, setIsSubmittingAchat] = useState(false);

  // Fetch users
  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ['utilisateurs'],
    queryFn: async () => {
      const res = await utilisateursApi.getAll();
      return Array.isArray(res) ? res : res.data || [];
    },
  });

  // Fetch depots
  const { data: depots = [] } = useQuery<Depot[]>({
    queryKey: ['depots'],
    queryFn: async () => {
      const res = await depotsApi.getAll();
      return Array.isArray(res) ? res : res.data || [];
    },
  });

  // Fetch fournisseurs
  const { data: fournisseurs = [] } = useQuery<Fournisseur[]>({
    queryKey: ['fournisseurs'],
    queryFn: async () => {
      const res = await fournisseursApi.getAll();
      return Array.isArray(res) ? res : res.data || [];
    },
  });

  // Fetch products for purchase recorder
  const { data: produits = [] } = useQuery<Produit[]>({
    queryKey: ['produits'],
    queryFn: async () => {
      const res = await produitsApi.getAll();
      return Array.isArray(res) ? res : res.data || [];
    },
    enabled: isAddAchatOpen,
  });

  // Fetch selected user's detailed purchases
  const {
    data: userAchatsData,
    isLoading: isLoadingAchats,
    refetch: refetchAchats,
  } = useQuery({
    queryKey: ['utilisateur-achats', selectedUserForAchats?.id],
    queryFn: () => (selectedUserForAchats ? utilisateursApi.getAchats(selectedUserForAchats.id) : null),
    enabled: !!selectedUserForAchats,
  });

  const pendingUsers = users.filter((u) => !u.actif);
  const activeUsers = users.filter((u) => u.actif);
  const clientUsers = users.filter((u) => u.role === Role.USER);
  const commandesUsers = users.filter((u) => u.role === Role.GESTIONNAIRE_COMMANDES);
  const fournisseurUsers = users.filter((u) => u.role === Role.FOURNISSEUR);

  const filteredUsers = users.filter((u) => {
    if (filterStatus === 'EN_ATTENTE') return !u.actif;
    if (filterStatus === 'ACTIF') return u.actif;
    if (filterStatus === 'CLIENTS') return u.role === Role.USER;
    if (filterStatus === 'COMMANDES') return u.role === Role.GESTIONNAIRE_COMMANDES;
    if (filterStatus === 'FOURNISSEURS') return u.role === Role.FOURNISSEUR;
    return true;
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
  });

  const selectedRole = watch('role');

  const handleOpenCreate = () => {
    setEditingUser(null);
    reset({
      prenom: '',
      nom: '',
      email: '',
      telephone: '+221 ',
      motDePasse: '',
      role: Role.USER,
      depotId: '',
      fournisseurId: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    reset({
      prenom: user.prenom ?? '',
      nom: user.nom,
      email: user.email,
      telephone: user.telephone ?? '+221 ',
      motDePasse: '',
      role: user.role,
      depotId: user.depotId ?? '',
      fournisseurId: user.fournisseurId ?? '',
    });
    setIsModalOpen(true);
  };

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, actif }: { id: string; actif: boolean }) =>
      utilisateursApi.update(id, { actif }),
    onSuccess: (_, variables) => {
      toast.success(
        variables.actif
          ? 'Compte validé : Connexion autorisée sur la plateforme !'
          : 'Compte mis en attente : Connexion suspendue.'
      );
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Erreur lors de la modification du statut utilisateur'),
  });

  const changeRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) =>
      utilisateursApi.update(id, { role }),
    onSuccess: () => {
      toast.success('Métier / rôle utilisateur mis à jour avec succès !');
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Erreur lors du changement de métier'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => utilisateursApi.delete(id),
    onSuccess: () => {
      toast.success('Utilisateur supprimé');
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const onSubmit = async (formData: UserFormData) => {
    try {
      if (editingUser?.id) {
        const payload: Record<string, unknown> = {
          prenom: formData.prenom || null,
          nom: formData.nom,
          email: formData.email,
          telephone: formData.telephone || null,
          role: formData.role,
          depotId: formData.depotId || null,
          fournisseurId: formData.fournisseurId || null,
        };
        if (formData.motDePasse) payload.motDePasse = formData.motDePasse;
        await utilisateursApi.update(editingUser.id, payload);
        toast.success('Utilisateur mis à jour !');
      } else {
        if (!formData.motDePasse || formData.motDePasse.length < 6) {
          toast.error('Le mot de passe doit comporter au moins 6 caractères');
          return;
        }
        await utilisateursApi.create({
          prenom: formData.prenom || null,
          nom: formData.nom,
          email: formData.email,
          telephone: formData.telephone || null,
          motDePasse: formData.motDePasse,
          role: formData.role,
          depotId: formData.depotId || null,
          fournisseurId: formData.fournisseurId || null,
        });
        toast.success('Nouvel utilisateur créé !');
      }
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      setIsModalOpen(false);
    } catch {
      toast.error('Erreur lors de la sauvegarde du compte');
    }
  };

  const handleCreateAchatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForAchats || !achatProduitId || achatQuantite <= 0) {
      toast.error('Veuillez sélectionner un produit et une quantité valide');
      return;
    }

    setIsSubmittingAchat(true);
    try {
      await utilisateursApi.createAchat(selectedUserForAchats.id, {
        produitId: achatProduitId,
        quantite: achatQuantite,
        prixUnitaire: achatPrixUnitaire,
        modePaiement: achatModePaiement,
        depotId: achatDepotId || undefined,
        notes: achatNotes || 'Achat enregistré depuis Administration',
      });
      toast.success('Achat / prise d’article enregistré avec succès !');
      setIsAddAchatOpen(false);
      setAchatProduitId('');
      setAchatQuantite(1);
      setAchatPrixUnitaire(0);
      setAchatNotes('');
      refetchAchats();
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
    } catch {
      toast.error("Erreur lors de l'enregistréement de l'achat");
    } finally {
      setIsSubmittingAchat(false);
    }
  };

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case Role.ADMIN:
        return (
          <span
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#f5f3ff',
              color: '#6d28d9',
              border: '1px solid #ddd6fe',
            }}
          >
            👑 Administrateur
          </span>
        );
      case Role.GESTIONNAIRE:
        return (
          <span
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#eff6ff',
              color: '#1d4ed8',
              border: '1px solid #bfdbfe',
            }}
          >
            📋 Gestionnaire Stock
          </span>
        );
      case Role.GESTIONNAIRE_COMMANDES:
        return (
          <span
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#fffbeb',
              color: '#b45309',
              border: '1px solid #fde68a',
            }}
          >
            📑 Gestionnaire Commandes
          </span>
        );
      case Role.VENDEUR:
        return (
          <span
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#f0fdfa',
              color: '#0f766e',
              border: '1px solid #99f6e4',
            }}
          >
            🛒 Vendeur Commercial
          </span>
        );
      case Role.FOURNISSEUR:
        return (
          <span
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#fdf2f8',
              color: '#be185d',
              border: '1px solid #fbcfe8',
            }}
          >
            🏭 Fournisseur Partenaire
          </span>
        );
      default:
        return (
          <span
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: '#ecfdf5',
              color: '#047857',
              border: '1px solid #a7f3d0',
            }}
          >
            👤 Client / Acheteur
          </span>
        );
    }
  };

  type UserRow = Record<string, unknown>;

  const columns = [
    {
      key: 'nomComplet',
      label: 'Identité Utilisateur (Prénom & Nom)',
      render: (row: UserRow) => {
        const u = row as unknown as User;
        const prenom = u.prenom || '';
        const nom = u.nom || '';
        const initiales = `${prenom ? prenom[0] : ''}${nom ? nom[0] : 'U'}`.toUpperCase() || 'SP';

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background:
                  u.role === Role.ADMIN
                    ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
                    : u.role === Role.FOURNISSEUR
                    ? 'linear-gradient(135deg, #ec4899 0%, #f59e0b 100%)'
                    : 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.8125rem',
                color: '#fff',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                flexShrink: 0,
              }}
            >
              {initiales}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: '#1e293b' }}>
                {prenom ? `${prenom} ` : ''}
                {nom}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{u.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'telephone',
      label: 'Téléphone (Mobile Money)',
      render: (row: UserRow) => {
        const tel = row.telephone as string | undefined;
        return (
          <div style={{ fontSize: '0.8125rem', fontFamily: 'monospace', fontWeight: 600, color: tel ? '#0f172a' : '#94a3b8' }}>
            {tel || 'Non renseigné'}
          </div>
        );
      },
    },
    {
      key: 'role',
      label: 'Rôle & Métier',
      render: (row: UserRow) => {
        const u = row as unknown as User;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-start' }}>
            {getRoleBadge(u.role as Role)}
            <select
              value={u.role}
              onChange={(e) => changeRoleMutation.mutate({ id: u.id, role: e.target.value as Role })}
              aria-label={`Changer le métier de ${u.nom}`}
              style={{
                fontSize: '0.72rem',
                padding: '0.2rem 0.4rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              <option value={Role.USER}>👤 Client</option>
              <option value={Role.VENDEUR}>🛒 Vendeur</option>
              <option value={Role.GESTIONNAIRE}>📋 Gest. Stock</option>
              <option value={Role.GESTIONNAIRE_COMMANDES}>📑 Gest. Commandes</option>
              <option value={Role.FOURNISSEUR}>🏭 Fournisseur</option>
              <option value={Role.ADMIN}>👑 Administrateur</option>
            </select>
          </div>
        );
      },
    },
    {
      key: 'rattachement',
      label: 'Dépôt / Fournisseur',
      render: (row: UserRow) => {
        const u = row as unknown as User;
        if (u.role === Role.FOURNISSEUR) {
          return (
            <span style={{ fontSize: '0.8125rem', color: '#be185d', fontWeight: 600 }}>
              🏢 {u.fournisseur?.nom || 'Fournisseur externe'}
            </span>
          );
        }
        return (
          <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>
            {u.depot?.nom ? `🏪 ${u.depot.nom}` : '🌍 Tous les dépôts'}
          </span>
        );
      },
    },
    {
      key: 'achatsResume',
      label: 'Articles Pris / Achats',
      render: (row: UserRow) => {
        const u = row as unknown as User;
        const totalArticles = u.totalArticles || 0;
        const totalDepense = u.totalDepense || 0;

        return (
          <div
            onClick={() => setSelectedUserForAchats(u)}
            style={{
              cursor: 'pointer',
              display: 'inline-block',
              padding: '0.3rem 0.6rem',
              borderRadius: '8px',
              background: totalArticles > 0 ? '#f0fdf4' : '#f8fafc',
              border: totalArticles > 0 ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
              transition: 'all 0.2s ease',
            }}
            title="Cliquer pour voir le détail des achats"
          >
            <div style={{ fontWeight: 800, fontSize: '0.8125rem', color: totalArticles > 0 ? '#15803d' : '#64748b' }}>
              {formatCFA(totalDepense)}
            </div>
            <div style={{ fontSize: '0.7rem', color: totalArticles > 0 ? '#166534' : '#94a3b8' }}>
              📦 {totalArticles} article(s) pris
            </div>
          </div>
        );
      },
    },
    {
      key: 'actif',
      label: 'Accès Plateforme',
      render: (row: UserRow) => {
        const isActif = Boolean(row.actif);
        return (
          <span
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.75rem',
              background: isActif ? '#dcfce7' : '#fee2e2',
              color: isActif ? '#166534' : '#991b1b',
              border: isActif ? '1px solid #bbf7d0' : '1px solid #fecaca',
            }}
          >
            {isActif ? '🛡️ Accès Validé' : '⏳ En attente'}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions Administrateur',
      sortable: false,
      render: (row: UserRow) => {
        const u = row as unknown as User;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            {/* Bouton Fiche & Achats */}
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSelectedUserForAchats(u)}
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.35rem 0.65rem',
                background: '#4f46e5',
                color: '#ffffff',
                border: 'none',
              }}
              title="Consulter toutes les informations détaillées et les achats"
            >
              🛒 Fiche & Achats
            </button>

            {/* Bouton Validation / Suspension */}
            {!u.actif ? (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => toggleStatusMutation.mutate({ id: u.id, actif: true })}
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '0.35rem 0.65rem',
                  background: '#059669',
                  color: '#ffffff',
                  border: 'none',
                }}
                title="Valider l'inscription et autoriser la connexion sur StockPro"
              >
                ✅ Valider
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => toggleStatusMutation.mutate({ id: u.id, actif: false })}
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '0.35rem 0.55rem',
                  color: '#b45309',
                  borderColor: '#fde68a',
                  background: '#fffbeb',
                }}
                title="Mettre en attente / Suspendre la connexion"
              >
                ⏳ Suspendre
              </button>
            )}

            {/* Modifier */}
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-icon"
              onClick={() => handleOpenEdit(u)}
              title="Modifier les informations"
            >
              ✏️
            </button>

            {/* Supprimer */}
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-icon"
              style={{ color: '#ef4444' }}
              onClick={() => {
                if (window.confirm(`Supprimer définitivement l'utilisateur "${u.nom}" ? Cette action est irréversible.`)) {
                  deleteMutation.mutate(u.id);
                }
              }}
              title="Supprimer définitivement le compte utilisateur"
            >
              🗑️
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        pageName="Administration des Accès & Gestion des Utilisateurs"
        badge="Contrôle des 6 Rôles & Sécurité UASZ"
        icon="👥"
        description="Gérez les comptes, consultez l'historique complet des achats et articles pris par chaque utilisateur, et contrôlez les autorisations d'accès."
      >
        <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
          <span>➕</span>
          <span>Ajouter un Utilisateur</span>
        </button>
      </PageHeader>

      {/* ── KPI Summary Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '12px' }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748b' }}>Total Utilisateurs</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', margin: '0.25rem 0' }}>
            {users.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>
            {activeUsers.length} actifs & validés
          </div>
        </div>

        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: pendingUsers.length > 0 ? '#fffbeb' : '#ffffff',
            border: pendingUsers.length > 0 ? '1px solid #f59e0b' : '1px solid #e2e8f0',
          }}
        >
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#b45309' }}>En attente de validation</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#d97706', margin: '0.25rem 0' }}>
            {pendingUsers.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#92400e' }}>
            {pendingUsers.length > 0 ? 'Action requise de l’administrateur' : 'Aucune demande en attente'}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '12px' }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#047857' }}>Clients & Acheteurs</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#059669', margin: '0.25rem 0' }}>
            {clientUsers.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10b981' }}>Suivi des achats quincaillerie</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '12px' }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#be185d' }}>Fournisseurs Connectés</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#db2777', margin: '0.25rem 0' }}>
            {fournisseurUsers.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#f43f5e' }}>Suivi des stocks & réappro</div>
        </div>
      </div>

      {/* ── Table Card with Tabs ───────────────────────────────────── */}
      <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '16px' }}>
        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${filterStatus === 'TOUS' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('TOUS')}
            >
              Tous les comptes ({users.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterStatus === 'EN_ATTENTE' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('EN_ATTENTE')}
              style={{
                borderColor: pendingUsers.length > 0 ? '#f59e0b' : undefined,
                background:
                  filterStatus === 'EN_ATTENTE'
                    ? pendingUsers.length > 0
                      ? '#d97706'
                      : undefined
                    : pendingUsers.length > 0
                    ? '#fffbeb'
                    : undefined,
                color:
                  filterStatus === 'EN_ATTENTE'
                    ? '#ffffff'
                    : pendingUsers.length > 0
                    ? '#b45309'
                    : undefined,
                fontWeight: pendingUsers.length > 0 ? 700 : 500,
              }}
            >
              ⏳ En attente ({pendingUsers.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterStatus === 'ACTIF' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('ACTIF')}
            >
              ✅ Validés ({activeUsers.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterStatus === 'CLIENTS' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('CLIENTS')}
            >
              👤 Clients ({clientUsers.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterStatus === 'COMMANDES' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('COMMANDES')}
            >
              📑 Commandes ({commandesUsers.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterStatus === 'FOURNISSEURS' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('FOURNISSEURS')}
            >
              🏭 Fournisseurs ({fournisseurUsers.length})
            </button>
          </div>

          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            {pendingUsers.length > 0 ? (
              <span style={{ color: '#d97706', fontWeight: 600 }}>
                ⚠️ {pendingUsers.length} inscription(s) en attente de votre approbation
              </span>
            ) : (
              <span style={{ color: '#059669', fontWeight: 600 }}>
                ✨ Tous les comptes sont à jour
              </span>
            )}
          </div>
        </div>

        <DataTable
          columns={columns as any}
          data={filteredUsers as any}
          loading={isLoading}
          emptyMessage={
            filterStatus === 'EN_ATTENTE'
              ? 'Aucune inscription en attente de validation'
              : 'Aucun utilisateur trouvé'
          }
        />
      </div>

      {/* ── Modal Fiche Utilisateur & Historique des Achats ────────── */}
      {selectedUserForAchats && (
        <Modal
          isOpen={!!selectedUserForAchats}
          onClose={() => setSelectedUserForAchats(null)}
          title={`🛒 Fiche Utilisateur & Achats : ${selectedUserForAchats.prenom || ''} ${selectedUserForAchats.nom}`}
          size="lg"
        >
          <div>
            {/* Header Profil */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1rem',
                padding: '1.25rem',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                marginBottom: '1.5rem',
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Nom complet</span>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>
                  {selectedUserForAchats.prenom ? `${selectedUserForAchats.prenom} ` : ''}
                  {selectedUserForAchats.nom}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Email</span>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedUserForAchats.email}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Téléphone (Mobile)</span>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0369a1' }}>
                  {selectedUserForAchats.telephone || 'Non renseigné'}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Rôle sur la plateforme</span>
                <div>{getRoleBadge(selectedUserForAchats.role)}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Date d'inscription</span>
                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                  {new Date(selectedUserForAchats.createdAt).toLocaleDateString('fr-FR')}
                </div>
              </div>
            </div>

            {/* Statistiques Financières & Achats */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1rem',
                marginBottom: '1.5rem',
              }}
            >
              <div
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#166534' }}>
                  Total Dépensé (FCFA)
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#15803d', marginTop: '0.25rem' }}>
                  {formatCFA(userAchatsData?.stats?.totalDepense ?? userAchatsData?.statistiques?.totalDepense ?? 0)}
                </div>
              </div>

              <div
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#1e40af' }}>
                  Total Articles Pris / Achetés
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2563eb', marginTop: '0.25rem' }}>
                  {userAchatsData?.stats?.totalArticles ?? userAchatsData?.statistiques?.totalArticles ?? 0}
                </div>
              </div>

              <div
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  background: '#faf5ff',
                  border: '1px solid #e9d5ff',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b21a8' }}>
                  Dernier Achat Effectué
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#7e22ce', marginTop: '0.35rem' }}>
                  {(userAchatsData?.stats?.dernierAchat || userAchatsData?.statistiques?.dernierAchat)
                    ? new Date(userAchatsData?.stats?.dernierAchat || userAchatsData?.statistiques?.dernierAchat).toLocaleDateString('fr-FR')
                    : 'Aucun achat'}
                </div>
              </div>
            </div>

            {/* Action Bar : Enregistrer un achat */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: '#1e293b' }}>
                📋 Détail des articles achetés et reçus ({userAchatsData?.achats?.length || 0})
              </h3>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setIsAddAchatOpen(!isAddAchatOpen)}
              >
                {isAddAchatOpen ? 'Fermer le formulaire' : '➕ Enregistrer un Achat / Prise'}
              </button>
            </div>

            {/* Formulaire d'enregistréement d'un achat */}
            {isAddAchatOpen && (
              <form
                onSubmit={handleCreateAchatSubmit}
                style={{
                  padding: '1.25rem',
                  background: '#f1f5f9',
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  border: '1px solid #cbd5e1',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.75rem', color: '#1e293b' }}>
                  Enregistrer un nouvel achat ou prise de matériel pour {selectedUserForAchats.nom} :
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Produit *</label>
                    <select
                      className="form-select"
                      value={achatProduitId}
                      onChange={(e) => {
                        const pid = e.target.value;
                        setAchatProduitId(pid);
                        const p = produits.find((x) => x.id === pid);
                        if (p) setAchatPrixUnitaire(p.prixVente);
                      }}
                      required
                    >
                      <option value="">Sélectionner un produit...</option>
                      {produits.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nom} - {formatCFA(p.prixVente)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Quantité *</label>
                    <input
                      type="number"
                      min="1"
                      className="form-input"
                      value={achatQuantite}
                      onChange={(e) => setAchatQuantite(parseInt(e.target.value, 10) || 1)}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Prix unitaire (FCFA) *</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={achatPrixUnitaire}
                      onChange={(e) => setAchatPrixUnitaire(parseFloat(e.target.value) || 0)}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Mode de règlement *</label>
                    <select
                      className="form-select"
                      value={achatModePaiement}
                      onChange={(e) => setAchatModePaiement(e.target.value as any)}
                    >
                      <option value="WAVE">Wave (📱 Mobile)</option>
                      <option value="ORANGE_MONEY">Orange Money (🟠 OM)</option>
                      <option value="ESPECES">Espèces (💵 Caisse)</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Dépôt de délivrance</label>
                    <select
                      className="form-select"
                      value={achatDepotId}
                      onChange={(e) => setAchatDepotId(e.target.value)}
                    >
                      <option value="">Magasin par défaut</option>
                      {depots.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nom}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Notes / Référence ticket</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ex: Facture chantier #240"
                      value={achatNotes}
                      onChange={(e) => setAchatNotes(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setIsAddAchatOpen(false)}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={isSubmittingAchat}
                  >
                    {isSubmittingAchat ? 'Enregistrement...' : 'Valider la prise d’articles'}
                  </button>
                </div>
              </form>
            )}

            {/* Tableau des achats */}
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date d'Achat</th>
                    <th>Réf. Reçu</th>
                    <th>Produit & Famille</th>
                    <th style={{ textAlign: 'center' }}>Quantité</th>
                    <th style={{ textAlign: 'right' }}>Prix Unitaire</th>
                    <th style={{ textAlign: 'right' }}>Total Payé</th>
                    <th>Règlement</th>
                    <th>Dépôt</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingAchats ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '1.5rem' }}>
                        Chargement de l'historique des achats...
                      </td>
                    </tr>
                  ) : !userAchatsData?.achats || userAchatsData.achats.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                        Aucun achat ni prise d'articles enregistrés pour cet utilisateur pour le moment.
                      </td>
                    </tr>
                  ) : (
                    userAchatsData.achats.map((a: AchatUtilisateur) => (
                      <tr key={a.id}>
                        <td style={{ fontSize: '0.8125rem' }}>
                          {new Date(a.dateAchat || a.createdAt).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem' }}>
                          {a.referenceDoc || 'TKT-' + a.id.slice(-6).toUpperCase()}
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: '#1e293b' }}>{a.produit?.nom || 'Article'}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            {a.produit?.famille?.nom || 'Quincaillerie Générale'}
                          </div>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 800, fontSize: '0.9375rem' }}>
                          {a.quantite}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>
                          {formatCFA(a.prixUnitaire)}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 800, color: '#15803d' }}>
                          {formatCFA(a.montantTotal)}
                        </td>
                        <td>
                          <span
                            style={{
                              padding: '0.2rem 0.5rem',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background:
                                a.modePaiement === 'WAVE'
                                  ? '#eff6ff'
                                  : a.modePaiement === 'ORANGE_MONEY'
                                  ? '#fff7ed'
                                  : '#f0fdf4',
                              color:
                                a.modePaiement === 'WAVE'
                                  ? '#1d4ed8'
                                  : a.modePaiement === 'ORANGE_MONEY'
                                  ? '#c2410c'
                                  : '#15803d',
                            }}
                          >
                            {a.modePaiement}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                          {a.depot?.nom || 'Magasin Principal'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedUserForAchats(null)}
              >
                Fermer la fiche
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Modal Création / Modification d'un Compte Utilisateur ──── */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? `Modifier le compte de ${editingUser.nom}` : 'Créer un Compte Utilisateur (5 Rôles)'}
      >
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Prénom</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: Aminata"
                {...register('prenom')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nom de famille *</label>
              <input
                type="text"
                className={`form-input ${errors.nom ? 'error' : ''}`}
                placeholder="Ex: Fall"
                {...register('nom')}
              />
              {errors.nom && <span className="form-error">{errors.nom.message}</span>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Adresse Email *</label>
              <input
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="email@stockpro.sn"
                {...register('email')}
              />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Numéro Téléphone (Wave / OM)</label>
              <input
                type="tel"
                className="form-input"
                placeholder="+221 77 123 45 67"
                {...register('telephone')}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Mot de Passe {!editingUser && <span style={{ color: 'var(--danger)' }}>*</span>}
            </label>
            <input
              type="password"
              className={`form-input ${errors.motDePasse ? 'error' : ''}`}
              placeholder={editingUser ? 'Laisser vide pour ne pas modifier' : 'Minimum 6 caractères'}
              {...register('motDePasse')}
            />
            {errors.motDePasse && <span className="form-error">{errors.motDePasse.message}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Rôle & Permissions *</label>
              <select className="form-select" {...register('role')}>
                <option value="USER">👤 Client / Acheteur Quincaillerie</option>
                <option value="VENDEUR">🛒 Vendeur Commercial (Caisse)</option>
                <option value="GESTIONNAIRE">📋 Gestionnaire de Stock</option>
                <option value="GESTIONNAIRE_COMMANDES">📑 Gestionnaire des Commandes</option>
                <option value="FOURNISSEUR">🏭 Fournisseur Partenaire</option>
                <option value="ADMIN">👑 Administrateur Global</option>
              </select>
            </div>

            {selectedRole === 'FOURNISSEUR' ? (
              <div className="form-group">
                <label className="form-label">Fournisseur Associé *</label>
                <select className="form-select" {...register('fournisseurId')}>
                  <option value="">Sélectionner un fournisseur...</option>
                  {fournisseurs.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nom} ({f.contact || 'Général'})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Dépôt Assigné</label>
                <select className="form-select" {...register('depotId')}>
                  <option value="">Tous les dépôts (Global)</option>
                  {depots.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nom} ({d.localisation ?? d.type})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <LoadingSpinner size="sm" text="Sauvegarde..." />
              ) : editingUser ? (
                'Mettre à jour'
              ) : (
                'Créer Utilisateur'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Utilisateurs;