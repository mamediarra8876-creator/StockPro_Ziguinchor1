const fs = require('fs');

// Simple JPEG dimension reader
function getJpegSize(filePath) {
  const buf = fs.readFileSync(filePath);
  let offset = 2;
  while (offset < buf.length) {
    if (buf[offset] !== 0xFF) break;
    const marker = buf[offset + 1];
    if (marker === 0xC0 || marker === 0xC2) {
      const height = buf.readUInt16BE(offset + 5);
      const width = buf.readUInt16BE(offset + 7);
      return { width, height };
    }
    const len = buf.readUInt16BE(offset + 2);
    offset += 2 + len;
  }
  return null;
}

console.log(getJpegSize('C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/frontend/public/mockup_reference.jpg'));
