import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { produitsApi, mouvementsApi } from '../../services/api';
import { Produit } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { Modal } from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

interface VenteRecord {
  id: string;
  referenceTicket: string;
  date: string;
  produitNom: string;
  quantite: number;
  prixUnitaire: number;
  totalTTC: number;
  modePaiement: 'WAVE' | 'ORANGE_MONEY' | 'ESPECES';
  vendeur: string;
  clientNom: string;
}

const INITIAL_VENTES: VenteRecord[] = [
  {
    id: 'v-1',
    referenceTicket: 'TK-2024-1101',
    date: '2024-11-21 11:30',
    produitNom: 'Ciment 50 kg (Sococim)',
    quantite: 15,
    prixUnitaire: 4500,
    totalTTC: 67500,
    modePaiement: 'WAVE',
    vendeur: 'Mamadou Diop',
    clientNom: 'Entreprise BTP Casamance',
  },
  {
    id: 'v-2',
    referenceTicket: 'TK-2024-1102',
    date: '2024-11-21 10:15',
    produitNom: 'Tuyau PVC 32 mm (barre 4m)',
    quantite: 8,
    prixUnitaire: 3800,
    totalTTC: 30400,
    modePaiement: 'ORANGE_MONEY',
    vendeur: 'Mamadou Diop',
    clientNom: 'Plomberie Sanitaire Ziguinchor',
  },
  {
    id: 'v-3',
    referenceTicket: 'TK-2024-1103',
    date: '2024-11-21 09:40',
    produitNom: 'Peinture blanche satinée 20 L',
    quantite: 3,
    prixUnitaire: 28500,
    totalTTC: 85500,
    modePaiement: 'ESPECES',
    vendeur: 'Aminata Diallo',
    clientNom: 'Client Particulier Escale',
  },
  {
    id: 'v-4',
    referenceTicket: 'TK-2024-1104',
    date: '2024-11-20 16:50',
    produitNom: 'Clous de charpente 5 cm (paquet 5kg)',
    quantite: 10,
    prixUnitaire: 4200,
    totalTTC: 42000,
    modePaiement: 'WAVE',
    vendeur: 'Mamadou Diop',
    clientNom: 'Chantier Hôtel de Ville',
  },
  {
    id: 'v-5',
    referenceTicket: 'TK-2024-1105',
    date: '2024-11-20 14:10',
    produitNom: 'Robinet mitigeur chromé 1/2',
    quantite: 4,
    prixUnitaire: 12500,
    totalTTC: 50000,
    modePaiement: 'ORANGE_MONEY',
    vendeur: 'Mamadou Diop',
    clientNom: 'M. Sagna (Tilène)',
  },
];

export const Ventes: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [ventesList, setVentesList] = useState<VenteRecord[]>(INITIAL_VENTES);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<string>('TOUS');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [selectedProduitId, setSelectedProduitId] = useState('');
  const [quantite, setQuantite] = useState<number>(1);
  const [prixUnitaire, setPrixUnitaire] = useState<number>(0);
  const [modePaiement, setModePaiement] = useState<'WAVE' | 'ORANGE_MONEY' | 'ESPECES'>('WAVE');
  const [clientNom, setClientNom] = useState('');

  const { data: produitsData, isLoading: loadingProduits } = useQuery({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getAll(),
  });
  const produits: Produit[] = produitsData?.data ?? [];

  const handleProductSelect = (id: string) => {
    setSelectedProduitId(id);
    const p = produits.find((prod) => prod.id === id);
    if (p) {
      setPrixUnitaire(p.prixVente || 0);
    }
  };

  const handleCreateVente = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = produits.find((p) => p.id === selectedProduitId);
    if (!prod) {
      toast.error('Veuillez sélectionner un produit');
      return;
    }
    if (quantite <= 0) {
      toast.error('La quantité doit être supérieure à zéro');
      return;
    }

    const total = quantite * (prixUnitaire || prod.prixVente);
    const newVente: VenteRecord = {
      id: `v-${Date.now()}`,
      referenceTicket: `TK-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      produitNom: prod.nom,
      quantite,
      prixUnitaire: prixUnitaire || prod.prixVente,
      totalTTC: total,
      modePaiement,
      vendeur: user?.prenom ? `${user.prenom} ${user.nom}` : 'Aminata Diallo',
      clientNom: clientNom || 'Client Comptoir',
    };

    // Also deduct stock by recording a SORTIE movement
    try {
      mouvementsApi.sortie({
        produitId: prod.id,
        depotId: '1',
        quantite,
        motif: `Vente au comptoir (${newVente.referenceTicket} - ${modePaiement})`,
        referenceDoc: newVente.referenceTicket,
      });
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
    } catch {
      // ignore
    }

    setVentesList([newVente, ...ventesList]);
    toast.success(`Vente enregistrée avec succès ! Reçu: ${newVente.referenceTicket}`);
    setIsModalOpen(false);
    setSelectedProduitId('');
    setQuantite(1);
    setPrixUnitaire(0);
    setClientNom('');
  };

  const totalCA = ventesList.reduce((acc, v) => acc + v.totalTTC, 0);
  const totalWave = ventesList.filter((v) => v.modePaiement === 'WAVE').reduce((acc, v) => acc + v.totalTTC, 0);
  const totalOM = ventesList.filter((v) => v.modePaiement === 'ORANGE_MONEY').reduce((acc, v) => acc + v.totalTTC, 0);
  const totalEspeces = ventesList.filter((v) => v.modePaiement === 'ESPECES').reduce((acc, v) => acc + v.totalTTC, 0);

  const filteredVentes = ventesList.filter((v) => {
    const matchesPay = paymentFilter === 'TOUS' || v.modePaiement === paymentFilter;
    const matchesSearch =
      !searchTerm ||
      v.produitNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.referenceTicket.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.clientNom.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesPay && matchesSearch;
  });

  const columns: Column<VenteRecord>[] = [
    {
      key: 'referenceTicket',
      label: 'N° Ticket',
      render: (row) => (
        <span
          style={{
            fontFamily: 'monospace',
            fontWeight: 700,
            color: '#0f172a',
            background: '#f8fafc',
            padding: '0.2rem 0.5rem',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
          }}
        >
          {row.referenceTicket}
        </span>
      ),
    },
    {
      key: 'date',
      label: 'Date & Heure',
      sortable: true,
      render: (row) => <span style={{ color: '#64748b', fontSize: '0.85rem' }}>{row.date}</span>,
    },
    {
      key: 'produitNom',
      label: 'Article Vendu',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0f172a' }}>{row.produitNom}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Client: {row.clientNom}</div>
        </div>
      ),
    },
    {
      key: 'quantite',
      label: 'Qté',
      render: (row) => <span style={{ fontWeight: 600 }}>{row.quantite} u</span>,
    },
    {
      key: 'totalTTC',
      label: 'Montant Total',
      render: (row) => (
        <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '0.95rem' }}>
          {new Intl.NumberFormat('fr-FR').format(row.totalTTC)} FCFA
        </span>
      ),
    },
    {
      key: 'modePaiement',
      label: 'Paiement',
      render: (row) => {
        const badgeConfig = {
          WAVE: { bg: '#e0f2fe', text: '#0284c7', label: 'Wave Sénégal 📱' },
          ORANGE_MONEY: { bg: '#ffedd5', text: '#ea580c', label: 'Orange Money 🟠' },
          ESPECES: { bg: '#dcfce7', text: '#16a34a', label: 'Espèces 💵' },
        }[row.modePaiement];
        return (
          <span
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: badgeConfig.bg,
              color: badgeConfig.text,
            }}
          >
            {badgeConfig.label}
          </span>
        );
      },
    },
    {
      key: 'vendeur',
      label: 'Caissier / Vendeur',
      render: (row) => (
        <span style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 500 }}>
          👤 {row.vendeur}
        </span>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <PageHeader
        pageName="Ventes au Comptoir & Encaissements"
        badge="Caisse Ziguinchor (Wave / OM)"
        icon="🏷️"
        description="Gestion des transactions au comptoir, encaissements immédiats via Mobile Money (Wave, Orange Money) ou espèces, et tickets de caisse."
      />

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #16a34a' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Chiffre d'Affaires Enregistré</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#16a34a', marginTop: '0.25rem' }}>
            {new Intl.NumberFormat('fr-FR').format(totalCA)} FCFA
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            {ventesList.length} transactions validées
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #0284c7' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Paiements Wave Sénégal</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0284c7', marginTop: '0.25rem' }}>
            {new Intl.NumberFormat('fr-FR').format(totalWave)} FCFA
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Instantané QR Code</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #ea580c' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Paiements Orange Money</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#ea580c', marginTop: '0.25rem' }}>
            {new Intl.NumberFormat('fr-FR').format(totalOM)} FCFA
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Code marchand OM</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #64748b' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Encaissements Espèces</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#334155', marginTop: '0.25rem' }}>
            {new Intl.NumberFormat('fr-FR').format(totalEspeces)} FCFA
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Caisse physique</div>
        </div>
      </div>

      {/* Toolbar */}
      <div
        className="glass-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Rechercher par ticket, client ou produit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ maxWidth: '340px' }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Mode:</span>
            <select
              className="form-select"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="TOUS">Tous les modes</option>
              <option value="WAVE">Wave Sénégal</option>
              <option value="ORANGE_MONEY">Orange Money</option>
              <option value="ESPECES">Espèces</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          onClick={() => setIsModalOpen(true)}
        >
          <span>🏷️</span> Nouvelle Vente Comptoir
        </button>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <DataTable<VenteRecord>
          columns={columns}
          data={filteredVentes}
          loading={loadingProduits}
          emptyMessage="Aucune vente trouvée."
        />
      </div>

      {/* Modal New Sale */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="🏷️ Enregistrer une Vente Comptoir">
        <form onSubmit={handleCreateVente} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Article / Quincaillerie vendu *</label>
            <select
              className="form-select"
              value={selectedProduitId}
              onChange={(e) => handleProductSelect(e.target.value)}
              required
            >
              <option value="">Sélectionner un produit...</option>
              {produits.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom} — Prix: {new Intl.NumberFormat('fr-FR').format(p.prixVente)} FCFA (Stock: {p.stockTotal ?? 0} u)
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Quantité *</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={quantite}
                onChange={(e) => setQuantite(Math.max(1, parseInt(e.target.value) || 1))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Prix Unitaire (FCFA) *</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={prixUnitaire}
                onChange={(e) => setPrixUnitaire(parseInt(e.target.value) || 0)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Mode de Règlement *</label>
              <select
                className="form-select"
                value={modePaiement}
                onChange={(e) => setModePaiement(e.target.value as any)}
                required
              >
                <option value="WAVE">Wave Sénégal (Mobile Money)</option>
                <option value="ORANGE_MONEY">Orange Money (OM Pay)</option>
                <option value="ESPECES">Espèces (Comptoir)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Nom du Client / Chantier</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: Chantier Escale, M. Diallo..."
                value={clientNom}
                onChange={(e) => setClientNom(e.target.value)}
              />
            </div>
          </div>

          {/* Total preview */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontWeight: 600, color: '#475569' }}>Total à payer :</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>
              {new Intl.NumberFormat('fr-FR').format(quantite * prixUnitaire)} FCFA
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              Valider & Émettre le Ticket
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Ventes;
