import { expect, test } from "vitest";
import {
  getH1FromHTML,
  normalizeUrl,
  getFirstParagraphFromHTML,
  getImagesFromHTML,
  getUrlsFromHTML,
  extractPageData,
} from "../src/crawl";
const content = `<html>
    <body>
      <h1>Welcome to Boot.dev</h1>
      <main>
        <p>Learn to code by building real 
  projects.</p>
        <p>This is the second paragraph.</p>
      </main>
    </body>
  </html>`;

test("when url passed should return normalized url", () => {
  expect(normalizeUrl("https://blog.boot.dev/path/")).toBe(
    "blog.boot.dev/path",
  );
});

test("when html string is passed should return contents of h1 tag or empty string", () => {
  const actual = getH1FromHTML(content);
  const expected = "Welcome to Boot.dev";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML main priority", () => {
  const inputBody = `
    <html><body>
      <p>Outside paragraph.</p>
      <main>
        <p>Main paragraph.</p>
      </main>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Main paragraph.";
  expect(actual).toEqual(expected);
});

test("getImagesFromHTML relative", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `<html><body><img src="/logo.png" alt="Logo"></body></html>`;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = ["https://blog.boot.dev/logo.png"];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML absolute", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `<html><body><a href="/path/one"><span>Boot.dev</span></a></body></html>`;

  const actual = getUrlsFromHTML(inputBody, inputURL);
  const expected = ["https://blog.boot.dev/path/one"];

  expect(actual).toEqual(expected);
});
test("getURLsFromHTML absolute when empty html", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `<html><body><span>Boot.dev</span></body></html>`;

  const actual = getUrlsFromHTML(inputBody, inputURL);
  const expected: string[] = [];

  expect(actual).toEqual(expected);
});
test("getURLsFromHTML absolute when 2 urls", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `<html><body><span>Boot.dev</span></body></html><a href="/path/one"></a> <a href="/path/two"></a>`;

  const actual = getUrlsFromHTML(inputBody, inputURL);
  const expected: string[] = [
    "https://blog.boot.dev/path/one",
    "https://blog.boot.dev/path/two",
  ];

  expect(actual).toEqual(expected);
});

test("extractPageData basic", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://blog.boot.dev",
    h1: "Test Title",
    first_paragraph: "This is the first paragraph.",
    outgoing_links: ["https://blog.boot.dev/link1"],
    image_urls: ["https://blog.boot.dev/image1.jpg"],
  };

  expect(actual).toEqual(expected);
});
