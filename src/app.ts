import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';

// Middlewares
import { requestId as injectRequestId } from './core/middleware/requestId';
import { requestLogger } from './core/middleware/requestLogger';
import { rateLimiter } from './core/middleware/rateLimiter';
import { notFound } from './core/middleware/notFound';
import { errorHandler } from './core/middleware/errorHandler';

// Routes
import moviesRouter from './modules/movies/movies.routes';
import tvRouter from './modules/tv/tv.routes';
import usersRouter from './modules/users/users.routes';
import reviewsRouter from './modules/reviews/reviews.routes';
import watchlistsRouter from './modules/watchlists/watchlists.routes';
import diaryRouter from './modules/diary/diary.routes';
import watchedRouter from './modules/watched/watched.routes';
import listsRouter from './modules/lists/lists.routes';
import socialRouter from './modules/social/social.routes';
import notificationsRouter from './modules/notifications/notifications.routes';



const app = express();

// Basic Security & Performance Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request context and logs
app.use(injectRequestId);
app.use(requestLogger);

// Global Health Check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Rate limiting (applied to all api endpoints)
app.use('/api', rateLimiter);

// Module API Routes
app.use('/api/v1/movies', moviesRouter);
app.use('/api/v1/tv', tvRouter);
app.use('/api/v1/users', usersRouter);
app.use('/api/v1/reviews', reviewsRouter);
app.use('/api/v1/watchlists', watchlistsRouter);
app.use('/api/v1/diary', diaryRouter);
app.use('/api/v1/watched', watchedRouter);
app.use('/api/v1/lists', listsRouter);
app.use('/api/v1/social', socialRouter);
app.use('/api/v1/notifications', notificationsRouter);

// 404 & Global Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
export { app };
