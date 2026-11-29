import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/Modal';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Produit, Famille, Fournisseur } from '../../types';
import { produitsApi, famillesApi, fournisseursApi } from '../../services/api';
import toast from 'react-hot-toast';

const produitSchema = z.object({
  nom: z.string().min(1, 'Le nom du produit est requis'),
  description: z.string().optional().nullable(),
  codeBarres: z.string().optional().nullable(),
  photo: z.string().optional().nullable(),
  familleId: z.string().optional().nullable(),
  sousFamilleId: z.string().optional().nullable(),
  fournisseurId: z.string().optional().nullable(),
  prixAchat: z.coerce.number().min(0, 'Le prix d’achat doit être positif ou nul').default(0),
  prixVente: z.coerce.number().min(0, 'Le prix de vente doit être positif ou nul').default(0),
  stockMin: z.coerce.number().min(0).default(5),
  datePeremption: z.string().optional().nullable(),
});

type ProduitFormData = z.infer<typeof produitSchema>;

interface ProduitFormProps {
  isOpen: boolean;
  onClose: () => void;
  produit?: Produit | null;
  onSuccess: () => void;
}

export const ProduitForm: React.FC<ProduitFormProps> = ({
  isOpen,
  onClose,
  produit,
  onSuccess,
}) => {
  const [familles, setFamilles] = useState<Famille[]>([]);
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>([]);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProduitFormData>({
    resolver: zodResolver(produitSchema),
    defaultValues: {
      nom: '',
      description: '',
      codeBarres: '',
      photo: '',
      familleId: '',
      sousFamilleId: '',
      fournisseurId: '',
      prixAchat: 0,
      prixVente: 0,
      stockMin: 5,
      datePeremption: '',
    },
  });

  const selectedFamilleId = watch('familleId');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [famillesData, fournisseursData] = await Promise.all([
          famillesApi.getFamilles(),
          fournisseursApi.getFournisseurs(),
        ]);
        if (Array.isArray(famillesData) && famillesData.length > 0) {
          setFamilles(famillesData);
        }
        if (Array.isArray(fournisseursData) && fournisseursData.length > 0) {
          setFournisseurs(fournisseursData);
        }
      } catch (e) {
        console.warn('Chargement des données auxiliaires:', e);
      }
    };
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (produit) {
      reset({
        nom: produit.nom,
        description: produit.description || '',
        codeBarres: produit.codeBarres || '',
        photo: produit.photo || '',
        familleId: produit.familleId || '',
        sousFamilleId: produit.sousFamilleId || '',
        fournisseurId: produit.fournisseurId || '',
        prixAchat: produit.prixAchat,
        prixVente: produit.prixVente,
        stockMin: produit.stockMin,
        datePeremption: produit.datePeremption
          ? new Date(produit.datePeremption).toISOString().split('T')[0]
          : '',
      });
      setPreviewPhoto(produit.photo || null);
    } else {
      reset({
        nom: '',
        description: '',
        codeBarres: `604${Date.now().toString().slice(-9)}`,
        photo: '',
        familleId: '',
        sousFamilleId: '',
        fournisseurId: '',
        prixAchat: 0,
        prixVente: 0,
        stockMin: 5,
        datePeremption: '',
      });
      setPreviewPhoto(null);
    }
  }, [produit, reset, isOpen]);

  const selectedFamille = familles.find((f) => f.id === selectedFamilleId);

  const handleGenerateBarcode = () => {
    const generated = `604${Date.now().toString().slice(-9)}`;
    setValue('codeBarres', generated);
    toast.success('Code-barres généré !');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreviewPhoto(base64);
        setValue('photo', base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (formData: ProduitFormData) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        codeBarres: formData.codeBarres?.trim() || `604${Date.now().toString().slice(-9)}`,
        datePeremption: formData.datePeremption ? formData.datePeremption : null,
        photo: previewPhoto || undefined,
        familleId: formData.familleId || null,
        sousFamilleId: formData.sousFamilleId || null,
        fournisseurId: formData.fournisseurId || null,
      };

      if (produit?.id) {
        await produitsApi.updateProduit(produit.id, payload);
        toast.success('Produit modifié avec succès !');
      } else {
        await produitsApi.createProduit(payload);
        toast.success('Nouveau produit ajouté au catalogue !');
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Erreur lors de l’enregistréement du produit.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onFormError = (formErrors: any) => {
    const firstKey = Object.keys(formErrors)[0];
    const firstErr = formErrors[firstKey];
    if (firstErr?.message) {
      toast.error(`Champ obligatoire : ${firstErr.message}`);
    } else {
      toast.error('Veuillez vérifier les informations saisies.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={produit ? 'Modifier le Produit' : 'Ajouter un Nouveau Produit'}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit, onFormError)}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          <div>
            <div className="form-group">
              <label className="form-label">
                Nom du Produit <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`input-field ${errors.nom ? 'error' : ''}`}
                placeholder="Ex: Ciment SOCOCIM 50kg, Fer à béton 12mm, Tuyau PVC 110, Peinture Seigneurie..."
                {...register('nom')}
              />
              {errors.nom && <span className="form-error">{errors.nom.message}</span>}
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Code-Barres / Référence</label>
                <button
                  type="button"
                  onClick={handleGenerateBarcode}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#38bdf8',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  ⚡ Auto-générer
                </button>
              </div>
              <input
                type="text"
                className={`input-field ${errors.codeBarres ? 'error' : ''}`}
                placeholder="Ex: 604100234567"
                {...register('codeBarres')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Famille de Produit</label>
              <select
                className="select-field"
                {...register('familleId')}
              >
                <option value="">Sélectionner une famille (ou général)</option>
                {familles.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nom}
                  </option>
                ))}
              </select>
            </div>

            {selectedFamille && selectedFamille.sousFamilles && selectedFamille.sousFamilles.length > 0 && (
              <div className="form-group">
                <label className="form-label">Sous-Famille</label>
                <select className="select-field" {...register('sousFamilleId')}>
                  <option value="">Sélectionner une sous-famille</option>
                  {selectedFamille.sousFamilles.map((sf) => (
                    <option key={sf.id} value={sf.id}>
                      {sf.nom}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Fournisseur Habituel</label>
              <select className="select-field" {...register('fournisseurId')}>
                <option value="">Sélectionner un fournisseur</option>
                {fournisseurs.map((fou) => (
                  <option key={fou.id} value={fou.id}>
                    {fou.nom} ({fou.telephone || 'Ziguinchor'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">
                  Prix d'Achat (FCFA) <span className="required">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  className={`input-field ${errors.prixAchat ? 'error' : ''}`}
                  placeholder="Ex: 4500"
                  {...register('prixAchat')}
                />
                {errors.prixAchat && <span className="form-error">{errors.prixAchat.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Prix de Vente (FCFA) <span className="required">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  className={`input-field ${errors.prixVente ? 'error' : ''}`}
                  placeholder="Ex: 5200"
                  {...register('prixVente')}
                />
                {errors.prixVente && <span className="form-error">{errors.prixVente.message}</span>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Seuil Stock Minimum (Alerte)</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="Ex: 5"
                  {...register('stockMin')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date de Péremption (Optionnel)</label>
                <input
                  type="date"
                  className="input-field"
                  {...register('datePeremption')}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Photo du Produit</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px dashed var(--border)',
                    background: 'rgba(15, 23, 42, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {previewPhoto ? (
                    <img
                      src={previewPhoto}
                      alt="Aperçu"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{ fontSize: '1.5rem' }}>📦</span>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}
                  />
                  {previewPhoto && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ color: 'var(--danger)', padding: '0.25rem 0', display: 'block' }}
                      onClick={() => {
                        setPreviewPhoto(null);
                        setValue('photo', '');
                      }}
                    >
                      Supprimer la photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description & Remarques</label>
              <textarea
                className="textarea-field"
                rows={2}
                placeholder="Ex: Sac scellé, emballage plastique, garantie fabricant..."
                {...register('description')}
              />
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ margin: '1.5rem -1.5rem -1.5rem -1.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <LoadingSpinner size="sm" text="Enregistrement..." />
            ) : produit ? (
              'Enregistrer les modifications'
            ) : (
              'Valider et créer le produit'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProduitForm;
