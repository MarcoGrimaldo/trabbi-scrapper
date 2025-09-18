import { SourceAdapter } from "./BaseAdapter.js";
import { RawBiz, ScrapeJob } from "../types.js";

export const websearch: SourceAdapter = {
  name: "websearch",
  supports(job) {
    return job.source === "websearch";
  },
  async run(job: ScrapeJob, emit: (biz: RawBiz) => Promise<void>) {
    // TODO: implement a search → crawl pipeline (e.g., SerpAPI, Bing API, or your own)
    // For now, no-op to keep skeleton working.
    console.warn("[websearch] adapter not implemented yet", job.query);
  },
};
