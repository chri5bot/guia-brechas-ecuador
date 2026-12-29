import { expect, test } from "bun:test";
import { join } from "node:path";
import { readDist } from "./privacy";

const CSP = [
  "default-src 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self'",
  "form-action 'none'",
  "base-uri 'none'",
].join("; ");

test("home page declares its language, referrer policy and CSP", () => {
  const files = readDist(join(import.meta.dir, "..", "dist"));
  const home = files.find((file) => file.path === "index.html")?.content;
  expect(home).toContain('<html lang="es-EC"');
  expect(home).toContain('<meta name="referrer" content="no-referrer">');
  expect(home).toContain(`<meta http-equiv="content-security-policy" content="${CSP}">`);
  expect(home).toContain('<a href="https://brechas.ec" rel="noopener noreferrer">');
});
