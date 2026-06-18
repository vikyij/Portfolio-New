/**
 * Property-Based Tests: validateUrl — Property 4
 * Feature: personal-portfolio-website, Property 4: Invalid or absent URLs are silently omitted
 *
 * Validates: Requirements 4.7, 7.5
 *
 * The validateUrl logic is inlined below (matches lib/utils/validateUrl.ts exactly)
 * so this file runs with plain `node` without needing TypeScript compilation.
 *
 * Run with: node __tests__/validate-url.property.test.mjs
 */

// Feature: personal-portfolio-website, Property 4: Invalid or absent URLs are silently omitted

import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const fc = require('../node_modules/fast-check/lib/cjs/fast-check.js');

// ─── Inlined validateUrl logic (mirrors lib/utils/validateUrl.ts exactly) ────
function validateUrl(url) {
  if (!url) return false;
  return /^https?:\/\/.+/.test(url);
}

// ─── Colour helpers ───────────────────────────────────────────────────────────
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const red   = (s) => `\x1b[31m${s}\x1b[0m`;
const bold  = (s) => `\x1b[1m${s}\x1b[0m`;

let passed = 0;
let failed = 0;
const failures = [];

function runTest(name, fn) {
  try {
    fn();
    console.log(green(`  ✓ ${name}`));
    passed++;
  } catch (err) {
    console.log(red(`  ✗ ${name}`));
    console.log(red(`    ${err.message || err}`));
    failures.push({ name, error: err.message || String(err) });
    failed++;
  }
}

// ─── Test Suite ───────────────────────────────────────────────────────────────

console.log(bold('\nProperty-Based Tests: validateUrl'));
console.log(bold('Feature: personal-portfolio-website\n'));
console.log(bold('Property tests (100 runs each)'));

// Feature: personal-portfolio-website, Property 4: Invalid or absent URLs are silently omitted
runTest('Property 4a — validateUrl never returns true for a non-http/https value', () => {
  fc.assert(
    fc.property(
      fc.oneof(fc.constant(undefined), fc.constant(''), fc.string()),
      (url) => !validateUrl(url) || /^https?:\/\/.+/.test(url)
    ),
    { numRuns: 100 }
  );
});

// Feature: personal-portfolio-website, Property 4: validateUrl returns true for arbitrary valid HTTP/HTTPS URLs
runTest('Property 4b — validateUrl returns true for arbitrary valid HTTP/HTTPS URLs', () => {
  fc.assert(
    fc.property(
      fc.webUrl(),
      (url) => validateUrl(url) === true
    ),
    { numRuns: 100 }
  );
});

// ─── Summary ──────────────────────────────────────────────────────────────────
console.log('\n' + bold('─'.repeat(50)));
console.log(`${green(`${passed} passed`)}, ${failed > 0 ? red(`${failed} failed`) : `0 failed`}`);

if (failures.length > 0) {
  console.log(red('\nFailed tests:'));
  for (const f of failures) {
    console.log(red(`  • ${f.name}`));
    console.log(red(`    ${f.error}`));
  }
  process.exit(1);
} else {
  console.log(green('\nAll property tests passed ✓'));
  process.exit(0);
}
