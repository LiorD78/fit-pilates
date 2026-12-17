/* Fit Pilates — objednávka dárkového voucheru (/voucher/ a /voucher/objednano/)
 * Přidáno: 17.12.2026
 * Na /voucher/ doplní variabilní symbol a zapamatuje si výběr jen pro tuto kartu prohlížeče.
 * Na /voucher/objednano/ načte platební údaje z /api/voucher-platba. Když účet
 * není v Netlify nastavený, zůstane na stránce text „platební údaje pošleme e-mailem“.
 */
(function(){
  'use strict';
  var KEY = 'fp-voucher';

  function pad(n){ return (n < 10 ? '0' : '') + n; }
  /* 10 číslic: měsíc, den, hodina, minuta, sekunda */
  function makeVs(){
    var d = new Date();
    return pad(d.getMonth() + 1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  }

  var form = document.querySelector('form[name="voucher"]');
  if (form) form.addEventListener('submit', function(){
    var sel = form.querySelector('input[name="varianta"]:checked');
    if (!sel) return;
    var vs = makeVs();
    form.querySelector('input[name="variabilni-symbol"]').value = vs;
    try { sessionStorage.setItem(KEY, JSON.stringify({ nazev: sel.closest('label').querySelector('strong').textContent, castka: sel.getAttribute('data-castka'), vs: vs })); } catch(_){}
  });

  var box = document.getElementById('vo-platba');
  if (!box || !window.fetch) return;
  var o = null;
  try { o = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch(_){}
  if (!o || !o.castka || !o.vs) return;

  fetch('/api/voucher-platba?castka=' + encodeURIComponent(o.castka) + '&vs=' + encodeURIComponent(o.vs))
    .then(function(r){ return r.status === 200 ? r.json() : null; })
    .then(function(p){
      if (!p || !p.ucet) return;
      document.getElementById('vo-nazev').textContent = o.nazev;
      document.getElementById('vo-castka').textContent = Number(o.castka).toLocaleString('cs-CZ') + ' Kč';
      document.getElementById('vo-ucet').textContent = p.ucet;
      document.getElementById('vo-vs').textContent = o.vs;
      var img = new Image();
      img.alt = ''; img.width = 220; img.height = 220;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(p.qr);
      document.getElementById('vo-qr').appendChild(img);
      document.getElementById('vo-souhrn').textContent = 'Zbývá zaplatit. Načtěte QR kód v mobilním bankovnictví, nebo údaje opište.';
      box.hidden = false;
    })
    .catch(function(){});
})();
