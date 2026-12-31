// Pure content checks over built pages. Each check returns one message per violation.
import { type DefaultTreeAdapterTypes, parse } from "parse5";
import type { BuiltFile, Check } from "./privacy";

type Node = DefaultTreeAdapterTypes.Node;
type Element = DefaultTreeAdapterTypes.Element;

// All of them must appear together in one claim statement of the home page.
export const INCIDENT_WORDING = [
  "ataque cibernético ocurrido el 26 de diciembre",
  "El 28 de diciembre de 2026 informó que, según su análisis, los datos personales de los ciudadanos no han sido vulnerados",
  "Esta guía no confirma ni descarta esa conclusión.",
];

export const PAGE_NOTICES = [
  "Esta guía es información general, no asesoría legal, y no la ha revisado un abogado. Las leyes y los trámites cambian: comprueba la fuente oficial antes de actuar.",
  "Este no es un sitio del gobierno.",
];

// The only text allowed outside claim blocks, headings and navigation links. Keep it short.
const FIXED_NOTICES = new Set([
  ...PAGE_NOTICES,
  "Esta guía no te pide datos personales y no comprueba si tu información fue expuesta.",
  "Última revisión: 28 de diciembre de 2026.",
  "Última revisión: 31 de diciembre de 2026.",
  "Cada novedad indica su fuente, la fecha en que se leyó y si la entidad la confirmó.",
  "Saltar al contenido",
  "Los textos y las plantillas de esta guía tienen licencia CC BY 4.0.",
  "Cada carta trae un prompt: cópialo, o descárgalo, y pégalo en el asistente de IA que uses para completar los espacios. Ese asistente es un servicio de terceros: no le des tu nombre, número de cédula o pasaporte, teléfono, dirección ni correo, y no le subas documentos; complétalos tú después. Lee todo el resultado antes de enviarlo o usarlo.",
]);

const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
const isElement = (node: Node): node is Element => "tagName" in node;
const attribute = (node: Element, name: string) => node.attrs.find((a) => a.name === name)?.value;
const children = (node: Node): Node[] => ("childNodes" in node ? node.childNodes : []);
const textOf = (node: Node): string =>
  "value" in node ? node.value : children(node).map(textOf).join("");
const descendants = (node: Node): Element[] =>
  children(node).flatMap((child) => [...(isElement(child) ? [child] : []), ...descendants(child)]);
const isClaim = (node: Element) => attribute(node, "data-claim") !== undefined;

const elementsOf = (content: string) => descendants(parse(content, { scriptingEnabled: false }));

const pages = (files: BuiltFile[]) => files.filter((file) => /\.html$/i.test(file.path));

function isExternalSource(href: string): boolean {
  return /^https:\/\/[^/\s]+\.[^/\s]+/i.test(href);
}

function isReadDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  const real = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  return real && date.getTime() <= Date.now();
}

// Every source entry needs both halves: its own external link and its own read date.
function claimFaults(claim: Element): string[] {
  const label = normalize(textOf(claim)).slice(0, 60);
  const inside = descendants(claim);
  const sources = inside.filter((node) => attribute(node, "data-source") !== undefined);
  const statement = inside.find((node) => attribute(node, "data-statement") !== undefined);
  const faults: string[] = [];
  if (!statement || !normalize(textOf(statement))) faults.push(`claim without text: ${label}`);
  if (sources.length === 0) faults.push(`claim without source: ${label}`);
  for (const source of sources) {
    const parts = descendants(source);
    const linked = parts.some(
      (node) => node.tagName === "a" && isExternalSource(attribute(node, "href") ?? ""),
    );
    const dated = parts.some(
      (node) => node.tagName === "time" && isReadDate(attribute(node, "datetime") ?? ""),
    );
    if (!linked) faults.push(`source without external link: ${label}`);
    if (!dated) faults.push(`source without valid read date: ${label}`);
  }
  return faults;
}

export const sourcedClaims: Check = (files) =>
  pages(files).flatMap((file) =>
    elementsOf(file.content)
      .filter(isClaim)
      .flatMap(claimFaults)
      .map((message) => `${file.path}: ${message}`),
  );

function looseText(node: Node, inNav: boolean): string[] {
  if (isElement(node)) {
    if (isClaim(node) || HEADINGS.has(node.tagName)) return [];
    if (inNav && node.tagName === "a") return [];
    if (FIXED_NOTICES.has(normalize(textOf(node)))) return [];
  }
  if ("value" in node) return normalize(node.value) ? [normalize(node.value)] : [];
  const nav = inNav || (isElement(node) && node.tagName === "nav");
  return children(node).flatMap((child) => looseText(child, nav));
}

// The whole body is checked, so text cannot escape the rule by sitting outside <main>.
export const noLooseText: Check = (files) =>
  pages(files).flatMap((file) =>
    elementsOf(file.content)
      .filter((node) => node.tagName === "body")
      .flatMap((body) => looseText(body, false))
      .map((text) => `${file.path}: text outside a claim block: ${text}`),
  );

export const pageNotices: Check = (files) =>
  pages(files).flatMap((file) => {
    const texts = new Set(elementsOf(file.content).map((node) => normalize(textOf(node))));
    return PAGE_NOTICES.filter((notice) => !texts.has(notice)).map(
      (notice) => `${file.path}: missing notice: ${notice}`,
    );
  });

const statementsOf = (content: string) =>
  elementsOf(content)
    .filter(isClaim)
    .flatMap(descendants)
    .filter((node) => attribute(node, "data-statement") !== undefined);

export const requiredWording: Check = (files) => {
  const home = files.find((file) => file.path === "index.html");
  const statements = home ? statementsOf(home.content) : [];
  const found = statements.some((node) => {
    const text = normalize(textOf(node));
    return INCIDENT_WORDING.every((wording) => text.includes(wording));
  });
  return found
    ? []
    : [`index.html: missing in one claim statement: ${INCIDENT_WORDING.join(" | ")}`];
};

const FINDING = /vulnerados|duplicación/i;
const sentencesOf = (text: string) => text.split(/(?<=[.!?])\s+/);

function isAttributed(sentence: string): boolean {
  const text = sentence.toLowerCase();
  return (
    text.includes("28 de diciembre") &&
    (text.includes("registro civil") || text.includes("informó que"))
  );
}

// Each sentence about the findings must say when and who reported them,
// and the statement must name the institution.
// Letter templates are exempt: they are the reader's own request, not a finding.
// A prompt is judged around the letter it embeds.
const EMBEDDED_LETTER = /=== INICIO DEL TEXTO ===[\s\S]*?=== FIN DEL TEXTO ===/;

const withoutEmbeddedLetter = (node: Element) =>
  attribute(node, "data-prompt") === undefined
    ? textOf(node)
    : textOf(node).replace(EMBEDDED_LETTER, "");

export const attributedFindings: Check = (files) =>
  pages(files).flatMap((file) =>
    statementsOf(file.content)
      .filter((node) => attribute(node, "data-letter") === undefined)
      .map((node) => normalize(withoutEmbeddedLetter(node)))
      .filter((text) => FINDING.test(text))
      .filter(
        (text) =>
          !text.toLowerCase().includes("registro civil") ||
          sentencesOf(text).some((part) => FINDING.test(part) && !isAttributed(part)),
      )
      .map((text) => `${file.path}: unattributed finding: ${text.slice(0, 120)}`),
  );

export const noStaleWording: Check = (files) =>
  pages(files)
    .filter((file) => /filtración no confirmada/i.test(normalize(textOf(parse(file.content)))))
    .map((file) => `${file.path}: stale wording: filtración no confirmada`);

const RETIRED_HOSTS = new Set(["elmercurio.com.ec", "primicias.ec", "elcomercio.com"]);

const hostOf = (href: string) => URL.parse(href)?.hostname.replace(/^www\./, "") ?? "";

export const noRetiredSources: Check = (files) =>
  pages(files).flatMap((file) =>
    elementsOf(file.content)
      .filter((node) => node.tagName === "a")
      .map((node) => attribute(node, "href") ?? "")
      .filter((href) => RETIRED_HOSTS.has(hostOf(href)))
      .map((href) => `${file.path}: retired source: ${href}`),
  );

// The guide explains data protection routes; it does not cite criminal code articles.
export const noCriminalCodeArticles: Check = (files) =>
  files
    .filter((file) => /\.(html|txt)$/i.test(file.path))
    .filter((file) => {
      // Pages are judged as rendered text, so inline markup cannot split the name.
      const text = /\.html$/i.test(file.path)
        ? textOf(parse(file.content, { scriptingEnabled: false }))
        : file.content;
      return /COIP|Código Orgánico Integral Penal/i.test(normalize(text));
    })
    .map((file) => `${file.path}: cites the criminal code`);
