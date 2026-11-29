const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const out1 = path.join(CAPTURES_DIR, '07_nouveau_design_catalogue_propre.png');
const out2 = path.join(CAPTURES_DIR, '08_modal_nouveau_produit_quincaillerie_propre.png');

if (fs.existsSync(out1)) fs.unlinkSync(out1);
if (fs.existsSync(out2)) fs.unlinkSync(out2);

const cmd1 = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out1}" "http://localhost:5173/produits?demoRole=ADMIN"`;
const cmd2 = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out2}" "http://localhost:5173/produits?nouveau=true&demoRole=ADMIN"`;

try {
  execSync(cmd1, { stdio: 'pipe' });
  console.log(`Captured 07: ${fs.statSync(out1).size} bytes`);
  execSync(cmd2, { stdio: 'pipe' });
  console.log(`Captured 08: ${fs.statSync(out2).size} bytes`);
} catch (e) {
  console.error('Error:', e.message);
}
