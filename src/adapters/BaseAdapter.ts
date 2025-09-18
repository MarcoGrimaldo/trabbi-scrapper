import { ScrapeJob, RawBiz } from "../types.js";

export interface SourceAdapter {
  name: string;
  supports(job: ScrapeJob): boolean;
  run(job: ScrapeJob, emit: (biz: RawBiz) => Promise<void>): Promise<void>;
}
