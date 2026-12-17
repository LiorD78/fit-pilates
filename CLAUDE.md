# Fit Pilates — Project Context for Claude Code

## Co je tento projekt
**Fit Pilates** — boutique premium pilates studio v Praze 10 – Strašnicích.
- Web: **fitpilates.cz**
- Vlastník/lektor: **Štefan Bitto** (24+ let praxe, ACI Trenér fitness I. třídy, certifikovaný instruktor pilates)
- Adresa: U Trati 886/52, 100 00 Praha 10 – Strašnice
- Telefon: +420 604 925 249, email: stefan@fitpilates.cz, IČO: 76121674

## Cílovka & positioning
- **Premium concierge service** pro affluent CZ klientelu — manažeři/CEO/podnikatelé/lékaři 35–55
- Time-poor, high disposable income
- Tón: **discreet luxury**, ne lifestyle
- Štefan = jediný osobní trenér klienta. Hybrid brand: Štefan + Fit Pilates

## Tech stack
- **Pure HTML/CSS/JS** — žádný framework, žádný npm build
- **GitHub** (LiorD78/fit-pilates) → **Netlify Edge** auto-deploy z `main` (deploy ~30–60s)
- **Doména:** fitpilates.cz (přes Netlify)
- **1 global CSS:** `assets/css/site.css`
- **1 global JS:** `assets/js/site.js`
- **11 HTML stránek:** index.html + 9 podstránek + gdpr.html
- **4 blog články** v /blog/
- **Netlify Edge Functions** (`netlify/edge-functions/`, sdílený kód `netlify/lib/fp-attr.ts`) — jediná výjimka z „žádný npm“: `package.json` má závislost `@netlify/blobs` jen pro ně. Web samotný build nemá.
  - `fp-landing.ts` — anonymně počítá příchody s kampaňovými parametry (gclid, fbclid, utm_*), bez cookies a IP
  - `fp-go.ts` — `/go/rezervace` → 302 na fitpilates.isportsystem.cz a `/go/whatsapp?t=…` → wa.me na Štefanovo číslo; obojí započte klik podle zdrojové stránky. **Všechny odkazy na rezervace vedou přes `/go/rezervace`**, ne přímo na iSport (výjimka: JSON-LD)
  - **Návštěvníci z placené reklamy** (gclid / utm_medium=paid|cpc…) dostávají v `site.js` jako hlavní tlačítko telefon (mobil) nebo WhatsApp (desktop) místo iSportu — registrace v iSportu je pro první kontakt moc dlouhá. Organičtí návštěvníci mají dál rezervaci online.
  - `fp-stats.ts` — `GET /api/fp-stats?k=<FP_STATS_KEY>&days=30` → JSON souhrn (klíč je v env proměnných Netlify)
  - Dárkové vouchery: stránka `/voucher/`, formulář `voucher`, `fp-voucher-platba.ts` vrací číslo účtu a QR Platbu. Účet je jen v proměnné Netlify `VOUCHER_UCET` (repo je veřejné), ceny hlídá `netlify/lib/fp-platba.ts` a musí sedět s ceníkem. Vouchery vystavuje člověk ručně po zaplacení
  - Sezónní upoutávka na vouchery (proužek `.vn-strip` na homepage a podstránkách, blok `.vn-home` na homepage, `voucher-promo.js`) se sama schová 23. 12. 2026 v 18:00, po Vánocích ji smazat z HTML i CSS
  - `_redirects` drží záložní přesměrování `/go/rezervace` pro případ výpadku edge funkce
- **Pre-build skript:** připravujeme v `scripts/build-partials.sh` pro injection `_partials/nav.html` a `_partials/footer.html` do markerů `<!-- NAV-START --><!-- NAV-END -->` a `<!-- FOOTER-START --><!-- FOOTER-END -->`

## Designové konvence
- **Fonty:** Cormorant Garamond (nadpisy), Inter (body)
- **Barvy:** charcoal `#2b2e33`, gold `#c49a3c`, red `#c0392b`, cream `#f8f7f4`
- **Premium boutique vzhled** — vyhýbat se generickým SaaS prvkům, bento gridům, AI vzhledu
- **Reálné fotky** (51 profesionálních z 23.9.2025) jsou klíčový asset — neměnit hero, neměnit dlaždice programů
- **Allegro = název reformeru** (Balanced Body brand), NE disciplína. Důležité při psaní copy.
- **CTA:** „Vstupní lekce 590 Kč" (30. 9. 2026 sjednoceno napříč webem; na vstupní lekci si klient trénink vyzkouší a může proběhnout i diagnostika — názvy Diagnostická/Úvodní konzultace, Úvodní diagnostika, Zkušební lekce už nepoužívat)

## Ceník
- Vstupní lekce: 590 Kč
- Skupinová lekce na reformeru (max 4 osoby, na strojích Balanced Body): 690 Kč — Po a Út 9:00 a 18:00, St 16:00, Čt 9:00 a 16:00, Pá 9:00 a 14:00
  (od 7. 12. 2026; nahradila skupinu max. 3 osoby za 790 Kč a skupinový trénink bez strojů max. 6 osob za 590 Kč; podmínka MultiSportu = 4 místa na strojích; čtvrté místo je Cadillac s reformerovým mechanismem – na webu nerozepisovat)
- Individuální lekce: 1 290 Kč
- Balíček 10 lekcí skupinový (reformer): 5 990 Kč
- MultiSport (od 14. 12. 2026): jen skupinová lekce na reformeru, doplatek 500 Kč hotově na místě; čtečka + přímé propojení s iSportem
- Balíček 10 lekcí individuální: 11 490 Kč

## Equipment (vše Balanced Body)
- 3× Allegro reformer (jeden s Tower)
- Cadillac (Trapeze Table Speed-Rail)
- Ladder Barrel se Spine Corrector boxem
- Wunda Chair (Combo Chair)
- BOSU Elite, kettlebelly, TRX, Everlast box

## Pravidla pro Claude Code

### Git workflow
- **Nikdy commit do `main` přímo** — vždy do feature branche, pak PR
- Branch naming: `refactor/...`, `fix/...`, `feat/...`, `content/...`
- Commit messages česky, krátké a popisné (např. „Sjednocení nav lišty + footer napříč všemi stránkami")
- Před commit: `git status` check + smysluplné staging

### Kódové konvence
- HTML: 2-space indent, lowercase tag names, double-quoted attributes
- CSS: jeden global soubor `assets/css/site.css`, BEM-ish naming (`.site-nav__brand`), CSS custom properties v `:root`
- JS: vanilla, IIFE pattern, žádné dependencies, žádný npm
- Žádné inline `<style>` overrides v jednotlivých HTML souborech (čistit když najdeš)
- Žádné inline `<script>` blocks (kromě JSON-LD schema)

### Co NIKDY neměnit bez explicitního pokynu
- Homepage hero fotky a dlaždice programů (Štefan v nich není záměrně)
- Schema.org JSON-LD strukturovaná data (LocalBusiness, FAQPage, BreadcrumbList…)
- Souřadnice studia (50.0653696, 14.4951578)
- Telefon, email, IČO, adresu

### SEO konvence
- Každá stránka má **canonical URL**
- Meta description **150–160 znaků**
- OG image: `/opengraph-image.jpg`
- Strukturovaná data podle Schema.org (LocalBusiness, Service, FAQPage, BreadcrumbList, Person)
- Sitemap.xml manuálně udržovaný

### Po každé větší změně
1. Aktualizovat `llms.txt` pokud se přidá/odstraní stránka
2. Aktualizovat `sitemap.xml` pokud se přidá stránka
3. Aktualizovat datum v meta (cache-busting query strings `?v=DDMMYYYY` v CSS link)
4. Po deploy: ověřit live URL přes Netlify (~30-60s)

## Aktuální stav (17.5.2026)
- 7 indexovaných URL v Google
- Cílový 90-day goal: top 3 Google CZ pro core pilates keywords (Local Pack + organic)
- SEO progress: on-site 85%, technical 95%, lokální on-site 90%, **off-site (GBP+citace) 15%** ← největší díra
- Hub-and-spoke interní prolinkování: každá stránka má 7+ inbound linků

## Konkurenti SEO
- Organic: LIYOGA.cz, Natima.cz, Pilates4U.cz, PetraGlen.cz
- Lokálně Praha 10: FIT S LUCKOU, Bonpilates, Studio Pilates
- Premium ICP: Concept Health Club, BBC Health Club, privátní PT pro VIP

## Štefanův citát (signature messaging)
> „Cvičení není trest za to, co jste snědli. Je to oslava toho, co vaše tělo dokáže."
