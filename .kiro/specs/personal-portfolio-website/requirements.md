# Requirements Document

## Introduction

This document defines the requirements for Vikky's personal portfolio website — a modern, professional site that presents her combined identity as a Software Engineer, Cloud Engineer, AI Engineer, and MSc researcher in responsible AI and ML fairness. The site targets AI engineering recruiters, research supervisors and academics, potential collaborators, employers, and readers interested in responsible AI. It is built with Next.js, TypeScript, and Tailwind CSS, deployed on Vercel.

---

## Glossary

- **Portfolio_Site**: The Next.js personal portfolio website being specified.
- **Visitor**: Any person who navigates to the Portfolio_Site in a web browser.
- **Content_Store**: The centralised data file (TypeScript/JSON) that holds all editable site content (text, links, project metadata, etc.).
- **Hero_Section**: The first full-viewport section containing Vikky's name, headline, subheadline, and call-to-action buttons.
- **About_Section**: The section describing Vikky's background, experience, and research focus.
- **Experience_Section**: The section presenting three visual pillars of expertise: Software Engineering, Cloud Engineering, and AI Engineering & Research.
- **Projects_Section**: The section displaying categorised project cards.
- **Research_Section**: The section dedicated to Vikky's academic research and responsible AI interests.
- **Writing_Section**: The section linking to Vikky's published writing on Substack and LinkedIn.
- **Skills_Section**: The section presenting categorised technical and research skills.
- **Contact_Section**: The section providing contact information and links.
- **Project_Card**: A UI component displaying a single project with image, description, tech stack, and links.
- **Case_Study_Page**: A dedicated Next.js page providing an in-depth write-up of a specific project.
- **Theme_Toggle**: The UI control that switches between light mode and dark mode.
- **Navigation_Bar**: The persistent top navigation component.
- **SEO_Layer**: The metadata and structured-data layer applied to each page for search-engine optimisation.
- **CTA_Button**: A call-to-action button element in the Hero_Section.
- **Responsive_Layout**: A layout that adapts correctly across mobile, tablet, and desktop viewport widths.
- **Animation_System**: The set of scroll-triggered and interaction-driven animations across the site.

---

## Requirements

### Requirement 1: Hero Section Presentation

**User Story:** As a Visitor, I want to immediately understand who Vikky is and what she does, so that I can quickly decide whether her profile is relevant to my needs.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL display the Hero_Section as the first visible content when the page loads.
2. THE Hero_Section SHALL display Vikky's name, the headline "AI/ML Researcher | AI Engineer | Software Engineer", and the subheadline "Building practical AI systems while advancing responsible AI research."
3. THE Hero_Section SHALL render three CTA_Buttons labelled "View Projects", "Research", and "Contact".
4. WHEN a Visitor clicks a CTA_Button, THE Portfolio_Site SHALL scroll to the corresponding section — "View Projects" scrolling to the Projects_Section, "Research" scrolling to the Research_Section, and "Contact" scrolling to the Contact_Section — with the scroll animation completing within 800 ms.
5. THE Hero_Section SHALL occupy the full viewport height on initial load on viewports ≥ 320 px wide.

---

### Requirement 2: About Section

**User Story:** As a Visitor, I want to read a concise professional summary of Vikky's background, so that I can understand her experience and research focus.

#### Acceptance Criteria

1. THE About_Section SHALL display a professional summary covering Vikky's software engineering experience, production systems background, AWS cloud engineering experience, AI engineering work with LLMs and RAG systems, and current MSc research in ML fairness and responsible AI.
2. THE About_Section SHALL present the summary as prose text containing no placeholder, lorem-ipsum, or template text.
3. THE About_Section SHALL include an image of Vikky with a non-empty `alt` attribute describing the image.
4. THE Portfolio_Site SHALL source the About_Section text and image path from the Content_Store so that it can be updated without modifying component code.
5. IF the Content_Store data for the About_Section is unavailable at runtime, THE Portfolio_Site SHALL render a hardcoded fallback summary so that the section remains visible and non-empty.

---

### Requirement 3: Experience Areas Presentation

**User Story:** As a Visitor, I want to see Vikky's three core expertise areas at a glance, so that I can assess her breadth of skills quickly.

#### Acceptance Criteria

1. THE Experience_Section SHALL display exactly three visually distinct containers, each with its title visible: "Software Engineering", "Cloud Engineering", and "AI Engineering & Research".
2. THE Experience_Section SHALL list the following skills under "Software Engineering": Frontend Development, React, TypeScript, Product Development, System Design, Technical Leadership.
3. THE Experience_Section SHALL list the following skills under "Cloud Engineering": AWS, Terraform, CI/CD, Serverless Architectures, Cloud Infrastructure, DevOps Practices.
4. THE Experience_Section SHALL list the following skills under "AI Engineering & Research": OpenAI API, LangChain, Pinecone, RAG Systems, LLMOps, Prompt Engineering, Machine Learning Fairness, Responsible AI.
5. THE Portfolio_Site SHALL source all Experience_Section content from the Content_Store.
6. IF the Content_Store data for the Experience_Section is unavailable at runtime, THE Portfolio_Site SHALL render the section using hardcoded fallback values so that the three pillars remain visible.

---

### Requirement 4: Projects Section

**User Story:** As a Visitor, I want to browse Vikky's projects organised by category, so that I can find work relevant to my interests.

#### Acceptance Criteria

1. THE Projects_Section SHALL organise projects into three categories — "AI Projects", "Cloud Projects", and "Software Engineering Projects" — and SHALL provide a tab-based filtering mechanism so that a Visitor can view projects from a single category at a time.
2. THE Projects_Section SHALL render each project as a Project_Card containing a project image, description, tech stack tags, a GitHub link, a live demo link (where available), and a case study link (where available).
3. WHEN a Visitor clicks the GitHub link on a Project_Card, THE Portfolio_Site SHALL open the corresponding repository URL in a new browser tab.
4. WHEN a Visitor clicks the live demo link on a Project_Card, THE Portfolio_Site SHALL open the live demo URL in a new browser tab.
5. WHEN a Visitor clicks the case study link on a Project_Card, THE Portfolio_Site SHALL navigate to the corresponding Case_Study_Page in the same tab.
6. THE Portfolio_Site SHALL source all project data (title, description, image, tech stack, links, category) from the Content_Store.
7. IF a project does not have a live demo URL or GitHub URL, or the URL is empty or not a valid HTTP/HTTPS URL, THEN THE Project_Card SHALL omit the respective link without rendering a broken element.
8. IF a project does not have a case study, THEN THE Project_Card SHALL omit the case study link without rendering a broken element.
9. IF a category contains no projects in the Content_Store, THEN THE Projects_Section SHALL display a non-empty message indicating no projects are currently listed for that category rather than rendering an empty card grid.

---

### Requirement 5: Case Study Pages

**User Story:** As a Visitor, I want to read a detailed write-up of a specific project, so that I can understand Vikky's problem-solving approach and technical depth.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL generate a Case_Study_Page for each project whose Content_Store entry includes a non-null, non-empty `caseStudy` object.
2. EACH Case_Study_Page SHALL display the project title, overview, problem statement, technical approach, key decisions, results, and tech stack used; IF a field is absent from the Content_Store entry, THE Case_Study_Page SHALL omit that section without rendering an empty heading.
3. THE Portfolio_Site SHALL make Case_Study_Pages available at the URL pattern `/projects/[slug]`, where `slug` is the URL-safe identifier defined in the Content_Store for each project.
4. WHEN a Visitor navigates directly to a Case_Study_Page URL, THE Portfolio_Site SHALL render the full case study content without requiring navigation from the homepage.
5. WHEN a Visitor navigates to `/projects/[slug]` where `slug` does not match any project in the Content_Store, THE Portfolio_Site SHALL render a 404 page.

---

### Requirement 6: Research Section

**User Story:** As a research supervisor, academic, or responsible-AI reader, I want to understand Vikky's research focus and outputs, so that I can evaluate her academic work and interests.

#### Acceptance Criteria

1. THE Research_Section SHALL display a research summary, a description of current work, a list of research interests, and sections for publications and presentations.
2. THE Research_Section SHALL reference the following focus areas: Fairness Constraints for Contrastive Learning, Responsible AI, Trustworthy ML, and AI Governance.
3. IF a publication or presentation entry exists in the Content_Store, THEN THE Research_Section SHALL display it with title, venue/conference, date in "Month YYYY" format, and a link element; WHERE no URL is provided, the link element SHALL be rendered as non-clickable with visually reduced opacity (≤ 50% of the default text opacity).
4. IF no publications or presentations exist in the Content_Store, THEN THE Research_Section SHALL display a non-empty text message indicating that no entries are currently listed, without rendering empty list elements.
5. THE Portfolio_Site SHALL source all Research_Section content from the Content_Store.

---

### Requirement 7: Writing Section

**User Story:** As a Visitor interested in responsible AI, I want to find links to Vikky's writing, so that I can follow her thinking on AI topics.

#### Acceptance Criteria

1. THE Writing_Section SHALL display a section titled "Thoughts on AI".
2. THE Writing_Section SHALL display the following topic areas as a visible list: Responsible AI, accountability, fairness, AI agents, future of work, and practical AI adoption.
3. THE Writing_Section SHALL include a link labelled "Substack" pointing to Vikky's Substack profile and a link labelled "LinkedIn" pointing to Vikky's LinkedIn profile.
4. WHEN a Visitor clicks the Substack or LinkedIn link, THE Portfolio_Site SHALL open the link in a new browser tab.
5. IF the URL for either link in the Content_Store is empty or not a valid HTTP/HTTPS URL, THEN THE Writing_Section SHALL omit that link without rendering a broken element.
6. THE Portfolio_Site SHALL source Writing_Section content and links from the Content_Store.

---

### Requirement 8: Skills Section

**User Story:** As a recruiter or collaborator, I want to see a structured list of Vikky's skills, so that I can quickly match her competencies to a role or project.

#### Acceptance Criteria

1. THE Skills_Section SHALL present skills organised under the following five categories, displayed in this order: "AI & Machine Learning", "AI Engineering", "Cloud Engineering", "Software Engineering", and "Research"; all categories SHALL be fully visible without any user interaction required to expand them.
2. THE Skills_Section SHALL display each skill as a tag or badge with a contrasting background or border colour and a minimum font size of 12 px.
3. THE Portfolio_Site SHALL source all Skills_Section data from the Content_Store.
4. IF the Content_Store returns no skills for a given category, THE Skills_Section SHALL display a non-empty placeholder message for that category rather than rendering an empty tag list.

---

### Requirement 9: Contact Section

**User Story:** As a Visitor who wants to get in touch with Vikky, I want to find her contact details and social links easily, so that I can reach out without friction.

#### Acceptance Criteria

1. THE Contact_Section SHALL display Vikky's email address, LinkedIn profile link, GitHub profile link, and Substack link.
2. WHEN a Visitor clicks the email address, THE Portfolio_Site SHALL open the default mail client with Vikky's email pre-filled as the recipient.
3. WHEN a Visitor clicks the LinkedIn, GitHub, or Substack links, THE Portfolio_Site SHALL open the respective profile in a new browser tab.
4. WHEN the Contact_Section loads, THE Portfolio_Site SHALL source contact data from the Content_Store.
5. IF the Content_Store data fetch fails or returns no data, THE Portfolio_Site SHALL render the Contact_Section using hardcoded fallback values defined in the component so that all contact links remain functional.
6. THE Portfolio_Site SHALL ensure all contact links are keyboard-activatable so that a Visitor navigating by keyboard can trigger each link using the Enter key.

---

### Requirement 10: Navigation

**User Story:** As a Visitor, I want a clear and consistent navigation bar, so that I can jump to any section of the site at any time.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL display a Navigation_Bar with fixed or sticky positioning so that it remains visible as the Visitor scrolls.
2. THE Navigation_Bar SHALL contain links to: About, Experience, Projects, Research, Writing, Skills, and Contact sections.
3. WHEN a Visitor clicks a Navigation_Bar link, THE Portfolio_Site SHALL scroll smoothly to the corresponding section.
4. WHILE a Visitor is scrolled within a section such that the section occupies ≥ 50% of the viewport, THE Navigation_Bar SHALL apply a distinct active style to the corresponding navigation link.
5. THE Navigation_Bar SHALL collapse into a hamburger menu on viewport widths ≤ 767 px.
6. WHEN a Visitor opens the hamburger menu and clicks a navigation link, THE Portfolio_Site SHALL close the menu within 300 ms and then scroll to the selected section.

---

### Requirement 11: Light and Dark Mode

**User Story:** As a Visitor, I want to switch between light and dark mode, so that I can view the site comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL display a Theme_Toggle control in the Navigation_Bar.
2. WHEN a Visitor activates the Theme_Toggle, THE Portfolio_Site SHALL immediately switch between light mode and dark mode — from light to dark or from dark to light — without requiring a page reload.
3. THE Portfolio_Site SHALL apply the active theme such that background and foreground text colours throughout the entire page reflect the selected theme.
4. WHEN a Visitor loads the Portfolio_Site, THE Portfolio_Site SHALL restore the previously selected theme from local storage if a value exists.
5. WHERE the Visitor's operating system has a preferred colour scheme set and no theme has been previously saved in local storage, THE Portfolio_Site SHALL apply the OS preference as the default theme.
6. WHERE the Visitor's operating system has no colour scheme preference set and no theme has been previously saved in local storage, THE Portfolio_Site SHALL apply light mode as the default theme.

---

### Requirement 12: Responsive Layout

**User Story:** As a Visitor on any device, I want the site to be fully usable on my screen size, so that I can browse the portfolio without layout issues.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL render a Responsive_Layout across the full viewport width range of 320 px to 1920 px, where mobile is defined as 320 px–767 px, tablet as 768 px–1023 px, and desktop as 1024 px–1920 px.
2. THE Portfolio_Site SHALL ensure all images and media elements scale within their containers without overflowing or distorting at any viewport width between 320 px and 1920 px.
3. THE Portfolio_Site SHALL ensure no content is clipped, overlapping, or horizontally scrollable at any viewport width between 320 px and 1920 px.
4. WHILE the viewport width is between 320 px and 767 px, THE Portfolio_Site SHALL stack all multi-column layouts into a single-column layout.
5. THE Portfolio_Site SHALL ensure all interactive touch targets measure at least 44 × 44 px on viewport widths between 320 px and 767 px.

---

### Requirement 13: Animations and Interactions

**User Story:** As a Visitor, I want smooth, purposeful animations, so that the site feels polished and engaging without being distracting.

#### Acceptance Criteria

1. WHEN a section enters the viewport during scroll, THE Animation_System SHALL transition section content from opacity 0 and a vertical offset to opacity 1 and zero offset.
2. WHEN a Visitor moves the pointer over a CTA_Button, Project_Card, or Navigation_Bar link, THE Animation_System SHALL apply a visible visual change (such as a colour shift or elevation change) that begins within 100 ms of the pointer entering the element.
3. THE Animation_System SHALL complete all entrance animations — from animation start to final resting state — within 600 ms, with no single animation starting more than 300 ms after its trigger event.
4. WHERE a Visitor has enabled the "reduce motion" accessibility preference, THE Portfolio_Site SHALL disable all entrance animations and hover-state animations completely.

---

### Requirement 14: SEO and Metadata

**User Story:** As someone searching for Vikky online, I want the site to appear in relevant search results, so that I can find her portfolio easily.

#### Acceptance Criteria

1. THE SEO_Layer SHALL set a unique, non-empty `<title>` element and a `<meta name="description">` tag with content of 50–160 characters for the homepage and for each Case_Study_Page.
2. THE SEO_Layer SHALL include the Open Graph tags `og:title`, `og:description`, and `og:image` with non-empty values on the homepage and on each Case_Study_Page.
3. THE Portfolio_Site SHALL render all primary content — including navigation links, section headings, project titles, and research summaries — in statically generated HTML present in the initial HTTP response, without requiring JavaScript execution by the client.
4. THE Portfolio_Site SHALL include a `sitemap.xml` at the root URL (`/sitemap.xml`) listing the homepage URL and the URL of every Case_Study_Page.
5. THE Portfolio_Site SHALL include a `robots.txt` at the root URL (`/robots.txt`) that contains no `Disallow` rules for any public page.

---

### Requirement 15: Content Management via Content Store

**User Story:** As Vikky (the site owner), I want to update all site content in one place, so that I can maintain the site without editing React component code.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL centralise all editable content — including About text, Experience pillar data, project records, research entries, writing links, skill lists, and contact details — in the Content_Store; no component file SHALL contain hardcoded content strings that duplicate data available in the Content_Store.
2. THE Content_Store SHALL be one or more TypeScript files in which every export is named descriptively after its content domain (e.g., `projects`, `skills`, `researchEntries`).
3. WHEN Vikky updates a value in the Content_Store, THE Portfolio_Site SHALL reflect that change throughout all relevant components after the next build without requiring any component-code edits.
4. THE Content_Store SHALL define and export a TypeScript interface for each content type (e.g., `Project`, `ResearchEntry`, `SkillCategory`, `WritingLink`), and every data array in the Content_Store SHALL be typed against the corresponding interface so that type errors are surfaced at compile time.
5. THE Content_Store SHALL export a typed constant for each content domain such that removing a required field from any entry causes a TypeScript compilation error.

---

### Requirement 16: Accessibility

**User Story:** As a Visitor using assistive technology, I want the site to be accessible, so that I can navigate and consume content regardless of ability.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL meet a minimum contrast ratio of 4.5:1 between text and its background for body text, and 3:1 for large text (≥ 18 pt normal or ≥ 14 pt bold) and UI component boundaries, in both light mode and dark mode.
2. THE Portfolio_Site SHALL provide a non-empty `alt` attribute for every image that conveys information not available in the surrounding text; decorative images SHALL use `alt=""`.
3. THE Portfolio_Site SHALL ensure all links, buttons, and form controls display a focus indicator with a contrast ratio of at least 3:1 between the focused and unfocused states, and are reachable and activatable via keyboard Tab and Enter navigation.
4. EACH page of THE Portfolio_Site SHALL contain exactly one `<main>` element, exactly one `<header>` element, and at least one `<nav>` element, with section content wrapped in `<section>` or `<article>` elements as semantically appropriate.
5. THE Portfolio_Site SHALL associate every form label with its corresponding input using matching `htmlFor` and `id` attribute values where any form elements are present.

---

### Requirement 17: Performance

**User Story:** As a Visitor, I want the site to load quickly, so that I can access Vikky's content without long wait times.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL achieve a Lighthouse Performance score of 90 or above on desktop.
2. THE Portfolio_Site SHALL serve images in next-generation formats (WebP or AVIF) and apply lazy loading to all below-the-fold images.
3. THE Portfolio_Site SHALL statically generate all pages at build time using Next.js static-site generation where dynamic server rendering is not required.
4. THE Portfolio_Site SHALL use Next.js `Image` component for all images to benefit from automatic optimisation and lazy loading.

---

### Requirement 18: Deployment

**User Story:** As Vikky, I want the site to be deployable to Vercel with minimal configuration, so that I can publish updates quickly and reliably.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL be structured as a standard Next.js project such that Vercel's automatic framework detection succeeds and no manual build-command overrides are required in the Vercel project settings.
2. WHEN the Portfolio_Site is prepared for deployment, THE Portfolio_Site SHALL pass TypeScript type-checking (`tsc --noEmit`) with zero type errors.
3. WHEN the Portfolio_Site is prepared for deployment, THE Portfolio_Site SHALL complete `next build` with a zero exit code and zero build errors reported in the build output.
4. THE Portfolio_Site SHALL not include any hard-coded secrets or API keys in any committed file; all secret values SHALL be referenced via environment variables.
5. THE Portfolio_Site SHALL include a `.env.example` file listing all expected environment variables, even if no secrets are required at initial deployment, to document the expected configuration surface.
