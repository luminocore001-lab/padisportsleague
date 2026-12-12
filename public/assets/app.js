/* ==========================================================================
   PADI CRICKET LEAGUE — public site behaviour
   ========================================================================== */

(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (value) =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  const initials = (name = '') =>
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();

  async function api(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: options.body ? { 'Content-Type': 'application/json' } : {},
      ...options,
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    if (!res.ok) {
      const error = new Error(data.error || `Request failed (${res.status})`);
      error.status = res.status;
      throw error;
    }
    return data;
  }

  let toastTimer = null;
  function toast(message, isError = false) {
    let el = $('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.toggle('err', isError);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function avatarHtml(person, cls = '') {
    const photo = person && person.photo;
    return `<span class="avatar ${cls}">${
      photo ? `<img src="${esc(photo)}" alt="${esc(person.name || '')}">` : esc(initials((person && person.name) || 'PCL'))
    }</span>`;
  }

  function teamLogo(src, name, cls = '') {
    if (src) return `<img class="${cls}" src="${esc(src)}" alt="${esc(name)} crest">`;
    return `<span class="${cls} logo-fallback">${esc(initials(name))}</span>`;
  }

  const state = { site: null, me: null };

  /* ------------------------------------------------------------------ */
  /* Header / footer                                                     */
  /* ------------------------------------------------------------------ */

  function brandMarkSvg() {
    return `<svg class="brand__mark" viewBox="0 0 46 52" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M23 1.5 44 8.6v21.6c0 10.6-8.7 17.8-21 22-12.3-4.2-21-11.4-21-22V8.6L23 1.5Z" fill="#ffd400" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.2"/>
      <path d="M23 5.2 40.7 11v19.2c0 9-7.2 15.2-17.7 19-10.5-3.8-17.7-10-17.7-19V11L23 5.2Z" fill="#2a0b52"/>
      <circle cx="23" cy="23" r="9.4" stroke="#ffd400" stroke-width="1.7"/>
      <path d="M23 13.6v18.8 M13.6 23h18.8" stroke="#ffd400" stroke-opacity=".35" stroke-width="1"/>
      <text x="23" y="27.2" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="9.6" fill="#ffd400">PCL</text>
    </svg>`;
  }

  function renderHeader(site, me) {
    const mount = $('#site-header');
    if (!mount) return;
    const settings = site.settings || {};
    const page = document.body.dataset.page || 'home';
    const banners = site.banners || [];
    const banner = banners[0];
    const bannerMarkup = (item) => `<span class="topbar__dot"></span>${
      item.image ? `<img class="topbar__img" src="${esc(item.image)}" alt="">` : ''
    }<span>${esc(item.text)}</span>${
      item.link ? `<a class="topbar__link" href="${esc(item.link)}">${esc(item.highlight || 'Click here')} →</a>` : ''
    }`;

    const links = [
      ['Home', 'index.html', 'home'],
      ['Matches', 'matches.html', 'matches'],
      ['Teams', 'teams.html', 'teams'],
      ['Points table', 'index.html#points', 'points'],
      ['About', 'index.html#about', 'about'],
      ['Register', 'register.html', 'register', true],
    ];

    mount.innerHTML = `
      ${banner ? `
      <div class="topbar">
        <div class="wrap topbar__inner">
          <div class="topbar__ticker" id="topbarTicker">${bannerMarkup(banner)}</div>
        </div>
      </div>` : ''}
      <header class="site-header">
        <div class="wrap site-header__inner">
          <a class="brand" href="index.html">
            ${brandMarkSvg()}
            <span class="brand__name">Padi<br>Cricket League<small>${esc(settings.season || 'PCL 2026')}</small></span>
          </a>
          <nav class="site-nav" id="siteNav" aria-label="Main navigation">
            ${links
              .map(
                ([label, href, key, mobileOnly]) =>
                  `<a href="${href}" class="${page === key ? 'is-active' : ''} ${mobileOnly ? 'nav-mobile' : ''}">${label}</a>`
              )
              .join('')}
          </nav>
          <div class="header-actions">
            <a class="btn btn--yellow btn--sm" href="register.html">Register</a>
            <a class="header-user" id="accountLink" href="login.html" aria-label="Player login">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>
            </a>
          </div>
          <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false">
            <span></span><span></span><span></span>
          </button>
        </div>
      </header>`;

    if (banners.length > 1) {
      let index = 0;
      const ticker = $('#topbarTicker');
      setInterval(() => {
        index = (index + 1) % banners.length;
        const next = banners[index];
        if (!ticker) return;
        ticker.innerHTML = bannerMarkup(next);
      }, 6000);
    }

    const toggle = $('#navToggle');
    const nav = $('#siteNav');
    toggle?.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    $$('#siteNav a').forEach((a) => a.addEventListener('click', () => nav.classList.remove('is-open')));

    if (me && me.kind === 'player') {
      const link = $('#accountLink');
      link.href = 'player.html';
      link.title = me.name;
      link.innerHTML = me.photo
        ? `<img src="${esc(me.photo)}" alt="${esc(me.name)}">`
        : esc(initials(me.name));
      if (!me.photo) link.style.fontSize = '12px';
    } else if (me && me.kind === 'admin') {
      const link = $('#accountLink');
      link.href = 'admin.html';
      link.title = 'Admin panel';
      link.innerHTML = 'A';
    }
  }

  function renderFooter(site) {
    const mount = $('#site-footer');
    if (!mount) return;
    const settings = site.settings || {};
    const teams = (site.teams || []).slice(0, 5);
    const social = settings.social || {};
    const icon = (name) => {
      const icons = {
        instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
        youtube: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none"/>',
        facebook: '<path d="M14 8h3V4.5h-2.5C11.5 4.5 10 6 10 8.7V11H7v3.5h3V21h3.5v-6.5h3l.5-3.5h-3.5V9c0-.7.3-1 1-1Z" fill="currentColor" stroke="none"/>',
        whatsapp: '<path d="M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.7-4.4A9 9 0 1 1 21 11.5Z"/><path d="M8.6 8.2c.3-.5 1.4-.4 1.6.1l.7 1.6c.1.3 0 .6-.2.8l-.7.7c.5 1.2 1.3 2 2.5 2.5l.7-.7c.2-.2.5-.3.8-.2l1.6.7c.5.2.6 1.3.1 1.6-1.3.9-3.3.2-5-1.4-1.6-1.7-2.3-3.7-1.4-5Z" fill="currentColor" stroke="none"/>',
      };
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name] || ''}</svg>`;
    };

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="wrap">
          <div class="site-footer__top">
            <div class="site-footer__brand">
              <a class="brand" href="index.html">${brandMarkSvg()}
                <span class="brand__name">Padi<br>Cricket League<small>${esc(settings.season || 'PCL 2026')}</small></span>
              </a>
              <p>${esc(settings.tagline || '')} The neighbourhood league built by players, for players — every Sunday at ${esc(settings.venue || 'Padi Ground')}.</p>
              <div class="socials">
                ${['instagram', 'youtube', 'facebook', 'whatsapp']
                  .map((key) =>
                    social[key]
                      ? `<a href="${esc(social[key])}" target="_blank" rel="noopener" aria-label="${key}">${icon(key)}</a>`
                      : ''
                  )
                  .join('')}
              </div>
              <div class="footer-founded">Founded by <b>${esc(settings.founder || 'MANIKANDAN')}</b></div>
            </div>
            <div>
              <div class="footer-title">Teams</div>
              <ul>${teams.map((t) => `<li><a href="teams.html">${esc(t.name)}</a></li>`).join('')}</ul>
            </div>
            <div>
              <div class="footer-title">Quick links</div>
              <ul>
                <li><a href="index.html">Home</a></li>
                <li><a href="matches.html">Matches &amp; results</a></li>
                <li><a href="index.html#points">Points table</a></li>
                <li><a href="register.html">Player registration</a></li>
                <li><a href="login.html">Player login</a></li>
              </ul>
            </div>
            <div>
              <div class="footer-title">Contact</div>
              <ul>
                <li><a href="mailto:${esc(settings.email || '')}">${esc(settings.email || '')}</a></li>
                <li><a href="tel:${esc((settings.phone || '').replace(/\s/g, ''))}">${esc(settings.phone || '')}</a></li>
                <li>${esc(settings.address || '')}</li>
                <li><a href="admin.html">Admin panel</a></li>
              </ul>
            </div>
          </div>
          <div class="site-footer__bottom">
            <span>© ${new Date().getFullYear()} ${esc(settings.siteName || 'Padi Cricket League')}. All rights reserved.</span>
            <span>Built for the Padi community · <b>${esc(settings.season || 'PCL 2026')}</b></span>
          </div>
        </div>
      </footer>`;
  }

  /* ------------------------------------------------------------------ */
  /* Home                                                                */
  /* ------------------------------------------------------------------ */

  function renderHero(slides) {
    const mount = $('#hero');
    if (!mount) return;
    if (!slides.length) {
      mount.innerHTML = '<div class="empty-state" style="margin:40px;color:#fff;background:transparent;border-color:rgba(255,255,255,.3)">No hero slides yet. Add slides in the admin panel.</div>';
      return;
    }

    mount.innerHTML = `
      ${slides
        .map(
          (slide, i) => `
        <article class="hero__slide ${i === 0 ? 'is-active' : ''}" aria-hidden="${i === 0 ? 'false' : 'true'}" ${i === 0 ? '' : 'inert'}>
          ${slide.image ? `<img class="hero__bg" src="${esc(slide.image)}" alt="" loading="eager" decoding="async">` : '<div class="hero__bg" style="background:linear-gradient(135deg,#230a43,#4b1d8f)"></div>'}
          <div class="hero__scrim"></div>
          <div class="hero__content">
            <div class="hero__eyebrow">${esc(slide.eyebrow || '')}</div>
            <h1 class="hero__title display">${esc(slide.title || '')}</h1>
            <p class="hero__subtitle">${esc(slide.subtitle || '')}</p>
            <div class="hero__actions">
              ${slide.ctaText ? `<a class="btn btn--yellow" href="${esc(slide.ctaLink || '#')}">${esc(slide.ctaText)} →</a>` : ''}
              <a class="btn btn--ghost" href="matches.html">All matches</a>
            </div>
            ${slide.meta ? `<div class="hero__meta"><span>${esc(slide.meta)}</span></div>` : ''}
          </div>
        </article>`
        )
        .join('')}
      <div class="hero__controls">
        <div class="hero__dots" role="tablist" aria-label="Hero slides">
          ${slides
            .map(
              (_, i) =>
                `<button class="hero__dot ${i === 0 ? 'is-active' : ''}" data-slide="${i}" aria-label="Go to slide ${i + 1}" role="tab"></button>`
            )
            .join('')}
        </div>
        <div class="hero__arrows">
          <button class="hero__arrow" id="heroPrev" aria-label="Previous slide">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <button class="hero__arrow" id="heroNext" aria-label="Next slide">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
          </button>
        </div>
      </div>`;

    const slidesEls = $$('.hero__slide', mount);
    const dots = $$('.hero__dot', mount);
    let current = 0;
    let timer = null;

    const go = (index) => {
      current = (index + slidesEls.length) % slidesEls.length;
      slidesEls.forEach((el, i) => {
        el.classList.toggle('is-active', i === current);
        el.setAttribute('aria-hidden', String(i !== current));
        el.inert = i !== current;
      });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    };
    const start = () => {
      stop();
      if (slidesEls.length > 1) timer = setInterval(() => go(current + 1), 6500);
    };
    const stop = () => timer && clearInterval(timer);

    dots.forEach((d) => d.addEventListener('click', () => { go(Number(d.dataset.slide)); start(); }));
    $('#heroPrev')?.addEventListener('click', () => { go(current - 1); start(); });
    $('#heroNext')?.addEventListener('click', () => { go(current + 1); start(); });
    mount.addEventListener('mouseenter', stop);
    mount.addEventListener('mouseleave', start);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { go(current - 1); start(); }
      if (event.key === 'ArrowRight') { go(current + 1); start(); }
    });
    start();
  }

  function winnerOf(result) {
    const summary = String(result.summary || '').toLowerCase();
    if (summary.startsWith(String(result.teamA).toLowerCase())) return 'A';
    if (summary.startsWith(String(result.teamB).toLowerCase())) return 'B';
    return '';
  }

  function renderResults(results) {
    const mount = $('#resultsGrid');
    if (!mount) return;
    if (!results.length) {
      mount.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><b>No results yet</b>Match results published from the admin panel will appear here.</div>`;
      return;
    }
    mount.innerHTML = results
      .map((r) => {
        const winner = winnerOf(r);
        return `<article class="result-card">
        <div class="result-card__top">
          <span>${esc(r.matchNo || 'Match')}</span>
          <span class="result-card__stage">${esc(r.stage || '')}</span>
        </div>
        <div class="result-card__teams">
          <div class="result-team ${winner === 'A' ? 'is-winner' : ''}">
            ${teamLogo(r.logoA, r.teamA, 'result-team__logo')}
            <div class="result-team__name">${esc(r.teamA)}${winner === 'A' ? ' <span aria-label="winner">★</span>' : ''}<small>${esc(r.cityA || 'Padi')}</small></div>
            <div class="result-team__score"><b>${esc(r.scoreA)}</b><small>${esc(r.oversA)}</small></div>
          </div>
          <div class="result-team ${winner === 'B' ? 'is-winner' : ''}">
            ${teamLogo(r.logoB, r.teamB, 'result-team__logo')}
            <div class="result-team__name">${esc(r.teamB)}${winner === 'B' ? ' <span aria-label="winner">★</span>' : ''}<small>${esc(r.cityB || 'Padi')}</small></div>
            <div class="result-team__score"><b>${esc(r.scoreB)}</b><small>${esc(r.oversB)}</small></div>
          </div>
        </div>
        <div class="result-card__summary">${esc(r.summary)}</div>
        <div class="result-card__venue">
          <span>${esc(r.venue)}</span>
          <span>${esc(r.date)}</span>
        </div>
        <div class="result-card__mom">
          ${avatarHtml({ name: r.mom, photo: r.momPhoto })}
          <div>
            <small>Player of the match</small>
            <b>${esc(r.mom)}</b>
            <span class="stat">${esc(r.momStat)}</span>
          </div>
        </div>
        <div class="result-card__actions">
          <a class="btn btn--yellow btn--sm" href="matches.html">Match centre →</a>
        </div>
      </article>`;
      })
      .join('');
  }

  function renderPoints(points) {
    const mount = $('#pointsTable');
    if (!mount) return;
    if (!points.length) {
      mount.innerHTML = `<div class="empty-state"><b>Points table is empty</b>Add standings in the admin panel.</div>`;
      return;
    }
    mount.innerHTML = `
      <div class="points-toolbar">
        <div class="points-toolbar__season">
          <span class="chip chip--yellow">${esc((state.site?.settings?.season) || 'PCL 2026')}</span>
          Standings
        </div>
        <div class="points-toolbar__legend">
          <span class="form-key"><i class="w">W</i> Win</span>
          <span class="form-key"><i class="l">L</i> Loss</span>
          <span>Top 2 qualify for playoffs</span>
        </div>
      </div>
      <div class="table-scroll">
        <table class="points-table">
          <thead>
            <tr>
              <th>Pos</th><th>Team</th><th class="num">Mat</th><th class="num">Won</th><th class="num">Lost</th>
              <th class="num">NR</th><th class="num">NRR</th><th class="num">For</th><th class="num">Against</th>
              <th class="num">Pts</th><th>Recent form</th>
            </tr>
          </thead>
          <tbody>
            ${points
              .map(
                (p, i) => `<tr>
              <td><span class="rank-badge ${i < 2 ? 'top' : ''}">${i + 1}</span></td>
              <td><div class="points-team">${teamLogo(p.logo, p.team)} ${esc(p.team)}</div></td>
              <td class="num">${esc(p.mat)}</td>
              <td class="num">${esc(p.won)}</td>
              <td class="num">${esc(p.lost)}</td>
              <td class="num">${esc(p.nr)}</td>
              <td class="num nrr ${Number(p.nrr) >= 0 ? 'positive' : 'negative'}">${Number(p.nrr) >= 0 ? '+' : ''}${Number(p.nrr).toFixed(3)}</td>
              <td class="num">${esc(p.forScore)}</td>
              <td class="num">${esc(p.againstScore)}</td>
              <td class="pts">${esc(p.pts)}</td>
              <td><div class="form-row">${String(p.form || '')
                .split(',')
                .map((f) => f.trim().toUpperCase())
                .filter(Boolean)
                .map((f) => `<span class="form-pill ${f === 'W' ? 'w' : f === 'L' ? 'l' : 'n'}" title="${f === 'W' ? 'Win' : f === 'L' ? 'Loss' : 'No result'}">${esc(f)}</span>`)
                .join('')}</div></td>
            </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderPerformers(performers) {
    const mount = $('#performersGrid');
    if (!mount) return;
    if (!performers.length) {
      mount.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><b>No performers yet</b>Add the season's top performers from the admin panel.</div>`;
      return;
    }
    mount.innerHTML = performers
      .map(
        (p) => `<article class="performer">
        <div class="performer__category">${esc(p.category)}</div>
        <div class="performer__value">${esc(p.value)}</div>
        <div class="performer__person">
          ${avatarHtml({ name: p.player, photo: p.photo })}
          <div>
            <div class="performer__name">${esc(p.player)}</div>
            <div class="performer__team">${esc(p.team)}</div>
          </div>
        </div>
        <div class="performer__note">${esc(p.note)}</div>
      </article>`
      )
      .join('');
  }

  function renderSponsors(sponsors) {
    const mount = $('#sponsors');
    if (!mount) return;
    if (!sponsors.length) {
      mount.innerHTML = `<div class="empty-state"><b>No partners yet</b>Add sponsor logos in the admin panel.</div>`;
      return;
    }
    const order = ['Title partner', 'Powered by', 'Associate partner'];
    const tiers = [];
    for (const sponsor of sponsors) {
      const tier = sponsor.tier || 'Partner';
      let group = tiers.find((t) => t.name === tier);
      if (!group) {
        group = { name: tier, items: [] };
        tiers.push(group);
      }
      group.items.push(sponsor);
    }
    tiers.sort((a, b) => {
      const ai = order.indexOf(a.name);
      const bi = order.indexOf(b.name);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

    mount.innerHTML = tiers
      .map(
        (tier) => `<div class="sponsor-tier">
        <div class="sponsor-tier__label">${esc(tier.name)}</div>
        <div class="sponsor-row">
          ${tier.items
            .map(
              (sp) => `<a class="sponsor ${tier.name === 'Title partner' ? 'sponsor--title' : ''}" href="${esc(sp.link || '#')}" target="_blank" rel="noopener">
              ${sp.image
                ? `<img src="${esc(sp.image)}" alt="${esc(sp.name)}">`
                : `<span class="sponsor__wordmark"><b>${esc(sp.name)}</b><small>${esc(tier.name)}</small></span>`}
            </a>`
            )
            .join('')}
        </div>
      </div>`
      )
      .join('');
  }

  function renderAbout(settings) {
    const mount = $('#aboutMount');
    if (!mount) return;
    const about = settings.about || {};
    const paragraphs = String(about.body || '')
      .split(/\n\s*\n/)
      .filter(Boolean)
      .map((p) => `<p>${esc(p)}</p>`)
      .join('');
    mount.innerHTML = `
      <div class="about">
        <div class="about__body">
          <div class="eyebrow">About the league</div>
          <h2 class="section-title display">${esc(about.heading || 'Built in Padi. Played for pride.')}</h2>
          ${paragraphs}
          ${about.image ? `<div class="about__media"><img src="${esc(about.image)}" alt="Padi Cricket League"></div>` : ''}
          <div class="about__signature">
            <div class="avatar avatar--lg" style="background:#ffd400;color:#170826">${esc(initials(settings.founder || 'M'))}</div>
            <div>
              <b>${esc(settings.founder || 'MANIKANDAN')}</b>
              <small>Founder · ${esc(settings.siteName || 'Padi Cricket League')}</small>
            </div>
          </div>
        </div>
        <div>
          <div class="about__stats">
            ${(about.stats || [])
              .map((s) => `<div class="stat-tile"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`)
              .join('')}
          </div>
          <div class="stat-tile" style="margin-top:12px">
            <b style="font-size:26px">${esc(settings.venue || 'Padi Ground')}</b>
            <span>Home of the league · ${esc(settings.founded || '2019')}</span>
          </div>
        </div>
      </div>`;
  }

  function nextMatchHtml(match, compact = false) {
    if (!match) {
      return `<div class="empty-state"><b>No upcoming match scheduled</b>The next fixture will be posted here soon.</div>`;
    }
    const teamRow = (name, logo) =>
      `<div class="matchup__team">${teamLogo(logo, name)}<div><b>${esc(name)}</b><small>Padi</small></div></div>`;
    return `
      <div class="next-match__stripe"></div>
      <div class="next-match__inner">
        <div>
          <div class="next-match__eyebrow"><span class="live-dot"></span> ${esc(match.matchNo || 'Next match')} · ${esc(match.note || 'Upcoming')}</div>
          <div class="matchup">
            ${teamRow(match.teamA, match.logoA)}
            <div class="matchup__vs">VS<small>${esc(match.time || '')}</small></div>
            ${teamRow(match.teamB, match.logoB)}
          </div>
          <div class="next-match__meta">
            <span>📅 ${esc(match.date ? new Date(match.date).toDateString() : '')}</span>
            <span>📍 ${esc(match.venue || 'Padi Ground')}</span>
            <span>🎟 ${esc(match.note || 'Free entry')}</span>
          </div>
        </div>
        <div class="next-match__side">
          <div class="countdown" data-countdown="${esc(match.date || '')}">
            <div><b data-cd="d">00</b><small>Days</small></div>
            <div><b data-cd="h">00</b><small>Hrs</small></div>
            <div><b data-cd="m">00</b><small>Min</small></div>
            <div><b data-cd="s">00</b><small>Sec</small></div>
          </div>
          ${compact ? '' : '<a class="btn btn--yellow btn--sm" href="matches.html">Match preview →</a>'}
          <div class="next-match__note">Match starts at ${esc(match.time || '4:00 PM')} IST</div>
        </div>
      </div>`;
  }

  function renderNextMatch(match) {
    const mount = $('#nextMatch');
    if (!mount) return;
    mount.innerHTML = nextMatchHtml(match);
    startCountdowns();
  }

  function startCountdowns() {
    const boxes = $$('[data-countdown]');
    if (!boxes.length) return;
    const tick = () => {
      const now = Date.now();
      boxes.forEach((box) => {
        const target = new Date(box.dataset.countdown).getTime();
        const diff = Math.max(0, target - now);
        const days = Math.floor(diff / 86400000);
        const hours = Math.floor((diff % 86400000) / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        const set = (key, value) => {
          const el = box.querySelector(`[data-cd="${key}"]`);
          if (el) el.textContent = String(value).padStart(2, '0');
        };
        set('d', days);
        set('h', hours);
        set('m', minutes);
        set('s', seconds);
      });
    };
    tick();
    setInterval(tick, 1000);
  }

  function renderHome(site) {
    renderHero(site.heroSlides || []);
    renderResults(site.results || []);
    renderPoints(site.points || []);
    renderPerformers(site.performers || []);
    renderSponsors(site.sponsors || []);
    renderAbout(site.settings || {});
    renderNextMatch(site.nextMatch);
  }

  /* ------------------------------------------------------------------ */
  /* Matches                                                             */
  /* ------------------------------------------------------------------ */

  function renderMatches(site) {
    const nextMount = $('#featureNext');
    if (nextMount) {
      nextMount.innerHTML = site.nextMatch
        ? `<div class="feature-next">
            <div>
              <div class="next-match__eyebrow"><span class="live-dot"></span> Next match · ${esc(site.nextMatch.matchNo || '')}</div>
              <div class="matchup">
                <div class="matchup__team">${teamLogo(site.nextMatch.logoA, site.nextMatch.teamA)}<div><b>${esc(site.nextMatch.teamA)}</b><small>Padi</small></div></div>
                <div class="matchup__vs">VS<small>${esc(site.nextMatch.time || '')}</small></div>
                <div class="matchup__team">${teamLogo(site.nextMatch.logoB, site.nextMatch.teamB)}<div><b>${esc(site.nextMatch.teamB)}</b><small>Padi</small></div></div>
              </div>
              <div class="next-match__meta">
                <span>📅 ${esc(site.nextMatch.date ? new Date(site.nextMatch.date).toDateString() : '')}</span>
                <span>📍 ${esc(site.nextMatch.venue || '')}</span>
                <span>🎟 ${esc(site.nextMatch.note || 'Free entry')}</span>
              </div>
            </div>
            <div class="feature-next__count">
              <div class="countdown" data-countdown="${esc(site.nextMatch.date || '')}">
                <div><b data-cd="d">00</b><small>Days</small></div>
                <div><b data-cd="h">00</b><small>Hrs</small></div>
                <div><b data-cd="m">00</b><small>Min</small></div>
                <div><b data-cd="s">00</b><small>Sec</small></div>
              </div>
            </div>
          </div>`
        : '';
    }

    const upcoming = (site.upcoming || []).filter((m) => m.id !== site.nextMatch?.id);
    const completed = (site.matches || []).filter((m) => m.status === 'completed').reverse();

    const row = (m, isNext) => `
      <article class="match-row ${isNext ? 'match-row--next' : ''}">
        <div class="match-row__no">${esc(m.matchNo || 'Match')}<small>${esc(m.note || (isNext ? 'Upcoming' : 'League'))}</small></div>
        <div>
          <div class="match-row__teams">
            <span class="match-row__team">${teamLogo(m.logoA, m.teamA)} ${esc(m.teamA)}</span>
            <span class="match-row__vs">VS</span>
            <span class="match-row__team">${teamLogo(m.logoB, m.teamB)} ${esc(m.teamB)}</span>
          </div>
          <div class="match-row__result ${m.status === 'completed' ? '' : 'pending'}">${esc(m.result || 'Match yet to be played')}${m.mom ? ` · <span style="color:var(--muted)">MoM: ${esc(m.mom)}${m.momStat ? ` (${esc(m.momStat)})` : ''}</span>` : ''}</div>
        </div>
        <div class="match-row__meta">
          <b>${esc(m.date ? new Date(m.date).toDateString() : '')}</b>
          ${esc(m.time || '')}<br>
          ${esc(m.venue || 'Padi Ground')}
        </div>
      </article>`;

    const upcomingMount = $('#upcomingList');
    const resultsMount = $('#resultsList');
    if (upcomingMount) {
      upcomingMount.innerHTML = upcoming.length
        ? upcoming.map((m) => row(m, true)).join('')
        : `<div class="empty-state"><b>No other fixtures scheduled</b>New upcoming matches added in the admin panel will appear here.</div>`;
    }
    if (resultsMount) {
      resultsMount.innerHTML = completed.length
        ? completed.map((m) => row(m, false)).join('')
        : `<div class="empty-state"><b>No completed matches yet</b>Match history will appear here after the first game.</div>`;
    }

    $$('.tabs button').forEach((button) => {
      button.addEventListener('click', () => {
        $$('.tabs button').forEach((b) => b.classList.toggle('is-active', b === button));
        $$('[data-tab-panel]').forEach((panel) => {
          panel.classList.toggle('hide', panel.dataset.tabPanel !== button.dataset.tab);
        });
      });
    });

    startCountdowns();
  }

  /* ------------------------------------------------------------------ */
  /* Teams                                                               */
  /* ------------------------------------------------------------------ */

  function renderTeams(site) {
    const mount = $('#teamsGrid');
    if (!mount) return;
    const teams = site.teams || [];
    if (!teams.length) {
      mount.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><b>No teams yet</b>Create teams and upload crests from the admin panel.</div>`;
      return;
    }
    mount.innerHTML = teams
      .map(
        (team) => `<article class="team-card">
        <div class="team-card__banner" style="--team-color:${esc(team.color || '#4b1d8f')}">
          ${teamLogo(team.logo, team.name, 'team-card__logo')}
        </div>
        <div class="team-card__body">
          <h3 class="team-card__name">${esc(team.name)}</h3>
          <div class="team-card__city">${esc(team.city || 'Padi')} · Est. ${esc(team.founded || '2019')}</div>
          <div class="team-card__meta">
            <span><b>${esc(team.playerCount || 0)}</b>Players</span>
            <span><b>${esc(team.captain || '—')}</b>Captain</span>
          </div>
          <div class="team-card__actions">
            <button class="btn btn--outline btn--sm" data-team="${esc(team.id)}">Squad &amp; matches</button>
          </div>
        </div>
      </article>`
      )
      .join('');

    let modal = $('.modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'modal';
      modal.innerHTML = '<div class="modal__panel modal__panel--wide" role="dialog" aria-modal="true" aria-label="Team squad"></div>';
      document.body.appendChild(modal);
      modal.addEventListener('click', (event) => {
        if (event.target === modal || event.target.closest('.modal__close')) {
          closeModal();
          return;
        }
        if (event.target.closest('.squad-profile__close')) {
          const box = $('#squadProfile', modal);
          if (box) {
            box.hidden = true;
            box.innerHTML = '';
          }
          $$('[data-squad-player]', modal).forEach((row) => {
            row.classList.remove('is-active');
            row.setAttribute('aria-expanded', 'false');
          });
          return;
        }
        const squadButton = event.target.closest('[data-squad-player]');
        if (squadButton) showProfile(Number(squadButton.dataset.squadPlayer));
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeModal();
      });
    }

    let activeTeam = null;
    let activeRoster = [];

    function closeModal() {
      modal.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    }

    function showProfile(index) {
      const player = activeRoster[index];
      const box = $('#squadProfile', modal);
      if (!player || !box) return;
      $$('[data-squad-player]', modal).forEach((row) => {
        const isActive = Number(row.dataset.squadPlayer) === index;
        row.classList.toggle('is-active', isActive);
        row.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      });
      box.hidden = false;
      box.innerHTML = `
        <div class="squad-profile__head">
          ${avatarHtml(player, 'avatar--lg')}
          <div>
            <b>${esc(player.name)}</b>
            <span>${esc(player.role)} · ${esc(activeTeam.name)}</span>
          </div>
          <button type="button" class="squad-profile__close" aria-label="Close player profile">×</button>
        </div>
        <div class="squad-profile__facts">
          <div><span>Batting style</span><b>${esc(player.battingStyle || 'Not shared')}</b></div>
          <div><span>Bowling style</span><b>${esc(player.bowlingStyle || 'Not shared')}</b></div>
        </div>`;
    }

    function fixtureRow(match, isCompleted) {
      const opponent = match.teamA === activeTeam.name ? match.teamB : match.teamA;
      const date = match.date ? new Date(match.date).toDateString() : 'Date to be announced';
      return `<div class="team-fixture ${isCompleted ? 'is-done' : ''}">
        <div class="team-fixture__top"><span>${esc(match.matchNo || 'Match')}</span><span>${isCompleted ? 'Completed' : 'Upcoming'}</span></div>
        <b>vs ${esc(opponent || 'TBC')}</b>
        <small>${esc(date)}${match.time ? ` · ${esc(match.time)}` : ''}${match.venue ? ` · ${esc(match.venue)}` : ''}</small>
        <em>${esc(isCompleted ? match.result || 'Result to be updated' : match.note || 'Fixture confirmed')}</em>
      </div>`;
    }

    function openTeam(teamId) {
      const team = teams.find((t) => t.id === teamId);
      if (!team) return;
      activeTeam = team;
      activeRoster = team.roster || [];
      const allMatches = site.matches || [];
      const teamMatches = allMatches.filter((m) => m.teamA === team.name || m.teamB === team.name);
      const upcomingMatches = teamMatches
        .filter((m) => m.status !== 'completed')
        .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
      const completedMatches = teamMatches
        .filter((m) => m.status === 'completed')
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

      $('.modal__panel', modal).innerHTML = `
        <div class="modal__head">
          ${teamLogo(team.logo, team.name)}
          <div>
            <h3>${esc(team.name)}</h3>
            <p>${esc(team.city || 'Padi')} · Captain: ${esc(team.captain || '—')}</p>
          </div>
          <button class="modal__close" aria-label="Close">×</button>
        </div>
        <p style="font-size:13px;color:var(--muted)">${esc(team.description || '')}</p>

        <div class="team-modal__stats">
          <div class="team-modal__stat"><b>${esc(activeRoster.length)}</b><span>Squad players</span></div>
          <div class="team-modal__stat"><b>${esc(upcomingMatches.length)}</b><span>Upcoming</span></div>
          <div class="team-modal__stat"><b>${esc(completedMatches.length)}</b><span>Completed</span></div>
        </div>

        <div class="team-modal__grid">
          <div>
            <div class="panel__title">Squad (${activeRoster.length})</div>
            ${activeRoster.length
              ? `<div class="roster">${activeRoster
                  .map(
                    (p, index) => `<button type="button" class="roster__row roster__row--button" data-squad-player="${index}" aria-expanded="false" aria-controls="squadProfile">
                      ${avatarHtml(p)}
                      <span class="roster__person"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span>
                      <span class="roster__chevron" aria-hidden="true">+</span>
                    </button>`
                  )
                  .join('')}</div>`
              : '<div class="empty-note">Squad not announced yet. The team admin will add players from the player registration list.</div>'}
            <div class="squad-profile" id="squadProfile" role="region" aria-label="Player profile" hidden></div>
          </div>

          <div>
            <div class="panel__title">Upcoming matches</div>
            <div class="team-fixtures">
              ${upcomingMatches.length
                ? upcomingMatches.map((m) => fixtureRow(m, false)).join('')
                : '<div class="empty-note">No upcoming fixtures for this team.</div>'}
            </div>
            <div class="panel__title" style="margin-top:20px">Completed matches</div>
            <div class="team-fixtures">
              ${completedMatches.length
                ? completedMatches.map((m) => fixtureRow(m, true)).join('')
                : '<div class="empty-note">No completed matches yet.</div>'}
            </div>
          </div>
        </div>

        <div style="margin-top:22px"><a class="btn btn--yellow btn--block" href="register.html">Register as a player →</a></div>`;
      modal.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }

    $$('[data-team]', mount).forEach((button) =>
      button.addEventListener('click', () => openTeam(button.dataset.team))
    );
  }

  /* ------------------------------------------------------------------ */
  /* Auth pages                                                          */
  /* ------------------------------------------------------------------ */

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the image.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('That file is not a valid image.'));
        img.onload = () => {
          const max = 800;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const ROLES = ['Batter', 'Bowler', 'All-Rounder', 'Wicket-Keeper'];

  function initRegister(site, me) {
    const form = $('#registerForm');
    if (!form) return;
    if (me && me.kind === 'player') {
      $('#registerCard').innerHTML = `
        <div class="code-reveal">
          <div class="code-reveal__badge">✓</div>
          <h1 class="display" style="font-size:40px">You're already registered</h1>
          <p class="muted">You are logged in as <b>${esc(me.name)}</b>. Head to your player dashboard to see your player code and team status.</p>
          <div class="code-box">${esc(me.code)}</div>
          <a class="btn btn--yellow btn--block" href="player.html">Go to my dashboard →</a>
        </div>`;
      return;
    }

    if (site.settings && site.settings.registrationOpen === false) {
      $('#registerCard').innerHTML = `
        <div class="code-reveal">
          <div class="auth-card__kicker">Registrations closed</div>
          <h1 class="display" style="font-size:42px">Registrations are closed for this season</h1>
          <p class="muted">Player registrations for ${esc(site.settings.season || 'this season')} are currently closed. Follow the league for the next registration window.</p>
          <a class="btn btn--yellow btn--block" href="matches.html">Follow the season →</a>
          <div class="auth-guest">Already registered? <a href="login.html">Log in to your dashboard</a></div>
        </div>`;
      return;
    }

    const preview = $('#photoPreview');
    const fileInput = $('#photoInput');
    let photoData = '';

    $('#pickPhoto')?.addEventListener('click', () => fileInput.click());
    preview?.addEventListener('click', () => fileInput.click());
    fileInput?.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
        toast('Use a PNG, JPG or WEBP photo.', true);
        return;
      }
      try {
        photoData = await compressImage(file);
        preview.innerHTML = `<img src="${photoData}" alt="Your photo">`;
      } catch (err) {
        toast(err.message, true);
      }
    });

    $$('.role-option input', form).forEach((input) => {
      input.addEventListener('change', () => {
        $$('.role-option span', form).forEach((span) => span.classList.remove('is-checked'));
        input.nextElementSibling?.classList.add('is-checked');
      });
    });
    if (!$('.role-option input:checked', form)) {
      const first = $('.role-option input', form);
      if (first) first.checked = true;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const alert = $('#formAlert');
      alert.className = 'form-alert';
      alert.textContent = '';
      const data = new FormData(form);
      const payload = {
        name: String(data.get('name') || '').trim(),
        email: String(data.get('email') || '').trim(),
        phone: String(data.get('phone') || '').trim(),
        password: String(data.get('password') || ''),
        role: String(data.get('role') || ''),
        battingStyle: String(data.get('battingStyle') || ''),
        bowlingStyle: String(data.get('bowlingStyle') || ''),
        photo: photoData,
      };
      if (!/^[^\s@]+@gmail\.com$/i.test(payload.email)) {
        alert.className = 'form-alert err';
        alert.textContent = 'Please use a Gmail address. The league uses Gmail for player accounts.';
        return;
      }
      if (!payload.photo) {
        alert.className = 'form-alert err';
        alert.textContent = 'Please upload a profile photo — team selectors use it to identify players.';
        return;
      }
      const submit = $('#registerSubmit');
      submit.disabled = true;
      submit.classList.add('is-loading');
      submit.setAttribute('aria-busy', 'true');
      submit.textContent = 'Creating your profile…';
      try {
        const result = await api('/api/register', { method: 'POST', body: JSON.stringify(payload) });
        state.me = { kind: 'player', ...result.player };
        const card = $('#registerCard');
        card.innerHTML = `
          <div class="code-reveal">
            <div class="code-reveal__badge">✓</div>
            <div class="auth-card__kicker">Registration complete</div>
            <h1 class="display" style="font-size:44px">Welcome to PCL, ${esc(result.player.name.split(' ')[0])}</h1>
            <p class="muted">Your player profile is created and waiting for team selection. This is your unique player code — share it with the league admin only.</p>
            <div class="code-box"><span id="newCode">${esc(result.code)}</span><button id="copyCode" type="button">COPY</button></div>
            <p class="code-note">Keep this code safe. The admin enters it in the admin panel to add you to a team. You can always find it again in your dashboard.</p>
            <a class="btn btn--yellow btn--block" href="player.html" style="margin-top:18px">Go to my dashboard →</a>
            <div class="auth-guest">Access your profile anytime with <b>${esc(result.player.email)}</b></div>
          </div>`;
        $('#copyCode')?.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(result.code);
            toast('Player code copied.');
          } catch {
            toast('Select the code and copy it manually.', true);
          }
        });
        const accountLink = $('#accountLink');
        if (accountLink) {
          accountLink.href = 'player.html';
          accountLink.title = result.player.name;
          accountLink.innerHTML = result.player.photo
            ? `<img src="${esc(result.player.photo)}" alt="${esc(result.player.name)}">`
            : esc(initials(result.player.name));
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        alert.className = 'form-alert err';
        alert.textContent = err.message;
        submit.disabled = false;
        submit.classList.remove('is-loading');
        submit.removeAttribute('aria-busy');
        submit.textContent = 'Create my player account';
      }
    });
  }

  function initLogin(me) {
    const form = $('#loginForm');
    if (!form) return;
    if (me && me.kind === 'player') {
      window.location.replace('player.html');
      return;
    }
    if (me && me.kind === 'admin') {
      window.location.replace('admin.html');
      return;
    }
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const alert = $('#formAlert');
      alert.className = 'form-alert';
      alert.textContent = '';
      const data = new FormData(form);
      const submit = $('#loginSubmit');
      submit.disabled = true;
      submit.classList.add('is-loading');
      submit.setAttribute('aria-busy', 'true');
      submit.textContent = 'Signing in…';
      try {
        await api('/api/login', {
          method: 'POST',
          body: JSON.stringify({
            email: String(data.get('email') || '').trim(),
            password: String(data.get('password') || ''),
          }),
        });
        const next = new URLSearchParams(window.location.search).get('next');
        window.location.href = next === 'register' ? 'register.html' : 'player.html';
      } catch (err) {
        alert.className = 'form-alert err';
        alert.textContent = err.message;
        submit.disabled = false;
        submit.classList.remove('is-loading');
        submit.removeAttribute('aria-busy');
        submit.textContent = 'Sign in';
      }
    });
  }

  function initPlayer(site, me) {
    const mount = $('#playerDashboard');
    if (!mount) return;
    if (!me || me.kind !== 'player') {
      window.location.replace('login.html?next=player');
      return;
    }
    const status = me.status === 'approved' && me.team
      ? '<span class="status-badge approved">Selected · ' + esc(me.team.name) + '</span>'
      : '<span class="status-badge pending">Awaiting team selection</span>';
    const teamCard = me.team
      ? `<div class="team-assign">
          ${teamLogo(me.team.logo, me.team.name)}
          <div>
            <b>${esc(me.team.name)}</b>
            <small>You have been picked for ${esc(state.site?.settings?.season || 'PCL 2026')}.</small>
          </div>
        </div>`
      : `<div class="empty-note" style="text-align:left">
          Your profile is in the selection pool. The league admin will enter your player code to add you to a team. You'll see the team here as soon as you're picked.
        </div>`;

    mount.innerHTML = `
      <section class="dash-hero">
        <div class="wrap dash-hero__inner">
          ${avatarHtml(me, 'avatar--xl')}
          <div>
            <div class="chip chip--yellow">${esc(me.role)}</div>
            <h1 class="display">${esc(me.name)}</h1>
            <p>${esc(me.email)} · Joined ${esc(new Date(me.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }))}</p>
            <div style="margin-top:8px">${status}</div>
          </div>
          <div style="margin-left:auto">
            <button class="btn btn--ghost btn--sm" id="logoutBtn">Log out</button>
          </div>
        </div>
      </section>
      <section class="section section--tight">
        <div class="wrap dash-grid">
          <div class="panel">
            <div class="panel__title">Your player code</div>
            <div class="code-box" style="margin-top:0"><span>${esc(me.code)}</span><button id="copyCode" type="button">COPY</button></div>
            <p class="code-note">Give this code to the league admin at team selection. Do not share it publicly — it is how the admin adds you to a squad.</p>
            <div class="divider"></div>
            <div class="panel__title">Team</div>
            ${teamCard}
            <div class="divider"></div>
            <div class="panel__title">Playing profile</div>
            <div class="kv-list">
              <div class="kv"><span>Role</span><b>${esc(me.role)}</b></div>
              <div class="kv"><span>Batting</span><b>${esc(me.battingStyle || '—')}</b></div>
              <div class="kv"><span>Bowling</span><b>${esc(me.bowlingStyle || '—')}</b></div>
              <div class="kv"><span>Phone</span><b>${esc(me.phone || '—')}</b></div>
              <div class="kv"><span>Status</span><b>${me.status === 'approved' ? 'Approved' : 'Pending selection'}</b></div>
            </div>
          </div>
          <div>
            <div class="panel" style="margin-bottom:22px">
              <div class="panel__title">League snapshot</div>
              <div class="about__stats" style="grid-template-columns:1fr 1fr">
                <div class="stat-tile" style="background:var(--cream);border-color:var(--line)">
                  <b style="color:var(--purple)">${esc(site.league?.teamCount || 0)}</b><span style="color:var(--muted)">Teams</span>
                </div>
                <div class="stat-tile" style="background:var(--cream);border-color:var(--line)">
                  <b style="color:var(--purple)">${esc(site.league?.playerCount || 0)}</b><span style="color:var(--muted)">Selected players</span>
                </div>
              </div>
              <div class="divider"></div>
              <div class="panel__title">Next fixture</div>
              ${site.nextMatch
                ? `<div class="team-assign" style="background:var(--cream)">
                    ${teamLogo(site.nextMatch.logoA, site.nextMatch.teamA)}
                    <div><b>${esc(site.nextMatch.teamA)} vs ${esc(site.nextMatch.teamB)}</b>
                    <small>${esc(site.nextMatch.date ? new Date(site.nextMatch.date).toDateString() : '')} · ${esc(site.nextMatch.time || '')}<br>${esc(site.nextMatch.venue || 'Padi Ground')}</small></div>
                  </div>`
                : '<div class="empty-note">No upcoming fixture right now.</div>'}
              <div style="margin-top:18px"><a class="btn btn--outline btn--block" href="matches.html">See all matches →</a></div>
            </div>
            <div class="panel">
              <div class="panel__title">Need help?</div>
              <p style="font-size:13px;color:var(--muted);margin-bottom:10px">For selection queries, contact the league office or speak to your team captain after selection day.</p>
              <div class="kv-list">
                <div class="kv"><span>Email</span><b>${esc(site.settings.email || '')}</b></div>
                <div class="kv"><span>Phone</span><b>${esc(site.settings.phone || '')}</b></div>
                <div class="kv"><span>Founder</span><b>${esc(site.settings.founder || 'MANIKANDAN')}</b></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;

    $('#copyCode')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(me.code);
        toast('Player code copied.');
      } catch {
        toast('Select the code and copy it manually.', true);
      }
    });
    $('#logoutBtn')?.addEventListener('click', async () => {
      try {
        await api('/api/logout', { method: 'POST', body: '{}' });
      } catch {
        /* ignore */
      }
      window.location.href = 'index.html';
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */

  async function boot() {
    const page = document.body.dataset.page || 'home';
    let site;
    let me = null;
    try {
      const results = await Promise.all([api('/api/site'), api('/api/me').catch(() => ({ user: null }))]);
      site = results[0];
      me = results[1]?.user || null;
      state.site = site;
      state.me = me;
    } catch (err) {
      const mount = $('#site-header');
      if (mount) {
        mount.innerHTML = '<div class="wrap" style="padding:18px 0;color:#fff">Could not load league data. Please refresh the page.</div>';
      }
      document.body.classList.add('is-ready');
      window.PCLLoader?.fail('Could not reach the league server. Please refresh.');
      console.error(err);
      return;
    }

    renderHeader(site, me);
    renderFooter(site);

    if (page === 'home') renderHome(site);
    if (page === 'matches') renderMatches(site);
    if (page === 'teams') renderTeams(site);
    if (page === 'register') initRegister(site, me);
    if (page === 'login') initLogin(me);
    if (page === 'player') initPlayer(site, me);

    /* Reveal the page with a soft stagger once real content is on screen. */
    document.body.classList.add('is-ready');
    window.PCLLoader?.done();
  }

  window.PCL = { api, toast, esc, avatarHtml, teamLogo, state };
  document.addEventListener('DOMContentLoaded', boot);
})();
