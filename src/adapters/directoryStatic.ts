import { SourceAdapter } from "./BaseAdapter.js";
import { RawBiz, ScrapeJob } from "../types.js";
import * as cheerio from "cheerio";
import { setTimeout as sleep } from "node:timers/promises";
import { fetch } from "undici";

const UA = process.env.HTTP_USER_AGENT || "TrabbiBot/1.0";

function makeSearchUrl(q: { category_slug: string; city: string }) {
  // Demo target: replace with a directory you’re allowed to crawl.
  // We mock a query param pattern.
  const s = new URL("https://example-directory.test/search");
  s.searchParams.set("category", q.category_slug);
  s.searchParams.set("city", q.city);
  return s.toString();
}

export const directoryStatic: SourceAdapter = {
  name: "directory_static",

  supports(job) {
    return (
      job.source === "directory_static" && (job.render ?? "http") === "http"
    );
  },

  async run(job: ScrapeJob, emit: (biz: RawBiz) => Promise<void>) {
    const url = makeSearchUrl(job.query);
    const res = await fetch(url, { headers: { "user-agent": UA } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const html = await res.text();
    const $ = cheerio.load(html);

    // DEMO: adapt these selectors for the real site
    const items = $(".result-card");
    for (const el of items.toArray()) {
      const name = $(el).find(".title").text().trim();
      if (!name) continue;
      const phone = $(el).find(".phone").text().trim();
      const website = $(el).find("a.website").attr("href") || undefined;
      const address = $(el).find(".address").text().trim() || undefined;

      const raw: RawBiz = {
        name,
        phones: phone ? [phone] : [],
        website,
        address,
        city: job.query.city,
        country: job.query.country,
        source_url: url,
        source_name: this.name,
        captured_at: new Date().toISOString(),
      };
      await emit(raw);

      // polite delay between docs
      await sleep(150);
    }
  },
};
