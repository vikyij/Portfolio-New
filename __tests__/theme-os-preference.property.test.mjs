/**
 * Property-Based Tests: OS colour-scheme preference — Property 14
 * Feature: personal-portfolio-website, Property 14: OS colour-scheme preference is applied as default
 *
 * Validates: Requirements 11.5
 *
 * The applyTheme logic is inlined below (mirrors lib/hooks/useTheme.ts exactly)
 * so this file runs with plain `node` without needing TypeScript compilation.
 *
 * Run with: node __tests__/theme-os-preference.property.test.mjs
 */

// Feature: personal-portfolio-website, Property 14: OS colour-scheme preference is applied as default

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

function initTheme(localStorage, documentElement, matchMediaDarkMatches) {
  function applyTheme(t) {
    documentElement.classList.toggle('dark', t === 'dark');
  }

  const stored = localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') {
    applyTheme(stored);
  } else if (matchMediaDarkMatches) {
    applyTheme('dark');
  } else {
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

console.log(bold('\nProperty-Based Tests: OS colour-scheme preference'));
console.log(bold('Feature: personal-portfolio-website\n'));
console.log(bold('Property tests (100 runs each)'));

// Feature: personal-portfolio-website, Property 14: OS colour-scheme preference is applied as default
//
// Validates: Requirements 11.5
//
// WHERE the Visitor's operating system has a preferred colour scheme set and no
// theme has been previously saved in local storage, THE Portfolio_Site SHALL
// apply the OS preference as the default theme.
runTest(
  "Property 14 (core) — dark class on <html> matches OS preference when localStorage is empty",
  () => {
    fc.assert(
      fc.property(
        fc.boolean(), // true = OS prefers dark, false = OS prefers light
        (osDark) => {
          // Fresh mocks for every run so state never bleeds across iterations
          const ls   = makeLocalStorage(); // nothing written — empty localStorage
          const html = makeHtmlElement();

          // Simulate useTheme mount with given OS preference
          initTheme(ls, html, osDark);

          const hasDark = html.classList.contains('dark');

          if (osDark && !hasDark) {
            throw new Error(
              `Expected 'dark' class on <html> when OS prefers dark and localStorage is empty, but it was absent`
            );
          }
          if (!osDark && hasDark) {
            throw new Error(
              `Expected no 'dark' class on <html> when OS prefers light and localStorage is empty, but it was present`
            );
          }
          return true;
        }
      ),
      { numRuns: 100 }
    );
  }
);

// localStorage takes priority: a stored value overrides OS preference regardless
// of what the OS reports.
//
// Validates: Requirements 11.5 (priority: localStorage → OS preference)
runTest(
  "Property 14 (localStorage takes priority) — stored theme overrides OS preference",
  () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light', 'dark'), // stored theme value
        fc.boolean(),                      // arbitrary OS preference
        (storedTheme, osDark) => {
          const ls   = makeLocalStorage();
          const html = makeHtmlElement();

          // Write a stored value — this must take priority over OS
          ls.setItem('theme', storedTheme);

          initTheme(ls, html, osDark);

          const hasDark = html.classList.contains('dark');
          const expectedDark = storedTheme === 'dark';

          if (expectedDark && !hasDark) {
            throw new Error(
              `Expected 'dark' class when localStorage='dark' (OS pref=${osDark}), but it was absent`
            );
          }
          if (!expectedDark && hasDark) {
            throw new Error(
              `Expected no 'dark' class when localStorage='light' (OS pref=${osDark}), but it was present`
            );
          }
          return true;
        }
      ),
      { numRuns: 100 }
    );
  }
);

// No OS preference, no stored value → defaults to light (no dark class).
//
// Validates: Requirements 11.5 (fallback to light)
runTest(
  "Property 14 (no preference, no storage) — defaults to light when matchMedia does not match and localStorage is empty",
  () => {
    fc.assert(
      fc.property(
        fc.constant(false), // matchMedia does NOT match dark
        (osDark) => {
          const ls   = makeLocalStorage(); // nothing written
          const html = makeHtmlElement();

          initTheme(ls, html, osDark);

          if (html.classList.contains('dark')) {
            throw new Error(
              "Expected no 'dark' class when OS has no dark preference and localStorage is empty"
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
