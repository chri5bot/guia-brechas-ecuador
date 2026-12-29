// Regressions found by checking the built site in a real browser.
import { expect, test } from "bun:test";
import { join } from "node:path";
import { readDist } from "./privacy";

const files = readDist(join(import.meta.dir, "..", "dist"));
const pages = files.filter((file) => file.path.endsWith(".html"));
// Styles may be emitted as files or inlined into the pages.
const css = files
  .flatMap((file) => {
    if (file.path.endsWith(".css")) return [file.content];
    if (!file.path.endsWith(".html")) return [];
    return [...file.content.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1] ?? "");
  })
  .join("\n");

/** Declarations of every rule with at least one selector accepted by `matches`. */
function declarationsWhere(matches: (selector: string) => boolean): string {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors?.split(",").some((s) => matches(s.trim())))
    .map(([, , body]) => body)
    .join(";");
}

/** Declarations of every rule whose selector list targets exactly `selector`. */
function declarations(selector: string): string {
  return declarationsWhere((s) => s === selector);
}

/** True for `.sources li a`, `li > a`, `a:hover` and any other selector that reaches a source link. */
function targetsSourceLinks(selector: string): boolean {
  const compounds = selector.split(/\s*[>+~]\s*|\s+/);
  const subject = compounds.pop() ?? "";
  // A pseudo-element styles its own box, not the link.
  if (!/^a(?![\w-])/.test(subject) || subject.includes("::")) return false;
  return selector.includes(".sources") || compounds.every((c) => c === "ul" || c === "li");
}

test("source links flow inline with the sentence around them", () => {
  expect(declarationsWhere(targetsSourceLinks)).not.toMatch(/display\s*:/);
});

test("source entries and their links are padded for touch", () => {
  // Vertical padding on an inline box grows the hit area without moving the lines.
  expect(declarations(".sources li")).toMatch(/padding:\s*\.125rem 0/);
  expect(declarations(".sources a")).toMatch(/padding:\s*\.25rem 0/);
});

test("every page links the local SVG favicon and it is built", () => {
  expect(pages.length).toBeGreaterThan(0);
  for (const page of pages) {
    expect(page.content).toContain('<link rel="icon" type="image/svg+xml" href="/favicon.svg">');
  }
  expect(files.find((file) => file.path === "favicon.svg")?.content).toContain("<svg");
});

test("letter download links are padded to at least 24px and stay inline", () => {
  // The bare inline box measured 23px; vertical padding grows it without leaving the line flow.
  expect(declarations("a[download]")).toMatch(/padding:\s*\.25rem 0/);
  expect(declarations("a[download]")).not.toMatch(/display\s*:/);
});

test("a prompt is selected whole with one click, also in Safari", () => {
  expect(declarations(".prompt")).toContain("-webkit-user-select:all");
  expect(declarations(".prompt")).toMatch(/(?<!-)user-select:\s*all/);
});
