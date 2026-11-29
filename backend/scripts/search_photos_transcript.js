const fs = require('fs');
const readline = require('readline');

async function search() {
  const fileStream = fs.createReadStream('C:/Users/user/.gemini/antigravity/brain/cb530461-57ab-4f21-a95a-a1bdd799d3dd/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream });

  const matches = [];
  for await (const line of rl) {
    if (line.includes('"photo"') || line.includes('photo:') || line.includes('photo =') || line.includes('images.unsplash.com')) {
      // Find excerpts
      const idx = line.indexOf('photo');
      matches.push(line.substring(Math.max(0, idx - 40), Math.min(line.length, idx + 200)));
      if (matches.length > 20) break;
    }
  }
  console.log(`Found ${matches.length} matches:`);
  matches.forEach((m, i) => console.log(`[${i}] ${m}`));
}

search();
