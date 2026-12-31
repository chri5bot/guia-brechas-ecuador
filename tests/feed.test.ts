import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { type DefaultTreeAdapterTypes, parse } from "parse5";
import { feed, type FeedEntry } from "../src/content/feed";
import { feedEntryFaults } from "./feed";
import { readDist } from "./privacy";

type Node = DefaultTreeAdapterTypes.Node;
type Element = DefaultTreeAdapterTypes.Element;

const DIST = join(import.meta.dir, "..", "dist");

const children = (node: Node): Node[] => ("childNodes" in node ? node.childNodes : []);
const textOf = (node: Node): string =>
  "value" in node ? node.value : children(node).map(textOf).join("");
const descendants = (node: Node): Element[] =>
  children(node).flatMap((child) => [
    ...("tagName" in child ? [child] : []),
    ...descendants(child),
  ]);
const attribute = (node: Element, name: string) => node.attrs.find((a) => a.name === name)?.value;

const sample = (overrides: Partial<FeedEntry> = {}): FeedEntry => ({
  date: "2026-12-31",
  title: "Un hecho",
  summary: "Un resumen.",
  sources: [{ name: "Fuente", href: "https://example.org/a" }],
  read: "2026-12-31",
  status: "confirmado por la entidad",
  action: "Haz esto.",
  ...overrides,
});

describe("feed format", () => {
  test("published entries match the required format", () => {
    expect(feed.length).toBeGreaterThan(0);
    expect(feed.flatMap(feedEntryFaults)).toEqual([]);
  });

  test.each([
    sample({
      sources: [
        { name: "Fuente", href: "http://example.org/a" as FeedEntry["sources"][0]["href"] },
      ],
    }),
    sample({ sources: [{ name: "Fuente", href: "/local" as FeedEntry["sources"][0]["href"] }] }),
    sample({ date: "31-12-2026" }),
    sample({ date: "2026-02-30" }),
    sample({ read: "ayer" }),
    sample({ action: "   " }),
    sample({ action: "" }),
    sample({ status: "rumor" as FeedEntry["status"] }),
  ])("reports a malformed entry %#", (entry) => {
    expect(feedEntryFaults(entry)).not.toEqual([]);
  });

  test("allows a complete entry", () => {
    expect(feedEntryFaults(sample())).toEqual([]);
  });

  test("does not repeat the Registro Civil notices already published on the home page", () => {
    const text = feed.map((entry) => `${entry.title} ${entry.summary}`).join(" ");
    expect(text).not.toContain("los datos personales de los ciudadanos no han sido vulnerados");
    expect(text).not.toContain("ataque cibernético ocurrido el 26 de diciembre");
  });
});

describe("built feed page", () => {
  test("lists every entry with an https source, a read date and a non-empty action", () => {
    const page = readDist(DIST).find((file) => file.path === "novedades/index.html");
    expect(page).toBeDefined();
    const blocks = descendants(parse(page?.content ?? "")).filter(
      (node) => attribute(node, "data-feed") !== undefined,
    );
    expect(blocks).toHaveLength(feed.length);
    for (const [index, block] of blocks.entries()) {
      const entry = feed[index];
      const inside = descendants(block);
      const action = inside.find((node) => attribute(node, "data-action") !== undefined);
      expect(
        textOf(action ?? block)
          .replace(/\s+/g, " ")
          .trim(),
      ).not.toBe("Qué hacer:");
      expect(textOf(block)).toContain(entry?.title ?? "");
      expect(textOf(block)).toContain(entry?.status ?? "");
      const links = inside.filter((node) => node.tagName === "a");
      expect(links.some((node) => (attribute(node, "href") ?? "").startsWith("https://"))).toBe(
        true,
      );
      expect(
        inside.some(
          (node) => node.tagName === "time" && attribute(node, "datetime") === entry?.read,
        ),
      ).toBe(true);
    }
  });
});
