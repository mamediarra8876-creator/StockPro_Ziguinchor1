const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

function capture(url, fileName) {
  const outputPath = path.join(CAPTURES_DIR, fileName);
  if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,960 --virtual-time-budget=5000 --screenshot="${outputPath}" "${url}"`;
  execSync(cmd, { stdio: 'pipe' });
  const stat = fs.statSync(outputPath);
  console.log(`Captured ${fileName}: size = ${stat.size} bytes`);
}

async function run() {
  capture('http://localhost:5173/login', '01_page_connexion_4_roles.png');
  capture('http://localhost:5173/dashboard?demoRole=ADMIN', '02_dashboard_admin.png');
  capture('http://localhost:5173/dashboard?demoRole=GESTIONNAIRE', '03_dashboard_gestionnaire.png');
  capture('http://localhost:5173/dashboard?demoRole=VENDEUR', '04_dashboard_vendeur_commercial.png');
  capture('http://localhost:5173/dashboard?demoRole=USER', '05_dashboard_client_utilisateur.png');
}

run().catch(console.error);
