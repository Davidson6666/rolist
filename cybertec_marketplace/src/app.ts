import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { env } from './config/env';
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

const app: Express = express();

// Middlewares
app.use(express.json({ limit: '20mb' }));
app.use(
  cors({
    origin: [env.CORS_ORIGIN, 'http://localhost:5173'],
  })
);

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

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Error handling
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

export default app;
