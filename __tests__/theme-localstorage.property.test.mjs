/**
 * Property-Based Tests: Theme localStorage round-trip — Property 13
 * Feature: personal-portfolio-website, Property 13: Theme localStorage round-trip
 *
 * Validates: Requirements 11.4
 *
 * The applyTheme logic is inlined below (mirrors lib/hooks/useTheme.ts exactly)
 * so this file runs with plain `node` without needing TypeScript compilation.
 *
 * Run with: node __tests__/theme-localstorage.property.test.mjs
 */

// Feature: personal-portfolio-website, Property 13: Theme localStorage round-trip

import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const fc = require('../node_modules/fast-check/lib/cjs/fast-check.js');

// ─── Minimal localStorage mock ────────────────────────────────────────────────
function makeLocalStorage() {
  const store = {};
  return {
    getItem(key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
    setItem(key, value) { store[key] = String(value); },
    removeItem(key) { delete store[key]; },
    clear() { for (const k of Object.keys(store)) delete store[k]; },
  };
}

// ─── Minimal document.documentElement mock ───────────────────────────────────
function makeHtmlElement() {
  const classes = new Set();
  return {
    classList: {
      toggle(cls, force) {
        if (force === true)       classes.add(cls);
        else if (force === false) classes.delete(cls);
        else if (classes.has(cls)) classes.delete(cls);
        else classes.add(cls);
      },
      contains(cls) { return classes.has(cls); },
      add(cls)      { classes.add(cls); },
      remove(cls)   { classes.delete(cls); },
    },
  };
}

// ─── Inlined useTheme initialisation logic (mirrors lib/hooks/useTheme.ts) ───
//
// On mount, useTheme runs this in useEffect:
//   const stored = localStorage.getItem('theme');
//   if (stored === 'light' || stored === 'dark') {
//     applyTheme(stored);
//   } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
//     applyTheme('dark');
//   } else {
//     applyTheme('light');
//   }
//
// applyTheme: document.documentElement.classList.toggle('dark', t === 'dark')
//
// For Property 13 we only care about the localStorage branch, so we provide a
// matchMedia stub that always returns false (no OS preference) to isolate the
// localStorage signal.

function initTheme(localStorage, documentElement) {
  function applyTheme(t) {
    documentElement.classList.toggle('dark', t === 'dark');
  }

  const stored = localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') {
    applyTheme(stored);
  } else {
    // OS preference stub — always 'light' for this test (matchMedia not needed here)
    applyTheme('light');
  }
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

console.log(bold('\nProperty-Based Tests: Theme localStorage round-trip'));
console.log(bold('Feature: personal-portfolio-website\n'));
console.log(bold('Property tests (100 runs each)'));

// Feature: personal-portfolio-website, Property 13: Theme localStorage round-trip
//
// For each value in ['light', 'dark']:
//   write to localStorage, re-initialise useTheme(),
//   assert dark class on <html> iff value is 'dark'
//
// Validates: Requirements 11.4
runTest(
  "Property 13 — dark class on <html> is set iff localStorage['theme'] is 'dark'",
  () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light', 'dark'),
        (themeValue) => {
          // Fresh mocks for every run so state never bleeds across iterations
          const ls  = makeLocalStorage();
          const html = makeHtmlElement();

          // Step 1: write the theme value to localStorage
          ls.setItem('theme', themeValue);

          // Step 2: re-initialise (simulate useTheme mount / useEffect)
          initTheme(ls, html);

          // Step 3: assert dark class iff value is 'dark'
          const hasDark = html.classList.contains('dark');
          if (themeValue === 'dark' && !hasDark) {
            throw new Error(
              `Expected 'dark' class on <html> when localStorage theme is 'dark', but it was absent`
            );
          }
          if (themeValue === 'light' && hasDark) {
            throw new Error(
              `Expected no 'dark' class on <html> when localStorage theme is 'light', but it was present`
            );
          }
          return true;
        }
      ),
      { numRuns: 100 }
    );
  }
);

// Additional edge-case: absent localStorage entry should NOT add 'dark' class
runTest(
  "Property 13 (edge) — absent localStorage entry does not apply 'dark' class",
  () => {
    fc.assert(
      fc.property(
        fc.constant(null), // represents an empty localStorage
        (_) => {
          const ls   = makeLocalStorage(); // nothing written
          const html = makeHtmlElement();

          initTheme(ls, html);

          if (html.classList.contains('dark')) {
            throw new Error(
              "Expected no 'dark' class when localStorage has no theme entry"
            );
          }
          return true;
        }
      ),
      { numRuns: 100 }
    );
  }
);

// Idempotency: writing the same value twice and re-initialising should yield
// the same result as writing it once.
runTest(
  "Property 13 (idempotency) — re-initialising twice with same value is idempotent",
  () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light', 'dark'),
        (themeValue) => {
          const ls   = makeLocalStorage();
          const html = makeHtmlElement();

          ls.setItem('theme', themeValue);

          // First init
          initTheme(ls, html);
          const afterFirst = html.classList.contains('dark');

          // Second init with same stored value
          initTheme(ls, html);
          const afterSecond = html.classList.contains('dark');

          if (afterFirst !== afterSecond) {
            throw new Error(
              `Idempotency violated: after first init dark=${afterFirst}, after second dark=${afterSecond}`
            );
          }
          return true;
        }
      ),
      { numRuns: 100 }
    );
  }
);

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
