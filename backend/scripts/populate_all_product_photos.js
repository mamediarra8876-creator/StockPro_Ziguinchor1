const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Helper to create clean, sharp, colorful SVG data-URIs for hardware items
function makeSvg(title, subtitle, icon, bgGradient, accentColor) {
  const safeTitle = (title || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeSubtitle = (subtitle || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgGradient[0]}"/>
      <stop offset="100%" stop-color="${bgGradient[1]}"/>
    </linearGradient>
    <linearGradient id="cardGlow" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${accentColor}" stop-opacity="0"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#0f172a" flood-opacity="0.25"/>
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect x="0" y="0" width="400" height="6" fill="${accentColor}"/>
  <circle cx="200" cy="115" r="54" fill="#ffffff" filter="url(#shadow)"/>
  <circle cx="200" cy="115" r="48" fill="${accentColor}" fill-opacity="0.12"/>
  <text x="200" y="132" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="52" text-anchor="middle">${icon}</text>
  <rect x="24" y="196" width="352" height="64" rx="10" fill="#ffffff" fill-opacity="0.95" filter="url(#shadow)"/>
  <text x="200" y="222" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="700" fill="#0f172a" text-anchor="middle">${safeTitle}</text>
  <text x="200" y="244" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="600" fill="#64748b" text-anchor="middle">${safeSubtitle}</text>
</svg>`;
  const base64 = Buffer.from(svg).toString('base64');
  return `data:image/svg+xml;base64,${base64}`;
}

async function main() {
  console.log('--- ENRICHISSEMENT DES PHOTOS DE TOUS LES PRODUITS ---');

  const photosMapping = [
    {
      match: 'Tuyau PVC',
      icon: '🚰',
      title: 'Tuyau PVC Haute Résistance',
      subtitle: 'Adduction & Assainissement BTP',
      bg: ['#0284c7', '#0369a1'],
      accent: '#38bdf8',
    },
    {
      match: 'Robinet',
      icon: '🚰',
      title: 'Robinet d’Arrêt Laiton Chromé',
      subtitle: 'Robinetterie Étanchéité PN16',
      bg: ['#d97706', '#b45309'],
      accent: '#fbbf24',
    },
    {
      match: 'Vanne',
      icon: '⚙️',
      title: 'Vanne à Sphère Laiton Massif',
      subtitle: 'Quart de Tour Haute Pression PN25',
      bg: ['#b45309', '#78350f'],
      accent: '#f59e0b',
    },
    {
      match: 'Colle PVC',
      icon: '🧴',
      title: 'Colle PVC Pression Soudal',
      subtitle: 'Soudure à Froid avec Pinceau',
      bg: ['#0284c7', '#1e3a8a'],
      accent: '#60a5fa',
    },
    {
      match: 'Téflon',
      icon: '⚪',
      title: 'Ruban Téflon Étanchéité PTFE',
      subtitle: 'Filetage & Raccords Plomberie',
      bg: ['#475569', '#334155'],
      accent: '#94a3b8',
    },
    {
      match: 'Peinture Blanche Seigneurie',
      icon: '🎨',
      title: 'Peinture Pantex 20L Seigneurie',
      subtitle: 'Acrylique Haute Opacité Blanche',
      bg: ['#047857', '#065f46'],
      accent: '#34d399',
    },
    {
      match: 'Peinture Façade',
      icon: '🎨',
      title: 'Peinture Façade Ocre Sahel',
      subtitle: 'Résine Pliolite Anti-UV Climat Sud',
      bg: ['#ea580c', '#c2410c'],
      accent: '#fb923c',
    },
    {
      match: 'Peinture Extérieure',
      icon: '🎨',
      title: 'Peinture Extérieure SOCOPRIM 20L',
      subtitle: 'Imperméabilisation Façades',
      bg: ['#059669', '#047857'],
      accent: '#10b981',
    },
    {
      match: 'Vernis marin',
      icon: '🪵',
      title: 'Vernis Marin Bois Exotiques 5L',
      subtitle: 'Protection Humidité & Sel Marin',
      bg: ['#78350f', '#451a03'],
      accent: '#d97706',
    },
    {
      match: 'Diluant',
      icon: '🛢️',
      title: 'Diluant Cellulosique Standard 5L',
      subtitle: 'Solvant Nettoyage & Peintures',
      bg: ['#475569', '#1e293b'],
      accent: '#94a3b8',
    },
    {
      match: 'Chaux vive',
      icon: '🧱',
      title: 'Chaux Vive Blanche Sac 25kg',
      subtitle: 'Mortiers & Badigeon Traditionnel',
      bg: ['#64748b', '#475569'],
      accent: '#cbd5e1',
    },
    {
      match: 'Plâtre de Paris',
      icon: '🏛️',
      title: 'Plâtre de Paris Fin 40kg',
      subtitle: 'Moulage & Enduit Intérieur Rapide',
      bg: ['#64748b', '#334155'],
      accent: '#e2e8f0',
    },
    {
      match: 'Hydrofuge',
      icon: '💧',
      title: 'Hydrofuge Sika Bidon 5L',
      subtitle: 'Étanchéité Mortiers & Bétons BTP',
      bg: ['#0284c7', '#0369a1'],
      accent: '#38bdf8',
    },
    {
      match: 'Tôle',
      icon: '🏠',
      title: 'Tôle Galvanisée Ondulée',
      subtitle: 'Couverture Toiture Haute Durabilité',
      bg: ['#475569', '#334155'],
      accent: '#94a3b8',
    },
    {
      match: 'Tôles',
      icon: '🏠',
      title: 'Tôle Galvanisée / Bac Alu',
      subtitle: 'Couverture & Toitures Résidentielles',
      bg: ['#1e40af', '#1e3a8a'],
      accent: '#60a5fa',
    },
    {
      match: 'Pointes',
      icon: '📌',
      title: 'Pointes Acier Trempé de Charpente',
      subtitle: 'Fixation Coffrage & Charpente Bois',
      bg: ['#334155', '#1e293b'],
      accent: '#cbd5e1',
    },
    {
      match: 'clous',
      icon: '📌',
      title: 'Sac de Clous Charpente 100mm (5kg)',
      subtitle: 'Pointes Forgées Voliges & Poutres',
      bg: ['#334155', '#0f172a'],
      accent: '#cbd5e1',
    },
    {
      match: 'Fer à béton Ø 6mm',
      icon: '⚙️',
      title: 'Fer à Béton Ø 6mm Lisse',
      subtitle: 'Couronne Acier Confection Étriers',
      bg: ['#374151', '#1f2937'],
      accent: '#9ca3af',
    },
    {
      match: 'Fer à béton Ø 10mm',
      icon: '⚙️',
      title: 'Fer à Béton Ø 10mm FE E500',
      subtitle: 'Acier Nervuré Chaînages & Dalles',
      bg: ['#1f2937', '#111827'],
      accent: '#9ca3af',
    },
    {
      match: 'Fer à béton Ø 14mm',
      icon: '⚙️',
      title: 'Fer à Béton Ø 14mm FE E500',
      subtitle: 'Acier Lourd Semelles & Fondations',
      bg: ['#111827', '#030712'],
      accent: '#9ca3af',
    },
    {
      match: 'Fil de fer recuit pour ligature',
      icon: '🔗',
      title: 'Fil de Fer Recuit Noir (25kg)',
      subtitle: 'Ligature Rapide Fers à Béton',
      bg: ['#374151', '#1f2937'],
      accent: '#d1d5db',
    },
    {
      match: 'Câble armé',
      icon: '⚡',
      title: 'Câble Armé U-1000 R2V 3G2.5',
      subtitle: 'Alimentation Électrique Enterrée 50m',
      bg: ['#1e293b', '#0f172a'],
      accent: '#f59e0b',
    },
    {
      match: 'Disjoncteur',
      icon: '⚡',
      title: 'Disjoncteur Différentiel 32A',
      subtitle: 'Protection Schneider Tableau 30mA',
      bg: ['#047857', '#065f46'],
      accent: '#10b981',
    },
    {
      match: 'Boîte de dérivation',
      icon: '📦',
      title: 'Boîte de Dérivation Étanche IP55',
      subtitle: 'Raccordement Circuits Extérieurs',
      bg: ['#475569', '#334155'],
      accent: '#94a3b8',
    },
    {
      match: 'Pelle',
      icon: '🔨',
      title: 'Pelle de Maçon Ronde BTP',
      subtitle: 'Acier Trempé & Manche Eucalyptus',
      bg: ['#78350f', '#451a03'],
      accent: '#d97706',
    },
    {
      match: 'Truelle',
      icon: '🔨',
      title: 'Truelle Italienne Ronde Inox',
      subtitle: 'Lame Inoxydable Poignée Bi-Matière',
      bg: ['#1e3a8a', '#172554'],
      accent: '#38bdf8',
    },
    {
      match: 'Masse',
      icon: '🔨',
      title: 'Masse Forgée 4kg Manche Fibre',
      subtitle: 'Démolition & Terrassement BTP',
      bg: ['#1f2937', '#111827'],
      accent: '#ef4444',
    },
    {
      match: 'Disque à tronçonner',
      icon: '⚙️',
      title: 'Disque Tronçonnage Bosch Ø 230mm',
      subtitle: 'Découpe Rapide Aciers & Fers à Béton',
      bg: ['#1e293b', '#0f172a'],
      accent: '#ef4444',
    },
  ];

  const produits = await prisma.produit.findMany();
  let misAJour = 0;

  for (const prod of produits) {
    // Si le produit n'a pas encore de photo ou si c'est NULL
    if (!prod.photo || prod.photo.startsWith('data:image/svg+xml')) {
      // Trouver la correspondance
      let matched = photosMapping.find((m) => prod.nom.toLowerCase().includes(m.match.toLowerCase()));
      if (!matched) {
        matched = {
          icon: '📦',
          title: prod.nom.slice(0, 32),
          subtitle: 'Matériau Quincaillerie Ziguinchor',
          bg: ['#0f172a', '#1e293b'],
          accent: '#10b981',
        };
      }

      const svgDataUrl = makeSvg(matched.title, matched.subtitle, matched.icon, matched.bg, matched.accent);
      await prisma.produit.update({
        where: { id: prod.id },
        data: { photo: svgDataUrl },
      });
      misAJour++;
      console.log(`✅ Photo ajoutée pour : ${prod.nom}`);
    } else {
      console.log(`ℹ️ Produit possède déjà une photo : ${prod.nom}`);
    }
  }

  console.log(`--- FINI : ${misAJour} produits équipés d'une photo haute définition ! ---`);
}

main()
  .catch((e) => {
    console.error('Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
