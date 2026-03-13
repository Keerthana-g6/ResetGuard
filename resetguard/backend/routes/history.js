import express from 'express';
import { getHistory, getScanById } from '../utils/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const history = await getHistory(limit);
  res.json({ history });
});

router.get('/:id', async (req, res) => {
  const scan = await getScanById(req.params.id);
  if (!scan) return res.status(404).json({ error: 'Scan not found' });
  res.json({ scan });
});

export default router;
