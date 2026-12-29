---
"@interline-io/catenary": minor
---

Controls keep keyboard focus when they become unavailable, and joined buttons wrap.

- `cat-button` with `loading` is now `aria-disabled` instead of `disabled`, so the button keeps focus. It still ignores presses and submits no form. A selector or test that looks for `:disabled` on a loading button needs `[aria-disabled="true"]`.
- `cat-button` draws `aria-disabled="true"` as Bulma draws a disabled button.
- `cat-pagination` keeps focus on the pressed button at the first and last pages. Previous and Next there are `aria-disabled` instead of `disabled`.
- `cat-field addons` wraps a group of buttons onto more lines when the row is too narrow. A group with a text field or select stays on one line. A pressed button no longer shows its neighbor's border.
- `cat-modal` draws no focus ring around its title or content, which take focus only when the dialog opens.
