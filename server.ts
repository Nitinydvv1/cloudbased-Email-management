import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './server/config/db';
import authRoutes from './server/routes/auth';
import emailRoutes from './server/routes/email';
import analyticsRoutes from './server/routes/analytics';
import { startEmailWorker } from './server/workers/emailWorker';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize services
  connectDB().catch(err => console.error('Immediate DB connect failed:', err));
  
  try {
    startEmailWorker();
  } catch (err) {
    console.error('Failed to start Email Worker:', err);
  }

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/emails', emailRoutes);
  app.use('/api/analytics', analyticsRoutes);
  
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
