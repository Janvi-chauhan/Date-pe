import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import multer from 'multer';
import { getEnv } from './config/env.js';
import analysisRoutes from './routes/analysisRoutes.js';

export function createApp() {
  const app = express();
  const env = getEnv();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigin.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST'],
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use(
    '/api/analyze',
    rateLimit({
      windowMs: 60 * 1000,
      max: 25,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        error: { code: 'TOO_MANY_REQUESTS', message: 'Rate limit exceeded. Wait a minute.' },
      },
    })
  );

  app.use('/api', analysisRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'API route not found.' },
    });
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        error: {
          code: err.code || 'UPLOAD_ERROR',
          message:
            err.code === 'LIMIT_FILE_SIZE'
              ? 'Image exceeds the 8 MB limit.'
              : err.message,
        },
      });
    }

    const status = err.statusCode || 500;
    if (status >= 500) console.error(`[Error ${status}]`, err.message);

    return res.status(status).json({
      success: false,
      error: {
        code: err.code || 'INTERNAL_SERVER_ERROR',
        message: err.message || 'Unexpected server error.',
      },
    });
  });

  return app;
}
