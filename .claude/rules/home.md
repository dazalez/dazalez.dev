---
paths:
  - "src/pages/*/index.astro"
  - "src/components/Experience.astro"
  - "src/components/Project.astro"
  - "src/data/experience.ts"
  - "src/data/site.ts"
  - "src/assets/**"
---
# Home page

## Today
- Order: introduction, experience, projects, latest posts and contact.
- Jobs are in `src/data/experience.ts`, from newest to oldest. A job without `end` is the current one.
- Projects (Plusti and dienes) are written in the page itself; their texts are in `src/i18n.ts`.
- Name, GitHub and contact email are in `src/data/site.ts`.
- With no jobs, the experience section and its menu link disappear. With no posts, so does the latest posts section.

## Decisions
- D1. The build fails on purpose if the contact email is empty.
  Why: to avoid publishing the site without a way to get in touch.
- D2. Project screenshots are cropped by their panel instead of shown whole.
  Why: at that size they can be read; whole, they could not.
- D3. Each job highlight is one idea: action verb, context and result, without a final period.
  Why: it follows the style of Harvard CVs.
- D4. Job highlights follow the order of the specialties in the introduction: process automation, AI integration and custom web tools. Any others go after them.
  Why: the experience backs up the introduction in the same order.

## Traps
- The introduction (`home.intro`) is inserted as HTML; the other texts are not.
- The current job also feeds the structured data of the page.
- `Project.astro` recolors every `path` and `rect` inside the project title, so an SVG logo loses its own colors.
