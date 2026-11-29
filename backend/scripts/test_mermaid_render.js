const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';
const HTML_PATH = path.join(__dirname, 'diagram_test.html');
const OUT_PNG = path.join(CAPTURES_DIR, 'test_diagram.png');

const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <style>
    body { background: #ffffff; margin: 20px; font-family: sans-serif; display: inline-block; }
  </style>
</head>
<body>
  <div class="mermaid">
    flowchart LR
      A[Sprint 1 : Cadrage] --> B[Sprint 2 : Noyau Stock]
      B --> C[Sprint 3 : Caisse Vendeur]
      C --> D[Sprint 4 : Recette & Déploiement]
  </div>
  <script>
    mermaid.initialize({ startOnLoad: true, theme: 'default' });
  </script>
</body>
</html>
`;

fs.writeFileSync(HTML_PATH, htmlContent);

try {
  const fileUrl = 'file:///' + HTML_PATH.replace(/\\/g, '/');
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=1200,600 --virtual-time-budget=4000 --screenshot="${OUT_PNG}" "${fileUrl}"`;
  execSync(cmd, { stdio: 'pipe' });
  const stat = fs.statSync(OUT_PNG);
  console.log('Diagram rendered successfully! Size:', stat.size, 'bytes');
} catch (e) {
  console.error('Error rendering diagram:', e);
}
