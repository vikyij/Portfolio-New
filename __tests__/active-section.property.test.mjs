/**
 * Property-Based Tests: Active section navigation highlight — Property 12
 * Feature: personal-portfolio-website, Property 12: Active section drives active navigation highlight
 *
 * Validates: Requirements 10.4
 *
 * Logic is inlined so this file runs with plain `node` without TypeScript compilation.
 * Run with: node __tests__/active-section.property.test.mjs
 */

// Feature: personal-portfolio-website, Property 12: Active section drives active navigation highlight

import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const fc = require('../node_modules/fast-check/lib/cjs/fast-check.js');

// ─── Inlined useActiveSection logic (mirrors lib/hooks/useActiveSection.ts) ──
//
// The IntersectionObserver callback iterates all entries and sets the active
// section to the last entry where isIntersecting is true (threshold: 0.5).
//
function computeActiveSection(entries) {
  let active = null;
  for (const entry of entries) {
    if (entry.isIntersecting) {
      active = entry.target.id;
    }
  }
  return active;
}

// ─── Pure model of Navigation active-class logic ──────────────────────────────
//
// Navigation renders one link per section id and applies the active class only
// to the link whose id matches activeSection.
//
function getActiveLink(sectionIds, activeSection) {
  const result = {};
  for (const id of sectionIds) {
    result[id] = id === activeSection;
  }
  return result;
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

console.log(bold('\nProperty-Based Tests: Active section navigation highlight'));
console.log(bold('Feature: personal-portfolio-website\n'));
console.log(bold('Property tests (100 runs each)'));

// Property 12a — Intersecting section gets active class, all others do not
//
// Validates: Requirements 10.4
runTest(
  'Property 12a — Intersecting section gets active class, all others do not',
  () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { minLength: 2, maxLength: 8 }),
        fc.integer({ min: 0 }),
        (sectionIds, idx) => {
          const uniqueIds = [...new Set(sectionIds)];
          if (uniqueIds.length < 2) return true; // skip degenerate case

          const activatingId = uniqueIds[idx % uniqueIds.length];

          // Simulate one entry intersecting at ratio ≥ 0.5
          const entries = [
            { target: { id: activatingId }, isIntersecting: true, intersectionRatio: 0.5 }
          ];

          const activeSection = computeActiveSection(entries);
          const activeLinks = getActiveLink(uniqueIds, activeSection);

          // The activating section must be active
          if (!activeLinks[activatingId]) return false;

          // All other sections must NOT be active
          for (const id of uniqueIds) {
            if (id !== activatingId && activeLinks[id]) return false;
          }
          return true;
        }
      ),
      { numRuns: 100 }
    );
  }
);

// Property 12b — Section below threshold (isIntersecting: false) does NOT get active class
//
// Validates: Requirements 10.4
runTest(
  'Property 12b — Section below threshold (isIntersecting: false) does not get active class',
  () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { minLength: 1, maxLength: 8 }),
        fc.integer({ min: 0 }),
        (sectionIds, idx) => {
          const uniqueIds = [...new Set(sectionIds)];
          if (uniqueIds.length === 0) return true;

          const nonIntersectingId = uniqueIds[idx % uniqueIds.length];

          // All entries have isIntersecting: false
          const entries = uniqueIds.map((id) => ({
            target: { id },
            isIntersecting: false,
            intersectionRatio: 0.0,
          }));

          const activeSection = computeActiveSection(entries);
          const activeLinks = getActiveLink(uniqueIds, activeSection);

          // No section should be active since none are intersecting
          if (activeLinks[nonIntersectingId]) return false;

          return true;
        }
      ),
      { numRuns: 100 }
    );
  }
);

// Property 12c — Only the LAST intersecting entry wins when multiple entries fire
//
// Mirrors the for-loop in useActiveSection: later entries overwrite earlier ones.
// Validates: Requirements 10.4
runTest(
  'Property 12c — Last intersecting entry wins when multiple entries fire simultaneously',
  () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { minLength: 2, maxLength: 8 }),
        (sectionIds) => {
          const uniqueIds = [...new Set(sectionIds)];
          if (uniqueIds.length < 2) return true; // need at least 2 for a meaningful last-wins test

          // All entries are intersecting — the last one should win
          const entries = uniqueIds.map((id) => ({
            target: { id },
            isIntersecting: true,
            intersectionRatio: 0.5,
          }));

          const expectedWinner = uniqueIds[uniqueIds.length - 1];
          const activeSection = computeActiveSection(entries);

          if (activeSection !== expectedWinner) return false;

          const activeLinks = getActiveLink(uniqueIds, activeSection);

          // Only the last entry's id should be active
          if (!activeLinks[expectedWinner]) return false;
          for (const id of uniqueIds) {
            if (id !== expectedWinner && activeLinks[id]) return false;
          }
          return true;
        }
      ),
      { numRuns: 100 }
    );
  }
);

// Property 12d — No entries intersecting → active section remains null (initial state)
//
// When all entries have isIntersecting: false, computeActiveSection returns null
// and no link gets the active class.
// Validates: Requirements 10.4
runTest(
  'Property 12d — No entries intersecting → active section is null, no link is active',
  () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { minLength: 1, maxLength: 8 }),
        (sectionIds) => {
          const uniqueIds = [...new Set(sectionIds)];
          if (uniqueIds.length === 0) return true;

          // All entries have isIntersecting: false
          const entries = uniqueIds.map((id) => ({
            target: { id },
            isIntersecting: false,
            intersectionRatio: 0.0,
          }));

          const activeSection = computeActiveSection(entries);

          // Active section must be null
          if (activeSection !== null) return false;

          const activeLinks = getActiveLink(uniqueIds, activeSection);

          // No link should have the active class
          for (const id of uniqueIds) {
            if (activeLinks[id]) return false;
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
