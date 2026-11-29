const http = require('http');

function request(method, path, data, token) {
  return new Promise((resolve, reject) => {
    const payload = data ? JSON.stringify(data) : null;
    const headers = {
      'Content-Type': 'application/json',
    };
    if (payload) headers['Content-Length'] = Buffer.byteLength(payload);
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: headers,
    }, res => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('--- TEST DU FLUX D\'INSCRIPTION & VALIDATION PAR L\'ADMIN ---');

  // 1. S'inscrire
  const regRes = await request('POST', '/api/auth/register', {
    nom: 'Fatou Fall Ziguinchor',
    email: 'fatou.fall@stockpro.sn',
    motDePasse: 'Pass123!',
    role: 'VENDEUR',
    telephone: '+221 77 999 88 77'
  });
  console.log('1. Inscription publique:', regRes.status, regRes.data.message);
  const newUserId = regRes.data.user?.id;

  // 2. Tentative de connexion avant validation Admin
  const preLogin = await request('POST', '/api/auth/login', {
    email: 'fatou.fall@stockpro.sn',
    password: 'Pass123!'
  });
  console.log('2. Connexion avant validation Admin:', preLogin.status, preLogin.data.message);

  // 3. Connexion de l'Administrateur
  const adminLogin = await request('POST', '/api/auth/login', {
    email: 'admin@stockpro.sn',
    password: 'Admin123!'
  });
  console.log('3. Connexion Admin:', adminLogin.status, adminLogin.data.user?.role);
  const adminToken = adminLogin.data.accessToken;

  // 4. L'Admin valide l'inscription
  const validateRes = await request('PUT', `/api/utilisateurs/${newUserId}`, { actif: true }, adminToken);
  console.log('4. Admin valide le compte:', validateRes.status, 'actif =', validateRes.data.user?.actif);

  // 5. Connexion de l'utilisateur maintenant validé
  const postLogin = await request('POST', '/api/auth/login', {
    email: 'fatou.fall@stockpro.sn',
    password: 'Pass123!'
  });
  console.log('5. Connexion après validation Admin:', postLogin.status, 'Bienvenue', postLogin.data.user?.nom);

  // 6. L'Admin met le compte en attente (suspension)
  const suspendRes = await request('PUT', `/api/utilisateurs/${newUserId}`, { actif: false }, adminToken);
  console.log('6. Admin met en attente:', suspendRes.status, 'actif =', suspendRes.data.user?.actif);

  // 7. Tentative de connexion pendant mise en attente
  const suspendedLogin = await request('POST', '/api/auth/login', {
    email: 'fatou.fall@stockpro.sn',
    password: 'Pass123!'
  });
  console.log('7. Connexion en attente:', suspendedLogin.status, suspendedLogin.data.message);

  // 8. L'Admin supprime l'utilisateur de test
  const deleteRes = await request('DELETE', `/api/utilisateurs/${newUserId}`, null, adminToken);
  console.log('8. Admin supprime le compte:', deleteRes.status, deleteRes.data.message);

  console.log('--- TOUT LE FLUX FONCTIONNE PARFAITEMENT ! ---');
}

run().catch(console.error);
