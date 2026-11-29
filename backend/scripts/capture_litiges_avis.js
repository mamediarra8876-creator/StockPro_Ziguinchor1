const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const outAvis = path.join(CAPTURES_DIR, '10_avis_clients_notations_temoignages.png');
if (fs.existsSync(outAvis)) fs.unlinkSync(outAvis);

const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${outAvis}" "http://localhost:5173/litiges-avis?tab=avis&demoRole=ADMIN"`;

try {
  execSync(cmd, { stdio: 'pipe' });
  console.log(`Captured Avis: ${fs.statSync(outAvis).size} bytes`);
} catch (e) {
  console.error('Error:', e.message);
}
