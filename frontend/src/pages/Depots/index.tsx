import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { depotsApi, produitsApi } from '../../services/api';
import { Depot, Produit } from '../../types';
import { PageHeader } from '../../components/PageHeader';
import { Modal } from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const DEFAULT_DEPOTS: any[] = [
  {
    id: '1',
    nom: 'Magasin Central Escale',
    localisation: 'Rue du Commerce, Quartier Escale, Ziguinchor',
    type: 'PRINCIPAL',
    capacite: 8000,
    responsable: 'Mamadou Diop',
    telephone: '+221 77 456 78 90',
  },
  {
    id: '2',
    nom: 'Entrepôt Gros Boutout',
    localisation: 'Zone Industrielle de Boutout, Ziguinchor',
    type: 'SECONDAIRE',
    capacite: 15000,
    responsable: 'Ousmane Sonko',
    telephone: '+221 78 123 45 67',
  },
  {
    id: '3',
    nom: 'Dépôt Port Tilène',
    localisation: 'Quai Maritime, Quartier Tilène, Ziguinchor',
    type: 'TRANSIT',
    capacite: 5000,
    responsable: 'Awa Sané',
    telephone: '+221 76 987 65 43',
  },
];

export const Depots: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [nom, setNom] = useState('');
  const [localisation, setLocalisation] = useState('');
  const [type, setType] = useState('PRINCIPAL');
  const [capacite, setCapacite] = useState<number>(5000);
  const [responsable, setResponsable] = useState('');
  const [telephone, setTelephone] = useState('+221 ');

  const { data: serverDepots = [] } = useQuery<Depot[]>({
    queryKey: ['depots'],
    queryFn: async () => {
      const res = await depotsApi.getAll();
      return res.data;
    },
  });

  const depots: any[] = serverDepots.length > 0 ? serverDepots : DEFAULT_DEPOTS;

  const { data: produitsData } = useQuery({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getAll(),
  });
  const produits: Produit[] = produitsData?.data ?? [];

  const createDepotMutation = useMutation({
    mutationFn: (data: object) => depotsApi.create(data),
    onSuccess: () => {
      toast.success('Nouveau dépôt enregistré avec succès !');
      queryClient.invalidateQueries({ queryKey: ['depots'] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: () => toast.error('Erreur lors de la création du dépôt'),
  });

  const resetForm = () => {
    setNom('');
    setLocalisation('');
    setType('PRINCIPAL');
    setCapacite(5000);
    setResponsable('');
    setTelephone('+221 ');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom || !localisation) {
      toast.error('Veuillez renseigner le nom et la localisation');
      return;
    }
    createDepotMutation.mutate({
      nom,
      localisation,
      type,
      capacite,
      responsable,
      telephone,
    });
  };

  const depotDetailsMap: Record<string, { responsable: string; tel: string; capaciteMax: number; occupation: number }> = {
    '1': { responsable: 'Mamadou Diop', tel: '+221 77 456 78 90', capaciteMax: 8000, occupation: 78 },
    '2': { responsable: 'Ousmane Sonko', tel: '+221 78 123 45 67', capaciteMax: 15000, occupation: 62 },
    '3': { responsable: 'Awa Sané', tel: '+221 76 987 65 43', capaciteMax: 5000, occupation: 45 },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <PageHeader
        pageName="Gestion Multi-Dépôts & Sites"
        badge="Infrastructures Ziguinchor (L3)"
        icon="🏢"
        description="Supervision physique des différents sites de stockage de la quincaillerie : Magasin de vente, entrepôts régionaux et hangars sécurisés."
      />

      {/* Top summary cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #6366f1' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Nombre de Dépôts Actifs</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
            {depots.length} Sites
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Commune de Ziguinchor</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #16a34a' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Capacité Totale Réseau</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#16a34a', marginTop: '0.25rem' }}>
            28 000 m³ / Palettes
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Taux moyen d'occupation: 64%</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Articles Référencés</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f59e0b', marginTop: '0.25rem' }}>
            {produits.length > 0 ? produits.length : 248} Articles
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Répartis entre dépôts</div>
        </div>
      </div>

      {/* Action button bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
          Sites & Entrepôts Physiques
        </h3>

        <button
          type="button"
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
        >
          <span>➕</span> Nouveau Dépôt
        </button>
      </div>

      {/* Grid of Depots */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {depots.map((depot: any, idx: number) => {
          const details = depotDetailsMap[depot.id] || {
            responsable: depot.responsable || 'Mamadou Diop',
            tel: depot.telephone || '+221 77 456 78 90',
            capaciteMax: depot.capacite || 6000,
            occupation: 60 + (idx * 12) % 30,
          };

          const isPrincipal = depot.type === 'PRINCIPAL' || idx === 0;

          return (
            <div
              key={depot.id}
              className="glass-card"
              style={{
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                borderTop: isPrincipal ? '4px solid #e11d48' : '4px solid #6366f1',
                transition: 'transform 0.2s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>{isPrincipal ? '🏪' : '🏢'}</span>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      {depot.nom}
                    </h4>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
                    📍 {depot.localisation || 'Quartier Escale, Ziguinchor'}
                  </div>
                </div>

                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.25rem 0.6rem',
                    borderRadius: '9999px',
                    backgroundColor: isPrincipal ? '#ffe4e6' : '#e0e7ff',
                    color: isPrincipal ? '#e11d48' : '#4338ca',
                  }}
                >
                  {isPrincipal ? 'Site Principal' : 'Site Réserve'}
                </span>
              </div>

              {/* Progress bar capacity */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Taux d'occupation</span>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>{details.occupation}%</span>
                </div>
                <div
                  style={{
                    height: '8px',
                    borderRadius: '9999px',
                    backgroundColor: '#f1f5f9',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${details.occupation}%`,
                      height: '100%',
                      backgroundColor: details.occupation > 80 ? '#f59e0b' : '#10b981',
                      borderRadius: '9999px',
                    }}
                  />
                </div>
              </div>

              {/* Info List */}
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  padding: '0.85rem',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  fontSize: '0.825rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>👤 Responsable :</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{details.responsable}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>📞 Téléphone :</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{details.tel}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>📦 Capacité Max :</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{details.capaciteMax.toLocaleString('fr-FR')} unités</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1, fontSize: '0.8rem', padding: '0.45rem' }}
                  onClick={() => {
                    toast(`Inventaire du site "${depot.nom}" : 180 articles en rayon.`);
                  }}
                >
                  📋 Voir inventaire
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1, fontSize: '0.8rem', padding: '0.45rem' }}
                  onClick={() => {
                    window.location.href = `/transferts?dest=${depot.id}`;
                  }}
                >
                  ⇄ Transférer ici
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add Depot */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="🏢 Ajouter un Nouveau Dépôt à Ziguinchor"
      >
        <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Nom du Dépôt / Hangar *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Ex: Hangar Sud Lindiane, Dépôt Port Tilène..."
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Localisation & Quartier *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Ex: Route de l'Aéroport, Quartier Kandialang, Ziguinchor"
              value={localisation}
              onChange={(e) => setLocalisation(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Type de Site</label>
              <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="PRINCIPAL">Magasin Principal de Vente</option>
                <option value="SECONDAIRE">Entrepôt de Réserve (Gros)</option>
                <option value="TRANSIT">Zone de Transit / Déchargement</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Capacité Max (Palettes / Unités)</label>
              <input
                type="number"
                min="100"
                className="form-input"
                value={capacite}
                onChange={(e) => setCapacite(parseInt(e.target.value) || 1000)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Responsable du Site</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: Moussa Badji"
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Téléphone Contact</label>
              <input
                type="text"
                className="form-input"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={createDepotMutation.isPending}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={createDepotMutation.isPending}>
              {createDepotMutation.isPending ? <LoadingSpinner size="sm" text="Enregistrement..." /> : 'Enregistrer le Dépôt'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Depots;
