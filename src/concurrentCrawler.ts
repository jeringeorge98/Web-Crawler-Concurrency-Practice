import { LimitFunction } from "p-limit";
import { getUrlsFromHTML, normalizeUrl } from "./crawl";
export class ConcurrentCrawler {
  private baseUrl: string;
  private pages;
  private limit;
  public constructor(
    baseURL: string,
    limit: LimitFunction,
    pages: Record<string, number> = {},
  ) {
    this.baseUrl = baseURL;
    this.pages = pages;
    this.limit = limit;
  }
  private addPageVisit(normalizedUrl: string): boolean {
    if (Object.keys(this.pages).includes(normalizedUrl)) {
      this.pages[normalizedUrl]++;
      return false;
    } else {
      this.pages[normalizedUrl] = 1;
      return true;
    }
  }
  private async getHTML(url: string) {
    try {
      const request = new Request(url, {
        method: "GET",
        headers: {
          "User-Agent": "BootCrawler/1.0",
        },
      });
      return await this.limit(async () => {
        const response = await fetch(request);

        if (!response.ok) {
          console.log(response.status, "Error");
          throw new Error("Negative network response");
        }
        console.log(response);
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("text/html")) {
          console.log("Content type not HTML");
          return;
        }

        const result = response.text();
        return result;
      });
    } catch (error) {
      throw new Error(`Error ${error}`);
    }
  }
  private async crawlPage(currentURL: string): Promise<void> {
    try {
      const url = new URL(currentURL);
      const current_url = new URL(this.baseUrl);
      if (url.hostname != current_url.hostname) {
        return;
      }
      //normalize url
      const normalizedUrl = normalizeUrl(currentURL);

      if (!this.addPageVisit(normalizedUrl)) {
        return;
      }
      const htmlContent = await this.getHTML(currentURL);
      // console.log(htmlContent, "HTML CONTENT");
      if (!htmlContent || htmlContent == undefined) {
        return;
      }
      const urlContent = getUrlsFromHTML(htmlContent, this.baseUrl);
      if (urlContent.length === 0) {
        console.log("No more urls to parse");
        return;
      }
      let promises: Promise<void>[] = [];
      urlContent.forEach(async (url) => {
        promises.push(this.crawlPage(url));
      });
      await Promise.all(promises);

      //check if current url is on the same domain
      // const url = new URL(baseURL);
      // const current_url = new URL(currentUrl);
      // if (url.hostname != current_url.hostname) {
      //   return pages;
      // }
      // //normalize url
      // const normalizedUrl = normalizeUrl(currentUrl);

      // if (Object.keys(pages).includes(normalizedUrl)) {
      //   pages[normalizedUrl] += 1;
      //   return pages; // already crawled so return
      // }
      // pages[normalizedUrl] = 1;
      // //get HTML function
      // console.log("Fetching HTML content from url ...", currentUrl);
      // const htmlContent = await getHTML(currentUrl);
      // // console.log(htmlContent, "HTML CONTENT");
      // if (!htmlContent || htmlContent == undefined) {
      //   throw new Error("No HTML content found in the url");
      // }
      // const urlContent = getUrlsFromHTML(htmlContent, baseURL);
      // if (urlContent.length === 0) {
      //   console.log("No more urls to parse");
      //   return pages;
      // }
      // // console.log(pages, "Pages");
      // urlContent.forEach(async (url) => {
      //   pages = await this.crawlPage(baseURL, url, pages);
      // });
      // return pages;
    } catch (e) {
      console.error("Error in parsing", e);
      return;
    }
  }

  /**
   * crawl
   */
  public async crawl(): Promise<Record<string, number>> {
    await this.crawlPage(this.baseUrl);
    return this.pages;
  }
}
