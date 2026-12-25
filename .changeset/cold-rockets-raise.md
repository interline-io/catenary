---
"@interline-io/catenary": minor
---

Links, buttons, pagers, close buttons, selects, switches and sliders show keyboard focus with at least 3:1 contrast in both themes, whatever the app's `$link`. Bulma draws focus in the raw link color, which can fade into a light page or a dark one, and removes the outline from its buttons and pagers. A colored `cat-button` added a white ring, which a light page hid. Focus now takes the shade Bulma adjusts for contrast with each theme. Every link and button gets the same ring, with a gap in the page color that keeps the ring visible on tinted and dark panels. Fields keep their border and glow, and show an outline in forced-colors mode.

These styles reach an app's own markup too: `a`, `button`, `summary`, `.button`, `.delete` and `.pagination-*`. A focused field takes the new shade on its border and glow, after a mouse click as well. To use another color, set Bulma's `--bulma-focus-h`, `--bulma-focus-s` and `--bulma-focus-l` on `body`. A lightness set on `:root` no longer applies.

A `cat-card` with `variant="panel"` keeps its title readable in both themes. The title was white on light gray in the dark theme. In the light theme, an expandable panel's header turned nearly white under the pointer and hid the title.
