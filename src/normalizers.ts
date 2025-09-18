import { parsePhoneNumberFromString } from "libphonenumber-js";

export function normPhoneE164(raw: string, country = "MX") {
  try {
    const p = parsePhoneNumberFromString(raw, country as any);
    return p?.isValid() ? p.format("E.164") : null;
  } catch {
    return null;
  }
}

export function normName(s: string) {
  return s.replace(/\s+/g, " ").trim();
}

export function normCity(s?: string | null) {
  return s?.trim() || null;
}
