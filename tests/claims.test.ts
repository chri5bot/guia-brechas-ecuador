import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { source as readSource } from "../src/content/claims";
import {
  attributedFindings,
  INCIDENT_WORDING,
  noCriminalCodeArticles,
  noLooseText,
  noRetiredSources,
  noStaleWording,
  PAGE_NOTICES,
  pageNotices,
  requiredWording,
  sourcedClaims,
} from "./claims";
import { type Check, readDist } from "./privacy";

const DIST = join(import.meta.dir, "..", "dist");

const link = '<a href="https://example.org/a">Fuente</a>';
const date = '<time datetime="2026-12-28">28 de diciembre</time>';
const claim = (sources: string, text = "Un hecho.") =>
  `<div data-claim><p data-statement>${text}</p><ul>${sources}</ul></div>`;
const source = (content: string) => `<li data-source>${content}</li>`;
const good = claim(source(link + date));
const page = (body: string) => [{ path: "index.html", content: `<body>${body}</body>` }];

const builtSite: [string, Check][] = [
  ["every claim has an external source and a read date", sourcedClaims],
  ["no text outside claim blocks", noLooseText],
  ["every page carries the notices", pageNotices],
  ["home page states the required wording", requiredWording],
  ["findings are attributed and dated", attributedFindings],
  ["no page carries stale wording", noStaleWording],
  ["no file cites the criminal code", noCriminalCodeArticles],
  ["no page links to a retired source", noRetiredSources],
];

test.each(builtSite)("built site: %s", (_, check) => {
  expect(check(readDist(DIST))).toEqual([]);
});

test("built site has every page", () => {
  const paths = readDist(DIST).map((file) => file.path);
  const expected = [
    "index.html",
    "novedades/index.html",
    "que-hacer-hoy/index.html",
    "enlaces-oficiales/index.html",
  ];
  for (const path of [...expected, "cartas/index.html"]) {
    expect(paths).toContain(path);
  }
});

describe("claim sources", () => {
  test("each source states its own read date", () => {
    expect(readSource("Fuente", "https://example.org/a", "2026-01-02").read).toBe("2026-01-02");
  });

  test.each([
    claim(""),
    claim(source(date)),
    claim(source(link)),
    claim(source(`<a href="/local">x</a>${date}`)),
    claim(source(`<a href="http://example.org/">x</a>${date}`)),
    claim(source(`${link}<time datetime="2026-02-30">x</time>`)),
    claim(source(`${link}<time datetime="ayer">x</time>`)),
    claim(source(`${link}<time datetime="2999-01-01">x</time>`)),
    claim(source(link + date) + source(link)),
    claim(source(link + date), ""),
  ])("reports %j", (body) => {
    expect(sourcedClaims(page(body))).not.toEqual([]);
  });

  test("allows a sourced claim", () => {
    expect(sourcedClaims(page(good))).toEqual([]);
  });
});

describe("text outside claim blocks", () => {
  test.each([
    "<main><p>Un hecho suelto.</p></main>",
    "<main>Un hecho suelto.</main>",
    "<main><nav>Un hecho suelto.</nav></main>",
    "<main><a href='/x'>Un hecho suelto.</a></main>",
    "<footer><p>Un hecho suelto.</p></footer>",
    `<main><p>${PAGE_NOTICES[0]} Un hecho suelto.</p></main>`,
  ])("reports %j", (body) => {
    expect(noLooseText(page(body))).not.toEqual([]);
  });

  test("allows headings, navigation links, fixed notices and claims", () => {
    const body = `<nav><a href="/">Inicio</a></nav><main><h1>Título</h1><p>${PAGE_NOTICES[0]}</p>${good}</main>`;
    expect(noLooseText(page(body))).toEqual([]);
  });
});

describe("page requirements", () => {
  test("reports a missing notice", () => {
    expect(pageNotices(page(`<p>${PAGE_NOTICES[0]}</p>`))).not.toEqual([]);
  });

  const wording = INCIDENT_WORDING.join(" ");
  const [first = "", ...rest] = INCIDENT_WORDING;

  test.each([
    "",
    `<main><p>${wording}</p></main>`,
    `<main><h2>${wording}</h2></main>`,
    claim(source(link + date), first),
    claim(source(link + date), first) + claim(source(link + date), rest.join(" ")),
  ])("reports missing wording in %j", (body) => {
    expect(requiredWording(page(body))).not.toEqual([]);
  });

  test("ignores the wording in a citation label", () => {
    const cited = `<a href="https://example.org/a">${wording}</a>${date}`;
    expect(requiredWording(page(claim(source(cited))))).not.toEqual([]);
  });

  test("home dates the attack in the sourced statement, not in a heading", () => {
    const home = readDist(DIST).find((file) => file.path === "index.html")?.content ?? "";
    const headings = home.match(/<h[1-6][^>]*>[^<]*<\/h[1-6]>/g) ?? [];
    expect(headings.join()).not.toContain("de diciembre");
    expect(home).toMatch(
      new RegExp(
        `<p data-statement[^>]*>[^<]*ocurrido el 26 de diciembre[^<]*${INCIDENT_WORDING[2]}`,
      ),
    );
  });

  test("accepts the wording inside a claim", () => {
    expect(requiredWording(page(claim(source(link + date), wording)))).toEqual([]);
  });
});

describe("attributed findings", () => {
  test.each([
    "Los datos no han sido vulnerados.",
    "No hubo duplicación de las bases de datos.",
    "El Registro Civil informó que no han sido vulnerados.",
    "El 28 de diciembre se informó que no hubo duplicación.",
    "El 28 de diciembre, el Registro Civil anunció que seguía investigando. No hubo duplicación de las bases de datos.",
  ])("reports %j", (text) => {
    expect(attributedFindings(page(claim(source(link + date), text)))).not.toEqual([]);
  });

  test("exempts letter templates", () => {
    const letter = `<div data-claim><pre data-statement data-letter="a">sistemas vulnerados</pre></div>`;
    expect(attributedFindings(page(letter))).toEqual([]);
  });

  test("exempts prompts, which embed the reader's own letter", () => {
    const prompt = `<div data-claim><pre data-statement data-prompt="a">
=== INICIO DEL TEXTO ===
sistemas vulnerados
=== FIN DEL TEXTO ===</pre></div>`;
    expect(attributedFindings(page(prompt))).toEqual([]);
  });

  test("still judges what a prompt says around the letter", () => {
    const prompt = `<div data-claim><pre data-statement data-prompt="a">Los datos no han sido vulnerados.
=== INICIO DEL TEXTO ===
sistemas vulnerados
=== FIN DEL TEXTO ===</pre></div>`;
    expect(attributedFindings(page(prompt))).not.toEqual([]);
  });

  test("allows an attributed and dated finding", () => {
    const text = "El 28 de diciembre el Registro Civil informó que no han sido vulnerados.";
    expect(attributedFindings(page(claim(source(link + date), text)))).toEqual([]);
  });
});

describe("stale wording", () => {
  test.each([
    "<p>Ataque: filtración no confirmada.</p>",
    "<h2>filtración\n  no confirmada</h2>",
    "<h2>Filtración no confirmada</h2>",
  ])("reports %j", (body) => {
    expect(noStaleWording(page(body))).not.toEqual([]);
  });

  test("allows a page without it", () => {
    expect(noStaleWording(page(good))).toEqual([]);
  });
});

describe("retired sources", () => {
  test.each([
    "https://elmercurio.com.ec/nacional/a/",
    "https://www.primicias.ec/economia/a/",
    "https://www.elcomercio.com/a",
  ])("reports a link to %s", (href) => {
    expect(noRetiredSources(page(`<a href="${href}">x</a>`))).not.toEqual([]);
  });

  test.each(["https://www.expreso.ec/a", "https://example.org/primicias.ec", "/cartas/"])(
    "allows a link to %s",
    (href) => {
      expect(noRetiredSources(page(`<a href="${href}">x</a>`))).toEqual([]);
    },
  );
});

describe("criminal code articles", () => {
  test.each([
    ["index.html", "<p>Artículo 229 del COIP.</p>"],
    ["index.html", "<p>Código Orgánico\n  Integral Penal</p>"],
    ["cartas/a.txt", "Artículo 229 del COIP."],
    ["cartas/a.txt", "Código Orgánico Integral Penal"],
    ["index.html", "<p>Código Orgánico <em>Integral Penal</em></p>"],
    ["cartas/a.txt", "artículo 212 del coip"],
  ])("reports %s with %j", (path, content) => {
    expect(noCriminalCodeArticles([{ path, content }])).not.toEqual([]);
  });

  test.each(["index.html", "cartas/a.txt"])("allows %s without them", (path) => {
    const content = "Código Orgánico Administrativo";
    expect(noCriminalCodeArticles([{ path, content }])).toEqual([]);
  });
});
