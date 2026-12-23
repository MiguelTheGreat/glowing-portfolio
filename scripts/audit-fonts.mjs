import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const FORBIDDEN = [
  'Inter',
  'Space Grotesk',
  'Plus Jakarta Sans',
  'JetBrains Mono',
];

const ROOTS = ['index.html', 'src'];
const EXTS = new Set(['.html', '.css', '.ts', '.tsx', '.js', '.jsx']);

function collectFiles(target) {
  const results = [];
  let stats;
  try {
    stats = statSync(target);
  } catch {
    return results;
  }
  if (stats.isFile()) {
    if (EXTS.has(extname(target))) results.push(target);
    return results;
  }
  for (const entry of readdirSync(target)) {
    results.push(...collectFiles(join(target, entry)));
  }
  return results;
}

const violations = [];
for (const root of ROOTS) {
  for (const file of collectFiles(root)) {
    const content = readFileSync(file, 'utf8');
    for (const font of FORBIDDEN) {
      const regex = new RegExp(`['"\\s,]${font.replace(/\s+/g, '\\s+')}['"\\s,;)]`, 'g');
      if (regex.test(content)) {
        violations.push(`${file}: found forbidden font "${font}"`);
      }
    }
  }
}

if (violations.length > 0) {
  console.error('Font audit failed:\n' + violations.join('\n'));
  process.exit(1);
}

console.log('Font audit passed: zero forbidden slop fonts detected.');
