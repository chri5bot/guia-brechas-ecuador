import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { type DefaultTreeAdapterTypes, parse } from "parse5";
import { noCookies, noPersonalTraces, readDist } from "./privacy";

type Node = DefaultTreeAdapterTypes.Node;
type Element = DefaultTreeAdapterTypes.Element;

const DIST = join(import.meta.dir, "..", "dist");
const SLUGS = ["acceso-a-mis-datos", "aviso-de-vulneracion", "reclamo-spdp"];
const SEPARATOR = "--- Fin del texto: no copies lo que sigue ---";

const children = (node: Node): Node[] => ("childNodes" in node ? node.childNodes : []);
const textOf = (node: Node): string =>
  "value" in node ? node.value : children(node).map(textOf).join("");
const descendants = (node: Node): Element[] =>
  children(node).flatMap((child) => [
    ...("tagName" in child ? [child] : []),
    ...descendants(child),
  ]);
const attribute = (node: Element, name: string) => node.attrs.find((a) => a.name === name)?.value;

function built(path: string): string {
  const file = readDist(DIST).find((entry) => entry.path === path);
  if (!file) throw new Error(`missing ${path}`);
  return file.content;
}

function letterBlock(slug: string) {
  const blocks = descendants(parse(built("cartas/index.html"))).filter(
    (node) => attribute(node, "data-claim") !== undefined,
  );
  const block = blocks.find((node) =>
    descendants(node).some((child) => attribute(child, "data-letter") === slug),
  );
  if (!block) throw new Error(`no claim block for ${slug}`);
  const inside = descendants(block);
  const letter = inside.find((child) => attribute(child, "data-letter") === slug) as Element;
  return { inside, text: textOf(letter) };
}

describe.each(SLUGS)("letter %s", (slug) => {
  const txt = () => built(`cartas/${slug}.txt`);

  test("matches the text on the page", () => {
    const [body, footer] = txt().split(SEPARATOR);
    expect(footer).toBeDefined();
    expect(letterBlock(slug).text).toBe(body?.trimEnd() ?? "");
  });

  test("cites an article and carries the official link, read date, notice and licence", () => {
    const content = txt();
    expect(content.split(SEPARATOR)[0]).toMatch(/artículos? \d+/);
    expect(content).toMatch(/https:\/\/[\w.-]+\.gob\.ec\//);
    expect(content).toMatch(/Leído el \d{1,2} de [a-z]+ de \d{4}/);
    expect(content.split(SEPARATOR)[1]).toContain(
      "Esta plantilla es información general, no asesoría legal, y no la ha revisado un abogado.",
    );
    expect(content).toContain("CC BY 4.0");
  });

  test("shows every source of the file in its claim block", () => {
    const links = letterBlock(slug)
      .inside.filter((node) => node.tagName === "a")
      .map((node) => attribute(node, "href"));
    const cited = txt().match(/https:\/\/[\w.-]+\.gob\.ec\/\S*/g) ?? [];
    expect(cited.length).toBeGreaterThan(0);
    for (const url of cited) expect(links).toContain(url);
  });

  test("can be downloaded from the same origin", () => {
    const anchor = letterBlock(slug).inside.find(
      (node) => attribute(node, "href") === `/cartas/${slug}.txt`,
    );
    expect(anchor && attribute(anchor, "download")).toBeDefined();
  });
});

test.each(["acceso-a-mis-datos", "aviso-de-vulneracion"])("letter %s is signed", (slug) => {
  expect(letterBlock(slug).text).toContain("[FIRMA]");
});

test("the upload warning is about the letter with the reader's data", () => {
  const page = built("cartas/index.html");
  expect(page).toContain("No subas la carta con tus datos a ninguna otra página.");
  expect(page).not.toContain("No subas la carta a ninguna otra página.");
});

test("the SPDP draft is not a letter to sign and send", () => {
  const { text } = letterBlock("reclamo-spdp");
  expect(text).toStartWith(
    "Borrador para el formulario de solicitud de la SPDP. No se envía como carta.",
  );
  for (const wording of ["[FIRMA]", "Atentamente", "Señor"]) expect(text).not.toContain(wording);
});

test("the breach letter cites the breach notification resolution", () => {
  expect(letterBlock("aviso-de-vulneracion").text).toContain("SPDP-SPD-2026-0040-R");
});

test("the letters page separates letters 1 and 2 from the SPDP online form", () => {
  const nodes = descendants(parse(built("cartas/index.html")));
  const headings = nodes.filter((node) => node.tagName === "h2").map(textOf);
  expect(headings).toContain("Antes de enviar las cartas 1 y 2");
  expect(nodes.map((node) => attribute(node, "href"))).toContain(
    "https://servicios.spdp.gob.ec/solicitud",
  );
  expect(built("cartas/index.html")).toContain("24 de septiembre de 2026");
});

test("the SPDP draft asks for proof of receipt after another channel", () => {
  expect(letterBlock("reclamo-spdp").text).toContain("PRUEBA DE RECEPCIÓN SI USÉ OTRO CANAL");
});

test("the letters page says the law is unclear at exactly 15", () => {
  expect(built("cartas/index.html")).toContain("exactamente 15 años");
});

test("no page says the SPDP amendment still waits for publication", () => {
  const stale = readDist(DIST).filter((file) => file.content.includes("rige desde su publicación"));
  expect(stale.map((file) => file.path)).toEqual([]);
});

test("the navigation links to the letters and the page states the licence", () => {
  expect(built("index.html")).toContain('href="/cartas/"');
  expect(built("cartas/index.html")).toContain("CC BY 4.0");
});

// The privacy checks over dist/ read every file; these prove they also judge plain text.
test.each([
  [noPersonalTraces, ["someone", "example.org"].join("@")],
  [noPersonalTraces, ["", "home", "someone"].join("/")],
  [noCookies, "document.cookie"],
])("privacy checks cover .txt files (%#)", (check, content) => {
  expect(check([{ path: "cartas/a.txt", content }])).not.toEqual([]);
});
