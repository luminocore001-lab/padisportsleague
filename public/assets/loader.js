/* ==========================================================================
   PADI CRICKET LEAGUE — branded page loader
   Mounts instantly at the top of <body>, then lifts like a curtain once the
   page is ready. Other scripts call window.PCLLoader.done() when finished.
   ========================================================================== */

(function () {
  'use strict';

  function createLoader() {
    let el = document.getElementById('pclLoader');
    if (el) return el;

    el = document.createElement('div');
    el.id = 'pclLoader';
    el.className = 'pcl-loader';
    el.innerHTML = `
      <div class="pcl-loader__glow" aria-hidden="true"></div>
      <div class="pcl-loader__inner">
        <div class="pcl-loader__scene" aria-hidden="true">
          <svg class="pcl-loader__svg" viewBox="0 0 320 200" fill="none">
            <defs>
              <linearGradient id="pclBatGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ffe868"/>
                <stop offset="1" stop-color="#e0a000"/>
              </linearGradient>
              <radialGradient id="pclBallGrad" cx="35%" cy="30%" r="75%">
                <stop offset="0" stop-color="#ff8aa0"/>
                <stop offset=".55" stop-color="#e01e3c"/>
                <stop offset="1" stop-color="#820016"/>
              </radialGradient>
            </defs>
            <line class="pcl-scene-ground" x1="26" y1="170" x2="294" y2="170"/>
            <g class="pcl-scene-stumps">
              <line x1="56" y1="106" x2="56" y2="170"/>
              <line x1="72" y1="106" x2="72" y2="170"/>
              <line x1="88" y1="106" x2="88" y2="170"/>
              <line x1="52" y1="102" x2="76" y2="102"/>
              <line x1="68" y1="102" x2="92" y2="102"/>
            </g>
            <path class="pcl-scene-trail" d="M292 84 Q 258 108 232 104" />
            <g class="pcl-scene-bat">
              <rect x="141" y="58" width="18" height="88" rx="9" fill="url(#pclBatGrad)"/>
              <rect x="144.5" y="62" width="4" height="80" rx="2" fill="rgba(255,255,255,.38)"/>
              <rect x="145.5" y="146" width="9" height="20" rx="4" fill="#f3ecfb"/>
              <rect x="142" y="152" width="16" height="5" rx="2.5" fill="#ffd400"/>
              <circle cx="150" cy="161" r="6.5" fill="#ffd400"/>
            </g>
            <g class="pcl-scene-impact">
              <circle cx="229" cy="104" r="4" fill="#fff"/>
              <path d="M229 88v9M229 111v9M213 104h9M236 104h9M218 93l6 6M234 93l-6 6M218 115l6-6M234 115l-6-6" stroke="#ffd400" stroke-width="2.4" stroke-linecap="round"/>
            </g>
            <g class="pcl-scene-ball">
              <circle r="9" fill="url(#pclBallGrad)"/>
              <path d="M-5-4q5 4 0 8" stroke="rgba(255,255,255,.85)" stroke-width="1.4" stroke-linecap="round"/>
            </g>
          </svg>
        </div>
        <div class="pcl-loader__word">
          <span class="pcl-loader__word-main">PCL</span>
          <span class="pcl-loader__word-sub">Padi Cricket League</span>
        </div>
        <div class="pcl-loader__bar" aria-hidden="true"><i></i></div>
        <p class="pcl-loader__status" aria-hidden="true">Tuning the pitch…</p>
        <span class="sr-only" id="pclLoaderLive" role="status" aria-live="polite">Loading Padi Cricket League</span>
      </div>`;

    if (document.body) document.body.prepend(el);
    else document.documentElement.appendChild(el);
    return el;
  }

  const el = createLoader();
  const status = el.querySelector('.pcl-loader__status');
  const live = el.querySelector('#pclLoaderLive');
  const messages = [
    'Tuning the pitch',
    'Ball incoming',
    'Opening the gates',
    'Bringing Padi to life',
  ];
  const started = performance.now();
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const minVisible = reduced ? 220 : 700;
  let step = 0;
  let finished = false;

  document.documentElement.classList.add('pcl-loading');
  document.documentElement.setAttribute('aria-busy', 'true');
  el.style.setProperty('--p', '8%');

  const progressTimer = window.setInterval(() => {
    const current = parseFloat(el.style.getPropertyValue('--p')) || 8;
    if (current >= 92) return;
    const next = Math.min(92, current + 2 + Math.random() * 7);
    el.style.setProperty('--p', next.toFixed(1) + '%');
  }, reduced ? 500 : 180);

  const messageTimer = reduced
    ? null
    : window.setInterval(() => {
        step = (step + 1) % messages.length;
        status.textContent = messages[step] + '…';
      }, 1100);

  function cleanUp() {
    document.documentElement.classList.remove('pcl-loading');
    el.remove();
  }

  function done() {
    if (finished) return;
    finished = true;
    window.clearInterval(progressTimer);
    if (messageTimer) window.clearInterval(messageTimer);
    el.style.setProperty('--p', '100%');

    const elapsed = performance.now() - started;
    const wait = Math.max(0, minVisible - elapsed) + (reduced ? 0 : 180);

    window.setTimeout(() => {
      el.classList.add('is-done');
      document.documentElement.classList.remove('pcl-loading');
      document.documentElement.removeAttribute('aria-busy');
      if (document.body) document.body.classList.add('is-revealed');
      window.dispatchEvent(new CustomEvent('pcl:exit'));
      window.setTimeout(cleanUp, reduced ? 60 : 1000);
    }, wait);
  }

  function fail(message) {
    const text = message || 'Connection lost. Check the league server.';
    el.classList.add('is-error');
    status.textContent = text;
    if (live) live.textContent = text;
    done();
  }

  function setStatus(message) {
    if (!finished && message) status.textContent = message;
  }

  /* Absolute safety net: never trap the visitor behind the loader. */
  window.setTimeout(done, 12000);

  window.PCLLoader = { done, fail, status: setStatus };
})();
