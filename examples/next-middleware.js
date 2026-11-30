// middleware.js — Next.js / Vercel: zero third-party calls, Vercel already sends geo headers.
import { NextResponse } from 'next/server';
import { analyzeRequest } from 'sherlang/server';

const SUPPORTED = ['en', 'uk', 'pl', 'ru'];

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (SUPPORTED.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return NextResponse.next();
  const r = await analyzeRequest(req, { supported: SUPPORTED, default: 'en' });
  // Never redirect crawlers: they must see every localized URL (hreflang does the rest).
  if (r.bot) return NextResponse.next();
  // Confident → route there. Unsure → render the default and let the client show the chooser.
  if (!r.ask) return NextResponse.redirect(new URL(`/${r.language}${pathname}`, req.url));
  const res = NextResponse.next();
  res.headers.set('x-sherlang-ask', r.options.map((o) => o.tag).join(','));
  return res;
}

export const config = { matcher: ['/((?!_next|api|.*\\..*).*)'] };
