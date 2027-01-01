import express from 'express';
import { qirovAdviceApi } from './qirov-advice.mjs';

const app = express();
app.disable('x-powered-by');
app.get('/healthz', (_req, res) => res.sendStatus(200));
app.use('/api/qirov/advice', qirovAdviceApi({
  apiKey: process.env.QIROV_ZAI_KEY,
  origin: 'https://vesnauz.onrender.com'
}));

app.listen(Number(process.env.PORT || 10000), '0.0.0.0');
