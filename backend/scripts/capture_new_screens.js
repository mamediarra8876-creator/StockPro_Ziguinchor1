const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const pages = [
  { url: 'http://localhost:5173/login', file: '01_page_connexion_5_roles.png' },
  { url: 'http://localhost:5173/dashboard?demoRole=COMMANDES', file: '11_dashboard_gestionnaire_commandes.png' },
  { url: 'http://localhost:5173/dashboard?demoRole=FOURNISSEUR', file: '06_dashboard_fournisseur_stocks.png' },
  { url: 'http://localhost:5173/utilisateurs?demoRole=ADMIN', file: '10_admin_utilisateurs_et_achats.png' },
];

for (const p of pages) {
  const out = path.join(CAPTURES_DIR, p.file);
  if (fs.existsSync(out)) fs.unlinkSync(out);
  try {
    const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,960 --virtual-time-budget=4000 --screenshot="${out}" "${p.url}"`;
    execSync(cmd, { stdio: 'pipe' });
    const stat = fs.statSync(out);
    console.log(`Captured ${p.file}: ${stat.size} bytes`);
  } catch (err) {
    console.error(`Error capturing ${p.file}:`, err.message);
  }
}
console.log('All captures done!');
