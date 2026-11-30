// Cloudflare Worker: request.cf already knows country, ASN and AS organisation.
import { analyzeRequest } from 'sherlang/server';

export default {
  async fetch(request) {
    const r = await analyzeRequest(request, { supported: ['en', 'uk', 'pl', 'ru'], default: 'en' });
    return Response.json({ language: r.language, ask: r.ask, options: r.options.map((o) => o.label), network: r.network?.type, origin: r.origin.slice(0, 3) });
  },
};
