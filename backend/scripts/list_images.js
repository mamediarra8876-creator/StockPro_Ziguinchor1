const fs = require('fs');
const path = require('path');

function list(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist') list(full);
    } else if (/\.(png|jpe?g|svg|webp)$/i.test(entry.name)) {
      console.log(full.replace('C:\\Users\\user\\.gemini\\antigravity\\scratch\\stockpro-ziguinchor\\', ''));
    }
  }
}

list('C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor');
