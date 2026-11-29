async function run() {
  const r1 = await fetch('http://localhost:3001/api/produits');
  const r2 = await fetch('http://localhost:5173');
  console.log('Backend status:', r1.status);
  console.log('Frontend status:', r2.status);
}
run();
