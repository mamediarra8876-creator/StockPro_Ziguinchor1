const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/mockup_reference.jpg') {
    res.writeHead(200, { 'Content-Type': 'image/jpeg' });
    res.end(fs.readFileSync('C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/frontend/public/mockup_reference.jpg'));
    return;
  }
  if (req.url === '/cropper.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(fs.readFileSync('C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/frontend/public/cropper.html'));
    return;
  }
  if (req.url === '/api/save-cropped' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body);
      const outDir = 'C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/frontend/public/assets';
      if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
      data.items.forEach(item => {
        const base64Data = item.data.replace(/^data:image\/png;base64,/, '');
        fs.writeFileSync(path.join(outDir, item.name), base64Data, 'base64');
        console.log('Saved:', item.name);
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
      setTimeout(() => {
        server.close();
        process.exit(0);
      }, 500);
    });
    return;
  }
  res.writeHead(404);
  res.end();
});

server.listen(8999, () => {
  console.log('Cropper server listening on 8999');
  const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  try {
    execSync(`"${EDGE_PATH}" --headless=new --disable-gpu --virtual-time-budget=4000 "http://localhost:8999/cropper.html"`, { stdio: 'pipe' });
  } catch (e) {
    console.error(e);
  }
});
