import { error } from "node:console";
import { crawlSiteAsync } from "./crawl";
async function main() {
  const args = process.argv;
  console.log(args);
  if (args.length != 3) {
    process.exit(1);
  }
  console.log("Crawling your url....");
  const pages = await crawlSiteAsync(args[2]);
  console.log(pages);
  process.exit(0);
}
main();
