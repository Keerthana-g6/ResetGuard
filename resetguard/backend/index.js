import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import scanRouter from './routes/scan.js';
import historyRouter from './routes/history.js';
import { initDB } from './utils/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: 'Too many requests, slow down.' }
}));

app.use('/api/scan', scanRouter);
app.use('/api/history', historyRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '2.0.0' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Async start
(async () => {
  await initDB();
  app.listen(PORT, () => {
    console.log(`\n🛡️  ResetGuard API running at http://localhost:${PORT}\n`);
  });
})();
