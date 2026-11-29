const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const outRapports = path.join(CAPTURES_DIR, '26_verification_rapports.png');
const outFournisseurs = path.join(CAPTURES_DIR, '27_verification_fournisseurs.png');

[outRapports, outFournisseurs].forEach((f) => {
  if (fs.existsSync(f)) fs.unlinkSync(f);
});

try {
  console.log('Capturing /rapports...');
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=3000 --screenshot="${outRapports}" "http://localhost:5173/rapports"`,
    { stdio: 'pipe' }
  );
  console.log(`26: ${fs.statSync(outRapports).size} bytes`);

  console.log('Capturing /fournisseurs...');
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=3000 --screenshot="${outFournisseurs}" "http://localhost:5173/fournisseurs"`,
    { stdio: 'pipe' }
  );
  console.log(`27: ${fs.statSync(outFournisseurs).size} bytes`);

  console.log('Done!');
} catch (e) {
  console.error('Error during capture:', e.message);
}
