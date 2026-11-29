const { execSync } = require('child_process');
const path = require('path');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

function capture(url, fileName) {
  const outputPath = path.join(CAPTURES_DIR, fileName);
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1400,950 --virtual-time-budget=4000 --screenshot="${outputPath}" "${url}"`;
  execSync(cmd, { stdio: 'pipe' });
  console.log('Saved screenshot:', fileName);
}

try {
  capture('http://localhost:5173/login', '01_page_connexion_4_roles.png');
} catch (e) {
  console.error(e);
}
