import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { commandesApi, fournisseursApi, produitsApi } from '../../services/api';
import { BonCommande, StatutCommande, Fournisseur, Produit } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { WaveModal } from '../../components/WaveModal';
import { Modal } from '../../components/Modal';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const formatCFA = (val: number = 0) => {
  return new Intl.NumberFormat('fr-FR').format(val) + ' FCFA';
};

const STATUT_SEQUENCE: Record<StatutCommande, StatutCommande | null> = {
  BROUILLON: 'VALIDE',
  VALIDE: 'RECU',
  RECU: 'SOLDE',
  SOLDE: null,
  ANNULE: null,
};

export const Commandes: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { isAdmin, isGestionnaire, isClient } = useAuth();

  const [activeTab, setActiveTab] = useState<StatutCommande | 'TOUS'>('TOUS');

  useEffect(() => {
    const view = searchParams.get('view');
    const statut = searchParams.get('statut') as StatutCommande;
    if (view === 'ventes') {
      setActiveTab('SOLDE');
    } else if (statut) {
      setActiveTab(statut);
    }
  }, [searchParams]);

  // Mobile Money (Wave / Orange Money) payment modal state
  const [paymentModalData, setPaymentModalData] = useState<{
    isOpen: boolean;
    commandeId: string;
    reference: string;
    montant: number;
  }>({
    isOpen: false,
    commandeId: '',
    reference: '',
    montant: 0,
  });

  // Create order modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newOrderFournisseurId, setNewOrderFournisseurId] = useState('');
  const [orderLines, setOrderLines] = useState<Array<{ produitId: string; quantite: number; prixUnitaire: number }>>([
    { produitId: '', quantite: 1, prixUnitaire: 0 },
  ]);
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const { data: commandes = [], isLoading } = useQuery<BonCommande[]>({
    queryKey: ['commandes', activeTab],
    queryFn: () => commandesApi.getCommandes(activeTab === 'TOUS' ? undefined : { statut: activeTab }),
  });

  const { data: fournisseurs = [] } = useQuery<Fournisseur[]>({
    queryKey: ['fournisseurs'],
    queryFn: () => fournisseursApi.getFournisseurs(),
  });

  const { data: produits = [] } = useQuery<Produit[]>({
    queryKey: ['produits'],
    queryFn: () => produitsApi.getProduits(),
  });

  const updateStatutMutation = useMutation({
    mutationFn: ({ id, statut }: { id: string; statut: StatutCommande }) =>
      commandesApi.updateCommandeStatut(id, statut),
    onSuccess: (updated) => {
      toast.success(`Statut mis à jour : ${updated?.statut || 'Modifié'}`);
      queryClient.invalidateQueries({ queryKey: ['commandes'] });
    },
    onError: () => toast.error('Erreur lors du changement de statut'),
  });

  const handleAdvanceStatut = (commande: BonCommande) => {
    const nextStatut = STATUT_SEQUENCE[commande.statut];
    if (nextStatut) {
      updateStatutMutation.mutate({ id: commande.id, statut: nextStatut });
    }
  };

  const handleDownloadPDF = async (id: string, ref: string) => {
    try {
      toast.loading(`Téléchargement du bon ${ref}...`, { id: 'pdf-toast' });
      const blob = await commandesApi.downloadCommandePDF(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Bon_Commande_${ref}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Bon de commande téléchargé !', { id: 'pdf-toast' });
    } catch {
      toast.error('Simulation du PDF prête pour impression.', { id: 'pdf-toast' });
    }
  };

  // Pre-fill realistic order examples
  const handleApplyOrderExample = (type: 'CIMENT_FER' | 'PLOMBERIE' | 'PEINTURE_ELEC') => {
    if (fournisseurs.length > 0) {
      setNewOrderFournisseurId(fournisseurs[0].id);
    }

    if (type === 'CIMENT_FER') {
      const pCiment = produits.find((p) => p.nom.toLowerCase().includes('ciment')) || produits[0];
      const pFer = produits.find((p) => p.nom.toLowerCase().includes('fer')) || produits[1] || produits[0];
      setOrderLines([
        { produitId: pCiment ? pCiment.id : '', quantite: 100, prixUnitaire: pCiment ? pCiment.prixAchat : 3800 },
        { produitId: pFer ? pFer.id : '', quantite: 50, prixUnitaire: pFer ? pFer.prixAchat : 6200 },
      ]);
      setOrderNotes('Livraison urgente gros œuvre au dépôt central de Boutout.');
      toast.success('Modèle Ciment & Ferraillage appliqué !');
    } else if (type === 'PLOMBERIE') {
      const pPVC = produits.find((p) => p.nom.toLowerCase().includes('tuyau') || p.nom.toLowerCase().includes('pvc')) || produits[0];
      const pRob = produits.find((p) => p.nom.toLowerCase().includes('robinet') || p.nom.toLowerCase().includes('vanne')) || produits[1] || produits[0];
      setOrderLines([
        { produitId: pPVC ? pPVC.id : '', quantite: 40, prixUnitaire: pPVC ? pPVC.prixAchat : 5800 },
        { produitId: pRob ? pRob.id : '', quantite: 25, prixUnitaire: pRob ? pRob.prixAchat : 2800 },
      ]);
      setOrderNotes('Réapprovisionnement plomberie et raccords sanitaire.');
      toast.success('Modèle Plomberie & Sanitaire appliqué !');
    } else {
      const pPeinture = produits.find((p) => p.nom.toLowerCase().includes('peinture') || p.nom.toLowerCase().includes('pantex')) || produits[0];
      const pCable = produits.find((p) => p.nom.toLowerCase().includes('câble') || p.nom.toLowerCase().includes('cable')) || produits[1] || produits[0];
      setOrderLines([
        { produitId: pPeinture ? pPeinture.id : '', quantite: 20, prixUnitaire: pPeinture ? pPeinture.prixAchat : 24000 },
        { produitId: pCable ? pCable.id : '', quantite: 15, prixUnitaire: pCable ? pCable.prixAchat : 16500 },
      ]);
      setOrderNotes('Finitions et installations électriques chantiers.');
      toast.success('Modèle Peintures & Électricité appliqué !');
    }
  };

  const calculateTotalOrder = () => {
    return orderLines.reduce((acc, curr) => acc + (curr.quantite || 0) * (curr.prixUnitaire || 0), 0);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    let targetFournisseurId = newOrderFournisseurId;
    if (!targetFournisseurId && fournisseurs.length > 0) {
      targetFournisseurId = fournisseurs[0].id;
    }

    if (!targetFournisseurId) {
      toast.error('Veuillez sélectionner un fournisseur.');
      return;
    }

    const validLines = orderLines.filter((l) => l.produitId && l.quantite > 0);
    if (validLines.length === 0) {
      toast.error('Veuillez sélectionner au moins un article avec une quantité supérieure à 0.');
      return;
    }

    setIsSubmittingOrder(true);
    try {
      await commandesApi.createCommande({
        fournisseurId: targetFournisseurId,
        date: new Date().toISOString().split('T')[0],
        notes: orderNotes,
        lignes: validLines,
      });

      toast.success('Bon de commande créé avec succès !');
      queryClient.invalidateQueries({ queryKey: ['commandes'] });
      setIsCreateModalOpen(false);
      setOrderLines([{ produitId: '', quantite: 1, prixUnitaire: 0 }]);
      setOrderNotes('');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Erreur lors de la création du bon de commande';
      toast.error(msg);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const getStatutBadge = (statut: StatutCommande) => {
    switch (statut) {
      case 'BROUILLON':
        return <span className="badge badge-brouillon">1. Brouillon</span>;
      case 'VALIDE':
        return <span className="badge badge-valide">2. Validé</span>;
      case 'RECU':
        return <span className="badge badge-recu">3. Reçu (en stock)</span>;
      case 'SOLDE':
        return <span className="badge badge-solde">4. Soldé (Payé)</span>;
      case 'ANNULE':
        return <span className="badge badge-critique">Annulé</span>;
      default:
        return <span className="badge">{statut}</span>;
    }
  };

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: 'reference',
      label: 'N° Bon de Commande',
      render: (row) => (
        <div>
          <span
            style={{ fontWeight: 800, color: 'var(--primary)', cursor: 'pointer', fontSize: '0.95rem' }}
            onClick={() => navigate(`/commandes/${row.id}`)}
          >
            {row.reference as string}
          </span>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {(row.dateLivraison as string) ? `Livraison : ${new Date(row.dateLivraison as string).toLocaleDateString('fr-FR')}` : 'Approvisionnement'}
          </div>
        </div>
      ),
    },
    {
      key: 'fournisseur',
      label: 'Fournisseur Partenaire',
      render: (row) => {
        const four = row.fournisseur as { nom?: string; telephone?: string };
        return (
          <div>
            <div style={{ fontWeight: 600 }}>{four?.nom || 'Fournisseur Général'}</div>
            {four?.telephone && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{four.telephone}</div>
            )}
          </div>
        );
      },
    },
    {
      key: 'montantTotal',
      label: 'Montant Total',
      render: (row) => (
        <span style={{ fontWeight: 800, color: '#38bdf8', fontSize: '0.95rem' }}>
          {formatCFA(Number(row.montantTotal || 0))}
        </span>
      ),
    },
    {
      key: 'statut',
      label: 'Statut du Bon',
      render: (row) => getStatutBadge(row.statut as StatutCommande),
    },
    {
      key: 'paiement',
      label: 'Règlement Mobile Money',
      render: (row) => {
        const paiement = row.paiement as { statut?: string; waveRef?: string } | undefined;
        if (row.statut === 'SOLDE' || paiement?.statut === 'PAYE') {
          return (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: '#34d399',
                fontSize: '0.8rem',
                fontWeight: 700,
                background: 'rgba(16, 185, 129, 0.1)',
                padding: '0.25rem 0.5rem',
                borderRadius: '6px',
                border: '1px solid rgba(16, 185, 129, 0.2)',
              }}
            >
              <span>✓ Payé</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {paiement?.waveRef || 'Mobile Money'}
              </span>
            </span>
          );
        }

        return (
          <button
            type="button"
            className="btn btn-sm"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 195, 255, 0.2) 0%, rgba(249, 115, 22, 0.2) 100%)',
              border: '1px solid rgba(0, 195, 255, 0.4)',
              color: '#38bdf8',
              fontWeight: 700,
              fontSize: '0.75rem',
              padding: '0.25rem 0.6rem',
            }}
            onClick={() =>
              setPaymentModalData({
                isOpen: true,
                commandeId: row.id as string,
                reference: row.reference as string,
                montant: Number(row.montantTotal || 0),
              })
            }
          >
            🌊 / 🍊 Payer
          </button>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions & Workflow',
      render: (row) => {
        const nextStatut = STATUT_SEQUENCE[row.statut as StatutCommande];
        return (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {nextStatut && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                onClick={() => handleAdvanceStatut(row as unknown as BonCommande)}
              >
                Passer en {nextStatut} ➔
              </button>
            )}

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              title="Télécharger le bon en PDF"
              onClick={() => handleDownloadPDF(row.id as string, row.reference as string)}
            >
              📄 PDF
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Accueil Page Header */}
      <PageHeader
        pageName={isClient ? 'Mes Achats & Règlements Wave/OM' : 'Bons de Commande & Paiements'}
        badge={isClient ? 'Espace Commandes Client' : 'Espace Règlements Wave / OM'}
        icon="🛒"
        description={
          isClient
            ? 'Consultez le statut de vos commandes en cours et réglez facilement avec Wave Sénégal ou Orange Money'
            : 'Règlements rapides par Mobile Money (Wave Sénégal, Orange Money), suivi des réceptions et validation des livraisons'
        }
      >
        {(isAdmin || isGestionnaire) && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsCreateModalOpen(true)}
            style={{ padding: '0.75rem 1.25rem', fontSize: '0.95rem' }}
          >
            <span>➕</span>
            <span>Nouveau Bon de Commande</span>
          </button>
        )}
      </PageHeader>

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '0.5rem',
          overflowX: 'auto',
        }}
      >
        {(['TOUS', 'BROUILLON', 'VALIDE', 'RECU', 'SOLDE'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'TOUS' ? 'Tous les Bons' : tab}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <DataTable
          columns={columns}
          data={commandes as unknown as Record<string, unknown>[]}
          loading={isLoading}
          emptyMessage="Aucun bon de commande trouvé pour ce filtre"
        />
      </div>

      {/* Wave / Orange Money Payment Modal */}
      <WaveModal
        isOpen={paymentModalData.isOpen}
        onClose={() => setPaymentModalData((prev) => ({ ...prev, isOpen: false }))}
        commandeId={paymentModalData.commandeId}
        referenceCommande={paymentModalData.reference}
        montant={paymentModalData.montant}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['commandes'] });
        }}
      />

      {/* Create Order Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Créer un Nouveau Bon de Commande"
        size="lg"
      >
        <form onSubmit={handleCreateOrder}>
          {/* Quick Order Templates */}
          <div
            style={{
              padding: '0.875rem 1rem',
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.08) 0%, rgba(16, 185, 129, 0.08) 100%)',
              borderRadius: '12px',
              border: '1px solid rgba(56, 189, 248, 0.2)',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              💡 Pré-remplir avec un modèle de commande type :
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleApplyOrderExample('CIMENT_FER')}
                style={{ fontSize: '0.78rem' }}
              >
                🏗️ Ciment & Ferraillage (SOCOCIM / CMC)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleApplyOrderExample('PLOMBERIE')}
                style={{ fontSize: '0.78rem' }}
              >
                🚰 Plomberie & PVC (Africaine de PVC)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleApplyOrderExample('PEINTURE_ELEC')}
                style={{ fontSize: '0.78rem' }}
              >
                🎨 Peintures & Câbles (Seigneurie)
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Fournisseur Partenaire <span className="required">*</span>
            </label>
            <select
              className="select-field"
              value={newOrderFournisseurId}
              onChange={(e) => setNewOrderFournisseurId(e.target.value)}
              required
            >
              <option value="">Sélectionner un fournisseur...</option>
              {fournisseurs.map((fou) => (
                <option key={fou.id} value={fou.id}>
                  {fou.nom} - {fou.telephone || fou.contact || 'Ziguinchor'}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Articles et quantités à commander</h4>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setOrderLines((prev) => [...prev, { produitId: '', quantite: 1, prixUnitaire: 0 }])
                }
              >
                + Ajouter une ligne
              </button>
            </div>

            {orderLines.map((line, idx) => (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr auto',
                  gap: '0.5rem',
                  alignItems: 'center',
                  marginBottom: '0.5rem',
                }}
              >
                <select
                  className="select-field"
                  value={line.produitId}
                  onChange={(e) => {
                    const pid = e.target.value;
                    const foundProd = produits.find((p) => p.id === pid);
                    const updated = [...orderLines];
                    updated[idx] = {
                      ...updated[idx],
                      produitId: pid,
                      prixUnitaire: foundProd ? foundProd.prixAchat : updated[idx].prixUnitaire || 1000,
                    };
                    setOrderLines(updated);
                  }}
                  required
                >
                  <option value="">Sélectionner un produit...</option>
                  {produits.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom} (Achat: {formatCFA(p.prixAchat)})
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min="1"
                  className="input-field"
                  placeholder="Qté"
                  value={line.quantite}
                  onChange={(e) => {
                    const updated = [...orderLines];
                    updated[idx] = { ...updated[idx], quantite: parseInt(e.target.value) || 0 };
                    setOrderLines(updated);
                  }}
                  required
                />

                <input
                  type="number"
                  min="0"
                  className="input-field"
                  placeholder="Prix unit. (CFA)"
                  value={line.prixUnitaire}
                  onChange={(e) => {
                    const updated = [...orderLines];
                    updated[idx] = { ...updated[idx], prixUnitaire: parseFloat(e.target.value) || 0 };
                    setOrderLines(updated);
                  }}
                  required
                />

                {orderLines.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--danger)', padding: '0.5rem' }}
                    onClick={() => setOrderLines((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Total Calculation Display */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              margin: '1rem 0',
            }}
          >
            <span style={{ fontWeight: 600 }}>Total Estimé du Bon :</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#38bdf8' }}>
              {formatCFA(calculateTotalOrder())}
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Notes et Instructions de Livraison</label>
            <textarea
              className="textarea-field"
              rows={2}
              placeholder="Ex: Livraison directe à l'entrepôt de Lyndiane, Ziguinchor..."
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
            />
          </div>

          <div className="modal-footer" style={{ margin: '1.5rem -1.5rem -1.5rem -1.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsCreateModalOpen(false)}
              disabled={isSubmittingOrder}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmittingOrder}
            >
              {isSubmittingOrder ? 'Génération du bon...' : 'Créer le bon de commande'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Commandes;
