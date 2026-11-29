import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import yaml from 'yaml';
import swaggerUi from 'swagger-ui-express';
import apiRouter from './routes';
import { errorHandler } from './middlewares/errorHandler';
import { env } from './config/env';

const app: Application = express();

// Security and standard middlewares
app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false,
}));
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static uploads
const uploadDir = path.isAbsolute(env.UPLOAD_DIR)
  ? env.UPLOAD_DIR
  : path.resolve(process.env.VERCEL ? '/tmp' : process.cwd(), env.UPLOAD_DIR);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

// Swagger documentation setup
try {
  const swaggerCandidates = [
    path.resolve(process.cwd(), 'swagger/openapi.yaml'),
    path.resolve(process.cwd(), 'backend/swagger/openapi.yaml'),
    path.resolve(__dirname, '../swagger/openapi.yaml'),
  ];
  const swaggerFilePath = swaggerCandidates.find((p) => fs.existsSync(p));
  if (swaggerFilePath) {
    const file = fs.readFileSync(swaggerFilePath, 'utf8');
    const swaggerDocument = yaml.parse(file);
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  } else {
    console.warn('[Swagger] Swagger spec not found');
  }
} catch (error) {
  console.error('[Swagger] Error initializing Swagger UI:', error);
}

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    service: 'StockPro Ziguinchor API',
    time: new Date().toISOString(),
  });
});

// API Routes
app.use('/api', apiRouter);

// Serve compiled Frontend SPA in unified cloud production deployment
if (process.env.NODE_ENV !== 'test') {
  const candidateFrontendPaths = [
    path.resolve(process.cwd(), 'public'),
    path.resolve(process.cwd(), '../frontend/dist'),
    path.resolve(__dirname, '../../frontend/dist'),
  ];
  const frontendDist = candidateFrontendPaths.find((p) => fs.existsSync(path.join(p, 'index.html')));

  if (frontendDist) {
    app.use(express.static(frontendDist));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/health')) {
        return next();
      }
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }
}

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Ressource introuvable' });
});

// Global Error Handler
app.use(errorHandler);

export default app;
