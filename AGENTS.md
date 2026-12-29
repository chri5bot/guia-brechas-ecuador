# Agent rules

A free, static, Spanish-language guide for people in Ecuador after a data incident. It complements
<https://brechas.ec> and does not duplicate it.

## Hard rules

- No input field of any kind for cédula, name, phone or email; no forms; no cookies; no analytics;
  no third-party requests (fonts, scripts, styles, images, embeds); no checker. Never look for, open
  or handle leaked data, and never visit leak forums or channels.
- Every factual claim on the site carries a link to a reputable public source and the date it was
  read. Registro Civil incident: state what the institution said on each date, attributed to it
  (attack of 2026-12-26; on 2026-12-28 it said its analysis found no breach of personal data). The
  guide neither confirms nor denies that finding. Never state an attacker's figures as facts. Legal
  texts say they are information, not legal advice.
- Nothing personal about any maintainer: no personal name, email, company or brand, no
  home-directory paths, no machine names. Git author and committer stay on a GitHub noreply address.
  No AI attribution; conventional commits.
- Nothing is published without the owner's explicit approval: no hosting project, deploy, domain or
  public repository.
- UI copy is Spanish (neutral, plain, using "tú"); code, comments and docs are English.

## Stack

- Astro 7.5.3, static output, TypeScript strict. No client-side JavaScript. System fonts only.
- Bun 1.5.0: package manager, `bun lint`, `bun fmt`, `bun check`, `bun test`.
- Biome 2.6.12 only for `.astro` and CSS. `astro check` for `.astro` types.
- External links go through `src/components/ExternalLink.astro`.

## Commands

```sh
bun install --frozen-lockfile
bun run dev      # local server
bun run format   # write formatting
bun run verify   # format check, lint, types, build, tests
```

The privacy checks live in `tests/privacy.ts` and run over `dist/` as part of `bun test`.
