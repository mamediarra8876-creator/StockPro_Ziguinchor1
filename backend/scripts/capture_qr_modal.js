const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';
const out = path.join(CAPTURES_DIR, '23_modal_code_qr_interactif.png');

if (fs.existsSync(out)) fs.unlinkSync(out);

try {
  execSync(
    `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1440,1050 --virtual-time-budget=4000 --screenshot="${out}" "http://localhost:5173/dashboard?demoRole=ADMIN&qr=true"`,
    { stdio: 'pipe' }
  );
  console.log(`23: ${fs.statSync(out).size} bytes`);
} catch (e) {
  console.error(e);
}
