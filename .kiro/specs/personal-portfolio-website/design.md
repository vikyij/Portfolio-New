# Design Document — Personal Portfolio Website

## Overview

This document describes the technical design for Vikky's personal portfolio website: a statically-generated Next.js site built with TypeScript and Tailwind CSS, deployed on Vercel. The site presents Vikky's combined identity as a Software Engineer, Cloud Engineer, AI Engineer, and MSc researcher in responsible AI.

### Goals

- Full static generation (no SSR) — fast, globally cached, no runtime server cost.
- Single Content Store as the canonical source of truth for all editable content.
- Accessible, responsive, and performant across all viewports (320 px – 1920 px).
- Light/dark theme system that respects OS preference and persists user choice.
- Scroll-triggered animation system with full `prefers-reduced-motion` support.

### Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | First-class static export, Metadata API, Image component |
| Language | TypeScript 5 | Type-safe Content Store, compile-time error detection |
| Styling | Tailwind CSS v3 | Utility-first, dark-mode class strategy, minimal CSS output |
| Animation | Framer Motion | Declarative scroll animations, `useReducedMotion` hook |
| Deployment | Vercel | Zero-config Next.js hosting, automatic preview deploys |

---

## Architecture

### Page & URL Structure

```
/                          → Homepage (single long-scroll page)
/projects/[slug]           → Case Study page for each project
/sitemap.xml               → Auto-generated via next-sitemap
/robots.txt                → Auto-generated via next-sitemap
```

The homepage is a single-page application with anchor-linked sections. All navigation is scroll-based; no additional top-level routes exist beyond case study pages.

### Information Architecture — Section Order

```
1. <Navigation>  (sticky, z-50)
2. <HeroSection>          id="hero"
3. <AboutSection>         id="about"
4. <ExperienceSection>    id="experience"
5. <ProjectsSection>      id="projects"
6. <ResearchSection>      id="research"
7. <WritingSection>       id="writing"
8. <SkillsSection>        id="skills"
9. <ContactSection>       id="contact"
10. <Footer>
```

### Rendering Strategy

All pages are statically generated at build time (`output: 'export'` is **not** used; standard Next.js static generation with `generateStaticParams` handles `[slug]` routes). The Content Store is imported directly into server components, so no API calls occur at runtime. `next build` produces fully pre-rendered HTML for every route.

### High-Level Component Architecture

```
app/
├── layout.tsx                  ← RootLayout: <html>, ThemeProvider, fonts
├── page.tsx                    ← HomePage: assembles all section components
├── projects/
│   └── [slug]/
│       └── page.tsx            ← CaseStudyPage
└── not-found.tsx               ← Custom 404

components/
├── layout/
│   ├── Navigation.tsx
│   ├── Footer.tsx
│   └── ThemeToggle.tsx
├── sections/
│   ├── HeroSection.tsx
│   ├── AboutSection.tsx
│   ├── ExperienceSection.tsx
│   ├── ProjectsSection.tsx
│   ├── ResearchSection.tsx
│   ├── WritingSection.tsx
│   ├── SkillsSection.tsx
│   └── ContactSection.tsx
├── ui/
│   ├── ProjectCard.tsx
│   ├── SkillBadge.tsx
│   ├── ExperiencePillar.tsx
│   ├── ResearchEntry.tsx
│   ├── SectionWrapper.tsx      ← Scroll-animation wrapper
│   ├── CTAButton.tsx
│   └── Tag.tsx
└── case-study/
    ├── CaseStudyLayout.tsx
    └── CaseStudySection.tsx

lib/
├── content/
│   ├── index.ts                ← Re-exports all content domains
│   ├── projects.ts
│   ├── skills.ts
│   ├── research.ts
│   ├── writing.ts
│   ├── experience.ts
│   ├── about.ts
│   └── contact.ts
├── hooks/
│   ├── useActiveSection.ts     ← IntersectionObserver for nav highlighting
│   ├── useTheme.ts             ← Theme read/write + OS preference
│   └── useSmoothScroll.ts
└── utils/
    ├── validateUrl.ts
    └── slugify.ts

types/
└── content.ts                  ← All exported TypeScript interfaces
```

---

## Components and Interfaces

### Navigation Component

**`Navigation.tsx`** — sticky top bar with `position: sticky; top: 0; z-index: 50`.

- Renders nav links (About, Experience, Projects, Research, Writing, Skills, Contact).
- Uses `useActiveSection` hook to apply active styles when a section occupies ≥ 50% of the viewport.
- Contains `ThemeToggle`.
- Collapses to hamburger menu at `md:` breakpoint (≤ 767 px). Mobile menu closes within 300 ms of link click.

**`ThemeToggle.tsx`** — icon button that dispatches theme change via `useTheme` hook.

### Section Wrapper

**`SectionWrapper.tsx`** — wraps each section with Framer Motion `motion.div`. On viewport entry, transitions from `opacity: 0, y: 32` to `opacity: 1, y: 0` over 500 ms. When `useReducedMotion()` returns true, animations are disabled entirely (initial state equals final state).

### Hero Section

**`HeroSection.tsx`** — full-viewport (`h-screen`) section. Displays name, headline, subheadline, and three `CTAButton` components. CTA scroll targets are mapped: `"View Projects" → #projects`, `"Research" → #research`, `"Contact" → #contact`. Uses `useSmoothScroll` which calls `element.scrollIntoView({ behavior: 'smooth' })` wrapped in a 800 ms timing check.

### Projects Section

**`ProjectsSection.tsx`** — manages active category tab state. On mount, defaults to "AI Projects". Renders filtered `ProjectCard` grid.

**`ProjectCard.tsx`** — receives a `Project` object. Renders image via `next/image`, description, tech stack tags, and conditionally renders GitHub / live demo / case study links only when URLs are valid HTTP/HTTPS strings (validated by `validateUrl()`).

### Case Study Page

**`app/projects/[slug]/page.tsx`** — calls `generateStaticParams()` to pre-render all slugs. If slug not found, calls `notFound()` which renders `not-found.tsx`. Only renders sections whose fields are non-empty (no empty headings).

---

## Data Models

All interfaces are defined in `types/content.ts` and imported by both the Content Store and components.

```typescript
// types/content.ts

export interface Project {
  id: string;
  slug: string;                  // URL-safe, e.g. "rag-pipeline"
  title: string;
  description: string;
  image: string;                 // path relative to /public or absolute URL
  techStack: string[];
  category: ProjectCategory;
  githubUrl?: string;
  liveDemoUrl?: string;
  caseStudy?: CaseStudy | null;
}

export type ProjectCategory =
  | 'AI Projects'
  | 'Cloud Projects'
  | 'Software Engineering Projects';

export interface CaseStudy {
  overview?: string;
  problemStatement?: string;
  technicalApproach?: string;
  keyDecisions?: string;
  results?: string;
  techStackUsed?: string[];
}

export interface ExperiencePillar {
  title: 'Software Engineering' | 'Cloud Engineering' | 'AI Engineering & Research';
  skills: string[];
}

export interface ResearchEntry {
  title: string;
  venue: string;                 // conference or journal name
  date: string;                  // "Month YYYY" format e.g. "June 2025"
  url?: string;                  // undefined or empty → non-clickable
  type: 'publication' | 'presentation';
}

export interface ResearchSection {
  summary: string;
  currentWork: string;
  interests: string[];
  publications: ResearchEntry[];
  presentations: ResearchEntry[];
}

export interface WritingLink {
  label: string;                 // "Substack" | "LinkedIn"
  url: string;
}

export interface WritingSection {
  title: string;                 // "Thoughts on AI"
  topics: string[];
  links: WritingLink[];
}

export interface SkillCategory {
  category: SkillCategoryName;
  skills: string[];
}

export type SkillCategoryName =
  | 'AI & Machine Learning'
  | 'AI Engineering'
  | 'Cloud Engineering'
  | 'Software Engineering'
  | 'Research';

export interface AboutContent {
  summary: string;
  imagePath: string;
  imageAlt: string;
}

export interface ContactContent {
  email: string;
  linkedin: string;
  github: string;
  substack: string;
}

export interface SiteConfig {
  siteUrl: string;
  siteName: string;
  defaultOgImage: string;
}
```

### Content Store Shape

```typescript
// lib/content/projects.ts
import { Project } from '@/types/content';
export const projects: Project[] = [ /* ... */ ];

// lib/content/skills.ts
import { SkillCategory } from '@/types/content';
export const skills: SkillCategory[] = [ /* ... */ ];

// lib/content/research.ts
import { ResearchSection } from '@/types/content';
export const research: ResearchSection = { /* ... */ };

// lib/content/writing.ts
import { WritingSection } from '@/types/content';
export const writing: WritingSection = { /* ... */ };

// lib/content/experience.ts
import { ExperiencePillar } from '@/types/content';
export const experiencePillars: ExperiencePillar[] = [ /* ... */ ];

// lib/content/about.ts
import { AboutContent } from '@/types/content';
export const about: AboutContent = { /* ... */ };

// lib/content/contact.ts
import { ContactContent } from '@/types/content';
export const contact: ContactContent = { /* ... */ };
```

---

## Visual Design System

### Colour Palette

Design tokens are defined as Tailwind CSS config extensions in `tailwind.config.ts`.

```
Light Mode
──────────────────────────────────────────────────────────
bg-primary:        #FFFFFF   (page background)
bg-secondary:      #F5F5F5   (section alternating)
bg-card:           #FFFFFF   (card surface)
text-primary:      #0F0F0F   (body text)
text-secondary:    #4B5563   (subdued text)
accent:            #7C3AED   (purple — primary brand)
accent-hover:      #6D28D9
border:            #E5E7EB

Dark Mode
──────────────────────────────────────────────────────────
bg-primary:        #0A0A0A
bg-secondary:      #111111
bg-card:           #1A1A1A
text-primary:      #F9FAFB
text-secondary:    #9CA3AF
accent:            #A78BFA   (lighter purple for dark bg)
accent-hover:      #8B5CF6
border:            #2D2D2D
```

Contrast ratios: `text-primary / bg-primary` = 19.7:1 (light) / 18.4:1 (dark) — both well above the 4.5:1 WCAG AA requirement. `text-secondary` achieves ≥ 4.5:1 against its corresponding background in both modes.

### Typography Scale

```
font-family: 'Inter' (sans-serif, primary UI)
             'Cal Sans' or 'Bricolage Grotesque' (display, headings)

Display / Hero:   text-5xl  (48px) md:text-7xl  (72px)   font-bold
H1:               text-4xl  (36px) md:text-5xl  (48px)   font-bold
H2 (section):     text-3xl  (30px) md:text-4xl  (36px)   font-semibold
H3 (card):        text-xl   (20px)              font-semibold
Body:             text-base (16px)              font-normal   leading-relaxed
Small / label:    text-sm   (14px)
Badge / tag:      text-xs   (12px) min — satisfies Req 8.2
```

Fonts are loaded via `next/font/google` in `app/layout.tsx` for optimal performance (font files are self-hosted by Vercel's edge network, zero layout shift).

### Spacing System

Uses Tailwind's default 4 px base scale. Key layout tokens:

```
Section padding:        py-24 (96px) → py-16 (64px) on mobile
Container max-width:    max-w-6xl (1152px), mx-auto, px-4 sm:px-6 lg:px-8
Card padding:           p-6 (24px)
Card gap (grid):        gap-6 (24px)
Navigation height:      h-16 (64px)
```

### Component Tokens

```
Border radius:
  Button:    rounded-lg (8px)
  Card:      rounded-xl (12px)
  Badge:     rounded-full

Shadow:
  Card hover: shadow-lg (light) / shadow-accent/20 (dark, purple glow)

Transition:
  Default:   transition-all duration-200 ease-in-out
  Theme:     transition-colors duration-300
```

---

## Routing

### App Router Structure

```
app/
├── layout.tsx              ← Root layout: <html lang="en">, ThemeProvider, fonts
├── page.tsx                ← Static homepage
├── projects/
│   └── [slug]/
│       ├── page.tsx        ← generateStaticParams() + CaseStudyPage
│       └── opengraph-image.tsx  ← Optional: dynamic OG image per project
├── not-found.tsx           ← Custom 404
├── sitemap.ts              ← next-sitemap or Next.js built-in sitemap
└── robots.ts               ← Next.js built-in robots
```

### Static Params Generation

```typescript
// app/projects/[slug]/page.tsx
import { projects } from '@/lib/content/projects';

export function generateStaticParams() {
  return projects
    .filter(p => p.caseStudy != null)
    .map(p => ({ slug: p.slug }));
}

export default function CaseStudyPage({ params }: { params: { slug: string } }) {
  const project = projects.find(p => p.slug === params.slug);
  if (!project || !project.caseStudy) notFound();
  // render...
}
```

### Sitemap Generation

```typescript
// app/sitemap.ts
import { MetadataRoute } from 'next';
import { projects } from '@/lib/content/projects';

export default function sitemap(): MetadataRoute.Sitemap {
  const caseStudies = projects
    .filter(p => p.caseStudy != null)
    .map(p => ({
      url: `https://yourdomain.com/projects/${p.slug}`,
      lastModified: new Date(),
    }));

  return [
    { url: 'https://yourdomain.com', lastModified: new Date() },
    ...caseStudies,
  ];
}
```

---

## Theme System

### Strategy: Tailwind CSS `class` Dark Mode

`tailwind.config.ts` uses `darkMode: 'class'`. The `dark` class is toggled on `<html>`.

```typescript
// lib/hooks/useTheme.ts
import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    // Priority: localStorage → OS preference → light
    const stored = localStorage.getItem('theme') as Theme | null;
    if (stored === 'light' || stored === 'dark') {
      applyTheme(stored);
      setTheme(stored);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      applyTheme('dark');
      setTheme('dark');
    } else {
      applyTheme('light');
    }
  }, []);

  function applyTheme(t: Theme) {
    document.documentElement.classList.toggle('dark', t === 'dark');
  }

  function toggleTheme() {
    setTheme(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', next);
      applyTheme(next);
      return next;
    });
  }

  return { theme, toggleTheme };
}
```

The `ThemeProvider` context wraps `<body>` in `app/layout.tsx` and makes `theme` and `toggleTheme` available to all components. To prevent flash of unstyled content (FOUC), an inline `<script>` in `<head>` reads localStorage and applies the class synchronously before React hydration.

### Flash-of-Unstyled-Content Prevention

```html
<!-- app/layout.tsx — inside <head> -->
<script dangerouslySetInnerHTML={{ __html: `
  (function() {
    var t = localStorage.getItem('theme');
    if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  })();
`}} />
```

---

## Animation System

### Library: Framer Motion

Framer Motion is chosen for its declarative `variants` API, the `useInView` hook for scroll triggers, and the first-class `useReducedMotion()` hook.

### Entrance Animation Pattern

```typescript
// components/ui/SectionWrapper.tsx
'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';

interface SectionWrapperProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // stagger delay in ms, default 0
}

export function SectionWrapper({ children, className, delay = 0 }: SectionWrapperProps) {
  const ref = useRef(null);
  const shouldReduce = useReducedMotion();
  const isInView = useInView(ref, { once: true, margin: '-64px' });

  const variants = {
    hidden: { opacity: 0, y: 32 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      ref={ref}
      initial={shouldReduce ? 'visible' : 'hidden'}
      animate={isInView ? 'visible' : 'hidden'}
      variants={variants}
      transition={{ duration: 0.5, delay: delay / 1000, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```

### Hover Effects

Hover animations use Tailwind transitions rather than Framer Motion to avoid JavaScript overhead:

```
CTA Button:    hover:bg-accent-hover hover:shadow-md transition-all duration-150
Project Card:  hover:shadow-lg hover:-translate-y-1 transition-all duration-200
Nav Link:      hover:text-accent transition-colors duration-150
```

All hover transitions begin within 100 ms (duration-150 = 150 ms, perceived start ≈ 0 ms).

### Reduced Motion

When `prefers-reduced-motion: reduce` is set:
- `useReducedMotion()` returns `true` → `SectionWrapper` sets `initial="visible"` (no animation).
- Tailwind's `motion-reduce:` variant disables hover transforms: `motion-reduce:hover:translate-y-0`.

### Animation Timing Compliance

| Animation | Duration | Start offset | Compliant? |
|---|---|---|---|
| Section entrance | 500 ms | 0 ms | ✅ (< 600 ms, < 300 ms start) |
| Staggered card entrance | 500 ms | 0–200 ms (4 × 50 ms) | ✅ |
| Hover feedback | 150 ms | 0 ms | ✅ (< 100 ms perceived) |

---

## SEO & Metadata

### Next.js Metadata API

```typescript
// app/layout.tsx
export const metadata: Metadata = {
  title: {
    default: "Vikky — AI Engineer, Cloud Engineer & Researcher",
    template: "%s | Vikky",
  },
  description: "Personal portfolio of Vikky — Software Engineer, Cloud Engineer, AI Engineer, and MSc researcher in responsible AI and ML fairness.",
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: "Vikky's Portfolio",
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
};

// app/projects/[slug]/page.tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projects.find(p => p.slug === params.slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.description.slice(0, 160),
    openGraph: {
      title: project.title,
      description: project.description.slice(0, 160),
      images: [{ url: project.image }],
    },
  };
}
```

### Static Generation of HTML

All content renders in Server Components by default in the App Router. The homepage (`app/page.tsx`) and all case study pages (`app/projects/[slug]/page.tsx`) are Server Components that import content directly from the Content Store. No `'use client'` is added to section components unless they require interactivity (tabs, theme, scroll hooks). This ensures primary content is present in the initial HTML response.

### `robots.ts`

```typescript
// app/robots.ts
import { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
  };
}
```

---

## Accessibility

### Semantic HTML Structure

Every page has exactly:
- `<header>` — wraps `<Navigation>`
- `<main>` — wraps all section components
- `<footer>` — wraps `<Footer>`
- Each section uses `<section aria-labelledby="section-heading-id">`

```html
<body>
  <header>
    <nav aria-label="Main navigation">...</nav>
  </header>
  <main>
    <section id="hero" aria-labelledby="hero-heading">
      <h1 id="hero-heading">...</h1>
    </section>
    <section id="about" aria-labelledby="about-heading">
      <h2 id="about-heading">About</h2>
    </section>
    <!-- ... -->
  </main>
  <footer>...</footer>
</body>
```

### Keyboard Navigation

- All links and buttons are native `<a>` and `<button>` elements — tab-accessible by default.
- Focus ring: `focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2` applied via Tailwind, ensuring 3:1+ contrast.
- Hamburger menu: `role="button"` on the toggle; when open, focus is trapped within the mobile menu using a focus trap utility. `Escape` key closes the menu.
- CTA buttons scroll to sections via `onClick` calling `element.scrollIntoView` — keyboard Enter triggers the same `onClick`.

### Images

- Every informational image has a descriptive `alt` attribute (sourced from Content Store `imageAlt` field).
- Decorative images use `alt=""` and `aria-hidden="true"`.
- The `next/image` component enforces required `alt` at compile time.

### Touch Targets

All interactive elements on mobile use `min-h-[44px] min-w-[44px]` utility classes to satisfy the 44 × 44 px requirement (Req 12.5).

---

## Performance

### Static Site Generation

All pages use Next.js static generation. `generateStaticParams` pre-renders all case study slugs at build time. The Content Store is a plain TypeScript import — no I/O at build time (unless images are fetched from a remote CMS, which is out of scope).

### Image Optimisation

- All images use the `<Image>` component from `next/image`.
- Hero and above-the-fold images use `priority` prop to disable lazy loading and trigger LCP immediately.
- Below-the-fold images use the default `loading="lazy"`.
- Next.js automatically serves WebP/AVIF via the built-in Image Optimisation API on Vercel.

### Font Loading

```typescript
// app/layout.tsx
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});
```

Using `next/font/google` ensures fonts are self-hosted, zero external requests, no FOUT, and no CLS. `display: 'swap'` shows fallback text immediately.

### Bundle Optimisation

- `'use client'` is used only where necessary (ThemeToggle, Navigation mobile menu, SectionWrapper animations, ProjectsSection tabs). All other components are Server Components — no JavaScript shipped to client.
- Framer Motion tree-shaking: import from `framer-motion` subpaths where available.
- Tailwind CSS purge removes all unused utility classes in production.

---

## Deployment

### Vercel Configuration

No `vercel.json` is required. Vercel auto-detects Next.js and uses `next build` as the build command and `.next` as the output directory. The project is structured as a standard Next.js monorepo root — no `src/` nesting that would confuse framework detection.

### Environment Variables

```bash
# .env.example
NEXT_PUBLIC_SITE_URL=https://yourdomain.com  # Used in sitemap, robots, OG tags
```

No secrets are needed for the initial deployment (no third-party APIs, no database). The `.env.example` documents the full configuration surface as required by Req 18.5.

### Deployment Checklist (build-time validation)

1. `tsc --noEmit` — zero type errors required before merge.
2. `next build` — zero build errors, static export succeeds.
3. No hardcoded secrets in any committed file (enforced by `.gitignore` for `.env.local`).

### Preview Deploys

Vercel creates a preview URL for every pull request branch. This allows visual QA of design changes before merging to main.

---

## Error Handling

### Content Store Unavailability

Each section component that reads from the Content Store includes a fallback constant defined directly in the component. If the import fails or the exported value is `undefined`/`null`, the component renders from the fallback. This satisfies Requirements 2.5, 3.6, 6.5 (content fallbacks).

```typescript
// Pattern used in each section component
const FALLBACK_ABOUT: AboutContent = {
  summary: "Vikky is a Software Engineer, Cloud Engineer, and AI Engineer...",
  imagePath: "/images/vikky.jpg",
  imageAlt: "Vikky, Software and AI Engineer",
};

const data = about ?? FALLBACK_ABOUT;
```

### Invalid URLs

`validateUrl(url: string | undefined): boolean` returns `true` only for strings matching `/^https?:\/\/.+/`. Used in `ProjectCard`, `WritingSection`, and `ContactSection` before rendering links. Invalid or empty URLs result in the link element being omitted entirely.

### 404 Handling

`app/not-found.tsx` renders a custom 404 page when `notFound()` is called inside `[slug]/page.tsx` for unknown slugs.

### Empty Data States

- Empty project category → non-empty message: `"No projects listed for this category yet."`
- Empty publications/presentations → message: `"No entries listed yet."`
- Empty skills category → message: `"Skills coming soon."`

---

## Testing Strategy

### Unit Tests (Vitest + React Testing Library)

Focus areas:
- `validateUrl()` — specific valid/invalid URL examples and edge cases.
- `ProjectCard` — conditional link rendering with valid/invalid/absent URLs.
- `WritingSection` — link omission when URLs are invalid.
- `SkillsSection` — empty category placeholder rendering.
- `ResearchSection` — publication/presentation rendering, non-clickable link on missing URL.
- `useTheme` — localStorage read/write, OS preference fallback, default light mode.
- `CaseStudyPage` — 404 for unknown slug, correct field omission for absent case study fields.

### Property-Based Tests (fast-check)

Selected criteria are suitable for property-based testing. See Correctness Properties section.
Each property test uses `fc.assert(fc.property(...))` with a minimum of 100 runs.
Tests are tagged with: `// Feature: personal-portfolio-website, Property N: <property text>`

### Integration Tests

- Navigation active section highlighting (IntersectionObserver with jsdom mocks).
- Smooth scroll timing (mocked `scrollIntoView`).
- Theme toggle + localStorage persistence round-trip.

### Accessibility Tests

- `jest-axe` or `axe-core` on all section components to catch WCAG violations.
- Manual keyboard navigation testing with screen reader.

### Performance Validation

- Lighthouse CI on Vercel preview URLs, failing if Performance < 90.


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The following properties were derived from the acceptance criteria through prework analysis. Each property is universally quantified over its input space and is suitable for implementation as a property-based test using [fast-check](https://fast-check.io/). Each test must run a minimum of 100 iterations and be tagged with: `// Feature: personal-portfolio-website, Property N: <property text>`.

---

### Property 1: Content images have non-empty alt attributes

*For any* content image rendered by the site where an `imageAlt` value is provided in the Content Store, the corresponding `<img>` element in the rendered output SHALL have an `alt` attribute whose value is identical to the provided `imageAlt` string and is non-empty.

**Validates: Requirements 2.3, 16.2**

---

### Property 2: Project tab filtering correctness

*For any* array of `Project` objects with valid categories, after selecting a given `ProjectCategory` tab in the `ProjectsSection`, every visible `ProjectCard` SHALL belong exclusively to that selected category, and no `ProjectCard` from a different category SHALL be rendered.

**Validates: Requirements 4.1**

---

### Property 3: Project card renders all required fields

*For any* valid `Project` object, the rendered `ProjectCard` SHALL include: a non-empty image element, the project description text, and at least one tech stack tag. Conditional link elements (GitHub, live demo, case study) SHALL be rendered if and only if their corresponding data is valid and present.

**Validates: Requirements 4.2**

---

### Property 4: Invalid or absent URLs are silently omitted

*For any* link-bearing component (`ProjectCard`, `WritingSection`) given a URL value that is `undefined`, an empty string, or a string that does not match the pattern `^https?://`, the rendered output SHALL contain no `<a>` element for that link — no broken href, no empty anchor, no placeholder text.

**Validates: Requirements 4.7, 7.5**

---

### Property 5: Absent case study suppresses the case study link

*For any* `Project` object where `caseStudy` is `null` or `undefined`, the rendered `ProjectCard` SHALL contain no link element pointing to a case study URL (i.e., no element with an `href` matching `/projects/[slug]`).

**Validates: Requirements 4.8**

---

### Property 6: Empty content categories display a non-empty placeholder

*For any* content category (project category, skill category) whose associated array contains zero entries, the rendered section SHALL display a visible, non-empty message string and SHALL NOT render any empty list items, empty card grids, or blank content areas.

**Validates: Requirements 4.9, 8.4**

---

### Property 7: All projects with case studies have statically generated routes

*For any* `Project` in the Content Store whose `caseStudy` field is a non-null, non-empty object, the return value of `generateStaticParams()` SHALL include an entry `{ slug: project.slug }` for that project.

**Validates: Requirements 5.1**

---

### Property 8: Case study pages omit sections for absent fields

*For any* `CaseStudy` object with an arbitrary subset of its optional fields (`overview`, `problemStatement`, `technicalApproach`, `keyDecisions`, `results`) defined vs. undefined, the rendered `CaseStudyPage` SHALL render a headed section only for fields that are present and non-empty, and SHALL NOT render any `<h2>` or `<h3>` heading element whose corresponding content value is absent or empty.

**Validates: Requirements 5.2**

---

### Property 9: Unknown slugs render a 404

*For any* slug string that does not match the `slug` field of any `Project` in the Content Store, navigating to `/projects/[slug]` SHALL result in `notFound()` being called, producing a 404 response rather than rendering a case study page.

**Validates: Requirements 5.5**

---

### Property 10: Research entries render correct link clickability

*For any* `ResearchEntry` object, the rendered element SHALL behave as follows: if the entry's `url` field is a non-empty valid HTTP/HTTPS string, the entry SHALL render as a clickable `<a>` element with that `href`; if the `url` field is absent, empty, or invalid, the entry SHALL render as a non-interactive element with visually reduced opacity and no valid `href`.

**Validates: Requirements 6.3**

---

### Property 11: Empty research lists display a placeholder message

*For any* `ResearchSection` object where both the `publications` and `presentations` arrays are empty, the rendered `ResearchSection` SHALL display a visible, non-empty placeholder message and SHALL NOT render any empty `<li>` or `<ul>` elements.

**Validates: Requirements 6.4**

---

### Property 12: Active section drives active navigation highlight

*For any* section element on the page, when the `IntersectionObserver` callback reports that section as intersecting with a ratio ≥ 0.5, the `Navigation` component SHALL apply the designated active CSS class to the navigation link corresponding to that section's `id`, and SHALL remove the active class from all other navigation links.

**Validates: Requirements 10.4**

---

### Property 13: Theme localStorage round-trip

*For any* theme value in `{ 'light', 'dark' }`, if that value is written to `localStorage` under the key `'theme'`, then when `useTheme()` initialises (simulating a page load), it SHALL read that value and apply it — setting the `dark` class on `<html>` if and only if the stored value is `'dark'`.

**Validates: Requirements 11.4**

---

### Property 14: OS colour-scheme preference is applied as default

*For any* OS colour-scheme preference value in `{ 'light', 'dark' }`, when no value exists in `localStorage` under the key `'theme'`, the `useTheme()` hook SHALL apply the theme that matches the OS preference — setting the `dark` class on `<html>` if and only if the OS preference is `'dark'`.

**Validates: Requirements 11.5**

---

### Property 15: Reduced-motion preference disables all entrance animations

*For any* component that uses `SectionWrapper` (which internally calls `useReducedMotion()`), when `useReducedMotion()` returns `true`, the Framer Motion `motion.div` SHALL be initialised in its final visual state (`opacity: 1`, `y: 0`) from the outset, with no in-progress animation observable at any point in the component lifecycle.

**Validates: Requirements 13.4**

---

### Property 16: Case study metadata descriptions are within required length

*For any* `Project` with a non-null `caseStudy`, the `description` string used as the `<meta name="description">` content in `generateMetadata()` SHALL have a character length between 50 and 160 (inclusive). The homepage metadata description SHALL also satisfy this constraint.

**Validates: Requirements 14.1**

---

### Property 17: Case study pages have non-empty Open Graph tags

*For any* `Project` with a non-null `caseStudy`, the `Metadata` object returned by `generateMetadata()` SHALL include non-empty string values for `openGraph.title`, `openGraph.description`, and at least one entry in `openGraph.images` with a non-empty `url`.

**Validates: Requirements 14.2**

---

### Property 18: Sitemap includes all case study URLs

*For any* `Project` in the Content Store with a non-null `caseStudy`, the array returned by the `sitemap()` function SHALL contain an entry whose `url` ends with `/projects/${project.slug}`. The sitemap SHALL also contain an entry for the root homepage URL.

**Validates: Requirements 14.4**

---

### Property 19: Every rendered page has the required semantic structure

*For any* rendered page (homepage, any `CaseStudyPage`), the resulting HTML SHALL contain exactly one `<header>` element, exactly one `<main>` element, and at least one `<nav>` element. All section content SHALL be wrapped in `<section>` or `<article>` elements rather than bare `<div>` elements.

**Validates: Requirements 16.4**
