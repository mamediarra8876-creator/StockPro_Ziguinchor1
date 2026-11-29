const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const pages = [
  { url: 'http://localhost:5173/login', file: '01_page_connexion_4_roles.png' },
  { url: 'http://localhost:5173/dashboard?demoRole=ADMIN', file: '02_dashboard_admin.png' },
  { url: 'http://localhost:5173/dashboard?demoRole=GESTIONNAIRE', file: '03_dashboard_gestionnaire.png' },
  { url: 'http://localhost:5173/dashboard?demoRole=VENDEUR', file: '04_dashboard_vendeur_commercial.png' },
  { url: 'http://localhost:5173/dashboard?demoRole=USER', file: '05_dashboard_client_utilisateur.png' },
  { url: 'http://localhost:5173/produits?demoRole=ADMIN', file: '03_catalogue_produits.png' },
  { url: 'http://localhost:5173/fournisseurs?demoRole=ADMIN', file: '05_gestion_fournisseurs.png' },
  { url: 'http://localhost:5173/commandes?demoRole=ADMIN', file: '06_bons_commande.png' },
  { url: 'http://localhost:5173/alertes?demoRole=ADMIN', file: '08_centre_alertes_stock.png' },
  { url: 'http://localhost:5173/stock?demoRole=ADMIN', file: '08_gestion_stock_depots.png' },
  { url: 'http://localhost:5173/rapports?demoRole=ADMIN', file: '09_rapports_analytiques.png' },
];

for (const p of pages) {
  const out = path.join(CAPTURES_DIR, p.file);
  if (fs.existsSync(out)) fs.unlinkSync(out);
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,960 --virtual-time-budget=5000 --screenshot="${out}" "${p.url}"`;
  execSync(cmd, { stdio: 'pipe' });
  const stat = fs.statSync(out);
  console.log(`Captured ${p.file}: ${stat.size} bytes`);
}
console.log('All captures done!');
