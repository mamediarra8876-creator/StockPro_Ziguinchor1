const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const out1 = path.join(CAPTURES_DIR, '15_nouveau_design_super_joli_litiges.png');
const out2 = path.join(CAPTURES_DIR, '16_nouveau_design_super_joli_avis.png');
const out3 = path.join(CAPTURES_DIR, '17_nouveau_design_catalogue_produits.png');
const out4 = path.join(CAPTURES_DIR, '18_nouveau_design_tableau_de_bord.png');

[out1, out2, out3, out4].forEach((f) => {
  if (fs.existsSync(f)) fs.unlinkSync(f);
});

try {
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out1}" "http://localhost:5173/litiges-avis?demoRole=ADMIN"`,
    { stdio: 'pipe' }
  );
  console.log(`15: ${fs.statSync(out1).size} bytes`);

  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out2}" "http://localhost:5173/litiges-avis?tab=avis&demoRole=ADMIN"`,
    { stdio: 'pipe' }
  );
  console.log(`16: ${fs.statSync(out2).size} bytes`);

  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out3}" "http://localhost:5173/produits?demoRole=ADMIN"`,
    { stdio: 'pipe' }
  );
  console.log(`17: ${fs.statSync(out3).size} bytes`);

  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out4}" "http://localhost:5173/dashboard?demoRole=ADMIN"`,
    { stdio: 'pipe' }
  );
  console.log(`18: ${fs.statSync(out4).size} bytes`);
} catch (e) {
  console.error('Error capture:', e.message);
}
