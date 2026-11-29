const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- ENRICHISSEMENT DU CATALOGUE QUINCAILLERIE ZIGUINCHOR ---');

  // Récupérer les dépôts
  const escale = await prisma.depot.findFirst({ where: { nom: { contains: 'Escale' } } });
  const boutout = await prisma.depot.findFirst({ where: { nom: { contains: 'Boutout' } } });
  const tilene = await prisma.depot.findFirst({ where: { nom: { contains: 'Tilène' } } });

  // Récupérer les fournisseurs
  const sococim = await prisma.fournisseur.findFirst({ where: { nom: { contains: 'SOCOCIM' } } });
  const dangote = await prisma.fournisseur.findFirst({ where: { nom: { contains: 'Dangote' } } });
  const cmc = await prisma.fournisseur.findFirst({ where: { nom: { contains: 'CMC' } } });
  const seigneurie = await prisma.fournisseur.findFirst({ where: { nom: { contains: 'Seigneurie' } } });
  const pvcSupplier = await prisma.fournisseur.findFirst({ where: { nom: { contains: 'PVC' } } });

  // Récupérer les familles
  const fGrosOeuvre = await prisma.famille.findFirst({ where: { nom: { contains: 'Construction' } } });
  const fElectricite = await prisma.famille.findFirst({ where: { nom: { contains: 'Électricité' } } });
  const fPlomberie = await prisma.famille.findFirst({ where: { nom: { contains: 'Plomberie' } } });
  const fPeinture = await prisma.famille.findFirst({ where: { nom: { contains: 'Peinture' } } });
  const fOutillage = await prisma.famille.findFirst({ where: { nom: { contains: 'Outillage' } } });

  const nouveauxProduits = [
    // 1. Gros Œuvre & Ciment
    {
      nom: 'Chaux vive blanche en sac 25kg',
      description: 'Chaux grasse calcique pour mortiers traditionnels, badigeon et assainissement',
      codeBarres: '6041001000035',
      prixAchat: 2800,
      prixVente: 3500,
      stockMin: 15,
      familleId: fGrosOeuvre?.id,
      fournisseurId: sococim?.id,
      stocks: { escale: 25, boutout: 80, tilene: 20 },
    },
    {
      nom: 'Plâtre de Paris fin en sac 40kg',
      description: 'Plâtre de moulage et d’enduit intérieur à prise rapide et haute blancheur',
      codeBarres: '6041001000042',
      prixAchat: 3200,
      prixVente: 4200,
      stockMin: 10,
      familleId: fGrosOeuvre?.id,
      fournisseurId: sococim?.id,
      stocks: { escale: 20, boutout: 60, tilene: 15 },
    },
    {
      nom: 'Hydrofuge de masse Sika Bidon 5L',
      description: 'Adjuvant liquide d’étanchéité pour bétons et mortiers soumis aux fortes pluies',
      codeBarres: '6041001000059',
      prixAchat: 11500,
      prixVente: 15000,
      stockMin: 8,
      familleId: fGrosOeuvre?.id,
      fournisseurId: dangote?.id,
      stocks: { escale: 12, boutout: 30, tilene: 8 },
    },

    // 2. Ferraillage & Aciers
    {
      nom: 'Fer à béton Ø 6mm lisse (Couronne 100m)',
      description: 'Fil d’acier lisse doux pour confection des étriers et cadres de poteaux',
      codeBarres: '6042001000022',
      prixAchat: 12000,
      prixVente: 15500,
      stockMin: 10,
      familleId: fGrosOeuvre?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 15, boutout: 40, tilene: 10 },
    },
    {
      nom: 'Fer à béton Ø 10mm FE E500 (Barre 12m)',
      description: 'Acier nervuré haute adhérence pour chaînages et armatures dalles',
      codeBarres: '6042001000039',
      prixAchat: 4400,
      prixVente: 5400,
      stockMin: 35,
      familleId: fGrosOeuvre?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 45, boutout: 180, tilene: 30 },
    },
    {
      nom: 'Fer à béton Ø 14mm FE E500 (Barre 12m)',
      description: 'Acier lourd pour semelles de fondation, longrines et ponts',
      codeBarres: '6042001000046',
      prixAchat: 8800,
      prixVente: 10500,
      stockMin: 20,
      familleId: fGrosOeuvre?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 25, boutout: 110, tilene: 15 },
    },
    {
      nom: 'Fil de fer recuit pour ligature (Rouleau 25kg)',
      description: 'Fil recuit souple noir 1.2mm pour ligaturer les fers à béton sur chantier',
      codeBarres: '6042001000053',
      prixAchat: 14500,
      prixVente: 18500,
      stockMin: 6,
      familleId: fGrosOeuvre?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 10, boutout: 35, tilene: 8 },
    },

    // 3. Toiture & Couverture
    {
      nom: 'Tôles ondulées galvanisées 2.00m (0.25mm)',
      description: 'Feuille d’acier ondulée zinguée anticorrosion pour couverture toiture Casamance',
      codeBarres: '6047001000014',
      prixAchat: 3800,
      prixVente: 4800,
      stockMin: 30,
      familleId: fGrosOeuvre?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 50, boutout: 250, tilene: 40 },
    },
    {
      nom: 'Tôles bac alu prélaqué Bleu 3.00m',
      description: 'Tôle bac nervurée industrielle thermolaquée haute résistance aux intempéries',
      codeBarres: '6047001000021',
      prixAchat: 9500,
      prixVente: 12500,
      stockMin: 15,
      familleId: fGrosOeuvre?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 20, boutout: 90, tilene: 15 },
    },
    {
      nom: 'Pointes à tôle avec rondelle étanche (Paquet 100 pcs)',
      description: 'Clous torsadés zingués avec rondelle d’étanchéité néoprène anti-infiltration',
      codeBarres: '6047001000038',
      prixAchat: 1800,
      prixVente: 2500,
      stockMin: 20,
      familleId: fOutillage?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 35, boutout: 70, tilene: 25 },
    },

    // 4. Plomberie & Robinetterie
    {
      nom: 'Tuyau PVC Évacuation Ø 40 mm (Barre 4m)',
      description: 'Tube PVC rigide gris pour vidange lavabos, éviers et siphons sanitaires',
      codeBarres: '6044001000033',
      prixAchat: 1600,
      prixVente: 2200,
      stockMin: 25,
      familleId: fPlomberie?.id,
      fournisseurId: pvcSupplier?.id,
      stocks: { escale: 40, boutout: 120, tilene: 30 },
    },
    {
      nom: 'Vanne d’arrêt à sphère laiton 3/4" FF',
      description: 'Vanne papillon quart de tour laiton massif haute pression PN25',
      codeBarres: '6044001000040',
      prixAchat: 3200,
      prixVente: 4500,
      stockMin: 12,
      familleId: fPlomberie?.id,
      fournisseurId: pvcSupplier?.id,
      stocks: { escale: 22, boutout: 45, tilene: 18 },
    },
    {
      nom: 'Colle PVC Pression Soudal Pot 250ml avec pinceau',
      description: 'Colle thixotrope soudure à froid pour raccords et tubes PVC pression',
      codeBarres: '6044001000057',
      prixAchat: 1800,
      prixVente: 2600,
      stockMin: 15,
      familleId: fPlomberie?.id,
      fournisseurId: pvcSupplier?.id,
      stocks: { escale: 28, boutout: 50, tilene: 20 },
    },
    {
      nom: 'Rouleau Téflon étanchéité filetage 19mm x 15m',
      description: 'Ruban PTFE pour étanchéité immédiate raccords filetés plomberie',
      codeBarres: '6044001000064',
      prixAchat: 350,
      prixVente: 600,
      stockMin: 50,
      familleId: fPlomberie?.id,
      fournisseurId: pvcSupplier?.id,
      stocks: { escale: 80, boutout: 150, tilene: 60 },
    },

    // 5. Électricité & Câblage
    {
      nom: 'Câble armé U-1000 R2V 3G2.5 mm² (50m)',
      description: 'Câble d’alimentation enterré résistant aux chocs et à l’humidité',
      codeBarres: '6043001000036',
      prixAchat: 28000,
      prixVente: 36000,
      stockMin: 6,
      familleId: fElectricite?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 8, boutout: 25, tilene: 6 },
    },
    {
      nom: 'Disjoncteur différentiel Schneider 32A 30mA',
      description: 'Protection personnes et matériels contre surcharges et courts-circuits',
      codeBarres: '6043001000043',
      prixAchat: 8500,
      prixVente: 11500,
      stockMin: 8,
      familleId: fElectricite?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 14, boutout: 30, tilene: 10 },
    },
    {
      nom: 'Boîte de dérivation étanche IP55 (100x100mm)',
      description: 'Boîtier extérieur plastique étanche avec embouts passe-câbles souples',
      codeBarres: '6043001000050',
      prixAchat: 1200,
      prixVente: 1800,
      stockMin: 20,
      familleId: fElectricite?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 30, boutout: 70, tilene: 25 },
    },

    // 6. Peinture & Finitions
    {
      nom: 'Peinture Façade Ocre Sahel Seigneurie 15L',
      description: 'Peinture extérieure résine pliolite anti-fissures et haute résistance UV',
      codeBarres: '6046001000020',
      prixAchat: 26000,
      prixVente: 32500,
      stockMin: 8,
      familleId: fPeinture?.id,
      fournisseurId: seigneurie?.id,
      stocks: { escale: 12, boutout: 35, tilene: 10 },
    },
    {
      nom: 'Vernis marin brillant pour bois exotiques 5L',
      description: 'Vernis polyuréthane haute protection humidité et sel marin',
      codeBarres: '6046001000037',
      prixAchat: 13000,
      prixVente: 17500,
      stockMin: 6,
      familleId: fPeinture?.id,
      fournisseurId: seigneurie?.id,
      stocks: { escale: 10, boutout: 22, tilene: 8 },
    },
    {
      nom: 'Diluant cellulosique standard Bidon 5L',
      description: 'Solvant pour nettoyage pistolets et dilution peintures glycérophtaliques',
      codeBarres: '6046001000044',
      prixAchat: 6500,
      prixVente: 8500,
      stockMin: 10,
      familleId: fPeinture?.id,
      fournisseurId: seigneurie?.id,
      stocks: { escale: 15, boutout: 40, tilene: 12 },
    },

    // 7. Outillage & Fixation
    {
      nom: 'Pelle de maçon ronde avec manche bois eucalyptus',
      description: 'Pelle emboutie acier trempé extra-robuste pour mélange béton et gravier',
      codeBarres: '6045001000047',
      prixAchat: 4200,
      prixVente: 5800,
      stockMin: 15,
      familleId: fOutillage?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 25, boutout: 60, tilene: 20 },
    },
    {
      nom: 'Truelle italienne inox ronde 200mm',
      description: 'Truelle de plâtrier et maçon avec poignée ergonomique bi-matière',
      codeBarres: '6045001000054',
      prixAchat: 2400,
      prixVente: 3400,
      stockMin: 12,
      familleId: fOutillage?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 20, boutout: 45, tilene: 15 },
    },
    {
      nom: 'Masse forgée 4kg avec manche fibre tri-matière',
      description: 'Masse lourde pour démolition, enfoncement pieux et travaux de terrassement',
      codeBarres: '6045001000061',
      prixAchat: 7500,
      prixVente: 10500,
      stockMin: 6,
      familleId: fOutillage?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 8, boutout: 20, tilene: 6 },
    },
    {
      nom: 'Boîte de pointes acier ordinaires 70mm (Carton 5kg)',
      description: 'Clous de charpente et coffrage en acier poli tige striée',
      codeBarres: '6045001000078',
      prixAchat: 4800,
      prixVente: 6500,
      stockMin: 15,
      familleId: fOutillage?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 30, boutout: 85, tilene: 25 },
    },
    {
      nom: 'Disque à tronçonner métaux Ø 230mm x 2.0mm Bosch',
      description: 'Disque à ébarber et tronçonner aciers, profilés et fers à béton',
      codeBarres: '6045001000085',
      prixAchat: 1200,
      prixVente: 1800,
      stockMin: 30,
      familleId: fOutillage?.id,
      fournisseurId: cmc?.id,
      stocks: { escale: 50, boutout: 140, tilene: 40 },
    },
  ];

  let ajoutes = 0;
  for (const item of nouveauxProduits) {
    const { stocks, ...dataProduit } = item;
    const existing = await prisma.produit.findUnique({
      where: { codeBarres: dataProduit.codeBarres },
    });

    let prodId;
    if (existing) {
      await prisma.produit.update({
        where: { id: existing.id },
        data: dataProduit,
      });
      prodId = existing.id;
    } else {
      const created = await prisma.produit.create({
        data: dataProduit,
      });
      prodId = created.id;
      ajoutes++;
    }

    // Mettre à jour les stocks dans les dépôts
    if (escale) {
      await prisma.stockDepot.upsert({
        where: { produitId_depotId: { produitId: prodId, depotId: escale.id } },
        update: { quantite: stocks.escale },
        create: { produitId: prodId, depotId: escale.id, quantite: stocks.escale },
      });
    }
    if (boutout) {
      await prisma.stockDepot.upsert({
        where: { produitId_depotId: { produitId: prodId, depotId: boutout.id } },
        update: { quantite: stocks.boutout },
        create: { produitId: prodId, depotId: boutout.id, quantite: stocks.boutout },
      });
    }
    if (tilene) {
      await prisma.stockDepot.upsert({
        where: { produitId_depotId: { produitId: prodId, depotId: tilene.id } },
        update: { quantite: stocks.tilene },
        create: { produitId: prodId, depotId: tilene.id, quantite: stocks.tilene },
      });
    }
  }

  const total = await prisma.produit.count();
  console.log(`✅ ${ajoutes} nouveaux produits ajoutés.`);
  console.log(`📦 Nombre total de produits quincaillerie au catalogue : ${total}`);
}

main()
  .catch((e) => {
    console.error('Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
