// Zero-dependency bundler: turns the ESM sources into dist/sherlang.iife.js (window.Sherlang)
// for people who want a single <script>. npm users import the ESM sources directly.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const order = [];
const seen = new Set();

// Our sources never start a line inside a template literal with // or /*, so line-level comment
// stripping is safe here (and keeps the bundle dependency-free).
function strip(code) {
  const out = [];
  let inBlock = false;
  for (const line of code.split('\n')) {
    const t = line.trim();
    if (inBlock) {
      if (t.includes('*/')) inBlock = false;
      continue;
    }
    if (t.startsWith('/*') && !t.startsWith('/*!')) {
      if (!t.includes('*/')) inBlock = true;
      continue;
    }
    if (t.startsWith('//') || t === '') continue;
    out.push(line.replace(/^\s+/, ''));
  }
  return out.join('\n');
}

function transform(file) {
  let code = strip(readFileSync(file, 'utf8'));
  const id = relative(root, file);
  const deps = [];
  const exportsList = [];
  const dep = (spec) => {
    const target = resolve(dirname(file), spec);
    deps.push(target);
    return relative(root, target);
  };
  code = code.replace(/^import\s*\{([^}]*)\}\s*from\s*['"](\.[^'"]+)['"];?/gms, (_, names, spec) => {
    const binds = names.split(',').map((s) => s.trim()).filter(Boolean).map((s) => s.replace(/\s+as\s+/, ': '));
    return `const { ${binds.join(', ')} } = __req(${JSON.stringify(dep(spec))});`;
  });
  code = code.replace(/^import\s*\*\s*as\s+(\w+)\s+from\s*['"](\.[^'"]+)['"];?/gm, (_, name, spec) => `const ${name} = __req(${JSON.stringify(dep(spec))});`);
  code = code.replace(/^export\s*\{([^}]*)\}\s*from\s*['"](\.[^'"]+)['"];?/gm, (_, names, spec) => {
    const t = `__t${exportsList.length}_${Math.random().toString(36).slice(2, 6)}`;
    const parts = names.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
      const [from, to] = s.split(/\s+as\s+/);
      return `Object.defineProperty(__exports, ${JSON.stringify(to || from)}, { enumerable: true, get: () => ${t}.${from} });`;
    });
    return `const ${t} = __req(${JSON.stringify(dep(spec))}); ${parts.join(' ')}`;
  });
  code = code.replace(/^export\s+(async\s+)?function\s+(\w+)/gm, (_, a, name) => {
    exportsList.push(name);
    return `${a || ''}function ${name}`;
  });
  code = code.replace(/^export\s+(const|let|var|class)\s+(\w+)/gm, (_, kw, name) => {
    exportsList.push(name);
    return `${kw} ${name}`;
  });
  if (/^\s*(import|export)\s/m.test(code)) throw new Error(`untransformed import/export left in ${id}`);
  const tail = exportsList.map((n) => `Object.defineProperty(__exports, ${JSON.stringify(n)}, { enumerable: true, get: () => ${n} });`).join('\n');
  return { id, deps, body: `${code}\n${tail}` };
}

function visit(file) {
  if (seen.has(file)) return;
  seen.add(file);
  const mod = transform(file);
  mod.deps.forEach(visit);
  order.push(mod);
}

visit(join(root, 'src/index.js'));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const out = `/*! sherlang v${pkg.version} · MIT · https://github.com/AnnenkovLabs/sherlang */
(function (global) {
  'use strict';
  var __defs = {}, __cache = {};
  function __def(id, fn) { __defs[id] = fn; }
  function __req(id) {
    if (__cache[id]) return __cache[id];
    var __exports = (__cache[id] = {});
    __defs[id](__exports, __req);
    return __exports;
  }
${order.map((m) => `  __def(${JSON.stringify(m.id)}, function (__exports, __req) {\n${m.body}\n  });`).join('\n')}
  global.Sherlang = __req('src/index.js');
})(typeof globalThis !== 'undefined' ? globalThis : this);
`;
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/sherlang.iife.js'), out);
console.log(`dist/sherlang.iife.js  ${(out.length / 1024).toFixed(1)} KB  (${(gzipSync(out, { level: 9 }).length / 1024).toFixed(1)} KB gzip, ${order.length} modules)`);
