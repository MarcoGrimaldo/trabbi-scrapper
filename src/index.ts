import { startOrchestrator } from "./orchestrator.js";
import { startWorker } from "./worker.js";
import { onShutdown, logger } from "./queue.js";

const runApi = process.env.START_API !== "false";
const runWorker = process.env.START_WORKER !== "false";

if (runApi) startOrchestrator(Number(process.env.PORT || 8787));
if (runWorker) startWorker();

for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => {
    logger.info({ sig }, "shutting down…");
    try {
      onShutdown();
      process.exit(0);
    } catch {
      process.exit(1);
    }
  });
}
