# Guía de brechas de datos en Ecuador

A free, static, Spanish-language guide for people in Ecuador after a data incident. It complements
the incident register at <https://brechas.ec> and does not duplicate it.

Site: <https://guia-brechas-ecuador.vercel.app>

- It asks for no personal data: no forms, no cookies, no analytics.
- It does not check whether your data was exposed.
- No lawyer has reviewed it. It is information, not legal advice.

It is free software: the code is under the MIT licence, and the texts and letter templates are under
CC BY 4.0. See [Licences](#licences).

## Report an error

[Open an issue](https://github.com/chri5bot/guia-brechas-ecuador/issues). Do not put personal data
in it, neither yours nor anyone else's.

## Development

Requires Bun 1.5.0 and Node 22.23.4 or later.

```sh
bun install --frozen-lockfile
bun run verify
```

The privacy tests read the built site, so run `bun run build` before `bun test`.
Project rules are in [AGENTS.md](AGENTS.md).

## Licences

- Code: MIT, see [LICENSE](LICENSE).
- Texts and letter templates, including the copy inside page files: CC BY 4.0, see
  [LICENSE-CONTENT](LICENSE-CONTENT).
