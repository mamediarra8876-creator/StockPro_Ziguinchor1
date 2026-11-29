const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const screens = [
  { file: 'uasz_ui_01_login.png', w: 1600, h: 980, url: 'http://localhost:5173/login' },
  { file: 'uasz_ui_02_admin_dashboard.png', w: 1600, h: 980, url: 'http://localhost:5173/dashboard?demoRole=ADMIN' },
  { file: 'uasz_ui_03_centre_alertes.png', w: 1600, h: 980, url: 'http://localhost:5173/alertes?demoRole=ADMIN' },
  { file: 'uasz_ui_04_vendeur_dashboard.png', w: 1600, h: 980, url: 'http://localhost:5173/dashboard?demoRole=VENDEUR' },
  { file: 'uasz_ui_05_vendeur_produits.png', w: 1600, h: 980, url: 'http://localhost:5173/produits?demoRole=VENDEUR' },
  { file: 'uasz_ui_06_vendeur_modal_ajout.png', w: 1600, h: 980, url: 'http://localhost:5173/produits?demoRole=VENDEUR&nouveau=true' },
  { file: 'uasz_ui_07_vendeur_ventes.png', w: 1600, h: 980, url: 'http://localhost:5173/ventes?demoRole=VENDEUR' },
  { file: 'uasz_ui_08_gestionnaire_dashboard.png', w: 1600, h: 980, url: 'http://localhost:5173/dashboard?demoRole=GESTIONNAIRE' },
  { file: 'uasz_ui_09_stock_depots.png', w: 1600, h: 980, url: 'http://localhost:5173/stock?demoRole=GESTIONNAIRE' },
  { file: 'uasz_ui_10_mouvements.png', w: 1600, h: 980, url: 'http://localhost:5173/mouvements?demoRole=GESTIONNAIRE' },
  { file: 'uasz_ui_11_categories.png', w: 1600, h: 980, url: 'http://localhost:5173/categories?demoRole=GESTIONNAIRE' },
  { file: 'uasz_ui_12_commandes_dashboard.png', w: 1600, h: 980, url: 'http://localhost:5173/dashboard?demoRole=GESTIONNAIRE_COMMANDES' },
  { file: 'uasz_ui_13_bons_commande.png', w: 1600, h: 980, url: 'http://localhost:5173/commandes?demoRole=ADMIN' },
  { file: 'uasz_ui_14_fournisseur_dashboard.png', w: 1600, h: 980, url: 'http://localhost:5173/dashboard?demoRole=FOURNISSEUR' },
  { file: 'uasz_ui_15_client_dashboard.png', w: 1600, h: 980, url: 'http://localhost:5173/dashboard?demoRole=USER' },
  { file: 'uasz_ui_16_avis_litiges.png', w: 1600, h: 980, url: 'http://localhost:5173/litiges-avis?demoRole=ADMIN' },
  { file: 'uasz_ui_17_admin_utilisateurs.png', w: 1600, h: 980, url: 'http://localhost:5173/utilisateurs?demoRole=ADMIN' },
  { file: 'uasz_ui_18_parametres.png', w: 1600, h: 980, url: 'http://localhost:5173/parametres?demoRole=ADMIN' },
  { file: 'uasz_ui_19_swagger_api.png', w: 1600, h: 980, url: 'http://localhost:3001/api-docs/' },
];

for (const s of screens) {
  const out = path.join(CAPTURES_DIR, s.file);
  if (fs.existsSync(out)) fs.unlinkSync(out);
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=${s.w},${s.h} --virtual-time-budget=6500 --screenshot="${out}" "${s.url}"`;
  execSync(cmd, { stdio: 'pipe' });
  console.log(`Captured ${s.file} (${fs.statSync(out).size} bytes)`);
}

console.log('ALL 19 LIVE UASZ UI SCREENSHOTS CAPTURED SUCCESSFULLY!');
