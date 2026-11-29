const { Jimp } = require('jimp');
const path = require('path');
const fs = require('fs');

async function main() {
  const src = 'C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/frontend/public/mockup_reference.jpg';
  const outDir = 'C:/Users/user/.gemini/antigravity/scratch/stockpro-ziguinchor/frontend/public/assets';
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const image = await Jimp.read(src);
  console.log('Read image size:', image.bitmap.width, image.bitmap.height);

  // 1. Hero banner warehouse manager:
  const hero = image.clone().crop({ x: 538, y: 56, w: 256, h: 135 });
  await hero.write(path.join(outDir, 'hero_manager.jpg'));
  console.log('Saved hero_manager.jpg');

  // 2. Sidebar construction woman:
  const sidebar = image.clone().crop({ x: 7, y: 495, w: 146, h: 142 });
  await sidebar.write(path.join(outDir, 'sidebar_worker.jpg'));
  console.log('Saved sidebar_worker.jpg');

  // 3. Avatar Aminata:
  const avatar = image.clone().crop({ x: 875, y: 10, w: 30, h: 30 });
  await avatar.write(path.join(outDir, 'avatar_aminata.jpg'));
  console.log('Saved avatar_aminata.jpg');

  // 4. Logo icon:
  const logo = image.clone().crop({ x: 16, y: 16, w: 28, h: 32 });
  await logo.write(path.join(outDir, 'logo_icon.jpg'));
  console.log('Saved logo_icon.jpg');

  // 5. Thumbnails:
  await image.clone().crop({ x: 216, y: 508, w: 26, h: 26 }).write(path.join(outDir, 'thumb_ciment.jpg'));
  await image.clone().crop({ x: 216, y: 537, w: 26, h: 26 }).write(path.join(outDir, 'thumb_tuyau.jpg'));
  await image.clone().crop({ x: 216, y: 565, w: 26, h: 26 }).write(path.join(outDir, 'thumb_peinture.jpg'));
  await image.clone().crop({ x: 216, y: 594, w: 26, h: 26 }).write(path.join(outDir, 'thumb_vis.jpg'));
  await image.clone().crop({ x: 216, y: 622, w: 26, h: 26 }).write(path.join(outDir, 'thumb_robinets.jpg'));
  await image.clone().crop({ x: 508, y: 565, w: 26, h: 26 }).write(path.join(outDir, 'thumb_clous.jpg'));
  await image.clone().crop({ x: 508, y: 622, w: 26, h: 26 }).write(path.join(outDir, 'thumb_huile.jpg'));

  console.log('All crops saved successfully!');
}

main().catch(console.error);
