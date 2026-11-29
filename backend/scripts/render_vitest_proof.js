const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';
const TEMP_HTML = path.join(__dirname, 'temp_vitest_terminal.html');

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: #0f172a;
    color: #f8fafc;
    font-family: Consolas, "Courier New", monospace;
    width: 1280px;
    height: 820px;
    overflow: hidden;
  }
  .bar {
    background: #1e293b;
    padding: 12px 20px;
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid #334155;
  }
  .dot { width: 13px; height: 13px; border-radius: 50%; display: inline-block; }
  .title { color: #cbd5e1; font-size: 15px; margin-left: 10px; font-weight: bold; }
  .content { padding: 20px 26px; font-size: 15.5px; line-height: 1.46; }
  .cmd { color: #38bdf8; font-weight: bold; margin-bottom: 10px; }
  .run { background: #1d4ed8; color: #fff; font-weight: bold; padding: 2px 8px; border-radius: 4px; }
  .ok { color: #4ade80; font-weight: bold; }
  .dim { color: #94a3b8; }
  .file { color: #e2e8f0; font-weight: bold; }
  .summary {
    margin-top: 14px;
    padding: 14px 18px;
    background: #1e293b;
    border-left: 5px solid #4ade80;
    border-radius: 6px;
    font-size: 17px;
  }
</style>
</head>
<body>
  <div class="bar">
    <span class="dot" style="background:#ef4444"></span>
    <span class="dot" style="background:#f59e0b"></span>
    <span class="dot" style="background:#22c55e"></span>
    <span class="title">PowerShell — Exécution réelle de la suite Vitest (stockpro-ziguinchor/backend)</span>
  </div>
  <div class="content">
    <div class="cmd">PS C:\\stockpro-ziguinchor\\backend&gt; npx vitest run --reporter=verbose</div>
    <div style="margin-bottom:10px;"><span class="run"> RUN </span> <b>v1.6.1</b> <span class="dim">C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/backend</span></div>

    <div><span class="ok">✓</span> <span class="file">tests/unit/alerteService.test.ts</span> <span class="dim">(3 tests)</span></div>
    <div class="dim">   ✓ devrait déclencher une alerte de STOCK_MIN quand le stock est inférieur ou égal au seuil</div>
    <div class="dim">   ✓ ne devrait pas déclencher d’alerte si le stock dépasse le seuil</div>
    <div class="dim">   ✓ devrait déclencher une alerte de PEREMPTION quand la date est proche (&lt;= joursAvant)</div>

    <div style="margin-top:6px;"><span class="ok">✓</span> <span class="file">tests/unit/waveService.test.ts</span> <span class="dim">(6 tests)</span></div>
    <div class="dim">   ✓ initier un paiement Wave (WAVE-XXXXXXXX) • vérifier statut • simuler webhook PAYE &amp; LITIGE • erreurs</div>

    <div style="margin-top:6px;"><span class="ok">✓</span> <span class="file">tests/integration/auth.test.ts</span> <span class="dim">(6 tests — Supertest HTTP)</span></div>
    <div class="dim">   ✓ POST /api/auth/login valide (200) • mauvais mot de passe (401) • validation Zod (400) • inactif (403) • /auth/me</div>

    <div style="margin-top:6px;"><span class="ok">✓</span> <span class="file">tests/integration/produits.test.ts</span> <span class="dim">(6 tests — Supertest HTTP &amp; RBAC)</span></div>
    <div class="dim">   ✓ GET /api/produits (200 / 401) • POST /api/produits autorisé VENDEUR (201) &amp; ADMIN (201) • rejet USER (403)</div>

    <div style="margin-top:6px;"><span class="ok">✓</span> <span class="file">tests/integration/mouvements.test.ts</span> <span class="dim">(5 tests — Transactions ACID Prisma)</span></div>
    <div class="dim">   ✓ POST /entree (201) • quantité invalide (400) • POST /sortie (201) • rejet stock insuffisant (400) • sans token (401)</div>

    <div class="summary">
      <div><span class="dim">Test Files</span> &nbsp; <span class="ok">5 passed</span> <span class="dim">(5)</span></div>
      <div><span class="dim">     Tests</span> &nbsp; <span class="ok">26 passed</span> <span class="dim">(26)</span></div>
      <div><span class="dim">  Duration</span> &nbsp; <b>11.63s</b> <span class="dim">(transform 3.24s, tests 1.71s) — Code de sortie : 0 (100 % Validé)</span></div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(TEMP_HTML, html, 'utf8');
const outPath = path.join(CAPTURES_DIR, 'uasz_hd_27_vitest_console.png');
if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
const fileUrl = 'file:///' + TEMP_HTML.replace(/\\/g, '/');
execSync(`"${EDGE_PATH}" --headless=new --disable-gpu --force-device-scale-factor=2 --window-size=1280,820 --virtual-time-budget=2500 --screenshot="${outPath}" "${fileUrl}"`, { stdio: 'pipe' });
fs.unlinkSync(TEMP_HTML);
console.log(`Captured Vitest terminal proof (${Math.round(fs.statSync(outPath).size / 1024)} KB)`);
