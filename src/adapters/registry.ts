import { SourceAdapter } from "./BaseAdapter.js";
import { directoryStatic } from "./directoryStatic.js";
import { websearch } from "./websearch.js";

export const adapters: SourceAdapter[] = [directoryStatic, websearch];

export function pickAdapter(source: string): SourceAdapter | undefined {
  return adapters.find((a) => a.name === source);
}
