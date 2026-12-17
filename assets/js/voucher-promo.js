/* Fit Pilates — sezónní upoutávka na dárkové vouchery na homepage
 * Přidáno: 18.12.2026. Po termínu pro objednávky (23. 12. 2026 18:00) upoutávku odstraní.
 */
(function(){
  'use strict';
  if (Date.now() < Date.parse('2026-12-23T18:00:00+01:00')) return;
  document.querySelectorAll('[data-vanoce]').forEach(function(el){ el.remove(); });
})();
