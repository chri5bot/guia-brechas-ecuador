import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { type DefaultTreeAdapterTypes, parse } from "parse5";
import { letterBody, letters } from "../src/content/letters";
import { readDist } from "./privacy";

// Written out here on purpose: the test must not share the formatter it checks.
const longDate = (iso: string) =>
  new Intl.DateTimeFormat("es-EC", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));

type Node = DefaultTreeAdapterTypes.Node;
type Element = DefaultTreeAdapterTypes.Element;

const DIST = join(import.meta.dir, "..", "dist");
const START = "\n=== INICIO DEL TEXTO ===\n";
const END = "\n=== FIN DEL TEXTO ===\n";
const SEPARATOR = "--- Fin del texto: no copies lo que sigue ---";
const HEADING = "Llenar las cartas con tu asistente de IA";
const NOTICE =
  "Cada carta trae un prompt: cópialo, o descárgalo, y pégalo en el asistente de IA que uses para completar los espacios. Ese asistente es un servicio de terceros: no le des tu nombre, número de cédula o pasaporte, teléfono, dirección ni correo, y no le subas documentos; complétalos tú después. Lee todo el resultado antes de enviarlo o usarlo.";

const RULES = [
  ["REGLA: TEXTO EXACTO.", "No cambies, quites ni agregues números de artículo"],
  ["REGLA: UNA PREGUNTA A LA VEZ.", "Hazme una sola pregunta corta cada vez"],
  ["REGLA: NO ME PIDAS MIS DATOS DE IDENTIDAD.", "recuérdame que no debo compartirlo aquí"],
  ["REGLA: SOLO LO QUE YO SÉ.", "Nunca adivines ni busques una fecha"],
  ["REGLA: AL TERMINAR.", "Ningún abogado revisó esta plantilla."],
  ["REGLA: SIN CONSULTAS LEGALES.", "dime que la consulte con la SPDP o con un abogado"],
] as const;
const DRAFT_RULE = "REGLA: ES UN BORRADOR.";

const LETTER_IDENTITY = [
  "[FIRMA]",
  "[TUS NOMBRES Y APELLIDOS COMPLETOS]",
  "[TU NÚMERO DE CÉDULA O PASAPORTE]",
  "[TU CORREO O DIRECCIÓN]",
];
const CASES = [
  { slug: "acceso-a-mis-datos", document: "una carta", identity: LETTER_IDENTITY },
  { slug: "aviso-de-vulneracion", document: "una carta", identity: LETTER_IDENTITY },
  {
    slug: "reclamo-spdp",
    document: "un borrador",
    identity: [
      "[TUS NOMBRES Y APELLIDOS COMPLETOS]",
      "[TU NÚMERO DE CÉDULA O PASAPORTE]",
      "[TU CORREO]",
      "[TU TELÉFONO]",
      "[TU DIRECCIÓN]",
    ],
  },
];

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

const nodes = () => descendants(parse(built("cartas/index.html"), { scriptingEnabled: false }));

function promptBlock(slug: string) {
  const isPrompt = (node: Element) => attribute(node, "data-prompt") === slug;
  const block = nodes()
    .filter((node) => attribute(node, "data-claim") !== undefined)
    .find((node) => descendants(node).some(isPrompt));
  if (!block) throw new Error(`no prompt block for ${slug}`);
  const inside = descendants(block);
  const pre = inside.find(isPrompt) as Element;
  return { inside, pre, text: textOf(pre) };
}

const collapse = (text: string) => text.replace(/\s+/g, " ").trim();
const between = (text: string, start: string, end: string) =>
  text.split(start)[1]?.split(end)[0] ?? "";

describe.each(CASES)("prompt $slug", ({ slug, document, identity }) => {
  const letter = () => {
    const found = letters.find((entry) => entry.slug === slug);
    if (!found) throw new Error(`no letter ${slug}`);
    return found;
  };
  const text = () => promptBlock(slug).text;

  test("is the same on the page and in the download", () => {
    const file = built(`cartas/prompts/${slug}.txt`);
    expect(file).toEndWith("\n");
    expect(text()).toBe(file.slice(0, -1));
  });

  test("carries the letter text untouched", () => {
    const body = between(text(), START, END);
    expect(body).toBe(letterBody(letter()));
    expect(body).toBe(built(`cartas/${slug}.txt`).split(`\n\n${SEPARATOR}`)[0] as string);
  });

  test("states every rule", () => {
    expect(text()).toStartWith(`Quiero que me ayudes a completar ${document}.`);
    for (const [marker, phrase] of RULES) {
      expect(text()).toContain(marker);
      expect(text()).toContain(phrase);
    }
  });

  test("warns that only the SPDP text is a draft", () => {
    const draft = slug === "reclamo-spdp";
    expect(text().includes(DRAFT_RULE)).toBe(draft);
    expect(text().includes("llenar el formulario digital de la SPDP")).toBe(draft);
    expect(text().includes("(https://servicios.spdp.gob.ec/solicitud)")).toBe(draft);
  });

  test("lists exactly the identity brackets of the letter", () => {
    const listed = between(
      text(),
      "Deja estos espacios exactamente como están:\n",
      "\nDime que los complete",
    );
    expect(listed.split("\n")).toEqual(identity.map((bracket) => `- ${bracket}`));
  });

  test("keeps references and evidence out of the chat", () => {
    expect(text()).toContain("REGLA: NADA SENSIBLE.");
    expect(text()).toContain("números de cliente, de pedido ni de caso");
    expect(text()).toContain("escribe [REFERENCIA] para que yo la agregue");
    expect(text()).toContain("solo qué tipo de pruebas tengo");
  });

  test("asks for the facts in general terms, without sensitive details", () => {
    const rule = between(text(), "REGLA: SOLO LO QUE YO SÉ.", "\n\n");
    expect(rule).toContain("en términos generales");
    expect(rule).toContain("datos de salud, financieros ni otros detalles sensibles del incidente");
    expect(rule).toContain("solo lo que la carta necesita");
  });

  test("lists every source of the letter", () => {
    const listed = between(text(), "Fuentes oficiales del texto:\n", `\n${START}`);
    expect(listed.split("\n")).toEqual(
      letter().sources.map(({ href, read }) => `- ${href} (leído el ${longDate(read)})`),
    );
    const links = promptBlock(slug).inside.map((node) => attribute(node, "href"));
    for (const { href } of letter().sources) expect(links).toContain(href);
  });

  test("can be downloaded from the same origin", () => {
    const anchor = promptBlock(slug).inside.find(
      (node) => attribute(node, "href") === `/cartas/prompts/${slug}.txt`,
    );
    expect(anchor && attribute(anchor, "download")).toBeDefined();
  });
});

test("the letters page warns about AI assistants before the first prompt", () => {
  const all = nodes();
  const heading = all.findIndex((node) => node.tagName === "h2" && textOf(node) === HEADING);
  const notice = all.findIndex((node) => node.tagName === "p" && collapse(textOf(node)) === NOTICE);
  const prompt = all.findIndex((node) => attribute(node, "data-prompt") !== undefined);
  expect(heading).toBeGreaterThan(-1);
  expect(notice).toBeGreaterThan(heading);
  expect(prompt).toBeGreaterThan(notice);
});
