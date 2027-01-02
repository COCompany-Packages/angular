import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = process.cwd();
const errors = [];

// 1. Verify Node.js >= 26 and native Temporal API
const major = Number(process.versions.node.split('.')[0]);
if (major < 26) {
  errors.push(`Node.js >= 26 is required; detected v${process.versions.node}.`);
}
if (typeof globalThis.Temporal === 'undefined') {
  errors.push('Global TC39 Temporal API is not available in this runtime.');
}

const CODE_DIRS = [
  'src',
  'components',
  'directives',
  'forms',
  'guards',
  'interceptors',
  'media',
  'pipes',
  'services',
  'tests',
  join('showcase', 'src'),
];

const FORBIDDEN_DATE = /\b(?:new\s+Date|Date\.(?:now|parse|UTC)|instanceof\s+Date|NativeDateAdapter)\b|\.(?:toISOString|getTime)\(\)|:\s*Date\b/;
const SELECTOR_REGEX = /selector:\s*['"`]([^'"`]+)['"`]/;

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'out-tsc' || entry.name === 'api') continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// 2. Scan library & test TypeScript sources for forbidden Date APIs and selector rules
for (const relDir of CODE_DIRS) {
  const isShowcase = relDir.startsWith('showcase');
  for (const file of walk(join(ROOT, relDir))) {
    if (extname(file) !== '.ts') continue;
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (FORBIDDEN_DATE.test(line)) {
        errors.push(`Forbidden legacy Date API in ${file}:${idx + 1}: ${line.trim()}`);
      }
      if (!isShowcase) {
        const selMatch = line.match(SELECTOR_REGEX);
        if (selMatch) {
          const sel = selMatch[1];
          if (sel.toLowerCase().includes('company')) {
            errors.push(`Forbidden "company" in selector "${sel}" at ${file}:${idx + 1}`);
          }
          const isValidElement = /^co-[a-z0-9-]+$/.test(sel);
          const isValidDirective = /^\[co[A-Z][A-Za-z0-9]*\]$/.test(sel);
          if (!isValidElement && !isValidDirective) {
            errors.push(`Selector "${sel}" must follow "co-[name]" or "[coDirective]" at ${file}:${idx + 1}`);
          }
        }
      }
    });
  }
}

// 3. Verify bilingual Markdown documentation pairs (.md + .es.md)
const mdFiles = [
  ...readdirSync(ROOT).filter((f) => f.endsWith('.md') && !f.startsWith('.') && f !== 'AGENTS.md' && f !== 'CLAUDE.md').map((f) => join(ROOT, f)),
  ...walk(join(ROOT, 'docs')).filter((f) => f.endsWith('.md')),
];
const mdSet = new Set(mdFiles);
for (const file of mdFiles) {
  if (file.endsWith('.es.md')) {
    const en = file.slice(0, -'.es.md'.length) + '.md';
    if (!mdSet.has(en)) errors.push(`Missing English counterpart for ${file}`);
  } else {
    const es = file.slice(0, -'.md'.length) + '.es.md';
    if (!mdSet.has(es)) errors.push(`Missing Spanish counterpart for ${file}`);
  }
}

if (errors.length > 0) {
  console.error('Policy check failed:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log('Policy check passed: Node >= 26, Temporal-only, co-* selectors, bilingual docs verified.');
