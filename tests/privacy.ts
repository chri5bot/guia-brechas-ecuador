// Pure privacy checks over built files. Each check returns one message per violation.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { type DefaultTreeAdapterTypes, parse } from "parse5";

export interface BuiltFile {
  path: string;
  content: string;
}

interface Element {
  tag: string;
  attributes: Map<string, string>;
  text: string;
}

export type Check = (files: BuiltFile[]) => string[];

const isMarkup = (path: string) => /\.(html?|svg|xml|xhtml)$/i.test(path);

/** Reads every built file and fails loudly when there is no built site to check. */
export function readDist(directory: string): BuiltFile[] {
  const files = readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const fullPath = join(entry.parentPath, entry.name);
      return { path: relative(directory, fullPath), content: readFileSync(fullPath, "utf8") };
    });
  if (!files.some((file) => /\.html?$/i.test(file.path))) {
    throw new Error(`No HTML found in ${directory}. Run "bun run build" first.`);
  }
  return files;
}

// scriptingEnabled: false makes <noscript> content parse as elements instead of opaque text.
function parseMarkup(content: string): { elements: Element[]; decoded: string } {
  const elements: Element[] = [];
  const decoded: string[] = [];
  const visit = (node: DefaultTreeAdapterTypes.Node) => {
    if ("value" in node) decoded.push(node.value);
    if ("data" in node) decoded.push(node.data);
    if ("tagName" in node) {
      const attributes = new Map(
        node.attrs.map((a) => [
          (a.prefix ? `${a.prefix}:${a.name}` : a.name).toLowerCase(),
          a.value,
        ]),
      );
      decoded.push(...attributes.values());
      const text = node.childNodes.map((child) => ("value" in child ? child.value : "")).join("");
      elements.push({ tag: node.tagName.toLowerCase(), attributes, text });
    }
    if ("content" in node) visit(node.content);
    if ("childNodes" in node) node.childNodes.forEach(visit);
  };
  visit(parse(content, { scriptingEnabled: false }));
  return { elements, decoded: decoded.join("\n") };
}

function eachElement(files: BuiltFile[], inspect: (element: Element) => string[]): string[] {
  return files
    .filter((file) => isMarkup(file.path))
    .flatMap((file) =>
      parseMarkup(file.content)
        .elements.flatMap(inspect)
        .map((message) => `${file.path}: ${message}`),
    );
}

const ORIGIN = "https://site.invalid";

// URL resolution applies the browser's own rules for whitespace, backslashes and "//host".
function isExternal(value: string): boolean {
  try {
    return new URL(value, `${ORIGIN}/`).origin !== ORIGIN;
  } catch {
    return true;
  }
}

function unescapeCss(css: string): string {
  return css.replace(
    /\\(?:([0-9a-f]{1,6})[ \t\r\n\f]?|(\r\n|[\n\r\f])|(.))/gi,
    (_, hex: string | undefined, newline: string | undefined, char: string | undefined) => {
      if (newline) return "";
      return hex
        ? String.fromCodePoint(Math.min(Number.parseInt(hex, 16), 0x10ffff))
        : (char ?? "");
    },
  );
}

function externalCssUrls(css: string): string[] {
  const source = unescapeCss(css);
  const targets = [
    ...source.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')\s]*))/gi),
    ...source.matchAll(/@import(?:\s|\/\*[\s\S]*?\*\/)*(?:"([^"]*)"|'([^']*)')/gi),
    ...[...source.matchAll(/(?:image-set|src)\(([^;{}]*)/gi)].flatMap((set) => [
      ...(set[1] ?? "").matchAll(/"([^"]*)"|'([^']*)'/g),
    ]),
  ].map((match) => match[1] ?? match[2] ?? match[3] ?? "");
  return targets.filter(isExternal);
}

const FORM_TAGS = new Set(["form", "input", "textarea", "select"]);

export const noFormControls: Check = (files) =>
  eachElement(files, ({ tag, attributes }) => [
    ...(FORM_TAGS.has(tag) ? [`<${tag}> element`] : []),
    ...(attributes.has("contenteditable") ? [`contenteditable on <${tag}>`] : []),
  ]);

// The URL parser strips the leading controls, tabs and newlines that browsers ignore.
function isJavascriptUrl(value: string): boolean {
  try {
    return new URL(value, `${ORIGIN}/`).protocol === "javascript:";
  } catch {
    return false;
  }
}

export const noScripts: Check = (files) => [
  ...files.filter((f) => /\.[cm]?js$/i.test(f.path)).map((f) => `${f.path}: script file`),
  ...eachElement(files, ({ tag, attributes }) => [
    ...(tag === "script" ? ["<script> element"] : []),
    ...[...attributes].flatMap(([name, value]) => [
      ...(name.startsWith("on") ? [`${name} handler on <${tag}>`] : []),
      ...(isJavascriptUrl(value) ? [`javascript: URL in ${name} on <${tag}>`] : []),
    ]),
  ]),
];

const BANNED_EMBEDS = new Set(["iframe", "frame", "embed", "object", "base"]);
const URL_ATTRIBUTES = ["src", "poster", "background", "data"];
const LINK_TAGS = new Set(["a", "area"]);

function externalResources({ tag, attributes, text }: Element): string[] {
  const urls = URL_ATTRIBUTES.map((name) => attributes.get(name));
  if (!LINK_TAGS.has(tag)) urls.push(attributes.get("href"), attributes.get("xlink:href"));
  for (const name of ["srcset", "imagesrcset"]) {
    const candidates = attributes.get(name)?.split(",") ?? [];
    urls.push(...candidates.map((candidate) => candidate.trim().split(/\s+/)[0]));
  }
  const css = [...attributes.values(), tag === "style" ? text : ""];
  const external = [
    ...urls.filter((url) => url !== undefined && isExternal(url)),
    ...css.flatMap(externalCssUrls),
  ];
  return external.map((url) => `external resource ${url} on <${tag}>`);
}

// parse5 reads processing instructions as comments, so read the pseudo-attributes separately.
function externalStylesheetInstructions(content: string): string[] {
  const source = content.replace(/<!--[\s\S]*?-->/g, "");
  return [...source.matchAll(/<\?xml-stylesheet\s([\s\S]*?)\?>/g)]
    .flatMap((match) => parseMarkup(`<a ${match[1]}>`).elements)
    .flatMap(({ attributes }) => attributes.get("href") ?? [])
    .filter(isExternal);
}

export const noExternalResources: Check = (files) => [
  ...files
    .filter((f) => /\.css$/i.test(f.path))
    .flatMap((f) => externalCssUrls(f.content).map((url) => `${f.path}: external CSS ${url}`)),
  ...files
    .filter((f) => isMarkup(f.path))
    .flatMap((f) =>
      externalStylesheetInstructions(f.content).map(
        (url) => `${f.path}: external xml-stylesheet ${url}`,
      ),
    ),
  ...eachElement(files, (element) => {
    const { tag, attributes } = element;
    const refresh = attributes.get("http-equiv")?.trim().toLowerCase() === "refresh";
    return [
      ...(BANNED_EMBEDS.has(tag) ? [`<${tag}> element`] : []),
      ...(tag === "meta" && refresh ? ["meta refresh"] : []),
      ...externalResources(element),
    ];
  }),
];

export const safeExternalLinks: Check = (files) =>
  eachElement(files, ({ tag, attributes }) => {
    const ping = attributes.has("ping") ? [`ping attribute on <${tag}>`] : [];
    const href = attributes.get("href") ?? attributes.get("xlink:href");
    if (!LINK_TAGS.has(tag) || href === undefined || !isExternal(href)) return ping;
    const rel = new Set(attributes.get("rel")?.toLowerCase().split(/\s+/));
    const plain = tag === "a" && rel.has("noopener") && rel.has("noreferrer");
    return plain ? ping : [...ping, `unsafe external link ${href} on <${tag}>`];
  });

// Scans the raw bytes and, for markup, the entity-decoded text and attribute values.
function scanText(files: BuiltFile[], patterns: Record<string, RegExp>): string[] {
  return files.flatMap(({ path, content }) => {
    const decoded = isMarkup(path) ? parseMarkup(content).decoded : "";
    const haystack = `${content}\n${decoded}`.replace(/%40/g, "@").replace(/%2f/gi, "/");
    return Object.entries(patterns)
      .filter(([, pattern]) => pattern.test(haystack))
      .map(([label]) => `${path}: ${label}`);
  });
}

export const noCookies: Check = (files) =>
  scanText(files, {
    "Set-Cookie": /set-cookie/i,
    "document.cookie": /document\s*\.\s*cookie/i,
  });

export const noPersonalTraces: Check = (files) =>
  scanText(files, {
    "home directory path": /\/home\//i,
    // Case-sensitive and not preceded by a host or path, so "/users/" URLs pass.
    "macOS home path": /(?<![\w.~-])\/Users\/[^/\s"'<>]+\//,
    "Windows home path": /\b[a-z]:[\\/]+Users[\\/]+[^\\/\r\n"'<>:]+[\\/]/i,
    "email address": /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
  });
