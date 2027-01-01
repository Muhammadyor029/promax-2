import express from 'express';
import { hasPrivateDetails, topics } from '../src/alif/qirov-search.js';

const provider = 'https://api.z.ai/api/paas/v4/chat/completions';
const model = 'glm-4.7-flash';
const lifetime = 60 * 60 * 1000;

export function qirovAdviceApi({ apiKey = '', origin = '', fetcher = fetch } = {}) {
  const app = express();
  const cache = new Map();
  const pending = new Map();
  let budget = 12;
  let renewsAt = Date.now() + 60_000;
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    const source = req.headers.origin;
    if (origin) {
      if (source !== origin) return res.sendStatus(403);
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.vary('Origin');
    } else if (source && source !== `http://${req.headers.host}` && source !== `https://${req.headers.host}`) {
      return res.sendStatus(403);
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.get('/', (_req, res) => res.json({ available: Boolean(apiKey) }));
  app.post('/', express.json({ limit: '256b' }), async (req, res) => {
    const { topic, grade } = req.body ?? {};
    if (typeof topic !== 'string' || !Object.hasOwn(topics, topic) || !Number.isInteger(grade) || grade < 0 || grade > 4) {
      return res.sendStatus(400);
    }
    if (!apiKey) return res.sendStatus(503);

    const key = `${topic}:${grade}`;
    const now = Date.now();
    const saved = cache.get(key);
    if (saved && saved.expiresAt > now) return res.json(saved.result);

    let request = pending.get(key);
    if (!request) {
      if (now >= renewsAt) {
        budget = 12;
        renewsAt = now + 60_000;
      }
      if (!budget || pending.size >= 2) return res.sendStatus(429);
      budget -= 1;
      request = suggest(topic, grade)
        .then(result => {
          cache.set(key, { result, expiresAt: Date.now() + lifetime });
          return result;
        })
        .finally(() => pending.delete(key));
      pending.set(key, request);
    }

    try {
      res.json(await request);
    } catch {
      res.sendStatus(503);
    }
  });

  async function suggest(topic, grade) {
    const response = await fetcher(provider, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(9500),
      redirect: 'error',
      body: JSON.stringify({
        model,
        thinking: { type: 'disabled' },
        response_format: { type: 'json_object' },
        max_tokens: 230,
        temperature: 0.25,
        messages: [
          { role: 'system', content: 'You are Qirov, a grade 1–4 study helper. Teach exactly the given subject. Output a JSON object with one string property tip. Write two brief, accurate sentences of advice in natural Latin-script Uzbek, with one concrete example or a short exercise. Address the pupil directly. Avoid personal questions, unsafe activities, other topics, links, game names, invented claims and Markdown.' },
          { role: 'user', content: `Mavzu: ${topics[topic].label}. Daraja: ${grade ? `${grade}-sinf` : 'boshlang‘ich sinf'}.` }
        ]
      })
    });
    if (!response.ok) throw Error('Advice provider unavailable');
    const data = await response.json();
    const output = JSON.parse(data.choices?.[0]?.message?.content ?? '{}');
    const tip = typeof output.tip === 'string' ? output.tip.trim().replace(/\s+/g, ' ') : '';
    if (tip.length < 24 || tip.length > 360 || /[<>\[\]`]|https?:|www\./i.test(tip) || hasPrivateDetails(tip)) {
      throw Error('Invalid advice');
    }
    return { provider: 'zai', model, tip };
  }

  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    res.sendStatus(error.status === 413 ? 413 : 400);
  });
  return (req, res, next) => app(req, res, next);
}
