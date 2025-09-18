import { scrapeQueue, defaultJobOpts } from "../queue.js";
import { randomUUID } from "node:crypto";

const job = {
  id: randomUUID(),
  source: "directory_static" as const,
  query: {
    category_slug: "carpenters",
    city: "Guadalajara",
    country: "MX",
    lang: "es-MX",
  },
  depth: { max_pages: 1, max_results: 50 },
  priority: 2 as const,
};

await scrapeQueue.add("scrape", job, {
  ...defaultJobOpts,
  priority: job.priority,
});
console.log("Enqueued", job.id);
process.exit(0);
