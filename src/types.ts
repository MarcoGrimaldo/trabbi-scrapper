export type ScrapeJob = {
  id?: string;
  source: "directory_static" | "websearch";
  query: {
    category_slug: string;
    city: string;
    country: string;
    lang?: string;
    keywords?: string[];
    bbox?: [number, number, number, number];
    radius_km?: number;
  };
  depth?: { max_pages?: number; max_results?: number };
  render?: "http" | "browser";
  device?: "desktop" | "mobile";
  net?: {
    rate_per_host_per_min?: number;
    max_concurrency?: number;
    timeout_ms?: number;
    retries?: number;
  };
  compliance?: {
    respect_robots?: boolean;
    allowed_domains?: string[];
  };
  de_dup?: {
    key_strategy?: "phone" | "name_addr" | "url";
    similarity_threshold?: number;
  };
  ttl_days?: number;
  priority?: 1 | 2 | 3;
};

export type RawBiz = {
  name: string;
  phones: string[];
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  lat?: number;
  lng?: number;
  rating?: number;
  review_count?: number;
  source_url: string;
  source_name: string;
  captured_at: string; // ISO
};
