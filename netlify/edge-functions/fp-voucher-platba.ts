/* Fit Pilates — platební údaje k objednávce voucheru
 * Přidáno: 17.12.2026
 * GET /api/voucher-platba?castka=590&vs=1217104532
 * Vrací JSON { ucet, qr } – číslo účtu a QR Platbu (standard SPAYD) jako SVG.
 * Číslo účtu je v proměnné prostředí Netlify VOUCHER_UCET (např. 123456789/0100),
 * v repozitáři není, protože je veřejný. Bez ní vrací 204 a stránka zákazníkovi
 * napíše, že platební údaje přijdou e-mailem.
 */
import type { Config } from "@netlify/edge-functions";
import { renderSVG } from "uqr";
import { PRICES, spayd, toIban } from "../lib/fp-platba.ts";

declare const Netlify: { env: { get(name: string): string | undefined } };

const HEADERS = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" };

export default (req: Request) => {
  const ucet = (Netlify.env.get("VOUCHER_UCET") || "").replace(/\s/g, "");
  const iban = toIban(ucet);
  if (!iban) return new Response(null, { status: 204, headers: HEADERS });

  const q = new URL(req.url).searchParams;
  const castka = Number(q.get("castka"));
  const vs = q.get("vs") || "";
  if (!PRICES.has(castka) || !/^\d{1,10}$/.test(vs)) {
    return new Response(JSON.stringify({ error: "neplatná částka nebo variabilní symbol" }), {
      status: 400,
      headers: { ...HEADERS, "content-type": "application/json; charset=utf-8" },
    });
  }
  const qr = renderSVG(spayd(iban, castka, vs), { ecc: "M", border: 2 });
  return new Response(JSON.stringify({ ucet, qr }), {
    headers: { ...HEADERS, "content-type": "application/json; charset=utf-8" },
  });
};

export const config: Config = { path: "/api/voucher-platba", method: ["GET"] };
