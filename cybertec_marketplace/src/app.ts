import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { env } from './config/env';
import { apiRateLimit } from './middlewares/rateLimit';
import authRoutes from './routes/auth';
import listingsRoutes from './routes/listings';
import plansRoutes from './routes/plans';
import checkoutRoutes from './routes/checkout';
import adminRoutes from './routes/admin';
import chatRoutes from './routes/chat';
import favoritesRoutes from './routes/favorites';
import reviewsRoutes from './routes/reviews';
import reportsRoutes from './routes/reports';
import notificationsRoutes from './routes/notifications';
import aiRoutes from './routes/ai';
import uploadRoutes from './routes/uploads';
import analyticsRoutes from './routes/analytics';
import salesRoutes from './routes/sales';
import profileRoutes from './routes/profile';
import planPaymentRoutes from './routes/planPayments';

const app: Express = express();
const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean);

// Middlewares
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  if (env.NODE_ENV === 'production' && !req.secure) {
    return res.status(426).json({ error: 'Use uma conexão HTTPS para acessar esta API.' });
  }
  next();
});
// Equivalente aos cabeçalhos essenciais do Helmet. Mantido localmente porque
// este ambiente não consegue baixar dependências externas durante o build.
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Content-Security-Policy', "default-src 'self'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
  if (env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origem não permitida pelo CORS.'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  })
);
app.use('/api', apiRateLimit);

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingsRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/plan-payments', planPaymentRoutes);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Error handling
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Erro não tratado:', err instanceof Error ? err.message : err);
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'A requisição excede o tamanho máximo permitido.' });
  }
  if (err?.message === 'Origem não permitida pelo CORS.') {
    return res.status(403).json({ error: 'Origem não permitida.' });
  }
  res.status(500).json({ error: 'Erro interno do servidor' });
});

export default app;
