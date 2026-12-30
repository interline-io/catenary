---
"@interline-io/catenary": patch
---

`cat-icon` sits at the same height beside text whether it draws an SVG or the webfont. An SVG icon used to sit an eighth of its size too high (2px for a small icon, 3px by default, 6px for a large one), and could make its line, table row or button that much taller. A registered icon beside text now moves down to match. An app's own `vertical-align` on an icon still applies.
