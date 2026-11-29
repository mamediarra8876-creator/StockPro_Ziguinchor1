const fs = require('fs');
const path = require('path');

function search(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist' && entry.name !== 'captures') {
        search(fullPath);
      }
    } else if (/\.(tsx?|jsx?|html|json)$/.test(entry.name)) {
      const text = fs.readFileSync(fullPath, 'utf8');
      if (text.toLowerCase().includes('paracétamol') || text.toLowerCase().includes('pharmacie') || text.includes('REMPLIR EN 1 CLIC')) {
        console.log('FOUND:', fullPath);
      }
    }
  }
}

search('C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor');
