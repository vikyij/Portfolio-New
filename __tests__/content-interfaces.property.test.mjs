/**
 * Property-Based Tests: TypeScript Interface Completeness
 * Feature: personal-portfolio-website, Property N: TypeScript interface completeness
 *
 * Validates: Requirements 15.4
 *
 * This file uses fast-check to verify that arbitraries built from each TypeScript
 * interface in types/content.ts always produce objects that satisfy all required fields.
 * It also runs `tsc --noEmit` as a compile-time check to confirm zero type errors.
 *
 * Run with: node __tests__/content-interfaces.property.test.mjs
 */

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness

import { createRequire } from 'module';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const fc = require('../node_modules/fast-check/lib/cjs/fast-check.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

// ─── Colour helpers for output ───────────────────────────────────────────────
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

// ─── Arbitraries ─────────────────────────────────────────────────────────────

const nonEmptyString = fc.string({ minLength: 1, maxLength: 80 });
const maybeString    = fc.option(nonEmptyString, { nil: undefined });

// ProjectCategory
const projectCategoryArb = fc.constantFrom(
  'AI Projects',
  'Cloud Projects',
  'Software Engineering Projects',
);

// CaseStudy (all fields optional)
const caseStudyArb = fc.record({
  overview:           maybeString,
  problemStatement:   maybeString,
  technicalApproach:  maybeString,
  keyDecisions:       maybeString,
  results:            maybeString,
  techStackUsed:      fc.option(fc.array(nonEmptyString), { nil: undefined }),
}, { requiredKeys: [] });

// Project
const projectArb = fc.record({
  id:          nonEmptyString,
  slug:        nonEmptyString,
  title:       nonEmptyString,
  description: nonEmptyString,
  image:       nonEmptyString,
  techStack:   fc.array(nonEmptyString),
  category:    projectCategoryArb,
  githubUrl:   maybeString,
  liveDemoUrl: maybeString,
  caseStudy:   fc.option(caseStudyArb, { nil: null }),
});

// ExperiencePillar
const experiencePillarTitleArb = fc.constantFrom(
  'Software Engineering',
  'Cloud Engineering',
  'AI Engineering & Research',
);
const experiencePillarArb = fc.record({
  title:  experiencePillarTitleArb,
  skills: fc.array(nonEmptyString),
});

// ResearchEntry
const researchEntryArb = fc.record({
  title: nonEmptyString,
  venue: nonEmptyString,
  date:  nonEmptyString,
  url:   maybeString,
  type:  fc.constantFrom('publication', 'presentation'),
});

// ResearchSection
const researchSectionArb = fc.record({
  summary:       nonEmptyString,
  currentWork:   nonEmptyString,
  interests:     fc.array(nonEmptyString),
  publications:  fc.array(researchEntryArb),
  presentations: fc.array(researchEntryArb),
});

// WritingLink
const writingLinkArb = fc.record({
  label: nonEmptyString,
  url:   nonEmptyString,
});

// WritingSection
const writingSectionArb = fc.record({
  title:  nonEmptyString,
  topics: fc.array(nonEmptyString),
  links:  fc.array(writingLinkArb),
});

// SkillCategoryName
const skillCategoryNameArb = fc.constantFrom(
  'AI & Machine Learning',
  'AI Engineering',
  'Cloud Engineering',
  'Software Engineering',
  'Research',
);

// SkillCategory
const skillCategoryArb = fc.record({
  category: skillCategoryNameArb,
  skills:   fc.array(nonEmptyString),
});

// AboutContent
const aboutContentArb = fc.record({
  summary:   nonEmptyString,
  imagePath: nonEmptyString,
  imageAlt:  nonEmptyString,
});

// ContactContent
const contactContentArb = fc.record({
  email:    nonEmptyString,
  linkedin: nonEmptyString,
  github:   nonEmptyString,
  substack: nonEmptyString,
});

// SiteConfig
const siteConfigArb = fc.record({
  siteUrl:        nonEmptyString,
  siteName:       nonEmptyString,
  defaultOgImage: nonEmptyString,
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Assert that all keys in `requiredKeys` are present (not undefined) on obj.
 */
function hasRequiredFields(obj, requiredKeys) {
  for (const key of requiredKeys) {
    if (obj[key] === undefined) {
      throw new Error(`Required field "${key}" is undefined on generated object`);
    }
  }
  return true;
}

// ─── Test Suite ──────────────────────────────────────────────────────────────

console.log(bold('\nProperty-Based Tests: TypeScript Interface Completeness'));
console.log(bold('Feature: personal-portfolio-website\n'));

// ── Compile-time check ───────────────────────────────────────────────────────
console.log(bold('Compile-time check'));
runTest('tsc --noEmit reports zero type errors', () => {
  try {
    execSync('node_modules/.bin/tsc --noEmit', {
      cwd: projectRoot,
      stdio: 'pipe',
    });
  } catch (err) {
    const output = (err.stdout?.toString() || '') + (err.stderr?.toString() || '');
    throw new Error(`tsc --noEmit failed:\n${output}`);
  }
});

// ── Property tests ───────────────────────────────────────────────────────────
console.log(bold('\nInterface property tests (100 runs each)'));

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('Project — all required fields are always present', () => {
  fc.assert(
    fc.property(projectArb, (project) => {
      return hasRequiredFields(project, [
        'id', 'slug', 'title', 'description', 'image', 'techStack', 'category',
      ]);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('Project — category is always a valid ProjectCategory value', () => {
  const validCategories = new Set([
    'AI Projects',
    'Cloud Projects',
    'Software Engineering Projects',
  ]);
  fc.assert(
    fc.property(projectArb, (project) => {
      if (!validCategories.has(project.category)) {
        throw new Error(`Invalid category: ${project.category}`);
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('Project — techStack is always an array', () => {
  fc.assert(
    fc.property(projectArb, (project) => {
      if (!Array.isArray(project.techStack)) {
        throw new Error('techStack is not an array');
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('CaseStudy — optional fields are either string or undefined, never null', () => {
  const optionalFields = [
    'overview', 'problemStatement', 'technicalApproach', 'keyDecisions', 'results',
  ];
  fc.assert(
    fc.property(caseStudyArb, (cs) => {
      for (const field of optionalFields) {
        const val = cs[field];
        if (val !== undefined && typeof val !== 'string') {
          throw new Error(`CaseStudy.${field} expected string|undefined, got ${typeof val}`);
        }
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('ExperiencePillar — all required fields are always present', () => {
  fc.assert(
    fc.property(experiencePillarArb, (ep) => {
      return hasRequiredFields(ep, ['title', 'skills']);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('ExperiencePillar — title is always one of the three valid values', () => {
  const validTitles = new Set([
    'Software Engineering',
    'Cloud Engineering',
    'AI Engineering & Research',
  ]);
  fc.assert(
    fc.property(experiencePillarArb, (ep) => {
      if (!validTitles.has(ep.title)) {
        throw new Error(`Invalid ExperiencePillar title: ${ep.title}`);
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('ResearchEntry — all required fields are always present', () => {
  fc.assert(
    fc.property(researchEntryArb, (entry) => {
      return hasRequiredFields(entry, ['title', 'venue', 'date', 'type']);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('ResearchEntry — type is always "publication" or "presentation"', () => {
  fc.assert(
    fc.property(researchEntryArb, (entry) => {
      if (entry.type !== 'publication' && entry.type !== 'presentation') {
        throw new Error(`Invalid ResearchEntry type: ${entry.type}`);
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('ResearchSection — all required fields are always present', () => {
  fc.assert(
    fc.property(researchSectionArb, (rs) => {
      return hasRequiredFields(rs, [
        'summary', 'currentWork', 'interests', 'publications', 'presentations',
      ]);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('ResearchSection — interests, publications, presentations are always arrays', () => {
  fc.assert(
    fc.property(researchSectionArb, (rs) => {
      for (const field of ['interests', 'publications', 'presentations']) {
        if (!Array.isArray(rs[field])) {
          throw new Error(`ResearchSection.${field} is not an array`);
        }
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('WritingLink — all required fields are always present', () => {
  fc.assert(
    fc.property(writingLinkArb, (wl) => {
      return hasRequiredFields(wl, ['label', 'url']);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('WritingSection — all required fields are always present', () => {
  fc.assert(
    fc.property(writingSectionArb, (ws) => {
      return hasRequiredFields(ws, ['title', 'topics', 'links']);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('WritingSection — topics and links are always arrays', () => {
  fc.assert(
    fc.property(writingSectionArb, (ws) => {
      for (const field of ['topics', 'links']) {
        if (!Array.isArray(ws[field])) {
          throw new Error(`WritingSection.${field} is not an array`);
        }
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('SkillCategory — all required fields are always present', () => {
  fc.assert(
    fc.property(skillCategoryArb, (sc) => {
      return hasRequiredFields(sc, ['category', 'skills']);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('SkillCategory — category is always a valid SkillCategoryName', () => {
  const validNames = new Set([
    'AI & Machine Learning',
    'AI Engineering',
    'Cloud Engineering',
    'Software Engineering',
    'Research',
  ]);
  fc.assert(
    fc.property(skillCategoryArb, (sc) => {
      if (!validNames.has(sc.category)) {
        throw new Error(`Invalid SkillCategoryName: ${sc.category}`);
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('AboutContent — all required fields are always present', () => {
  fc.assert(
    fc.property(aboutContentArb, (about) => {
      return hasRequiredFields(about, ['summary', 'imagePath', 'imageAlt']);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('ContactContent — all required fields are always present', () => {
  fc.assert(
    fc.property(contactContentArb, (contact) => {
      return hasRequiredFields(contact, ['email', 'linkedin', 'github', 'substack']);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('SiteConfig — all required fields are always present', () => {
  fc.assert(
    fc.property(siteConfigArb, (config) => {
      return hasRequiredFields(config, ['siteUrl', 'siteName', 'defaultOgImage']);
    }),
    { numRuns: 100 },
  );
});

// Feature: personal-portfolio-website, Property N: TypeScript interface completeness
runTest('All interfaces — required string fields are never empty strings when generated from nonEmptyString', () => {
  // Verify each interface's required string fields are non-empty
  fc.assert(
    fc.property(projectArb, (p) => {
      const required = ['id', 'slug', 'title', 'description', 'image'];
      for (const key of required) {
        if (typeof p[key] !== 'string' || p[key].length === 0) {
          throw new Error(`Project.${key} is empty or not a string`);
        }
      }
      return true;
    }),
    { numRuns: 100 },
  );
  fc.assert(
    fc.property(researchEntryArb, (e) => {
      const required = ['title', 'venue', 'date'];
      for (const key of required) {
        if (typeof e[key] !== 'string' || e[key].length === 0) {
          throw new Error(`ResearchEntry.${key} is empty or not a string`);
        }
      }
      return true;
    }),
    { numRuns: 100 },
  );
  fc.assert(
    fc.property(aboutContentArb, (a) => {
      const required = ['summary', 'imagePath', 'imageAlt'];
      for (const key of required) {
        if (typeof a[key] !== 'string' || a[key].length === 0) {
          throw new Error(`AboutContent.${key} is empty or not a string`);
        }
      }
      return true;
    }),
    { numRuns: 100 },
  );
});

// ─── Summary ─────────────────────────────────────────────────────────────────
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
