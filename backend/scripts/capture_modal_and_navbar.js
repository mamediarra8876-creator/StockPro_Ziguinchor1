const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const out1 = path.join(CAPTURES_DIR, '19_modal_nouveau_produit_ultra_propre.png');
const out2 = path.join(CAPTURES_DIR, '20_dashboard_header_sans_selecteur.png');

[out1, out2].forEach((f) => {
  if (fs.existsSync(f)) fs.unlinkSync(f);
});

try {
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out1}" "http://localhost:5173/produits?nouveau=true&demoRole=ADMIN"`,
    { stdio: 'pipe' }
  );
  console.log(`19: ${fs.statSync(out1).size} bytes`);

  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out2}" "http://localhost:5173/dashboard?demoRole=ADMIN"`,
    { stdio: 'pipe' }
  );
  console.log(`20: ${fs.statSync(out2).size} bytes`);

  console.log('Finished captures!');
} catch (e) {
  console.error('Error during capture:', e.message);
}
