# Security policy

## Reporting a vulnerability

Please do **not** open a public issue. Use GitHub's private vulnerability reporting (Security tab → "Report a vulnerability") on the repository at github.com/bsommers/febuildkit, or contact the maintainer privately.

Include affected version or commit, reproduction input, and impact. Expect an acknowledgement; timelines are best effort.

## Scope

In scope: bypasses of CSS input validation (`isSafeCssValue`, `assertSafeCssValue`, `toLength`, `toCssText`), prototype/inherited-name lookups, class-list injection, and unsafe output from `frameStyles`, `frameClassName`, dividers or themes.

Design notes are in [docs/purpose.md](docs/purpose.md#threat-model-spec-3). Callers must HTML-escape `toCssText` output before using it in a `style` attribute.

## Supported versions

Pre-release: only the latest `main`.
