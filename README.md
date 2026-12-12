# Padi Cricket League — official website

A complete, ready-to-run cricket league website for **Padi Cricket League**, founded by **Manikandan**.
It includes the public website, a full admin panel, and a player registration / login portal with
player codes and team selection.

Built with a zero-dependency Node.js server and a custom purple-and-gold cricket theme inspired by
the reference design.

---

## 1. Quick start

Requirements: **Node.js 18 or newer** (nothing else to install).

```powershell
cd "D:\padi cricket league"
npm start
```

Then open:

| Page | URL |
| --- | --- |
| Website | http://localhost:3000 |
| Admin panel | http://localhost:3000/admin |
| Player registration | http://localhost:3000/register.html |
| Player login | http://localhost:3000/login.html |

The first start creates `data/db.json` with demo content (8 teams, results, points table, sponsors,
players and hero slides). All of it can be edited or deleted from the admin panel.

### Default admin login

```
Username: manikandan
Password: padi2026
```

Change these before putting the site online:

```powershell
$env:ADMIN_USER = "your-admin-name"
$env:ADMIN_PASS = "a-strong-password"
npm start
```

### Demo player login

```
Email:    demo@gmail.com
Password: player123
```

Demo player codes for trying the admin "assign by code" flow:

- `PCL-DEMO-2026` — Demo Player (already in Padi Panthers)
- `PCL-DEMO-2027` — Sanjay R (already in Padi Royals)
- `PCL-DEMO-2028` — Praveen K (waiting for a team)

Delete the demo players from **Admin → Players & codes** before launch if you do not want them.

---

## 2. What the website includes

### Public site

- **Auto-sliding top banner strip** — announcement/promo messages with optional image, text and link.
- **Hero banner slider** — auto-rotating slides with image, headline, supporting text and CTA.
- **Recent results** — score cards with both team crests, scores, result line, venue, date and player
  of the match.
- **Points table** — auto-sorted by points then net run rate, with recent form (W/L) pills.
- **Top performers** — fully editable stat cards (most runs, most wickets, etc.).
- **Sponsor / partner logos** — grouped by tier, image or wordmark.
- **About us** — league story, founder signature and editable stats.
- **Next match** — fixture card with a live countdown.
- **Matches page** — upcoming fixtures, full completed-match history and player-of-the-match details.
- **Teams page** — all teams with crests, captains and a squad pop-up. The pop-up shows each player's
  profile, plus that team's upcoming and completed matches.
- **Bat-and-ball loader** — a looping minimalist animation while pages load, with skeleton placeholders.
- **Button sound effects** — soft synthesised clicks with a sound on/off toggle (saved per browser).

Every item above is driven by the admin panel — no code changes needed to update the site.

### Player portal

1. Player clicks **Register**.
2. Creates an account with a **Gmail address**, password, phone and playing profile.
3. Uploads a **profile photo**, chooses a role (Batter / Bowler / All-Rounder / Wicket-Keeper) and
   batting/bowling style.
4. On registration, the server generates a unique **player code** (for example `PCL-8H4K-Q2ND`).
5. The player logs in to a dashboard showing the code, profile and team status.
6. The **league admin** enters that code in the admin panel and selects a team. Only after this does
   the player become part of a squad.

Players cannot select their own team — only the admin can, using the player code.

### Admin panel

- Dashboard with league totals, pending players, quick actions and recent registrations.
- Hero slider management (add / edit / delete / reorder / show-hide).
- Top banner strip management (text, link, optional image).
- Recent results management.
- Points table management.
- Top performers management.
- Sponsors management.
- Match fixtures and history management.
- Teams management (create, edit, delete, crest upload, captain, colour).
- Players & codes: search, filter, copy code, approve/assign by code, multi-select bulk team assignment,
  quick team dropdown, delete.
- Site & about settings: name, season, founder, contact, social links, about text, stats and image.

All images are uploaded through the panel and stored in `public/uploads/`.

---

## 3. How to use the admin panel

1. Open `/admin` and sign in.
2. Use the left menu to choose a section.
3. Click **+ Add …** to create an item, or **✎** to edit one.
4. Use **↑ ↓** to reorder, **🗑** to delete.
5. Images: click **Upload image** in any image field. PNG / JPG / WEBP, up to 3 MB
   (larger images are automatically resized in the browser).
6. Changes are live on the public site immediately — refresh the page.

### Adding a player to a team (the core flow)

1. Ask the player for their **player code** from their dashboard.
2. Go to **Admin → Players & codes**.
3. In **“Add players to a team by code”**, type one or more codes separated by commas, choose the
   team and click **Add to team**. Everyone in the list joins that team together.
4. The players are marked **Selected**, appear in the team squad on the public Teams page, and see
   the team on their dashboard.

You can also tick several players in the table and use **Add selected to team** for bulk assignment,
or change/remove a player's team with the dropdown in the players table. A team can hold any number of
players.

### Running a season

- Before the season: update the season label, teams and captains in **Site & about** / **Teams**.
- Every match: publish a **Recent result** and update **Points table** / **Top performers**.
- Add the next fixture under **Matches** (status `upcoming`). The earliest upcoming match is shown as
  the “Next match” on the home page.
- At selection time: approve players by code.

---

## 4. Project structure

```
padi-cricket-league/
├── server.js                  Zero-dependency web server + JSON API + auth
├── seed.js                    Starter content (teams, results, copy, sponsors…)
├── package.json
├── data/
│   └── db.json                Saved website data (created on first run)
├── public/
│   ├── index.html             Home
│   ├── matches.html           Matches & results
│   ├── teams.html             Teams + squads
│   ├── register.html          Player registration
│   ├── login.html             Player login
│   ├── player.html            Player dashboard
│   ├── admin.html             Admin panel
│   ├── assets/
│   │   ├── site.css           Public theme
│   │   ├── app.js             Public site behaviour
│   │   ├── admin.css          Admin panel theme
│   │   ├── admin.js           Admin panel behaviour
│   │   └── seed/              Starter crests, hero images, favicon
│   └── uploads/               Images uploaded from the admin panel
├── tools/make-seed-assets.js  Regenerates the starter artwork
├── README.md
└── WEBSITE-SCRIPT.md          Page-by-page website script and copy guide
```

---

## 5. Data, backups and images

- All content lives in **`data/db.json`**. Copy this file to back up the website.
- Player passwords are stored as salted `scrypt` hashes — never as plain text.
- Uploaded images live in **`public/uploads/`**. Back that folder up together with `db.json`.
- To reset the demo content: stop the server, delete `data/db.json`, and start again.
- The admin session and player sessions are stored in memory, so restarting the server logs everyone
  out. Website content is unaffected.

---

## 6. Going live

1. Pick a Node.js host (Render, Railway, Fly.io, a VPS, or any cPanel with Node support).
2. Upload the project and run `npm start` (or `node server.js`).
3. Set `ADMIN_USER` and `ADMIN_PASS` environment variables to strong values.
4. Serve it behind HTTPS (use the host's TLS or a reverse proxy such as Nginx/Caddy).
5. Make sure `data/` and `public/uploads/` are on **persistent storage** — otherwise content and
   images disappear on redeploy.
6. Change the demo email/phone/social links in **Site & about**.
7. Optionally point a domain such as `padicricketleague.com` at the server.

> The built-in server is intentionally simple and dependency-free. It is suitable for a community
> league site. If you need multiple admins, a database, or CDN image handling later, the JSON API is
> small and easy to migrate to Express/Postgres.

---

## 7. Troubleshooting

| Problem | Fix |
| --- | --- |
| Port 3000 already in use | `$env:PORT=4000; npm start` |
| “Could not load league data” | Make sure `node server.js` is running and no firewall blocks port 3000. |
| Registration rejects the email | Player accounts require a Gmail address (`name@gmail.com`). |
| Photo upload fails | Use PNG/JPG/WEBP under 3 MB. |
| Forgot admin password | Restart with a new `ADMIN_PASS` environment variable. |
| Reset everything | Stop the server, delete `data/db.json` and `public/uploads/*`, start again. |

---

## 8. Theme

| Token | Value | Use |
| --- | --- | --- |
| Deep plum | `#230a43` | Header, footer, dark panels |
| League purple | `#4b1d8f` | Gradients, primary accents |
| Trophy gold | `#ffd400` | CTAs, highlights, active nav |
| Match pink | `#ff2d8d` | Eyebrows, live indicators |
| Cream | `#f6f1fb` | Page background |
| Display font | Bebas Neue | Headlines |
| Body font | Poppins | Body copy |

Fonts load from Google Fonts; the site falls back gracefully to system fonts when offline.

---

© Padi Cricket League. Founded by Manikandan.
