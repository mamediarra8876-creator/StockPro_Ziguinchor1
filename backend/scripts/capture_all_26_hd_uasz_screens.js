const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

if (!fs.existsSync(CAPTURES_DIR)) fs.mkdirSync(CAPTURES_DIR, { recursive: true });

// Viewport 1280x800 + Retina 2x (--force-device-scale-factor=2 => 2560x1600 px)
// Garantit des écritures grandes, nettes et ultra-lisibles une fois intégrées pleine largeur dans Word !
const screens = [
  { file: 'uasz_hd_01_login.png', w: 1280, h: 800, url: 'http://localhost:5173/login' },
  { file: 'uasz_hd_02_admin_dashboard.png', w: 1280, h: 800, url: 'http://localhost:5173/dashboard?demoRole=ADMIN' },
  { file: 'uasz_hd_03_admin_produits.png', w: 1280, h: 800, url: 'http://localhost:5173/produits?demoRole=ADMIN' },
  { file: 'uasz_hd_04_centre_alertes.png', w: 1280, h: 800, url: 'http://localhost:5173/alertes?demoRole=ADMIN' },
  { file: 'uasz_hd_05_vendeur_dashboard.png', w: 1280, h: 800, url: 'http://localhost:5173/dashboard?demoRole=VENDEUR' },
  { file: 'uasz_hd_06_vendeur_produits.png', w: 1280, h: 800, url: 'http://localhost:5173/produits?demoRole=VENDEUR' },
  { file: 'uasz_hd_07_vendeur_modal_ajout.png', w: 1280, h: 800, url: 'http://localhost:5173/produits?demoRole=VENDEUR&nouveau=true' },
  { file: 'uasz_hd_08_vendeur_ventes.png', w: 1280, h: 800, url: 'http://localhost:5173/ventes?demoRole=VENDEUR' },
  { file: 'uasz_hd_09_gestionnaire_dashboard.png', w: 1280, h: 800, url: 'http://localhost:5173/dashboard?demoRole=GESTIONNAIRE' },
  { file: 'uasz_hd_10_stock_depots.png', w: 1280, h: 800, url: 'http://localhost:5173/stock?demoRole=GESTIONNAIRE' },
  { file: 'uasz_hd_11_mouvements.png', w: 1280, h: 800, url: 'http://localhost:5173/mouvements?demoRole=GESTIONNAIRE' },
  { file: 'uasz_hd_12_transferts.png', w: 1280, h: 800, url: 'http://localhost:5173/transferts?demoRole=GESTIONNAIRE' },
  { file: 'uasz_hd_13_depots.png', w: 1280, h: 800, url: 'http://localhost:5173/depots?demoRole=GESTIONNAIRE' },
  { file: 'uasz_hd_14_categories.png', w: 1280, h: 800, url: 'http://localhost:5173/categories?demoRole=GESTIONNAIRE' },
  { file: 'uasz_hd_15_fournisseurs_annuaire.png', w: 1280, h: 800, url: 'http://localhost:5173/fournisseurs?demoRole=ADMIN' },
  { file: 'uasz_hd_16_commandes_dashboard.png', w: 1280, h: 800, url: 'http://localhost:5173/dashboard?demoRole=GESTIONNAIRE_COMMANDES' },
  { file: 'uasz_hd_17_bons_commande.png', w: 1280, h: 800, url: 'http://localhost:5173/commandes?demoRole=ADMIN' },
  { file: 'uasz_hd_18_fournisseur_portail.png', w: 1280, h: 800, url: 'http://localhost:5173/dashboard?demoRole=FOURNISSEUR' },
  { file: 'uasz_hd_19_client_dashboard.png', w: 1280, h: 800, url: 'http://localhost:5173/dashboard?demoRole=USER' },
  { file: 'uasz_hd_20_client_catalogue.png', w: 1280, h: 800, url: 'http://localhost:5173/produits?demoRole=USER' },
  { file: 'uasz_hd_21_avis_litiges.png', w: 1280, h: 800, url: 'http://localhost:5173/litiges-avis?demoRole=ADMIN' },
  { file: 'uasz_hd_22_rapports.png', w: 1280, h: 800, url: 'http://localhost:5173/rapports?demoRole=ADMIN' },
  { file: 'uasz_hd_23_utilisateurs.png', w: 1280, h: 800, url: 'http://localhost:5173/utilisateurs?demoRole=ADMIN' },
  { file: 'uasz_hd_24_parametres.png', w: 1280, h: 800, url: 'http://localhost:5173/parametres?demoRole=ADMIN' },
  { file: 'uasz_hd_25_responsive_mobile.png', w: 430, h: 860, url: 'http://localhost:5173/dashboard?demoRole=VENDEUR' },
  { file: 'uasz_hd_26_swagger_openapi.png', w: 1280, h: 800, url: 'http://localhost:3001/api-docs/' },
];

const filter = process.argv[2] || '';
for (const s of screens.filter((x) => !filter || x.file.includes(filter))) {
  const out = path.join(CAPTURES_DIR, s.file);
  if (fs.existsSync(out)) fs.unlinkSync(out);
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --force-device-scale-factor=2 --window-size=${s.w},${s.h} --virtual-time-budget=6500 --screenshot="${out}" "${s.url}"`;
  execSync(cmd, { stdio: 'pipe' });
  console.log(`Captured HD 2x ${s.file} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
}

console.log('ALL 26 HD RETINA 2X APPLICATION SCREENSHOTS CAPTURED SUCCESSFULLY!');
