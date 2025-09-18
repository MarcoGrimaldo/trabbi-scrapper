import { Worker } from "bullmq";
import { scrapeQueueName, logger } from "./queue.js";
import { redis } from "./lib/redis.js";
import { ScrapeJob, RawBiz } from "./types.js";
import { pickAdapter } from "./adapters/registry.js";
import { upsertBusiness } from "./persistence.js";
import { supa } from "./lib/supabase.js";

const concurrency = Number(process.env.MAX_CONCURRENCY || 4);

export function startWorker() {
  const worker = new Worker<ScrapeJob>(
    scrapeQueueName,
    async (job) => {
      const payload = job.data;
      const adapter = pickAdapter(payload.source);
      if (!adapter || !adapter.supports(payload)) {
        throw new Error(`No adapter for source: ${payload.source}`);
      }

      // Resolve category id from slug
      const { data: cat, error: catErr } = await supa
        .from("categories")
        .select("id, slug")
        .eq("slug", payload.query.category_slug)
        .single();

      if (catErr || !cat) {
        throw new Error(
          `Unknown category slug: ${payload.query.category_slug}`
        );
      }

      let inserted = 0;

      async function emit(raw: RawBiz) {
        const id = await upsertBusiness(cat!.id, raw);
        if (id) inserted++;
      }

      await adapter.run(payload, emit);

      return { inserted };
    },
    { connection: redis, concurrency }
  );

  worker.on("completed", (job, res) => {
    logger.info({ id: job.id, res }, "worker completed");
  });
  worker.on("failed", (job, err) => {
    logger.error({ id: job?.id, err }, "worker failed");
  });

  return worker;
}
