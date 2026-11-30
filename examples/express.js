// Express: Accept-Language + your CDN headers + (optionally) server-side IP mirrors.
import express from 'express';
import { analyzeRequest, TIMEZONE_COOKIE_SNIPPET } from 'sherlang/server';

const app = express();
app.get('/', async (req, res) => {
  const r = await analyzeRequest(req, { supported: ['en', 'uk', 'pl'], lookup: { providers: ['ipapicom', 'geojs'] } });
  res.send(`<!doctype html><html lang="${r.language}"><script>${TIMEZONE_COOKIE_SNIPPET}</script><h1>${r.language}</h1><pre>${JSON.stringify(r.reasons.map((x) => x.text), null, 2)}</pre></html>`);
});
app.listen(3000);
