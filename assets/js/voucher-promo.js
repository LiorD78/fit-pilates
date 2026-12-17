/* Fit Pilates — sezónní upoutávka na dárkové vouchery (proužek na webu, blok na homepage)
 * Přidáno: 18.12.2026. Po termínu pro objednávky (23. 12. 2026 18:00 pražského času) upoutávku odstraní,
 * i na stránce, kterou má návštěvník v tu chvíli otevřenou.
 */
(function(){
  'use strict';
  var END = Date.parse('2026-12-23T18:00:00+01:00');
  function check(){
    if (Date.now() < END) return;
    document.querySelectorAll('[data-vanoce]').forEach(function(el){ el.remove(); });
  }
  check();
  window.addEventListener('pageshow', check);
  document.addEventListener('visibilitychange', check);
  setInterval(check, 60000);
})();
