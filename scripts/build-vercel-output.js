const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const frontendDistDir = path.join(rootDir, 'frontend', 'dist');
const outDir = path.join(rootDir, '.vercel', 'output');
const staticOutDir = path.join(outDir, 'static');
const funcOutDir = path.join(outDir, 'functions', 'api.func');

const esbuild = require(path.join(backendDir, 'node_modules', 'esbuild'));

function copyRecursive(src, dest, filterFn) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (filterFn && !filterFn(src, stat)) return;

  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry), filterFn);
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

async function buildVercelOutput() {
  console.log('1. Cleaning .vercel/output...');
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(staticOutDir, { recursive: true });
  fs.mkdirSync(funcOutDir, { recursive: true });

  console.log('2. Copying compiled Frontend SPA (frontend/dist -> .vercel/output/static)...');
  copyRecursive(frontendDistDir, staticOutDir);

  console.log('3. Bundling Express API with esbuild for Node 22 Serverless...');
  await esbuild.build({
    entryPoints: [path.join(backendDir, 'src', 'app.ts')],
    bundle: true,
    platform: 'node',
    target: 'node22',
    format: 'cjs',
    outfile: path.join(funcOutDir, 'app.bundle.js'),
    external: ['@prisma/client', 'pdfkit', 'swagger-ui-dist'],
    logLevel: 'info',
  });

  console.log('4. Copying Prisma Linux engine, SQLite database & OpenAPI assets...');
  // Copy @prisma/client
  copyRecursive(
    path.join(backendDir, 'node_modules', '@prisma', 'client'),
    path.join(funcOutDir, 'node_modules', '@prisma', 'client')
  );

  // Copy .prisma/client (exclude Windows .dll files to keep serverless bundle compact)
  copyRecursive(
    path.join(backendDir, 'node_modules', '.prisma', 'client'),
    path.join(funcOutDir, 'node_modules', '.prisma', 'client'),
    (srcPath) => !srcPath.includes('.dll.node')
  );

  // Recursively copy external packages and all their transitive dependencies
  const copiedPkgs = new Set();
  function copyPkgTree(pkgName) {
    if (copiedPkgs.has(pkgName)) return;
    const pkgSrc = path.join(backendDir, 'node_modules', pkgName);
    if (!fs.existsSync(pkgSrc)) return;
    copiedPkgs.add(pkgName);
    copyRecursive(pkgSrc, path.join(funcOutDir, 'node_modules', pkgName));
    const pkgJsonPath = path.join(pkgSrc, 'package.json');
    if (fs.existsSync(pkgJsonPath)) {
      try {
        const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
        for (const dep of Object.keys(pkgJson.dependencies || {})) {
          copyPkgTree(dep);
        }
      } catch (_) {}
    }
  }
  for (const pkg of ['pdfkit', 'swagger-ui-dist']) {
    copyPkgTree(pkg);
  }

  // Copy seeded SQLite DB & Swagger YAML
  copyRecursive(
    path.join(backendDir, 'prisma', 'dev.db'),
    path.join(funcOutDir, 'prisma', 'dev.db')
  );
  copyRecursive(
    path.join(backendDir, 'swagger', 'openapi.yaml'),
    path.join(funcOutDir, 'swagger', 'openapi.yaml')
  );

  console.log('5. Writing Serverless Function entrypoint & .vc-config.json...');
  const handlerCode = `const fs = require('fs');
const path = require('path');

process.env.VERCEL = '1';
process.env.NODE_ENV = 'production';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'stockpro_ziguinchor_cloud_jwt_secret_2026';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'stockpro_ziguinchor_cloud_refresh_2026';

// Copy bundled SQLite database to writable /tmp/dev.db on cold start
const tmpDbPath = '/tmp/dev.db';
if (!fs.existsSync(tmpDbPath)) {
  const bundledDb = path.join(__dirname, 'prisma', 'dev.db');
  if (fs.existsSync(bundledDb)) {
    fs.copyFileSync(bundledDb, tmpDbPath);
  }
}
process.env.SQLITE_URL = 'file:/tmp/dev.db';

// Point Prisma to the Linux query engine binary
const rhelEngine = path.join(__dirname, 'node_modules', '.prisma', 'client', 'libquery_engine-rhel-openssl-3.0.x.so.node');
const debianEngine = path.join(__dirname, 'node_modules', '.prisma', 'client', 'libquery_engine-debian-openssl-3.0.x.so.node');
if (fs.existsSync(rhelEngine)) {
  process.env.PRISMA_QUERY_ENGINE_LIBRARY = rhelEngine;
} else if (fs.existsSync(debianEngine)) {
  process.env.PRISMA_QUERY_ENGINE_LIBRARY = debianEngine;
}

const appModule = require('./app.bundle.js');
const app = appModule.default || appModule;

module.exports = (req, res) => app(req, res);
`;
  fs.writeFileSync(path.join(funcOutDir, 'index.js'), handlerCode, 'utf8');

  fs.writeFileSync(
    path.join(funcOutDir, 'package.json'),
    JSON.stringify({ type: 'commonjs' }, null, 2),
    'utf8'
  );

  fs.writeFileSync(
    path.join(funcOutDir, '.vc-config.json'),
    JSON.stringify(
      {
        runtime: 'nodejs22.x',
        handler: 'index.js',
        launcherType: 'Nodejs',
        maxDuration: 30,
      },
      null,
      2
    ),
    'utf8'
  );

  console.log('6. Writing Vercel Build Output v3 config.json...');
  fs.writeFileSync(
    path.join(outDir, 'config.json'),
    JSON.stringify(
      {
        version: 3,
        routes: [
          { src: '^/api/(.*)$', dest: '/api' },
          { src: '^/api-docs(.*)$', dest: '/api' },
          { src: '^/health$', dest: '/api' },
          { handle: 'filesystem' },
          { src: '^/(.*)$', dest: '/index.html' },
        ],
      },
      null,
      2
    ),
    'utf8'
  );

  console.log('Vercel Full-Stack Build Output v3 generated successfully!');
}

buildVercelOutput().catch((err) => {
  console.error(err);
  process.exit(1);
});
