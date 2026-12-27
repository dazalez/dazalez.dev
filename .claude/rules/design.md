---
paths:
  - "src/styles/**"
  - "src/components/**"
  - "src/pages/**/*.astro"
  - "public/favicon.svg"
---
# Design

## Today
- Colors, corner radii and shared classes (`wrap`, `section`, `button`, `text-link`) are in `src/styles/global.css`. Everything else is in the styles of each component.
- Headings use Geist and body text uses Inter, both served from the site itself.
- The header button cycles through system, light and dark themes.
- Smooth scrolling is off for visitors who prefer reduced motion.

## Decisions
- D1. Each color is defined once with `light-dark()`, and the theme only changes `color-scheme`.
  Why: original reason not recorded.
- D2. The system theme is the default. Only a manual choice is stored, in `localStorage`, and set as `data-theme` on `<html>`.
  Why: without `data-theme`, the system decides.
- D3. Code blocks follow the same theme, through `defaultColor: 'light-dark()'` in `astro.config.mjs`.
  Why: original reason not recorded.
- D4. Backgrounds are near white or near black, with at most a very soft green tint. Strong green is for accents: name, links, buttons, technologies, timeline and the contact block, the only large green area.
  Why: green backgrounds took over the page.

## Traps
- The script that restores the theme must stay inline in the `<head>`: later, the page would flash in the wrong theme.
- `--green` does not change with the theme, so text on it uses `--deep`. For green text on the background, use `--accent`.
- Project cards need their border: in the light theme, the white screenshots blend into the page without it.
- Styles in a component do not reach rendered Markdown: use `:global()` inside `.prose`.
