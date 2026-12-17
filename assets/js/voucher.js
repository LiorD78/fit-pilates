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

  /* QR kód jako PNG: na telefonu přes nabídku sdílení (Uložit obrázek), jinde stažení */
  function prepareSave(img, vs){
    var btn = document.getElementById('vo-ulozit');
    var file = null;
    function draw(){
      var c = document.createElement('canvas');
      c.width = c.height = 880;
      var x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 880, 880);
      x.imageSmoothingEnabled = false;
      x.drawImage(img, 0, 0, 880, 880);
      c.toBlob(function(b){ if (b) file = new File([b], 'qr-platba-voucher-' + vs + '.png', { type: 'image/png' }); }, 'image/png');
    }
    if (img.complete && img.naturalWidth) draw(); else img.addEventListener('load', draw);
    function download(){
      var a = document.createElement('a');
      a.href = URL.createObjectURL(file); a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 10000);
    }
    btn.addEventListener('click', function(){
      if (!file) return;
      var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      if (touch && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function(e){ if (e && e.name !== 'AbortError') download(); });
      } else download();
    });
  }

  document.querySelectorAll('[data-kopirovat]').forEach(function(btn){
    if (!navigator.clipboard) { btn.hidden = true; return; }
    btn.addEventListener('click', function(){
      navigator.clipboard.writeText(document.getElementById(btn.getAttribute('data-kopirovat')).textContent).then(function(){
        btn.textContent = 'Zkopírováno';
        setTimeout(function(){ btn.textContent = 'Kopírovat'; }, 2000);
      }).catch(function(){});
    });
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
      document.getElementById('vo-souhrn').textContent = 'Zbývá zaplatit. Na telefonu si QR kód uložte a v bankovní aplikaci ho načtěte z obrázku, nebo zkopírujte údaje níže.';
      box.hidden = false;
      prepareSave(img, o.vs);
    })
    .catch(function(){});
})();
