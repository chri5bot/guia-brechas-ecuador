import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  type Check,
  noCookies,
  noExternalResources,
  noFormControls,
  noPersonalTraces,
  noScripts,
  readDist,
  safeExternalLinks,
} from "./privacy";

const DIST = join(import.meta.dir, "..", "dist");

// Fixtures are assembled so this file itself holds no address or home path.
const email = ["someone", "example.org"].join("@");
const homePath = ["", "home", "someone"].join("/");

const macPath = ["", "Users", "someone", ""].join("/");
const windowsPath = ["C:", "Users", "Some One", ""].join("\\");

interface Case {
  name: string;
  check: Check;
  faults: string[];
  cssFaults?: string[];
  allowed: string[];
}

const cases: Case[] = [
  {
    name: "no form controls or contenteditable",
    check: noFormControls,
    faults: [
      "<form></form>",
      "<INPUT TYPE=text>",
      "<textarea\n></textarea>",
      "<select></select>",
      "<div contenteditable></div>",
      "<p CONTENTEDITABLE='true'>x</p>",
      "<template><input></template>",
      "<noscript><input></noscript>",
    ],
    allowed: ["<p>form input select</p>", "<!-- <input> -->"],
  },
  {
    name: "no scripts, inline handlers or javascript: URLs",
    check: noScripts,
    faults: [
      "<script></script>",
      "<SCRIPT\nsrc='/a.js'></SCRIPT>",
      "<svg><script>1</script></svg>",
      "<img ONERROR=alert(1)>",
      "<body onload='x()'>",
      "<a href='javascript:x()'>x</a>",
      "<a href=' JaVaScRiPt:x()'>x</a>",
      "<a href='java&#x09;script&colon;x()'>x</a>",
    ],
    allowed: ["<p>javascript: in text</p>", "<a href='/javascript'>x</a>"],
  },
  {
    name: "no external resources or embeds",
    check: noExternalResources,
    faults: [
      "<img src='https://example.org/a.png'>",
      "<IMG SRC=//example.org/a.png>",
      "<img src='https&#58;//example.org/a.png'>",
      "<img src='\\\\example.org/a.png'>",
      "<img src='data:image/png;base64,AA'>",
      "<img srcset='/a.png 1x, https://example.org/b.png 2x'>",
      '<link\nhref="https://example.org/a.css"\nrel=stylesheet>',
      "<video poster='//example.org/a.png'></video>",
      "<svg><image xlink:href='https://example.org/a.png'/></svg>",
      "<object data='/a.pdf'></object>",
      "<embed src='/a.swf'>",
      "<iframe></iframe>",
      "<base href='https://example.org/'>",
      "<meta HTTP-EQUIV=Refresh content='0;url=/x'>",
      "<style>body{background:url( https://example.org/a.png )}</style>",
      "<style>@IMPORT '//example.org/a.css';</style>",
      "<p style=\"background:URL('//example.org/a.png')\">x</p>",
    ],
    cssFaults: [
      "a{background:url(https://example.org/a.png)}",
      '@import/**/"https://example.org/a.css";',
      "a{background:u\\72l(//example.org/a.png)}",
      "@\\69mport 'https://example.org/a.css';",
      "a{background:image-set('https://example.org/a.png' 1x)}",
    ],
    allowed: [
      "<img src='/a.png' srcset='a.png 1x, /b.png 2x'><link rel=stylesheet href=/a.css>",
      "<style>a{background:url(/a.png)}</style><a href='https://example.org'>x</a>",
    ],
  },
  {
    name: "no cookies",
    check: noCookies,
    faults: [
      "<meta http-equiv='Set-Cookie' content='a=1'>",
      "<p>document.cookie</p>",
      "<p data-x='document&#46;cookie'>x</p>",
    ],
    allowed: ["<p>Sin cookies.</p>"],
  },
  {
    name: "external links are plain safe anchors",
    check: safeExternalLinks,
    faults: [
      "<a href='https://example.org'>x</a>",
      "<a rel=noopener href=//example.org>x</a>",
      "<A REL='noreferrer' HREF='HTTPS://example.org'>x</A>",
      "<a href='https://example.org' rel='noopener noreferrer' ping='/p'>x</a>",
      "<area href='https://example.org' rel='noopener noreferrer'>",
    ],
    allowed: [
      "<a\nrel='NOREFERRER  noopener'\nhref='https://example.org'>x</a>",
      "<a href='/local'>x</a><a href='#contenido'>y</a>",
    ],
  },
  {
    name: "no home paths or email addresses",
    check: noPersonalTraces,
    faults: [
      `<p>${homePath}</p>`,
      `<!-- ${email} -->`,
      `<p>${email.replace("@", "&#64;")}</p>`,
      `<a href="mailto:${email.replace("@", "%40")}">x</a>`,
      `<p>${macPath}</p>`,
      `<a href="file://${macPath}notes">x</a>`,
      `<p>${windowsPath}</p>`,
      `<p>${windowsPath.replaceAll("\\", "\\\\")}</p>`,
    ],
    allowed: [
      "<p>@media y /inicio/</p>",
      "<a href='https://example.org/users/someone/'>x</a><a href='/users/someone/'>y</a>",
      "<a href='https://example.org/Users/someone/'>x</a>",
    ],
  },
];

describe("reading the built site", () => {
  test("fails when dist is missing", () => {
    expect(() => readDist(join(DIST, "missing"))).toThrow();
  });

  test("fails when there is no HTML", () => {
    const directory = mkdtempSync(join(tmpdir(), "guide-empty-"));
    try {
      writeFileSync(join(directory, "a.css"), "");
      expect(() => readDist(directory)).toThrow("No HTML");
    } finally {
      rmSync(directory, { recursive: true });
    }
  });
});

for (const { name, check, faults, cssFaults = [], allowed } of cases) {
  describe(name, () => {
    test(`built site: ${name}`, () => {
      expect(check(readDist(DIST))).toEqual([]);
    });

    test.each(faults)("reports %j", (content) => {
      expect(check([{ path: "fault.html", content }])).not.toEqual([]);
    });

    if (cssFaults.length > 0) {
      test.each(cssFaults)("reports CSS %j", (content) => {
        expect(check([{ path: "fault.css", content }])).not.toEqual([]);
      });
    }

    test.each(allowed)("allows %j", (content) => {
      expect(check([{ path: "ok.html", content }])).toEqual([]);
    });
  });
}

test("reports script files", () => {
  expect(noScripts([{ path: "a.js", content: "" }])).not.toEqual([]);
});

const stylesheet = (href: string) =>
  `<?xml version="1.0"?>\n<?xml-stylesheet type="text/css" ${href}?><svg/>`;

test.each([
  ["a.svg", stylesheet('href="https://example.org/a.css"')],
  ["a.xml", stylesheet("href = '//example.org/a.css'")],
  ["a.svg", stylesheet('href="https&#58;//example.org/a.css"')],
])("reports an external xml-stylesheet in %s: %j", (path, content) => {
  expect(noExternalResources([{ path, content }])).not.toEqual([]);
});

test("allows a local xml-stylesheet", () => {
  const content = stylesheet('href="/a.css"');
  expect(noExternalResources([{ path: "a.svg", content }])).toEqual([]);
});
