import type { Copy } from "./copy";

// Indonesian number style, in both languages: 1.500.000 and 2,5.
const ID = "id-ID";

export const count = (v: number) => v.toLocaleString(ID);

export const input = (v: number) => v.toLocaleString(ID, { maximumFractionDigits: 2 });

/** Millions of Rupiah, one decimal below 100. */
export const jt = (v: number) => {
  const x = v / 1e6;
  const digits = Math.abs(x) >= 100 ? 0 : 1;
  return x.toLocaleString(ID, { minimumFractionDigits: digits, maximumFractionDigits: digits });
};

export const rp = (v: number) => `Rp ${Math.round(v).toLocaleString(ID)}`;

/** Month 15 as year 2, month 3, in the short form of the chosen language. */
export const monthLabel = (t: Copy, m: number) => t.monthCode(Math.ceil(m / 12), ((m - 1) % 12) + 1);

/** Always in Tondano time, so the server and the browser write the same text. */
export const savedDate = (t: Copy, iso: string) =>
  new Date(iso).toLocaleString(t.locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Makassar" });

export const sign = (v: number) => (v < 0 ? "neg" : v > 0 ? "pos" : undefined);
