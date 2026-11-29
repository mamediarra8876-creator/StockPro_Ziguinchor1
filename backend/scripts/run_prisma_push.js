const { execSync } = require('child_process');
const path = require('path');

const prismaBin = path.join(__dirname, '..', 'node_modules', 'prisma', 'build', 'index.js');
console.log('Pushing Prisma schema to DB...');
const out1 = execSync(`node "${prismaBin}" db push --accept-data-loss`, {
  cwd: path.join(__dirname, '..'),
  encoding: 'utf8',
  env: { ...process.env },
});
console.log(out1);

console.log('Generating Prisma client...');
const out2 = execSync(`node "${prismaBin}" generate`, {
  cwd: path.join(__dirname, '..'),
  encoding: 'utf8',
  env: { ...process.env },
});
console.log(out2);

console.log('Prisma DB push & generate completed successfully!');
