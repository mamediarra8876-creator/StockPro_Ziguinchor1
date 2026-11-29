const http = require('http');

function post(path, data, token) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(data);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload)
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: 'POST',
      headers: headers
    }, res => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(body) }));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('--- TEST AJOUT PRODUIT PAR LE VENDEUR ---');

  // 1. Login as VENDEUR
  const loginRes = await post('/api/auth/login', {
    email: 'vendeur@stockpro.sn',
    password: 'Vend123!'
  });
  console.log('1. Login Vendeur:', loginRes.status, loginRes.data.user?.nom, loginRes.data.user?.role);
  const vendeurToken = loginRes.data.accessToken;

  // 2. Vendeur creates a new product
  const barcode = '6044' + Math.floor(100000000 + Math.random() * 900000000);
  const createProdRes = await post('/api/produits', {
    nom: 'Savon Liquide Artisanal Casamance 500ml',
    codeBarres: barcode,
    prixAchat: 1200,
    prixVente: 1750,
    stockMin: 10,
    quantiteInitiale: 25,
    description: 'Produit cosmétique et d\'hygiène fabriqué en Casamance'
  }, vendeurToken);

  console.log('2. Vendeur ajoute le produit:', createProdRes.status, createProdRes.data.produit?.nom);

  if (createProdRes.status === 201) {
    console.log('✅ SUCCÈS : Le rôle VENDEUR peut ajouter un produit avec succès !');
  } else {
    console.error('❌ ÉCHEC :', createProdRes.data);
  }
}

run().catch(console.error);
