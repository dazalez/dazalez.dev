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

## Traps
- The script that restores the theme must stay inline in the `<head>`: later, the page would flash in the wrong theme.
- `--green` does not change with the theme, so text on it uses `--deep`. For green text on the background, use `--accent`.
- Project panels are dark in both themes; do not use `--text` or `--muted` on them.
- Styles in a component do not reach rendered Markdown: use `:global()` inside `.prose`.
