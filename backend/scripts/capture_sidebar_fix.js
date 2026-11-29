const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

const outStock = path.join(CAPTURES_DIR, '24_verification_sidebar_stock.png');
const outMvt = path.join(CAPTURES_DIR, '25_verification_sidebar_mouvements.png');

[outStock, outMvt].forEach((f) => {
  if (fs.existsSync(f)) fs.unlinkSync(f);
});

try {
  console.log('Capturing /stock...');
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=3000 --screenshot="${outStock}" "http://localhost:5173/stock"`,
    { stdio: 'pipe' }
  );
  console.log(`24: ${fs.statSync(outStock).size} bytes`);

  console.log('Capturing /stock?tab=mouvements...');
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1100 --virtual-time-budget=3000 --screenshot="${outMvt}" "http://localhost:5173/stock?tab=mouvements"`,
    { stdio: 'pipe' }
  );
  console.log(`25: ${fs.statSync(outMvt).size} bytes`);

  console.log('Done sidebar captures!');
} catch (e) {
  console.error('Error during capture:', e.message);
}
