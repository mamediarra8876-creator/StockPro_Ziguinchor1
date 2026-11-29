const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

if (!fs.existsSync(CAPTURES_DIR)) {
  fs.mkdirSync(CAPTURES_DIR, { recursive: true });
}

const pages = [
  { url: 'http://localhost:5173/login', file: '01_page_connexion_3_roles.png' },
  { url: 'http://localhost:5173/dashboard?demoRole=ADMIN', file: '02_dashboard_admin_quincaillerie.png' },
  { url: 'http://localhost:5173/produits?demoRole=ADMIN', file: '03_catalogue_produits_quincaillerie.png' },
  { url: 'http://localhost:5173/stock?demoRole=GESTIONNAIRE', file: '04_gestion_stocks_depots.png' },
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
console.log('Capture completed successfully!');
