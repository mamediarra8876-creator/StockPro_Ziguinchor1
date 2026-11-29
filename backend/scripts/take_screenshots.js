const { execSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';

async function capture(url, outputPath, setupJs = '') {
  // Use edge headless with screenshot flag
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1400,900 --virtual-time-budget=3000 --screenshot="${outputPath}" "${url}"`;
  execSync(cmd, { stdio: 'pipe' });
  console.log('Saved:', outputPath);
}

async function run() {
  // Capture alertes page
  capture('http://localhost:5173/alertes', path.join(CAPTURES_DIR, '06_centre_alertes.png'));
  // Capture dashboard
  capture('http://localhost:5173/dashboard', path.join(CAPTURES_DIR, '02_tableau_de_bord.png'));
  // Capture catalogue
  capture('http://localhost:5173/produits', path.join(CAPTURES_DIR, '03_catalogue_produits.png'));
}

run().catch(console.error);
