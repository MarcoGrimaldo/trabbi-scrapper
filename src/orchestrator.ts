import { createServer } from "node:http";
import { scrapeQueue, defaultJobOpts, logger } from "./queue.js";
import { z } from "zod";
import { randomUUID } from "node:crypto";

const Body = z.object({
  source: z.enum(["directory_static", "websearch"]),
  query: z.object({
    category_slug: z.string().min(2),
    city: z.string().min(2),
    country: z.string().length(2),
    lang: z.string().optional(),
    keywords: z.array(z.string()).optional(),
  }),
  depth: z
    .object({
      max_pages: z.number().int().positive().optional(),
      max_results: z.number().int().positive().optional(),
    })
    .optional(),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
});

export function startOrchestrator(port = 8787) {
  const server = createServer(async (req, res) => {
    if (req.method === "POST" && req.url === "/enqueue") {
      const chunks: Uint8Array[] = [];
      for await (const c of req) chunks.push(c as Uint8Array);
      const json = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      const parsed = Body.safeParse(json);

      if (!parsed.success) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            error: "Invalid payload",
            details: parsed.error.flatten(),
          })
        );
        return;
      }

      const job = { id: randomUUID(), ...parsed.data };
      await scrapeQueue.add("scrape", job, {
        ...defaultJobOpts,
        priority: job.priority || 2,
      });

      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, id: job.id }));
      return;
    }

    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
  });

  server.listen(port, () => {
    logger.info({ port }, "orchestrator listening");
  });
  return server;
}
