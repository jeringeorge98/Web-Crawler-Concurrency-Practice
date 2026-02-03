import { URL } from "node:url";
import { JSDOM } from "jsdom";
import pLimit from "p-limit";
import { ConcurrentCrawler } from "./concurrentCrawler";
interface ExtractedPageData {
  url: string;
  h1: string;
  first_paragraph: string;
  outgoing_links: string[];
  image_urls: string[];
}

const limit = pLimit(5);

export function normalizeUrl(url: string): string {
  const normalizedUrl = new URL(url);
  return normalizedUrl.hostname + normalizedUrl.pathname.slice(0, -1);
}

export function getH1FromHTML(html: string): string {
  const domBody = new JSDOM(html);
  const htags = domBody.window.document.querySelectorAll("h1");
  if (!htags || htags == null) {
    return "";
  }
  console.log(htags[0].textContent);
  return htags[0].textContent;
}

export function getFirstParagraphFromHTML(html: string): string {
  try {
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const main = doc.querySelector("main");
    const p = main?.querySelector("p") ?? doc.querySelector("p");
    return (p?.textContent ?? "").trim();
  } catch {
    return "";
  }
}

export function getUrlsFromHTML(html: string, baseURL: string): string[] {
  const dom = new JSDOM(html);
  const output: string[] = [];
  const doc = dom.window.document;
  const atags = doc.querySelectorAll("a") ?? [];
  atags.forEach((tag) => {
    const path = tag.getAttribute("href") ?? "";
    output.push(baseURL + path);
  });
  return output;
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const output: string[] = [];
  const imgTags = doc.querySelectorAll("img") ?? [];
  imgTags.forEach((tag) => {
    const path = tag.getAttribute("src") ?? "";
    output.push(baseURL + path);
  });
  return output;
}
export function extractPageData(
  html: string,
  pageURL: string,
): ExtractedPageData {
  const images = getImagesFromHTML(html, pageURL);
  const urls = getUrlsFromHTML(html, pageURL);
  const h1 = getH1FromHTML(html);
  const para = getFirstParagraphFromHTML(html);

  return {
    url: pageURL,
    h1: h1,
    first_paragraph: para,
    outgoing_links: urls,
    image_urls: images,
  };
}
export async function crawlSiteAsync(baseUrl: string) {
  try {
    const crawler = new ConcurrentCrawler(baseUrl, limit);
    const pages = await crawler.crawl();
    return pages;
  } catch (e) {
    console.error("Error crawling", e);
    return;
  }
}
