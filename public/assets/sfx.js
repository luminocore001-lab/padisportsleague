/* ==========================================================================
   PADI CRICKET LEAGUE — tiny UI sound effects
   Synthesised with the Web Audio API (no audio files to download).
   Plays a soft click on buttons and links, with a mute toggle stored locally.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'pcl-sound';
  const INTERACTIVE = 'button, a[href], [role="button"], input[type="submit"], input[type="button"], .btn';
  let ctx = null;
  let enabled = true;
  let lastSound = 0;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'off') enabled = false;
  } catch {
    /* Storage blocked — keep sound on for this visit. */
  }

  function audio() {
    if (!enabled) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function blip(freq, duration, type, volume, slideTo, delay) {
    const c = audio();
    if (!c) return;
    const start = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.03, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function classify(target) {
    if (target.matches('.btn--yellow, .btn--ink, [type="submit"], .a-nav button')) return 'primary';
    if (target.matches('.tabs button, .filter-btn, .a-pillbar button, .a-icon-btn, .modal__close')) return 'tap';
    if (target.matches('a[href]')) return 'link';
    return 'click';
  }

  function play(kind) {
    if (!enabled) return;
    const now = performance.now();
    if (now - lastSound < 40) return;
    lastSound = now;

    if (kind === 'primary') {
      blip(430, 0.075, 'sine', 0.045, 660, 0);
      blip(660, 0.09, 'sine', 0.03, 990, 0.05);
      return;
    }
    if (kind === 'tap') {
      blip(980, 0.035, 'triangle', 0.028, 720, 0);
      return;
    }
    if (kind === 'link') {
      blip(1180, 0.03, 'sine', 0.022, 880, 0);
      return;
    }
    blip(760, 0.04, 'triangle', 0.03, 640, 0);
  }

  function toggle() {
    enabled = !enabled;
    if (enabled) play('primary');
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    } catch {
      /* Ignore storage errors. */
    }
    syncToggle();
  }

  function syncToggle() {
    const button = document.getElementById('pclSoundToggle');
    if (!button) return;
    button.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    button.setAttribute('aria-label', enabled ? 'Mute interface sounds' : 'Turn on interface sounds');
    button.title = enabled ? 'Sound effects on' : 'Sound effects off';
  }

  function mountToggle() {
    if (document.getElementById('pclSoundToggle') || !document.body) return;
    const button = document.createElement('button');
    button.id = 'pclSoundToggle';
    button.type = 'button';
    button.className = 'sound-toggle';
    button.innerHTML = `
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5Z"/>
        <path class="sound-toggle__wave" d="M15.4 8.6a4.8 4.8 0 0 1 0 6.8"/>
        <path class="sound-toggle__wave" d="M18.4 5.6a9 9 0 0 1 0 12.8"/>
        <path class="sound-toggle__mute" d="m16 9 5 5m0-5-5 5"/>
      </svg>`;
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      toggle();
    });
    document.body.appendChild(button);
    syncToggle();
  }

  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      const target = event.target.closest(INTERACTIVE);
      if (!target || target.closest('[data-sfx="off"]')) return;
      if (target.matches(':disabled, [aria-disabled="true"]')) return;
      if (target.id === 'pclSoundToggle') return;
      play(classify(target));
    },
    { passive: true }
  );

  document.addEventListener('keydown', (event) => {
    if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest(INTERACTIVE);
    if (!target || target.closest('[data-sfx="off"]')) return;
    if (target.id === 'pclSoundToggle') return;
    play(classify(target));
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountToggle, { once: true });
  } else {
    mountToggle();
  }

  window.PCLSound = {
    play,
    toggle,
    get enabled() {
      return enabled;
    },
  };
})();
