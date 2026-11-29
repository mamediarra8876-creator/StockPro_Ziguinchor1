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

async function run() {
  const adminRes = await post('/api/auth/login', { email: 'admin@stockpro.sn', password: 'Admin123!' });
  console.log('ADMIN LOGIN:', adminRes.status, adminRes.data.user?.nom, adminRes.data.user?.role);

  const vendeurRes = await post('/api/auth/login', { email: 'vendeur@stockpro.sn', password: 'Vend123!' });
  console.log('VENDEUR LOGIN:', vendeurRes.status, vendeurRes.data.user?.nom, vendeurRes.data.user?.role);
}

run().catch(console.error);
