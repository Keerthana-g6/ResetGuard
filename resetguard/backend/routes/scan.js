import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { runSecurityScan } from '../services/scanner.js';
import { getAIAnalysis } from '../services/ai.js';
import { saveScan } from '../utils/db.js';

const router = express.Router();

function validateUrl(req, res, next) {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json({ error: 'URL must use http or https' });
    }
  } catch (_) {
    return res.status(400).json({ error: 'Invalid URL format' });
  }
  next();
}

router.post('/', validateUrl, async (req, res) => {
  const { url, checks = [] } = req.body;
  try {
    console.log(`\n[SCAN] Starting scan for: ${url}`);
    const start = Date.now();

    const { score, verdict, findings, threats } = await runSecurityScan(url, checks);
    const aiAnalysis = await getAIAnalysis(url, findings, score);
    const elapsed = ((Date.now() - start) / 1000).toFixed(2);

    const result = {
      id: uuidv4(),
      url,
      score,
      verdict,
      findings,
      threats,
      aiAnalysis,
      scanDuration: parseFloat(elapsed),
      scannedAt: new Date().toISOString(),
    };

    await saveScan(result);
    console.log(`[SCAN] Complete in ${elapsed}s — Score: ${score}/100 (${verdict})`);
    res.json({ success: true, result });
  } catch (err) {
    console.error('[SCAN ERROR]', err);
    res.status(500).json({ error: 'Scan failed: ' + err.message });
  }
});

export default router;
