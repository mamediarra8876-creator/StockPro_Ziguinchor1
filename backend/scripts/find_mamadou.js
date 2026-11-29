const fs = require('fs');
const path = require('path');

function search(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist') {
        search(fullPath);
      }
    } else if (/\.(tsx?|jsx?|html|json)$/.test(entry.name)) {
      const text = fs.readFileSync(fullPath, 'utf8');
      if (text.includes('Mamadou') || text.includes('Diop') || text.includes('🎭')) {
        console.log('FOUND IN:', fullPath);
        const lines = text.split('\n');
        lines.forEach((line, idx) => {
          if (line.includes('Mamadou') || line.includes('Diop') || line.includes('🎭')) {
            console.log(`  L${idx+1}: ${line.trim()}`);
          }
        });
      }
    }
  }
}

search('C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/frontend/src');
