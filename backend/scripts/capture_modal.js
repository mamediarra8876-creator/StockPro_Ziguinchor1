const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const out = path.join(CAPTURES_DIR, '05_modal_nouveau_produit_quincaillerie_strict.png');
if (fs.existsSync(out)) fs.unlinkSync(out);

// Open produits and trigger modal or inspect page
const url = 'http://localhost:5173/produits?nouveau=true&demoRole=ADMIN';
const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,960 --virtual-time-budget=4000 --screenshot="${out}" "${url}"`;
try {
  execSync(cmd, { stdio: 'pipe' });
  const stat = fs.statSync(out);
  console.log(`Captured modal: ${stat.size} bytes`);
} catch (e) {
  console.error('Error:', e.message);
}
