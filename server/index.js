import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import createAiRouter from './routes/ai.js';

// Load server/.env (project root/server/.env)
dotenv.config({ path: './server/.env' });

const PORT = process.env.PORT || 3000;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

if (!OPENROUTER_API_KEY) {
  console.error('Missing OPENROUTER_API_KEY in server environment. Set OPENROUTER_API_KEY and restart.');
  process.exit(1);
}

const app = express();

// CORS - only allow the Vite dev origin during development
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

// Mount AI router at /api/ai
app.use('/api/ai', createAiRouter());

// Basic health check
app.get('/healthz', (_req, res) => res.json({ status: 'ok' }));

app.use((err, _req, res, _next) => {
  console.error('Server error', err && err.message ? err.message : err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
