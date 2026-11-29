import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { fournisseursApi, commandesApi } from '../../services/api';
import { Fournisseur, BonCommande } from '../../types';
import { Modal } from '../../components/Modal';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { PageHeader } from '../../components/PageHeader';
import toast from 'react-hot-toast';

const fournisseurSchema = z.object({
  nom: z.string().min(1, 'Le nom du fournisseur est requis'),
  contact: z.string().optional().nullable(),
  telephone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  adresse: z.string().optional().nullable(),
  ville: z.string().optional().nullable(),
});

type FournisseurFormData = z.infer<typeof fournisseurSchema>;

const EXEMPLES_FOURNISSEURS = [
  {
    tag: '🏗️ SOCOCIM Industries',
    nom: 'SOCOCIM Industries Sénégal',
    contact: 'M. Abdoulaye Ba (Commercial Sud)',
    telephone: '+221 33 839 88 88',
    email: 'commandes@sococim.sn',
    adresse: 'Usine Rufisque & Dépôt Ziguinchor',
    ville: 'Ziguinchor',
  },
  {
    tag: '⚙️ Comptoir CMC',
    nom: 'Comptoir Métallurgique CMC Ziguinchor',
    contact: 'M. Ibrahima Diatta (Responsable Aciers)',
    telephone: '+221 33 991 12 34',
    email: 'contact@cmc-senegal.sn',
    adresse: 'Zone Industrielle Boutout',
    ville: 'Ziguinchor',
  },
  {
    tag: '🚰 Africaine de PVC',
    nom: 'Africaine de Plomberie et Tubes PVC',
    contact: 'M. Moussa Sané',
    telephone: '+221 77 555 44 33',
    email: 'ventes@africaine-pvc.sn',
    adresse: 'Route de Bignona, Tilène',
    ville: 'Ziguinchor',
  },
];

export const Fournisseurs: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState<Fournisseur | null>(null);
  const [selectedSupplierForOrders, setSelectedSupplierForOrders] = useState<Fournisseur | null>(null);

  const { data: fournisseurs = [], isLoading } = useQuery<Fournisseur[]>({
    queryKey: ['fournisseurs'],
    queryFn: () => fournisseursApi.getFournisseurs(),
  });

  const { data: allCommandes = [] } = useQuery<BonCommande[]>({
    queryKey: ['commandes'],
    queryFn: () => commandesApi.getCommandes(),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FournisseurFormData>({
    resolver: zodResolver(fournisseurSchema),
  });

  const handleOpenCreate = () => {
    setEditingFournisseur(null);
    reset({
      nom: '',
      contact: '',
      telephone: '+221 ',
      email: '',
      adresse: '',
      ville: 'Ziguinchor',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (fournisseur: Fournisseur) => {
    setEditingFournisseur(fournisseur);
    reset({
      nom: fournisseur.nom,
      contact: fournisseur.contact || '',
      telephone: fournisseur.telephone || '',
      email: fournisseur.email || '',
      adresse: fournisseur.adresse || '',
      ville: fournisseur.ville || 'Ziguinchor',
    });
    setIsModalOpen(true);
  };

  const handleApplyExample = (ex: typeof EXEMPLES_FOURNISSEURS[0]) => {
    setValue('nom', ex.nom);
    setValue('contact', ex.contact);
    setValue('telephone', ex.telephone);
    setValue('email', ex.email);
    setValue('adresse', ex.adresse);
    setValue('ville', ex.ville);
    toast.success(`Modèle ${ex.tag} appliqué !`);
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => fournisseursApi.deleteFournisseur(id),
    onSuccess: () => {
      toast.success('Fournisseur supprimé');
      queryClient.invalidateQueries({ queryKey: ['fournisseurs'] });
    },
    onError: () => toast.error('Impossible de supprimer ce fournisseur'),
  });

  const handleDelete = (id: string, nom: string) => {
    if (window.confirm(`Confirmez-vous la suppression du fournisseur "${nom}" ?`)) {
      deleteMutation.mutate(id);
    }
  };

  const onSubmit = async (formData: FournisseurFormData) => {
    try {
      const fullAdresse = formData.adresse
        ? `${formData.adresse}${formData.ville ? ` (${formData.ville})` : ''}`
        : formData.ville || null;

      const payload = {
        nom: formData.nom.trim(),
        contact: formData.contact?.trim() || null,
        telephone: (formData.telephone || '+221 77 000 00 00').trim(),
        email: formData.email?.trim() || null,
        adresse: fullAdresse,
      };

      if (editingFournisseur?.id) {
        await fournisseursApi.updateFournisseur(editingFournisseur.id, payload);
        toast.success('Fournisseur mis à jour avec succès');
      } else {
        await fournisseursApi.createFournisseur(payload);
        toast.success('Nouveau fournisseur enregistré !');
      }

      queryClient.invalidateQueries({ queryKey: ['fournisseurs'] });
      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Erreur lors de l’enregistréement du fournisseur';
      toast.error(msg);
    }
  };

  const supplierOrders = selectedSupplierForOrders
    ? allCommandes.filter((c) => c.fournisseurId === selectedSupplierForOrders.id)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Accueil Page Header */}
      <PageHeader
        pageName="Gestion des Fournisseurs"
        badge="Partenaires & Approvisionnements"
        icon="🤝"
        description="Gestion exclusive réservée à l'administrateur : répertoire des grossistes, coordonnées directes et bons de commande"
      >
        <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
          <span>➕</span>
          <span>Nouveau Fournisseur</span>
        </button>
      </PageHeader>

      {isLoading ? (
        <LoadingSpinner fullPage text="Chargement des partenaires..." />
      ) : (
        <div className="grid-cols-3">
          {fournisseurs.map((fou) => {
            const commandeCount =
              fou.commandesCount ??
              allCommandes.filter((c) => c.fournisseurId === fou.id).length;

            return (
              <div
                key={fou.id}
                className="glass-card glass-card-hover"
                style={{
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <div>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>{fou.nom}</h3>
                      {fou.contact && (
                        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                          Contact : {fou.contact}
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        background: 'rgba(99, 102, 241, 0.15)',
                        color: '#a5b4fc',
                        fontSize: '1.25rem',
                        padding: '0.375rem 0.625rem',
                        borderRadius: 'var(--radius-md)',
                      }}
                    >
                      🚚
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.375rem',
                      fontSize: '0.8125rem',
                      color: 'var(--text-muted)',
                      margin: '1rem 0',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>📞</span>
                      <strong style={{ color: 'var(--text)' }}>{fou.telephone || 'Non renseigné'}</strong>
                    </div>
                    {fou.email && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>✉️</span>
                        <span>{fou.email}</span>
                      </div>
                    )}
                    {fou.adresse && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>📍</span>
                        <span>{fou.adresse}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: '0.875rem',
                    marginTop: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: '0.8125rem', padding: '0.25rem 0' }}
                    onClick={() => setSelectedSupplierForOrders(fou)}
                  >
                    📦 {commandeCount} bon(s) de commande →
                  </button>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Modifier"
                      onClick={() => handleOpenEdit(fou)}
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Supprimer"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => handleDelete(fou.id, fou.nom)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Supplier Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingFournisseur ? 'Modifier le Fournisseur' : 'Nouveau Fournisseur Partenaire'}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Quick Examples Helper */}
          {!editingFournisseur && (
            <div
              style={{
                padding: '0.75rem 1rem',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(56, 189, 248, 0.08) 100%)',
                borderRadius: '12px',
                border: '1px solid rgba(99, 102, 241, 0.2)',
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#a5b4fc', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                💡 Remplir avec un exemple réel en Casamance :
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {EXEMPLES_FOURNISSEURS.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleApplyExample(ex)}
                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                  >
                    {ex.tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              Raison Sociale / Nom de l'Entreprise <span className="required">*</span>
            </label>
            <input
              type="text"
              className={`input-field ${errors.nom ? 'error' : ''}`}
              placeholder="Ex: Quincaillerie Centrale Ziguinchor"
              {...register('nom')}
            />
            {errors.nom && <span className="form-error">{errors.nom.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Nom du Responsable Commercial / Contact</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ex: M. Lamine Ndiaye"
              {...register('contact')}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">
                Numéro de Téléphone <span className="required">*</span>
              </label>
              <input
                type="tel"
                className={`input-field ${errors.telephone ? 'error' : ''}`}
                placeholder="+221 77 123 45 67"
                {...register('telephone')}
              />
              {errors.telephone && <span className="form-error">{errors.telephone.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Adresse Email</label>
              <input
                type="email"
                className={`input-field ${errors.email ? 'error' : ''}`}
                placeholder="contact@fournisseur.sn"
                {...register('email')}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Ville / Région</label>
              <input
                type="text"
                className="input-field"
                placeholder="Ziguinchor"
                {...register('ville')}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Adresse physique / Quartier</label>
              <input
                type="text"
                className="input-field"
                placeholder="Ex: Quartier Escale, Boucotte..."
                {...register('adresse')}
              />
            </div>
          </div>

          <div className="modal-footer" style={{ margin: '1.5rem -1.5rem -1.5rem -1.5rem' }}>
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
                <LoadingSpinner size="sm" text="Enregistrement..." />
              ) : editingFournisseur ? (
                'Mettre à jour'
              ) : (
                'Enregistrer le Fournisseur'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Supplier Orders Modal */}
      {selectedSupplierForOrders && (
        <Modal
          isOpen={!!selectedSupplierForOrders}
          onClose={() => setSelectedSupplierForOrders(null)}
          title={`Historique des Bons : ${selectedSupplierForOrders.nom}`}
          size="lg"
        >
          {supplierOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              Aucun bon de commande enregistré pour ce fournisseur pour l'instant.
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>Date</th>
                    <th>Montant Total</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {supplierOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td style={{ fontWeight: 600 }}>{ord.reference}</td>
                      <td>{ord.date}</td>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {new Intl.NumberFormat('fr-FR').format(ord.montantTotal)} FCFA
                      </td>
                      <td>
                        <span className={`badge badge-${ord.statut.toLowerCase()}`}>
                          {ord.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};

export default Fournisseurs;
