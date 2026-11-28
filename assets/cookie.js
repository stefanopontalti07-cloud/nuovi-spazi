/* Nuovi Spazi — schermata dei cookie (28/11/2026, chiesta dall'agenzia).
   Il sito da solo non mette cookie: l'unica cosa facoltativa è la mappa di Google nei contatti.
   Chi accetta la vede già aperta; chi rifiuta (o chiude con la X) la apre con un tocco, come prima.
   Regole del Garante (linee guida del 10/06/2021): la X vale come rifiuto, accetta e rifiuta alla pari,
   niente consenso scorrendo la pagina, nessun muro, la scelta non si richiede prima di 6 mesi,
   e si può cambiare quando si vuole dal piede («Preferenze cookie»).
   La scelta sta nella memoria del browser (localStorage «ns-cookie»): è uno strumento tecnico. */
(function () {
  'use strict';
  var CHIAVE = 'ns-cookie';
  var DURATA = 182 * 24 * 3600 * 1000;           // 6 mesi
  var radice = (document.currentScript && document.currentScript.getAttribute('data-radice')) || '';

  function leggi() {
    try {
      var s = JSON.parse(localStorage.getItem(CHIAVE) || 'null');
      if (s && s.data && Date.now() - new Date(s.data).getTime() < DURATA) return s;
    } catch (e) {}
    return null;
  }
  function salva(mappa) {
    var s = { mappa: !!mappa, data: new Date().toISOString() };
    try { localStorage.setItem(CHIAVE, JSON.stringify(s)); } catch (e) {}
    scelta = s;
    document.dispatchEvent(new CustomEvent('ns-consenso', { detail: { mappa: s.mappa } }));
  }
  var scelta = leggi();

  window.NSConsenso = { mappa: function () { return !!(scelta && scelta.mappa); } };

  var box = null, vienDa = null;
  function chiudi(mappa) {
    salva(mappa);
    if (box) { box.remove(); box = null; }
    if (vienDa && document.contains(vienDa)) vienDa.focus();
  }
  function apri(conScelte) {
    if (box) box.remove();
    vienDa = document.activeElement;
    box = document.createElement('section');
    box.className = 'cookie';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'cookie-titolo');
    box.innerHTML =
      '<button type="button" class="cookie__x" data-c="rifiuta" aria-label="Chiudi: solo cookie tecnici">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
      '<h2 class="cookie__titolo" id="cookie-titolo">Cookie</h2>' +
      '<p class="cookie__testo">Il sito usa solo i cookie tecnici che servono a farlo funzionare. Se accetti, ' +
        'nei contatti trovi già aperta la mappa di Google, che riceve il tuo indirizzo IP e può impostare i suoi cookie. ' +
        '<a href="' + radice + 'privacy.html">Informativa privacy e cookie</a></p>' +
      '<div class="cookie__scelte" hidden>' +
        '<label class="cookie__voce"><input type="checkbox" checked disabled>' +
          '<span><strong>Tecnici, sempre attivi</strong>Servono al sito: ricordano questa scelta e, nell’area riservata di prova, gli annunci che ci metti.</span></label>' +
        '<label class="cookie__voce"><input type="checkbox" data-c="mappa">' +
          '<span><strong>Mappa di Google</strong>Mostra la mappa dell’agenzia senza dover premere «Mostra la mappa». Li imposta Google, non il sito.</span></label>' +
      '</div>' +
      '<div class="cookie__tasti">' +
        '<button type="button" class="bottone bottone--chiaro" data-c="rifiuta">Rifiuta</button>' +
        '<button type="button" class="bottone bottone--chiaro" data-c="scegli" aria-expanded="false">Scegli</button>' +
        '<button type="button" class="bottone bottone--chiaro" data-c="accetta">Accetta tutti</button>' +
      '</div>';
    document.body.appendChild(box);

    var scelte = box.querySelector('.cookie__scelte');
    var spunta = box.querySelector('[data-c="mappa"]');
    var tScegli = box.querySelector('[data-c="scegli"]');
    spunta.checked = !!(scelta && scelta.mappa);
    function mostraScelte() {
      scelte.hidden = false;
      tScegli.textContent = 'Salva le scelte';
      tScegli.setAttribute('aria-expanded', 'true');
      tScegli.dataset.c = 'salva';
    }
    if (conScelte) mostraScelte();

    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-c]');
      if (!b || b.tagName === 'INPUT') return;
      var c = b.dataset.c;
      if (c === 'rifiuta') chiudi(false);
      else if (c === 'accetta') chiudi(true);
      else if (c === 'salva') chiudi(spunta.checked);
      else if (c === 'scegli') { mostraScelte(); spunta.focus(); }
    });
    box.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') chiudi(scelta ? scelta.mappa : false); });
    if (conScelte) spunta.focus();
  }

  [].forEach.call(document.querySelectorAll('[data-preferenze-cookie]'), function (b) {
    b.addEventListener('click', function () { apri(true); });
  });
  if (!scelta) apri(false);
})();
