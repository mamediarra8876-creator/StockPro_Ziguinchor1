const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const out = path.join(CAPTURES_DIR, '06_catalogue_avec_toutes_les_photos.png');
if (fs.existsSync(out)) fs.unlinkSync(out);

const url = 'http://localhost:5173/produits?demoRole=ADMIN';
const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out}" "${url}"`;
try {
  execSync(cmd, { stdio: 'pipe' });
  const stat = fs.statSync(out);
  console.log(`Captured: ${stat.size} bytes`);
} catch (e) {
  console.error('Error:', e.message);
}
