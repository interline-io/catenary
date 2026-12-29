---
"@interline-io/catenary": patch
---

`cat-button` keeps its size while `loading`. It used to swap its icons for a second, invisible spinner icon, so a label or icon-only button grew and one with two icons shrank. The button's own icons now stay in place under the spinner, where they are transparent. The `cat-icon-spin` class and the button's hidden `loading` icon are gone.
