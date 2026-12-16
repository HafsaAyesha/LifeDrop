import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler.js';
import { healthRoutes } from './routes/healthRoutes.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use('/api', rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Try again shortly.' },
}));
app.use('/api', express.json({ limit: '16kb' }), healthRoutes);
app.use((_request, response) => {
  response.status(404).json({ success: false, message: 'Route not found.' });
});
app.use(errorHandler);
