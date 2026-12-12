/* ==========================================================================
   PADI CRICKET LEAGUE — admin panel behaviour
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
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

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
    const el = $('#adminToast');
    el.textContent = message;
    el.classList.toggle('err', isError);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
  }

  /* ------------------------------------------------------------------ */
  /* Schemas                                                             */
  /* ------------------------------------------------------------------ */

  const SCHEMAS = {
    banners: {
      label: 'Banner strip',
      singular: 'banner',
      desc: 'The scrolling announcement bar above the header. Only active banners are shown on the website.',
      fields: [
        { key: 'text', label: 'Banner text', type: 'textarea', full: true, required: true, placeholder: 'PCL 2026 registrations are open…' },
        { key: 'highlight', label: 'Link label', type: 'text', placeholder: 'Register now' },
        { key: 'link', label: 'Link URL', type: 'text', placeholder: 'register.html' },
        { key: 'image', label: 'Carousel image (optional)', type: 'image', full: true, hint: 'A small promo image shown in the sliding strip. PNG or SVG with transparency works best.' },
        { key: 'active', label: 'Show this banner', type: 'checkbox', default: true },
      ],
      title: (item) => item.text,
      subtitle: (item) => `${item.active === false ? 'Hidden' : 'Visible'}${item.highlight ? ` · ${item.highlight}` : ''}`,
      thumb: () => '📢',
      hasActive: true,
    },
    heroSlides: {
      label: 'Hero slider',
      singular: 'hero slide',
      desc: 'The auto-sliding banner on the home page. Each slide can be scheduled with its own headline, image and button.',
      fields: [
        { key: 'eyebrow', label: 'Small label above title', type: 'text', placeholder: 'Match 32 · Final · Padi Ground' },
        { key: 'title', label: 'Headline', type: 'text', full: true, required: true, placeholder: 'Panthers crowned PCL 2026 champions' },
        { key: 'subtitle', label: 'Supporting text', type: 'textarea', full: true },
        { key: 'meta', label: 'Meta line', type: 'text', full: true, placeholder: 'Final · Padi Ground, Chennai' },
        { key: 'ctaText', label: 'Button text', type: 'text', placeholder: 'View match centre' },
        { key: 'ctaLink', label: 'Button link', type: 'text', placeholder: 'matches.html' },
        { key: 'image', label: 'Background image', type: 'image', full: true, hint: 'Wide image (1600 × 900 works best). If empty, a purple gradient is used.' },
        { key: 'active', label: 'Show this slide', type: 'checkbox', default: true },
      ],
      title: (item) => item.title,
      subtitle: (item) => `${item.eyebrow || 'No label'} · ${item.active === false ? 'Hidden' : 'Visible'}`,
      thumb: (item) => (item.image ? `<img src="${esc(item.image)}" alt="">` : '🖼'),
      hasActive: true,
      wideThumb: true,
    },
    results: {
      label: 'Recent results',
      singular: 'result',
      desc: 'The three result cards shown on the home page. Mark the match number, both scorelines, the winner and player of the match.',
      fields: [
        { key: 'matchNo', label: 'Match number', type: 'text', placeholder: 'Match 32' },
        { key: 'stage', label: 'Stage', type: 'text', placeholder: 'Final' },
        { key: 'teamA', label: 'Team A', type: 'text', required: true },
        { key: 'logoA', label: 'Team A logo', type: 'image' },
        { key: 'scoreA', label: 'Team A score', type: 'text', placeholder: '182/6' },
        { key: 'oversA', label: 'Team A overs', type: 'text', placeholder: '20.0 overs' },
        { key: 'teamB', label: 'Team B', type: 'text', required: true },
        { key: 'logoB', label: 'Team B logo', type: 'image' },
        { key: 'scoreB', label: 'Team B score', type: 'text', placeholder: '176/8' },
        { key: 'oversB', label: 'Team B overs', type: 'text', placeholder: '20.0 overs' },
        { key: 'summary', label: 'Result line', type: 'text', full: true, required: true, placeholder: 'Padi Panthers won by 6 runs' },
        { key: 'venue', label: 'Venue', type: 'text', full: true, placeholder: 'Padi Ground, Chennai' },
        { key: 'date', label: 'Date & time', type: 'text', full: true, placeholder: '06 Dec 2026 · 4:00 PM' },
        { key: 'mom', label: 'Player of the match', type: 'text' },
        { key: 'momStat', label: 'Player of the match figures', type: 'text', placeholder: 'Runs: 78 (46)' },
        { key: 'momPhoto', label: 'Player photo', type: 'image', full: true },
      ],
      title: (item) => `${item.matchNo || 'Match'} · ${item.teamA || 'Team A'} vs ${item.teamB || 'Team B'}`,
      subtitle: (item) => item.summary,
      thumb: (item) => (item.logoA ? `<img src="${esc(item.logoA)}" alt="">` : '🏏'),
    },
    points: {
      label: 'Points table',
      singular: 'team standing',
      desc: 'League standings. The website automatically sorts by points, then net run rate.',
      fields: [
        { key: 'team', label: 'Team name', type: 'text', required: true },
        { key: 'logo', label: 'Team logo', type: 'image' },
        { key: 'mat', label: 'Matches played', type: 'number', default: 0 },
        { key: 'won', label: 'Won', type: 'number', default: 0 },
        { key: 'lost', label: 'Lost', type: 'number', default: 0 },
        { key: 'nr', label: 'No results', type: 'number', default: 0 },
        { key: 'nrr', label: 'Net run rate', type: 'number', step: '0.001', default: 0 },
        { key: 'pts', label: 'Points', type: 'number', default: 0 },
        { key: 'forScore', label: 'For (runs/overs)', type: 'text', placeholder: '1336/137.1' },
        { key: 'againstScore', label: 'Against (runs/overs)', type: 'text', placeholder: '1247/135.4' },
        { key: 'form', label: 'Recent form', type: 'text', full: true, placeholder: 'W,W,L,W,W', hint: 'Comma separated: W = win, L = loss, N = no result. Most recent last.' },
      ],
      title: (item) => item.team,
      subtitle: (item) => `${item.pts || 0} pts · ${item.won || 0}W ${item.lost || 0}L · NRR ${Number(item.nrr || 0).toFixed(3)}`,
      thumb: (item) => (item.logo ? `<img src="${esc(item.logo)}" alt="">` : esc(initials(item.team))),
    },
    performers: {
      label: 'Top performers',
      singular: 'performer',
      desc: 'Season leader cards — most runs, most wickets and any other stat you want to highlight.',
      fields: [
        { key: 'category', label: 'Category', type: 'text', required: true, placeholder: 'Most Runs' },
        { key: 'player', label: 'Player name', type: 'text', required: true },
        { key: 'team', label: 'Team', type: 'text' },
        { key: 'value', label: 'Headline value', type: 'text', required: true, placeholder: '428' },
        { key: 'note', label: 'Supporting note', type: 'text', full: true, placeholder: '9 innings · Strike rate 148.2' },
        { key: 'photo', label: 'Player photo', type: 'image', full: true },
      ],
      title: (item) => `${item.category} — ${item.player}`,
      subtitle: (item) => `${item.value || ''} · ${item.team || ''}`,
      thumb: (item) => (item.photo ? `<img src="${esc(item.photo)}" alt="">` : esc(initials(item.player))),
    },
    sponsors: {
      label: 'Sponsors',
      singular: 'sponsor',
      desc: 'Partner logos shown on the home page, grouped automatically by tier.',
      fields: [
        { key: 'name', label: 'Sponsor name', type: 'text', required: true },
        { key: 'tier', label: 'Tier', type: 'select', options: ['Title partner', 'Powered by', 'Associate partner', 'Partner'] },
        { key: 'image', label: 'Logo', type: 'image', full: true, hint: 'Transparent PNG or SVG works best. If no logo, the name is shown as a wordmark.' },
        { key: 'link', label: 'Website link', type: 'text', full: true, placeholder: 'https://example.com' },
      ],
      title: (item) => item.name,
      subtitle: (item) => item.tier,
      thumb: (item) => (item.image ? `<img src="${esc(item.image)}" alt="">` : esc(initials(item.name))),
    },
    matches: {
      label: 'Matches',
      singular: 'match',
      desc: 'Fixtures and match history. The earliest upcoming match becomes the “Next match” everywhere on the site.',
      fields: [
        { key: 'matchNo', label: 'Match number', type: 'text', placeholder: 'Match 33' },
        { key: 'note', label: 'Stage / note', type: 'text', placeholder: 'League stage · Free entry' },
        { key: 'teamA', label: 'Team A', type: 'text', required: true },
        { key: 'logoA', label: 'Team A logo', type: 'image' },
        { key: 'teamB', label: 'Team B', type: 'text', required: true },
        { key: 'logoB', label: 'Team B logo', type: 'image' },
        { key: 'date', label: 'Date & start time', type: 'datetime-local', full: true },
        { key: 'time', label: 'Time (display)', type: 'text', placeholder: '4:00 PM' },
        { key: 'venue', label: 'Venue', type: 'text' },
        { key: 'status', label: 'Status', type: 'select', options: ['upcoming', 'completed'] },
        { key: 'result', label: 'Result line', type: 'text', full: true, placeholder: 'Padi Panthers won by 6 runs' },
        { key: 'mom', label: 'Player of the match', type: 'text' },
        { key: 'momStat', label: 'MoM figures', type: 'text', placeholder: '78 (46)' },
      ],
      title: (item) => `${item.matchNo || 'Match'} · ${item.teamA} vs ${item.teamB}`,
      subtitle: (item) => `${item.status === 'completed' ? 'Completed' : 'Upcoming'} · ${item.date ? String(item.date).replace('T', ' ') : ''} · ${item.venue || ''}`,
      thumb: (item) => (item.logoA ? `<img src="${esc(item.logoA)}" alt="">` : '📅'),
    },
    teams: {
      label: 'Teams',
      singular: 'team',
      desc: 'Create teams, upload crests and set captains. Players are added to teams from the Players page using their player code.',
      fields: [
        { key: 'name', label: 'Team name', type: 'text', required: true, placeholder: 'Padi Panthers' },
        { key: 'shortName', label: 'Short name', type: 'text', placeholder: 'Panthers' },
        { key: 'city', label: 'Area / city', type: 'text', placeholder: 'Padi' },
        { key: 'captain', label: 'Captain', type: 'text' },
        { key: 'color', label: 'Team colour', type: 'color', default: '#4b1d8f' },
        { key: 'founded', label: 'Founded', type: 'text', placeholder: '2019' },
        { key: 'logo', label: 'Team crest', type: 'image', full: true },
        { key: 'description', label: 'Team description', type: 'textarea', full: true },
      ],
      title: (item) => item.name,
      subtitle: (item) => {
        const count = state.data ? state.data.players.filter((p) => p.teamId === item.id).length : 0;
        return `${item.city || 'Padi'} · ${count} player${count === 1 ? '' : 's'} · Captain ${item.captain || '—'}`;
      },
      thumb: (item) => (item.logo ? `<img src="${esc(item.logo)}" alt="">` : esc(initials(item.name))),
    },
  };

  const NAV = [
    { view: 'dashboard', label: 'Dashboard', icon: '▦' },
    { view: 'heroSlides', label: 'Hero slider', icon: '🎞' },
    { view: 'banners', label: 'Banner strip', icon: '📢' },
    { view: 'results', label: 'Recent results', icon: '🏏' },
    { view: 'points', label: 'Points table', icon: '📊' },
    { view: 'performers', label: 'Top performers', icon: '⭐' },
    { view: 'sponsors', label: 'Sponsors', icon: '🤝' },
    { view: 'matches', label: 'Matches', icon: '📅' },
    { view: 'teams', label: 'Teams', icon: '🛡' },
    { view: 'players', label: 'Players & codes', icon: '👥' },
    { view: 'settings', label: 'Site & about', icon: '⚙' },
  ];

  const state = {
    data: null,
    view: 'dashboard',
    playerFilter: 'all',
    playerSearch: '',
    editing: null,
  };

  /* ------------------------------------------------------------------ */
  /* Boot / auth                                                         */
  /* ------------------------------------------------------------------ */

  async function loadData() {
    state.data = await api('/api/admin/data');
  }

  function showLogin() {
    $('#adminLogin').hidden = false;
    $('#adminApp').hidden = true;
    document.body.classList.add('is-ready');
    window.PCLLoader?.done();
  }

  function showApp() {
    $('#adminLogin').hidden = true;
    $('#adminApp').hidden = false;
    renderNav();
    render();
    document.body.classList.add('is-ready');
    window.PCLLoader?.done();
  }

  async function boot() {
    try {
      await loadData();
      showApp();
    } catch (err) {
      if (err.status === 401) {
        showLogin();
      } else {
        showLogin();
        const alert = $('#adminLoginAlert');
        alert.className = 'form-alert err';
        alert.textContent = 'Could not reach the server. Is it running?';
      }
    }
  }

  async function refresh() {
    await loadData();
    renderNav();
    render();
  }

  /* ------------------------------------------------------------------ */
  /* Navigation                                                          */
  /* ------------------------------------------------------------------ */

  function pendingCount() {
    if (!state.data) return 0;
    return state.data.players.filter((p) => p.status !== 'approved').length;
  }

  function renderNav() {
    const nav = $('#adminNav');
    nav.innerHTML = NAV.map((item) => {
      const count = item.view === 'players' ? pendingCount() : 0;
      return `<button type="button" data-view="${item.view}" class="${state.view === item.view ? 'is-active' : ''}">
        <span class="ico">${item.icon}</span>${item.label}
        ${count ? `<span class="count">${count}</span>` : ''}
      </button>`;
    }).join('');
  }

  function setView(view) {
    if (!NAV.some((item) => item.view === view)) view = 'dashboard';
    state.view = view;
    if (location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
    renderNav();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------ */
  /* Render router                                                       */
  /* ------------------------------------------------------------------ */

  function render() {
    const content = $('#adminContent');
    const navItem = NAV.find((item) => item.view === state.view) || NAV[0];
    $('#adminTopTitle').textContent = navItem.label;

    if (state.view === 'dashboard') content.innerHTML = dashboardView();
    else if (state.view === 'players') content.innerHTML = playersView();
    else if (state.view === 'settings') content.innerHTML = settingsView();
    else content.innerHTML = collectionView(state.view);

    bindViewEvents();
  }

  function pageHead(title, description, actions = '') {
    return `<div class="a-head">
      <div><h2>${esc(title)}</h2><p>${description}</p></div>
      <div class="a-head__actions">${actions}</div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* Dashboard                                                           */
  /* ------------------------------------------------------------------ */

  function dashboardView() {
    const data = state.data;
    const pending = data.players.filter((p) => p.status !== 'approved');
    const recent = [...data.players]
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .slice(0, 5);
    const recentResults = data.results.slice(0, 3);

    return `<div class="admin-view">
      <div class="a-head">
        <div>
          <h2>League dashboard</h2>
          <p>Everything published on the website is controlled from this panel. Start with the hero slider, then publish today's result.</p>
        </div>
        <div class="a-head__actions">
          <a class="btn btn--outline btn--sm" href="index.html" target="_blank" rel="noopener">View site ↗</a>
          <button class="btn btn--yellow btn--sm" data-action="add" data-collection="results">+ Publish result</button>
        </div>
      </div>

      <div class="a-kpis">
        <div class="a-kpi"><b>${data.teams.length}</b><span>Teams</span></div>
        <div class="a-kpi"><b>${data.players.length}</b><span>Registered players</span></div>
        <div class="a-kpi a-kpi--accent"><b>${pending.length}</b><span>Awaiting team selection</span></div>
        <div class="a-kpi"><b>${data.matches.length}</b><span>Matches scheduled</span></div>
      </div>

      <div class="a-grid-2">
        <div>
          ${assignBox()}
          <div class="a-card">
            <div class="a-card__head">
              <h3>Recent player registrations</h3>
              <button class="a-icon-btn" data-goto="players" title="Manage players">→</button>
            </div>
            ${recent.length
              ? `<div class="a-table-wrap"><table class="a-table">
                  <thead><tr><th>Player</th><th>Code</th><th>Role</th><th>Status</th><th>Team</th></tr></thead>
                  <tbody>${recent
                    .map(
                      (p) => `<tr>
                        <td><div class="a-person">${adminAvatar(p)}<div><b>${esc(p.name)}</b><small>${esc(p.email)}</small></div></div></td>
                        <td><span class="a-code">${esc(p.code)}</span></td>
                        <td>${esc(p.role)}</td>
                        <td>${statusBadge(p)}</td>
                        <td>${esc(p.team ? p.team.name : '—')}</td>
                      </tr>`
                    )
                    .join('')}</tbody>
                </table></div>`
              : '<div class="a-empty">No registrations yet. Share the registration link to get started.</div>'}
          </div>
        </div>

        <div>
          <div class="a-card" style="margin-bottom:18px">
            <div class="a-card__head"><h3>Website content</h3></div>
            <div class="a-card__body" style="display:grid;gap:8px">
              ${[
                ['heroSlides', 'Hero slides', '🎞'],
                ['results', 'Recent results', '🏏'],
                ['points', 'Points table rows', '📊'],
                ['performers', 'Top performers', '⭐'],
                ['sponsors', 'Sponsors', '🤝'],
                ['teams', 'Teams', '🛡'],
              ]
                .map(
                  ([key, label, icon]) => `<button type="button" class="a-row" data-goto="${key}" style="cursor:pointer;text-align:left;width:100%">
                    <div class="a-row__thumb" style="width:40px;height:40px;font-size:16px">${icon}</div>
                    <div class="a-row__main"><b>${label}</b><small>${state.data[key].length} item${state.data[key].length === 1 ? '' : 's'}</small></div>
                    <span class="a-icon-btn">→</span>
                  </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="a-card">
            <div class="a-card__head"><h3>Latest results</h3><button class="a-icon-btn" data-goto="results">→</button></div>
            <div class="a-card__body" style="display:grid;gap:10px">
              ${recentResults.length
                ? recentResults
                    .map(
                      (r) => `<div style="font-size:11.5px;padding-bottom:10px;border-bottom:1px dashed var(--line)">
                        <div style="font-weight:700;font-size:12px">${esc(r.matchNo)} · ${esc(r.teamA)} vs ${esc(r.teamB)}</div>
                        <div style="color:var(--green);font-weight:600">${esc(r.summary)}</div>
                        <div style="color:var(--muted)">${esc(r.date)}</div>
                      </div>`
                    )
                    .join('')
                : '<div class="a-empty">No results published yet.</div>'}
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function assignBox() {
    const teams = state.data.teams;
    return `<div class="a-assign">
      <h3>Add players to a team by code</h3>
      <p>Ask each player for their PCL player code, then enter one or more codes below — separate them with commas. Choose the team once and everyone is added together.</p>
      <form class="js-code-assign">
        <input name="code" type="text" placeholder="PCL-ABCD-2345, PCL-EFGH-6789" autocomplete="off" required>
        <select name="teamId" required>
          <option value="">Choose team…</option>
          ${teams.map((team) => `<option value="${esc(team.id)}">${esc(team.name)}</option>`).join('')}
        </select>
        <button class="btn btn--yellow" type="submit">Add to team</button>
      </form>
    </div>`;
  }

  function adminAvatar(player, cls = '') {
    return `<span class="avatar ${cls}">${
      player.photo ? `<img src="${esc(player.photo)}" alt="">` : esc(initials(player.name || 'P'))
    }</span>`;
  }

  function statusBadge(player) {
    const approved = player.status === 'approved';
    return `<span class="status-badge ${approved ? 'approved' : 'pending'}">${approved ? 'Selected' : 'Pending'}</span>`;
  }

  /* ------------------------------------------------------------------ */
  /* Collection views                                                    */
  /* ------------------------------------------------------------------ */

  function thumbFor(schema, item) {
    return schema.thumb ? schema.thumb(item) : '•';
  }

  function collectionView(key) {
    const schema = SCHEMAS[key];
    const items = state.data[key] || [];

    return `<div class="admin-view">
      ${pageHead(
        schema.label,
        schema.desc,
        `<button class="btn btn--yellow btn--sm" data-action="add" data-collection="${key}">+ Add ${esc(schema.singular)}</button>`
      )}
      <div class="a-card">
        <div class="a-card__body">
          ${items.length
            ? `<div class="a-list">${items
                .map(
                  (item, index) => `<div class="a-row">
                    <div class="a-row__thumb ${schema.wideThumb ? 'a-row__thumb--wide' : ''}">${thumbFor(schema, item)}</div>
                    <div class="a-row__main">
                      <b>${esc(schema.title(item))}</b>
                      <small>${esc(schema.subtitle(item))}</small>
                    </div>
                    ${schema.hasActive ? `<span class="a-flag ${item.active === false ? 'off' : 'on'}">${item.active === false ? 'Hidden' : 'Live'}</span>` : ''}
                    <div class="a-row__actions">
                      <button class="a-icon-btn" type="button" data-action="up" data-collection="${key}" data-id="${esc(item.id)}" title="Move up" ${index === 0 ? 'disabled' : ''}>↑</button>
                      <button class="a-icon-btn" type="button" data-action="down" data-collection="${key}" data-id="${esc(item.id)}" title="Move down" ${index === items.length - 1 ? 'disabled' : ''}>↓</button>
                      <button class="a-icon-btn" type="button" data-action="edit" data-collection="${key}" data-id="${esc(item.id)}" title="Edit">✎</button>
                      <button class="a-icon-btn danger" type="button" data-action="delete" data-collection="${key}" data-id="${esc(item.id)}" title="Delete">🗑</button>
                    </div>
                  </div>`
                )
                .join('')}</div>`
            : `<div class="a-empty">No ${esc(schema.label.toLowerCase())} yet. Click “Add ${esc(schema.singular)}” to create the first one.</div>`}
        </div>
      </div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* Players                                                             */
  /* ------------------------------------------------------------------ */

  function playersView() {
    const data = state.data;
    const teams = data.teams;
    const players = [...data.players].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    return `<div class="admin-view">
      ${pageHead(
        'Players & player codes',
        'Approve registrations and place players into teams. Enter the player code the player received when they registered.',
        `<a class="btn btn--outline btn--sm" href="register.html" target="_blank" rel="noopener">Open registration ↗</a>`
      )}

      ${assignBox()}

      <div class="a-card">
        <div class="a-card__head">
          <h3>All players <span class="chip chip--muted" id="playerCount" style="margin-left:6px">${players.length}</span></h3>
        </div>
        <div class="a-card__body" style="padding-bottom:0">
          <div class="a-filters">
            <div class="a-pillbar" id="playerFilters">
              <button type="button" data-filter="all" class="${state.playerFilter === 'all' ? 'is-active' : ''}">All</button>
              <button type="button" data-filter="pending" class="${state.playerFilter === 'pending' ? 'is-active' : ''}">Pending</button>
              <button type="button" data-filter="selected" class="${state.playerFilter === 'selected' ? 'is-active' : ''}">Selected</button>
            </div>
            <input class="a-search" id="playerSearch" type="search" placeholder="Search name, email, phone or code…" value="${esc(state.playerSearch)}">
          </div>
          <div class="a-bulkbar" id="bulkBar" hidden>
            <span class="a-bulkbar__count"><b id="bulkCount">0</b> selected</span>
            <select class="a-select" id="bulkTeam" aria-label="Choose a team for the selected players">
              <option value="">Choose team…</option>
              ${teams.map((team) => `<option value="${esc(team.id)}">${esc(team.name)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn--yellow btn--sm" data-action="bulk-assign">Add selected to team</button>
            <button type="button" class="btn btn--outline btn--sm" data-action="bulk-clear">Clear</button>
          </div>
        </div>
        <div class="a-table-wrap">
          <table class="a-table" id="playersTable">
            <thead>
              <tr><th class="a-check"><input type="checkbox" id="selectAllPlayers" aria-label="Select all players"></th><th>Player</th><th>Player code</th><th>Role</th><th>Phone</th><th>Status</th><th>Team</th><th></th></tr>
            </thead>
            <tbody>
              ${players.length
                ? players
                    .map(
                      (p) => `<tr data-player-row data-status="${p.status === 'approved' ? 'selected' : 'pending'}" data-search="${esc(
                        `${p.name} ${p.email} ${p.phone} ${p.code} ${p.role} ${p.team ? p.team.name : ''}`.toLowerCase()
                      )}">
                        <td class="a-check"><input type="checkbox" data-player-select value="${esc(p.id)}" aria-label="Select ${esc(p.name)}"></td>
                        <td><div class="a-person">${adminAvatar(p)}<div><b>${esc(p.name)}</b><small>${esc(p.email)}</small></div></div></td>
                        <td><button type="button" class="a-code" data-action="copy-code" data-code="${esc(p.code)}" title="Copy player code" style="border:0;cursor:pointer">${esc(p.code)}</button></td>
                        <td>${esc(p.role)}</td>
                        <td>${esc(p.phone || '—')}</td>
                        <td>${statusBadge(p)}</td>
                        <td>
                          <select class="a-select" data-player-team="${esc(p.id)}" aria-label="Assign ${esc(p.name)} to a team">
                            <option value="">Not in a team</option>
                            ${teams.map((t) => `<option value="${esc(t.id)}" ${p.teamId === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                          </select>
                        </td>
                        <td><button type="button" class="a-icon-btn danger" data-action="delete-player" data-id="${esc(p.id)}" data-name="${esc(p.name)}" title="Delete player">🗑</button></td>
                      </tr>`
                    )
                    .join('')
                : '<tr><td colspan="8" class="a-empty">No players yet. New registrations will appear here.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  function bindPlayerFilters() {
    const filters = $('#playerFilters');
    const search = $('#playerSearch');
    if (!filters) return;

    const apply = () => {
      const query = (search?.value || '').toLowerCase().trim();
      let visible = 0;
      $$('[data-player-row]').forEach((row) => {
        const matchFilter = state.playerFilter === 'all' || row.dataset.status === state.playerFilter;
        const matchQuery = !query || row.dataset.search.includes(query);
        const show = matchFilter && matchQuery;
        row.classList.toggle('hide', !show);
        if (show) visible += 1;
      });
      const count = $('#playerCount');
      if (count) count.textContent = String(visible);
    };

    filters.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-filter]');
      if (!button) return;
      state.playerFilter = button.dataset.filter;
      $$('button', filters).forEach((b) => b.classList.toggle('is-active', b === button));
      apply();
    });
    if (search) {
      search.addEventListener('input', () => {
        state.playerSearch = search.value;
        apply();
      });
    }
    apply();
  }

  function bindBulkSelect() {
    const bar = $('#bulkBar');
    if (!bar) return;
    const selectAll = $('#selectAllPlayers');
    const boxes = () => $$('[data-player-select]');
    const visibleBoxes = () =>
      boxes().filter((box) => !box.closest('[data-player-row]')?.classList.contains('hide'));

    const sync = () => {
      const count = boxes().filter((box) => box.checked).length;
      const countEl = $('#bulkCount');
      if (countEl) countEl.textContent = String(count);
      bar.hidden = count === 0;
      if (selectAll) {
        const visible = visibleBoxes();
        const checked = visible.filter((box) => box.checked).length;
        selectAll.checked = visible.length > 0 && checked === visible.length;
        selectAll.indeterminate = checked > 0 && checked < visible.length;
      }
    };

    boxes().forEach((box) => box.addEventListener('change', sync));
    if (selectAll) {
      selectAll.addEventListener('change', () => {
        visibleBoxes().forEach((box) => {
          box.checked = selectAll.checked;
        });
        sync();
      });
    }
    $('#playerFilters')?.addEventListener('click', sync);
    $('#playerSearch')?.addEventListener('input', sync);
    sync();
  }

  /* ------------------------------------------------------------------ */
  /* Settings                                                            */
  /* ------------------------------------------------------------------ */

  function settingsView() {
    const settings = state.data.settings;
    const about = settings.about || {};
    const social = settings.social || {};
    const statsText = (about.stats || []).map((s) => `${s.label} | ${s.value}`).join('\n');

    return `<div class="admin-view">
      ${pageHead('Site & about', 'League name, founder details, contact information and the about section shown on the home page.')}
      <form id="settingsForm" class="a-settings">
        <div class="a-card">
          <div class="a-card__head"><h3>League identity</h3></div>
          <div class="a-card__body">
            <div class="a-form-grid">
              <div class="field"><label>Website name</label><input name="s_siteName" type="text" value="${esc(settings.siteName || '')}" required></div>
              <div class="field"><label>Short name</label><input name="s_shortName" type="text" value="${esc(settings.shortName || '')}"></div>
              <div class="field"><label>Season label</label><input name="s_season" type="text" value="${esc(settings.season || '')}" placeholder="PCL 2026"></div>
              <div class="field"><label>Tagline</label><input name="s_tagline" type="text" value="${esc(settings.tagline || '')}"></div>
              <div class="field"><label>Founder</label><input name="s_founder" type="text" value="${esc(settings.founder || '')}"></div>
              <div class="field"><label>Founded year</label><input name="s_founded" type="text" value="${esc(settings.founded || '')}"></div>
              <div class="field full"><label>Home ground / venue</label><input name="s_venue" type="text" value="${esc(settings.venue || '')}"></div>
              <div class="field full">
                <label style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:12.5px">
                  <input type="checkbox" name="s_registrationOpen" ${settings.registrationOpen !== false ? 'checked' : ''} style="width:16px;height:16px;accent-color:#4b1d8f">
                  Player registrations are open
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="a-card">
          <div class="a-card__head"><h3>Contact & social</h3></div>
          <div class="a-card__body">
            <div class="a-form-grid">
              <div class="field"><label>Email</label><input name="s_email" type="email" value="${esc(settings.email || '')}"></div>
              <div class="field"><label>Phone</label><input name="s_phone" type="text" value="${esc(settings.phone || '')}"></div>
              <div class="field full"><label>Address</label><input name="s_address" type="text" value="${esc(settings.address || '')}"></div>
              <div class="field"><label>Instagram URL</label><input name="so_instagram" type="text" value="${esc(social.instagram || '')}"></div>
              <div class="field"><label>YouTube URL</label><input name="so_youtube" type="text" value="${esc(social.youtube || '')}"></div>
              <div class="field"><label>Facebook URL</label><input name="so_facebook" type="text" value="${esc(social.facebook || '')}"></div>
              <div class="field"><label>WhatsApp URL</label><input name="so_whatsapp" type="text" value="${esc(social.whatsapp || '')}"></div>
            </div>
          </div>
        </div>

        <div class="a-card">
          <div class="a-card__head"><h3>About section</h3></div>
          <div class="a-card__body">
            <div class="a-form-grid">
              <div class="field full"><label>About heading</label><input name="a_heading" type="text" value="${esc(about.heading || '')}"></div>
              <div class="field full">
                <label>About text</label>
                <textarea name="a_body" rows="8">${esc(about.body || '')}</textarea>
                <div class="a-help">Separate paragraphs with a blank line.</div>
              </div>
              <div class="field full">
                <label>About image</label>
                <div class="img-field" data-imgfield="a_image">
                  <div class="img-field__preview" data-preview>${about.image ? `<img src="${esc(about.image)}" alt="">` : 'No image'}</div>
                  <div class="img-field__controls">
                    <input type="text" name="a_image" value="${esc(about.image || '')}" placeholder="/uploads/… or https://…">
                    <div class="row">
                      <button class="btn btn--outline btn--sm" type="button" data-upload>Upload image</button>
                      <button class="btn btn--outline btn--sm" type="button" data-clear>Remove</button>
                    </div>
                    <input type="file" data-imgfile accept="image/png,image/jpeg,image/webp">
                  </div>
                </div>
              </div>
              <div class="field full">
                <label>League stats (one per line)</label>
                <textarea name="a_stats" rows="5" placeholder="Teams | 8">${esc(statsText)}</textarea>
                <div class="a-help">Format: <code>Label | Value</code> — one stat per line. These appear in the about section.</div>
              </div>
            </div>
          </div>
        </div>

        <div class="a-actions">
          <a class="btn btn--outline" href="index.html" target="_blank" rel="noopener">Preview website ↗</a>
          <button class="btn btn--yellow" type="submit" id="settingsSave">Save settings</button>
        </div>
      </form>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  function bindViewEvents() {
    bindPlayerFilters();
    bindBulkSelect();
    $$('.js-code-assign').forEach((form) => {
      form.addEventListener('submit', onCodeAssign);
    });

    const settingsForm = $('#settingsForm');
    if (settingsForm) settingsForm.addEventListener('submit', onSettingsSubmit);
  }

  async function onCodeAssign(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const code = String(data.get('code') || '').trim();
    const teamId = String(data.get('teamId') || '');
    if (!code || !teamId) {
      toast('Enter the player code and choose a team.', true);
      return;
    }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.classList.add('is-loading');
    button.setAttribute('aria-busy', 'true');
    try {
      const result = await api('/api/admin/assign-code', {
        method: 'POST',
        body: JSON.stringify({ code, teamId }),
      });
      toast(result.message || 'Player added to team.');
      form.reset();
      await refresh();
    } catch (err) {
      toast(err.message, true);
    } finally {
      button.disabled = false;
      button.classList.remove('is-loading');
      button.removeAttribute('aria-busy');
    }
  }

  async function onSettingsSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (name) => String(data.get(name) || '').trim();

    const stats = get('a_stats')
      .split('\n')
      .map((line) => line.split('|'))
      .filter((parts) => parts.length >= 2 && parts[0].trim())
      .map((parts) => ({ label: parts[0].trim(), value: (parts[1] || '').trim() }));

    const payload = {
      settings: {
        siteName: get('s_siteName'),
        shortName: get('s_shortName'),
        season: get('s_season'),
        tagline: get('s_tagline'),
        founder: get('s_founder'),
        founded: get('s_founded'),
        venue: get('s_venue'),
        registrationOpen: data.get('s_registrationOpen') != null,
        email: get('s_email'),
        phone: get('s_phone'),
        address: get('s_address'),
        social: {
          instagram: get('so_instagram'),
          youtube: get('so_youtube'),
          facebook: get('so_facebook'),
          whatsapp: get('so_whatsapp'),
        },
        about: {
          heading: get('a_heading'),
          body: get('a_body'),
          image: get('a_image'),
          stats,
        },
      },
    };

    const button = $('#settingsSave');
    button.disabled = true;
    button.classList.add('is-loading');
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Saving…';
    try {
      await api('/api/admin/settings', { method: 'POST', body: JSON.stringify(payload) });
      toast('Settings saved.');
      await refresh();
    } catch (err) {
      toast(err.message, true);
      button.disabled = false;
      button.classList.remove('is-loading');
      button.removeAttribute('aria-busy');
      button.textContent = 'Save settings';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Editor modal                                                        */
  /* ------------------------------------------------------------------ */

  const modal = $('#adminModal');

  function fieldHtml(field, value) {
    const name = `f_${field.key}`;
    const required = field.required ? 'required' : '';
    const full = field.full ? ' full' : '';
    const hint = field.hint ? `<div class="a-help">${esc(field.hint)}</div>` : '';

    if (field.type === 'textarea') {
      return `<div class="field${full}">
        <label>${esc(field.label)}</label>
        <textarea name="${name}" rows="4" ${required} placeholder="${esc(field.placeholder || '')}">${esc(value || '')}</textarea>
        ${hint}
      </div>`;
    }

    if (field.type === 'checkbox') {
      const checked = value === undefined ? field.default !== false : value !== false;
      return `<div class="field${full}">
        <label style="display:flex;align-items:center;gap:9px;text-transform:none;letter-spacing:0;font-size:12.5px">
          <input type="checkbox" name="${name}" ${checked ? 'checked' : ''} style="width:16px;height:16px;accent-color:#4b1d8f">
          ${esc(field.label)}
        </label>
        ${hint}
      </div>`;
    }

    if (field.type === 'select') {
      const options = field.options || [];
      const current = value || (options.includes(field.default) ? field.default : options[0]) || '';
      return `<div class="field${full}">
        <label>${esc(field.label)}</label>
        <select name="${name}" ${required}>
          ${options.map((opt) => `<option value="${esc(opt)}" ${String(current) === String(opt) ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
        </select>
        ${hint}
      </div>`;
    }

    if (field.type === 'image') {
      return `<div class="field${full}">
        <label>${esc(field.label)}</label>
        <div class="img-field" data-imgfield="${esc(field.key)}">
          <div class="img-field__preview" data-preview>${value ? `<img src="${esc(value)}" alt="">` : 'No image'}</div>
          <div class="img-field__controls">
            <input type="text" name="${name}" value="${esc(value || '')}" placeholder="/uploads/… or https://…">
            <div class="row">
              <button class="btn btn--outline btn--sm" type="button" data-upload>Upload image</button>
              <button class="btn btn--outline btn--sm" type="button" data-clear>Remove</button>
            </div>
            <input type="file" data-imgfile accept="image/png,image/jpeg,image/webp">
          </div>
        </div>
        ${hint}
      </div>`;
    }

    const type = field.type === 'color' ? 'color' : field.type === 'number' ? 'number' : field.type === 'datetime-local' ? 'datetime-local' : 'text';
    const step = field.step ? `step="${field.step}"` : '';
    const valueAttr = value == null ? '' : value;
    return `<div class="field${full}">
      <label>${esc(field.label)}</label>
      <input type="${type}" name="${name}" value="${esc(valueAttr)}" ${step} ${required} placeholder="${esc(field.placeholder || '')}" ${type === 'color' ? 'style="height:44px;padding:4px"' : ''}>
      ${hint}
    </div>`;
  }

  function openEditor(collection, id) {
    const schema = SCHEMAS[collection];
    const item = id ? state.data[collection].find((row) => row.id === id) : null;
    state.editing = { collection, id: item ? item.id : null };

    $('#adminModalTitle').textContent = `${item ? 'Edit' : 'Add'} ${schema.singular}`;
    $('#adminModalSub').textContent = schema.label;
    $('#adminModalBody').innerHTML = `<div class="a-form-grid">
      ${schema.fields
        .map((field) => fieldHtml(field, item ? item[field.key] : field.default))
        .join('')}
    </div>`;
    $('#adminSaveBtn').disabled = false;
    $('#adminSaveBtn').classList.remove('is-loading');
    $('#adminSaveBtn').removeAttribute('aria-busy');
    $('#adminSaveBtn').textContent = 'Save';
    modal.classList.add('is-open');
    document.body.classList.add('no-scroll');

    const firstInput = $('#adminModalBody input, #adminModalBody textarea, #adminModalBody select');
    if (firstInput) setTimeout(() => firstInput.focus(), 80);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    state.editing = null;
  }

  $('#adminEditorForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!state.editing) return;
    const { collection, id } = state.editing;
    const schema = SCHEMAS[collection];
    const form = event.currentTarget;
    const body = new FormData(form);
    const item = id ? { id } : {};

    for (const field of schema.fields) {
      const input = form.querySelector(`[name="f_${field.key}"]`);
      if (!input) continue;
      if (field.type === 'checkbox') item[field.key] = input.checked;
      else if (field.type === 'number') item[field.key] = Number(input.value || 0);
      else item[field.key] = input.value.trim();
    }

    const save = $('#adminSaveBtn');
    save.disabled = true;
    save.classList.add('is-loading');
    save.setAttribute('aria-busy', 'true');
    save.textContent = 'Saving…';
    try {
      await api(`/api/admin/save/${collection}`, {
        method: 'POST',
        body: JSON.stringify({ item }),
      });
      save.classList.remove('is-loading');
      save.removeAttribute('aria-busy');
      closeModal();
      toast(`${schema.singular.charAt(0).toUpperCase() + schema.singular.slice(1)} saved.`);
      await refresh();
    } catch (err) {
      toast(err.message, true);
      save.disabled = false;
      save.classList.remove('is-loading');
      save.removeAttribute('aria-busy');
      save.textContent = 'Save';
    }
  });

  /* Image pickers (editor modal + settings form) */
  document.addEventListener('click', (event) => {
    const uploadBtn = event.target.closest('[data-upload]');
    if (uploadBtn) {
      const wrap = uploadBtn.closest('.img-field');
      wrap?.querySelector('[data-imgfile]')?.click();
      return;
    }
    const clearBtn = event.target.closest('[data-clear]');
    if (clearBtn) {
      const wrap = clearBtn.closest('.img-field');
      if (!wrap) return;
      wrap.querySelector('input[type="text"]').value = '';
      wrap.querySelector('[data-preview]').innerHTML = 'No image';
    }
  });

  document.addEventListener('change', async (event) => {
    if (!event.target.matches('[data-imgfile]')) return;
    const file = event.target.files[0];
    if (!file) return;
    const wrap = event.target.closest('.img-field');
    const preview = wrap.querySelector('[data-preview]');
    try {
      preview.textContent = 'Uploading…';
      const dataUrl = await prepareImage(file);
      const result = await api('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ data: dataUrl }),
      });
      wrap.querySelector('input[type="text"]').value = result.url;
      preview.innerHTML = `<img src="${esc(result.url)}" alt="">`;
      toast('Image uploaded.');
    } catch (err) {
      preview.textContent = 'Upload failed';
      toast(err.message, true);
    }
  });

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read that file.'));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  async function prepareImage(file) {
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      throw new Error('Use a PNG, JPG or WEBP image.');
    }
    if (file.size <= 3 * 1024 * 1024) return readFileAsDataUrl(file);

    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }

  /* ------------------------------------------------------------------ */
  /* Global delegation                                                   */
  /* ------------------------------------------------------------------ */

  document.addEventListener('click', async (event) => {
    const modalClose = event.target.closest('[data-modal-close]');
    if (modalClose) {
      closeModal();
      return;
    }
    if (event.target === modal) {
      closeModal();
      return;
    }

    const navBtn = event.target.closest('#adminNav [data-view]');
    if (navBtn) {
      setView(navBtn.dataset.view);
      return;
    }

    const goto = event.target.closest('[data-goto]');
    if (goto) {
      setView(goto.dataset.goto);
      return;
    }

    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;

    const action = actionBtn.dataset.action;
    const collection = actionBtn.dataset.collection;
    const id = actionBtn.dataset.id;

    if (action === 'bulk-assign') {
      const playerIds = $$('[data-player-select]')
        .filter((box) => box.checked)
        .map((box) => box.value);
      const teamId = $('#bulkTeam')?.value || '';
      if (!playerIds.length) {
        toast('Select at least one player.', true);
        return;
      }
      if (!teamId) {
        toast('Choose a team for the selected players.', true);
        return;
      }
      actionBtn.disabled = true;
      actionBtn.classList.add('is-loading');
      actionBtn.setAttribute('aria-busy', 'true');
      try {
        const result = await api('/api/admin/players/bulk-assign', {
          method: 'POST',
          body: JSON.stringify({ playerIds, teamId }),
        });
        toast(result.message || 'Players added to team.');
        await refresh();
      } catch (err) {
        toast(err.message, true);
      } finally {
        actionBtn.disabled = false;
        actionBtn.classList.remove('is-loading');
        actionBtn.removeAttribute('aria-busy');
      }
      return;
    }
    if (action === 'bulk-clear') {
      $$('[data-player-select]').forEach((box) => {
        box.checked = false;
      });
      const selectAll = $('#selectAllPlayers');
      if (selectAll) {
        selectAll.checked = false;
        selectAll.indeterminate = false;
      }
      const bar = $('#bulkBar');
      if (bar) bar.hidden = true;
      const count = $('#bulkCount');
      if (count) count.textContent = '0';
      return;
    }

    if (action === 'add') {
      openEditor(collection);
      return;
    }
    if (action === 'edit') {
      openEditor(collection, id);
      return;
    }
    if (action === 'delete') {
      const schema = SCHEMAS[collection];
      const item = state.data[collection].find((row) => row.id === id);
      if (!item) return;
      if (!window.confirm(`Delete “${schema.title(item)}”? This cannot be undone.`)) return;
      try {
        await api(`/api/admin/delete/${collection}/${id}`, { method: 'POST', body: '{}' });
        toast('Deleted.');
        await refresh();
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }
    if (action === 'up' || action === 'down') {
      try {
        await api(`/api/admin/reorder/${collection}/${id}`, {
          method: 'POST',
          body: JSON.stringify({ direction: action }),
        });
        await refresh();
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }
    if (action === 'copy-code') {
      try {
        await navigator.clipboard.writeText(actionBtn.dataset.code || '');
        toast('Player code copied.');
      } catch {
        toast('Copy failed — select the code manually.', true);
      }
      return;
    }
    if (action === 'delete-player') {
      if (!window.confirm(`Delete player “${actionBtn.dataset.name}”? Their login and registration will be removed.`)) return;
      try {
        await api(`/api/admin/players/${id}`, { method: 'DELETE' });
        toast('Player deleted.');
        await refresh();
      } catch (err) {
        toast(err.message, true);
      }
    }
  });

  document.addEventListener('change', async (event) => {
    const select = event.target.closest('[data-player-team]');
    if (!select) return;
    try {
      select.disabled = true;
      const result = await api(`/api/admin/players/${select.dataset.playerTeam}/assign`, {
        method: 'POST',
        body: JSON.stringify({ teamId: select.value }),
      });
      toast(result.message || 'Team updated.');
      await refresh();
    } catch (err) {
      toast(err.message, true);
      select.disabled = false;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    if (event.key === 'Enter' && event.target.matches('.a-assign input')) {
      const form = event.target.closest('form');
      if (form) {
        event.preventDefault();
        form.requestSubmit();
      }
    }
  });

  /* ------------------------------------------------------------------ */
  /* Login                                                               */
  /* ------------------------------------------------------------------ */

  $('#adminLoginForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const alertBox = $('#adminLoginAlert');
    alertBox.className = 'form-alert';
    alertBox.textContent = '';
    const data = new FormData(form);
    const button = $('#adminLoginSubmit');
    button.disabled = true;
    button.classList.add('is-loading');
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Signing in…';
    try {
      await api('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ user: data.get('user'), password: data.get('password') }),
      });
      await loadData();
      form.reset();
      showApp();
      toast('Welcome back.');
    } catch (err) {
      alertBox.className = 'form-alert err';
      alertBox.textContent = err.message;
    } finally {
      button.disabled = false;
      button.classList.remove('is-loading');
      button.removeAttribute('aria-busy');
      button.textContent = 'Sign in to admin';
    }
  });

  $('#adminLogout').addEventListener('click', async () => {
    try {
      await api('/api/admin/logout', { method: 'POST', body: '{}' });
    } catch {
      /* ignore */
    }
    window.location.reload();
  });

  window.addEventListener('hashchange', () => {
    const view = location.hash.replace('#', '');
    if (view && view !== state.view && NAV.some((item) => item.view === view)) {
      state.view = view;
      renderNav();
      render();
    }
  });

  const initialView = location.hash.replace('#', '');
  if (initialView && NAV.some((item) => item.view === initialView)) state.view = initialView;
  boot();
})();
