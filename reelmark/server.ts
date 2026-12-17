import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './server/config/db.ts';
import movieRoutes from './server/routes/movieRoutes.ts';
import { ensureSeedData } from './server/services/repository.ts';

/**
 * Reelmark MERN Entry Point (Node.js + Express)
 * ---------------------------------------------
 * 1. Connects to MongoDB (or local JSON fallback if MONGODB_URI is unset)
 * 2. Seeds starter films and community reviews
 * 3. Serves REST API endpoints under /api/*
 * 4. Serves React frontend via Vite middleware (dev) or dist/ (production)
 */
const PORT = 3000;

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '5mb' }));

  await connectDatabase();
  await ensureSeedData();

  // API Routes
  app.use('/api', movieRoutes);

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'reelmark-mern' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Reelmark MERN server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Reelmark server:', err);
  process.exit(1);
});
