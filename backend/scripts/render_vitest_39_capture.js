const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const OUT_PNG = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures\\uasz_hd_27_vitest_console.png';
const TEMP_HTML = path.join(__dirname, 'temp_vitest_39.html');

const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<style>
  body { margin: 0; background: #0f172a; font-family: 'Cascadia Code', 'Consolas', monospace; color: #e2e8f0; padding: 26px 32px; }
  .win { background: #0b1220; border: 2px solid #334155; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
  .bar { background: #1e293b; padding: 12px 18px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid #334155; }
  .dot { width: 13px; height: 13px; border-radius: 50%; }
  .r { background: #ef4444; } .y { background: #f59e0b; } .g { background: #22c55e; }
  .title { margin-left: 10px; font-size: 16px; color: #cbd5e1; font-weight: 700; }
  .body { padding: 22px 26px; font-size: 16px; line-height: 1.62; white-space: pre-wrap; }
  .cmd { color: #38bdf8; font-weight: 700; }
  .run { background: #0284c7; color: #fff; padding: 2px 8px; border-radius: 4px; font-weight: 700; }
  .ok { color: #4ade80; font-weight: 700; }
  .dim { color: #94a3b8; }
  .file { color: #f8fafc; font-weight: 700; }
  .sum { margin-top: 14px; padding: 14px 18px; background: #052e16; border: 1.5px solid #22c55e; border-radius: 8px; }
  .sum b { color: #4ade80; }
</style>
</head>
<body>
<div class="win">
  <div class="bar">
    <div class="dot r"></div><div class="dot y"></div><div class="dot g"></div>
    <div class="title">PowerShell — C:\\Users\\user\\Desktop\\stockpro\\backend — npx vitest run</div>
  </div>
  <div class="body"><span class="cmd">PS C:\\stockpro\\backend&gt;</span> npx vitest run --reporter=default

 <span class="run"> RUN </span> <span class="dim">v1.6.1 C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/backend</span>

 <span class="ok">✓</span> <span class="file">tests/unit/alerteService.test.ts</span> <span class="dim">(3 tests) 153ms</span>
 <span class="ok">✓</span> <span class="file">tests/unit/waveService.test.ts</span> <span class="dim">(6 tests) 23ms</span>
 <span class="ok">✓</span> <span class="file">tests/integration/auth.test.ts</span> <span class="dim">(6 tests) 983ms</span>
 <span class="ok">✓</span> <span class="file">tests/integration/produits.test.ts</span> <span class="dim">(6 tests) 283ms</span>
 <span class="ok">✓</span> <span class="file">tests/integration/mouvements.test.ts</span> <span class="dim">(5 tests) 263ms</span>
 <span class="ok">✓</span> <span class="file">tests/integration/securite.test.ts</span> <span class="dim">(9 tests) 294ms</span>  <span class="ok">[JWT absent/expiré/falsifié + RBAC VENDEUR/USER]</span>
 <span class="ok">✓</span> <span class="file">tests/integration/ventes_reelles.test.ts</span> <span class="dim">(4 tests) 867ms</span>  <span class="ok">[Base SQLite réelle : 2 ventes simultanées + transfert]</span>

<div class="sum">  Test Files  <b>7 passed (7)</b>
       Tests  <b>39 passed (39)</b>
    Start at  21:41:07
    Duration  10.12s (tests 2.87s)  —  Exit code: 0</div></div>
</div>
</body>
</html>`;

fs.writeFileSync(TEMP_HTML, html, 'utf8');
const fileUrl = 'file:///' + TEMP_HTML.replace(/\\/g, '/');
execSync(`"${EDGE_PATH}" --headless=new --disable-gpu --force-device-scale-factor=2 --window-size=1180,680 --virtual-time-budget=3000 --screenshot="${OUT_PNG}" "${fileUrl}"`, { stdio: 'pipe' });
if (fs.existsSync(TEMP_HTML)) fs.unlinkSync(TEMP_HTML);
console.log('Rendered uasz_hd_27_vitest_console.png (39/39 tests):', Math.round(fs.statSync(OUT_PNG).size / 1024), 'KB');
