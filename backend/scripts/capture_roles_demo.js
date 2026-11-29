const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const out1 = path.join(CAPTURES_DIR, '11_role_admin_litiges_attribution.png');
const out2 = path.join(CAPTURES_DIR, '12_role_client_avis_et_reclamation.png');
const out3 = path.join(CAPTURES_DIR, '13_role_gestionnaire_mediation.png');
const out4 = path.join(CAPTURES_DIR, '14_role_vendeur_reponse_publique.png');

[out1, out2, out3, out4].forEach((f) => {
  if (fs.existsSync(f)) fs.unlinkSync(f);
});

try {
  // 1. Admin
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out1}" "http://localhost:5173/litiges-avis?demoRole=ADMIN"`,
    { stdio: 'pipe' }
  );
  console.log(`11 Admin: ${fs.statSync(out1).size} bytes`);

  // 2. Client
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out2}" "http://localhost:5173/litiges-avis?demoRole=USER"`,
    { stdio: 'pipe' }
  );
  console.log(`12 Client: ${fs.statSync(out2).size} bytes`);

  // 3. Gestionnaire
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out3}" "http://localhost:5173/litiges-avis?demoRole=GESTIONNAIRE&tab=avis"`,
    { stdio: 'pipe' }
  );
  console.log(`13 Gestionnaire: ${fs.statSync(out3).size} bytes`);

  // 4. Vendeur
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=4000 --screenshot="${out4}" "http://localhost:5173/litiges-avis?demoRole=VENDEUR&tab=avis"`,
    { stdio: 'pipe' }
  );
  console.log(`14 Vendeur: ${fs.statSync(out4).size} bytes`);
} catch (e) {
  console.error('Error capture:', e.message);
}
