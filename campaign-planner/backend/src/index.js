import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import generateCampaignRouter from './routes/generateCampaign.js';

const app = express();
app.use(express.json({ limit: '1mb' }));

const staticAllowedOrigins = [
  'http://localhost:5173', // Vite local dev
];

const extraOrigins = (process.env.EXTRA_ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = [...staticAllowedOrigins, ...extraOrigins];

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (curl, server-to-server) with no origin header
      if (!origin) return callback(null, true);

      const isAllowed =
        allowedOrigins.includes(origin) || /\.vercel\.app$/.test(origin);

      if (isAllowed) return callback(null, true);
      return callback(new Error('Blocked by CORS policy'));
    },
    credentials: true,
  })
);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', generateCampaignRouter);

const PORT = process.env.PORT || 10000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Campaign Planner API listening on port ${PORT}`);
});
