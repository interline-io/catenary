---
"@interline-io/catenary": patch
---

`cat-safelink` shows, opens and copies the URL as written. It used to decode the URL first, which could lead to a different address: `%2F` became a slash, and `%26` started a second query parameter. An encoded URL now shows its encoding, such as `%20` for a space. `sanitizeUrl` likewise returns a safe URL unchanged, apart from surrounding space. Both still replace a URL that could run a script with `about:blank`.
