const http = require('http');

function post(path, data) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(data);
    const req = http.request({
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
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

async function createPendingDemo() {
  const res = await post('/api/auth/register', {
    nom: 'Awa Badji',
    email: 'awa.badji@stockpro.sn',
    motDePasse: 'Awa123!',
    role: 'VENDEUR',
    telephone: '+221 77 456 78 90'
  });
  console.log('DEMO PENDING CREATED:', res.status, res.data.user?.nom, 'actif =', res.data.user?.actif);
}

createPendingDemo().catch(console.error);
