import { supa } from "./lib/supabase.js";
import { RawBiz } from "./types.js";
import { normPhoneE164, normName, normCity } from "./normalizers.js";

/**
 * Upsert business using phone-based dedupe; if no phone, try name+address.
 * Assumes your `businesses` table has columns shown below and UUID PK.
 */
export async function upsertBusiness(
  categoryId: number,
  raw: RawBiz
): Promise<string | null> {
  const name = normName(raw.name);
  const city = normCity(raw.city);
  const country = (raw.country || "MX").toUpperCase();

  const phones = (raw.phones || [])
    .map((p) => normPhoneE164(p, country))
    .filter(Boolean) as string[];

  // 1) Try match by phone
  let matchId: string | null = null;
  if (phones.length) {
    const { data: byPhone } = await supa
      .from("businesses")
      .select("id, phone")
      .in("phone", phones)
      .limit(1);

    matchId = byPhone?.[0]?.id ?? null;
  }

  // 2) Fallback match by (name+address) if no phone
  if (!matchId && raw.address) {
    const { data: byNA } = await supa
      .from("businesses")
      .select("id")
      .eq("name", name)
      .eq("address", raw.address)
      .eq("city", city)
      .eq("country", country)
      .limit(1);

    matchId = byNA?.[0]?.id ?? null;
  }

  const row = {
    name,
    phone: phones[0] ?? null,
    website: raw.website ?? null,
    address: raw.address ?? null,
    city,
    state: raw.state ?? null,
    country,
    category_id: categoryId,
  };

  let businessId = matchId;

  if (matchId) {
    await supa.from("businesses").update(row).eq("id", matchId);
  } else {
    const { data, error } = await supa
      .from("businesses")
      .insert(row)
      .select("id")
      .single();
    if (error) throw error;
    businessId = data.id;
  }

  // record provenance in `sources`
  if (businessId) {
    await supa.from("sources").upsert(
      {
        business_id: businessId,
        source_name: raw.source_name,
        source_url: raw.source_url,
        captured_at: raw.captured_at,
      },
      { onConflict: "business_id,source_url" } as any
    );
  }

  return businessId;
}
