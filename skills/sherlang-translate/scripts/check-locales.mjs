#!/usr/bin/env node
// Deterministic QA validator for JSON locale files (Node >= 18, zero dependencies).
// Usage: node check-locales.mjs <source.json> <target.json> [--max-expansion=1.45]

import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const flags = Object.fromEntries(
  args.filter((a) => a.startsWith('--')).map((a) => {
    const [k, v] = a.slice(2).split('=');
    return [k, v ?? true];
  }),
);
const positional = args.filter((a) => !a.startsWith('--'));

if (positional.length < 2) {
  console.error('Usage: node check-locales.mjs <source.json> <target.json> [--max-expansion=1.45]');
  process.exit(2);
}

const maxExpansion = Number(flags['max-expansion'] || 1.45);

function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

// Extract unique interpolation tokens & inline tags: {{x}}, {x}, %s, %1$s, $1, <0>, </0>, <tag>
function extractTokens(str) {
  if (typeof str !== 'string') return [];
  const re = /\{\{[^}]+\}\}|\{[a-zA-Z0-9_]+(?=,|\})|%(?:\d+\$)?[sdif]|<\s*\/?\s*[a-zA-Z0-9_-]+(?:\s+[^>]*)?>/g;
  return [...new Set((str.match(re) || []).map((t) => t.replace(/\s+/g, ' ').trim()))].sort();
}

const src = flatten(JSON.parse(readFileSync(positional[0], 'utf8')));
const tgt = flatten(JSON.parse(readFileSync(positional[1], 'utf8')));

const errors = [];
const warnings = [];

for (const key of Object.keys(src)) {
  if (!(key in tgt)) {
    errors.push(`MISSING key: ${key}`);
    continue;
  }
  const s = src[key];
  const t = tgt[key];
  if (typeof s !== typeof t) {
    errors.push(`TYPE mismatch at ${key}: source=${typeof s}, target=${typeof t}`);
    continue;
  }
  if (typeof s !== 'string') continue;
  if (s.trim() && !t.trim()) {
    errors.push(`EMPTY translation at ${key}`);
    continue;
  }
  const sTok = extractTokens(s);
  const tTok = extractTokens(t);
  if (JSON.stringify(sTok) !== JSON.stringify(tTok)) {
    errors.push(`PLACEHOLDER mismatch at ${key}: source=${JSON.stringify(sTok)} target=${JSON.stringify(tTok)}`);
  }
  if (s === t && s.trim().split(/\s+/).length >= 4) {
    warnings.push(`UNTRANSLATED (identical >=4 words) at ${key}: "${t.slice(0, 60)}"`);
  }
  if (s.length >= 6 && s.length <= 32 && t.length / s.length > maxExpansion) {
    warnings.push(`EXPANSION (${(t.length / s.length).toFixed(2)}x) at short UI key ${key}: "${s}" -> "${t}"`);
  }
}

for (const key of Object.keys(tgt)) {
  if (!(key in src)) warnings.push(`EXTRA orphan key: ${key}`);
}

const total = Object.keys(src).length;
console.log(`Checked ${total} keys (${positional[0]} -> ${positional[1]}): ${errors.length} error(s), ${warnings.length} warning(s)`);
for (const e of errors) console.log(`  [ERR]  ${e}`);
for (const w of warnings) console.log(`  [WARN] ${w}`);

process.exit(errors.length ? 1 : 0);
