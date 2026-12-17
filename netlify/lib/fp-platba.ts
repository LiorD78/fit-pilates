/* Fit Pilates — převod českého účtu na IBAN a řetězec QR Platby (SPAYD)
 * Přidáno: 17.12.2026 (dárkové vouchery)
 */

/* Ceny voucherů v Kč – jiná částka se do QR kódu nedostane */
export const PRICES = new Set([590, 5990, 11490]);

/* Kontrola modulo 11 podle vyhlášky ČNB */
function mod11(digits: string): boolean {
  const weights = [6, 3, 7, 9, 10, 5, 8, 4, 2, 1];
  const d = digits.padStart(10, "0");
  let sum = 0;
  for (let i = 0; i < 10; i++) sum += Number(d[i]) * weights[i];
  return sum % 11 === 0;
}

/* „19-2000145399/0800“ → IBAN, nebo null když číslo není platné */
export function toIban(ucet: string): string | null {
  const m = /^(?:(\d{1,6})-)?(\d{2,10})\/(\d{4})$/.exec(ucet);
  if (!m) return null;
  const prefix = m[1] || "0";
  if (!mod11(prefix) || !mod11(m[2])) return null;
  const bban = m[3] + prefix.padStart(6, "0") + m[2].padStart(10, "0");
  const check = 98n - (BigInt(bban + "123500") % 97n); // CZ = 12 35
  return "CZ" + check.toString().padStart(2, "0") + bban;
}

export function spayd(iban: string, castka: number, vs: string): string {
  return `SPD*1.0*ACC:${iban}*AM:${castka.toFixed(2)}*CC:CZK*X-VS:${vs}*MSG:VOUCHER FIT PILATES`;
}
