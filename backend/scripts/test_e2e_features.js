const http = require('http');

function postJson(url, data) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const body = JSON.stringify(data);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    }, (res) => {
      let buf = '';
      res.on('data', chunk => buf += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(buf) }); } catch (e) { resolve({ status: res.statusCode, raw: buf }); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function getJson(url, token) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method: 'GET',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    }, (res) => {
      let buf = '';
      res.on('data', chunk => buf += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(buf) }); } catch (e) { resolve({ status: res.statusCode, raw: buf }); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  const adminLogin = await postJson('http://localhost:5173/api/auth/login', {
    email: 'admin@stockpro.sn',
    password: 'Admin123!',
  });
  const adminToken = adminLogin.data?.accessToken;

  const usersRes = await getJson('http://localhost:5173/api/utilisateurs', adminToken);
  console.log('usersRes keys:', Object.keys(usersRes.data));
  const list = usersRes.data.users || usersRes.data.data || usersRes.data;
  console.log('User count:', list.length);
  list.forEach(u => {
    console.log(`- [${u.role}] ${u.prenom || ''} ${u.nom} (${u.email}) | Tel: ${u.telephone || 'N/A'} | Articles: ${u.totalArticles || 0} | Depenses: ${u.totalDepense || 0} FCFA`);
  });

  const client = list.find(u => u.role === 'USER' && (u.totalArticles || 0) > 0);
  if (client) {
    console.log(`\n--- ACHATS DETAILS POUR ${client.prenom} ${client.nom} ---`);
    const achatsRes = await getJson(`http://localhost:5173/api/utilisateurs/${client.id}/achats`, adminToken);
    console.log('Statistiques:', achatsRes.data.statistiques);
    console.log('Articles pris:');
    achatsRes.data.achats.forEach(a => {
      console.log(`  * ${a.quantite}x ${a.produit?.nom} @ ${a.prixUnitaire} FCFA = ${a.montantTotal} FCFA [${a.modePaiement}] (${new Date(a.dateAchat).toLocaleDateString()})`);
    });
  }

  const prodRes = await getJson('http://localhost:5173/api/fournisseurs/espace/mes-produits', adminLogin.data?.accessToken);
  console.log('\n--- ESPACE FOURNISSEUR KEYS ---');
  console.log('Keys:', Object.keys(prodRes.data));
  console.log('Resume:', prodRes.data.resume);
  console.log('Alertes ruptures:', prodRes.data.alertesRuptures?.length);
  prodRes.data.alertesRuptures?.forEach(a => {
    console.log(`  ! ${a.nom} | Statut: ${a.statutStock} | Stock: ${a.stockTotal} | Min: ${a.stockMin}`);
  });
}

run().catch(console.error);
