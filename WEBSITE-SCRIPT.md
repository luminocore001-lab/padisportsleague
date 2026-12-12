# Padi Cricket League — Website Script

The complete page-by-page script for the Padi Cricket League website: every headline, section,
button and message, plus the flow a player and an admin follow. Use this document as the single
source of truth for copy when updating content in the admin panel.

Brand: **PADI CRICKET LEAGUE (PCL)** · Founder: **MANIKANDAN** · Season: **PCL 2026**
Voice: proud, local, energetic. Short sentences. Cricket words, not corporate words. Always
“Padi”, never “the city”. The league belongs to the players and the street.

---

## 1. Global elements (every page)

### 1.1 Top banner strip (slides automatically)

Editable in **Admin → Banner strip**. Each banner has text, an optional link label, a link URL and
an optional image. Only active banners are shown.

Banner 1 (live copy):

> **PCL 2026 player registrations are open — create your profile and get your player code.**
> `REGISTER NOW →`

Banner 2 (live copy):

> **Match 32 highlights: Padi Panthers defend 182 in a last-over final.**
> `WATCH →`

Suggested extra banners for the season:

- “Selection day is coming. Carry your player code to the ground.” `HOW IT WORKS →`
- “Match 33: Panthers vs Royals, Sunday 4:00 PM. Free entry.” `MATCH CENTRE →`

### 1.2 Header

Left: PCL crest + wordmark — **PADI / CRICKET LEAGUE** with the season chip **PCL 2026**.

Navigation: **HOME · MATCHES · TEAMS · POINTS TABLE · ABOUT · REGISTER**
Right: **PLAYER PORTAL** (shows the player's photo/initials and links to their dashboard after login).

Mobile: the navigation collapses into a menu button, with Register included in the menu.

### 1.3 Footer

- Crest and **PADI CRICKET LEAGUE**
- Tagline: “Where Padi plays cricket.”
- Column: **LEAGUE** — Home, Matches, Teams, Points table
- Column: **PLAYERS** — Register, Player portal, Rules & eligibility, Contact
- Column: **FOLLOW** — Instagram, YouTube, Facebook, WhatsApp
- Contact line: Padi Ground, Chennai · hello@padicricketleague.com · +91 90000 00000
- Signature: **© Padi Cricket League. Founded by MANIKANDAN.**
- Small print: “Built for the players of Padi.”

---

## 2. Home page

Section order on the page (top to bottom):

1. Hero slider
2. Recent results
3. Points table
4. Top performers
5. Sponsors
6. About us
7. Next match

### 2.1 Hero slider (3 slides, auto-rotating)

Each slide has an eyebrow, headline, supporting paragraph, meta line and one button. Managed in
**Admin → Hero slider** (add, edit, reorder, hide, delete).

**Slide 1 — Champions**

- Eyebrow: `MATCH 32 · FINAL · PADI GROUND`
- Headline: **Panthers crowned PCL 2026 champions**
- Body: “A last-over thriller under the lights. Arun Kumar's 78 set it up, Vignesh R defended nine
  off the last over and Padi Panthers lifted the trophy.”
- Meta: `Final · Padi Ground, Chennai`
- Button: **VIEW MATCH CENTRE →** → Matches page

**Slide 2 — Registration**

- Eyebrow: `SEASON 2026 · REGISTRATIONS OPEN`
- Headline: **Your street. Your team. Your league.**
- Body: “Create a player profile with your photo and playing role, get a unique player code, and
  let the league admin pick you on selection day.”
- Meta: `Open to players from Padi and nearby areas`
- Button: **REGISTER AS A PLAYER →** → Register page

**Slide 3 — Next fixture**

- Eyebrow: `NEXT UP · SUNDAY, 4:00 PM`
- Headline: **Panthers vs Royals, under the lights**
- Body: “The league leaders meet the defending champions at Padi Ground. Gates open at 3:00 PM —
  entry is free for everyone.”
- Meta: `Padi Ground · Free entry`
- Button: **MATCH PREVIEW →** → Matches page

### 2.2 Recent results

- Eyebrow: `LATEST FROM THE GROUND`
- Heading: **Recent results**
- Intro line: “Final scores, player of the match and the margins that decided the game.”
- Link: **ALL MATCHES →**

Each result card shows both team crests and names, both scores with overs, the result line, the
venue and date, and the player of the match with their figures.

Result 1: **Padi Panthers 182/6** beat **Padi Royals 176/8** — “Padi Panthers won by 6 runs”,
Final, 06 Dec 2026, Player of the match **Arun Kumar — 78 (46)**.

Result 2: **Padi Royals 156/5** beat **Padi Strikers 152/9** — “Padi Royals won by 5 wickets”,
Qualifier 2, 02 Dec 2026, Player of the match **Karthik S — 64* (41)**.

Result 3: **Padi Panthers 168/7** beat **Padi Titans 164/8** — “Padi Panthers won by 4 runs”,
Qualifier 1, 29 Nov 2026, Player of the match **Vignesh R — 4/22**.

### 2.3 Points table

- Eyebrow: `SEASON STANDINGS`
- Heading: **Points table**
- Intro: “Two points for a win, one for a no result. The top four teams qualify for the playoffs.”

Columns: # · Team · M · W · L · NR · NRR · For · Against · Pts · Form.
Rows are sorted by points, then net run rate. Form is shown as W/L pills for the last five games.

Current table: Panthers 10, Royals 10, Strikers 8, Titans 8, Chargers 8, Warriors 6, Blasters 4,
Kings 2. All eight teams have played 7 matches.

### 2.4 Top performers

- Eyebrow: `SEASON LEADERS`
- Heading: **Top performers**
- Intro: “The names lighting up PCL 2026.”

Cards (editable in **Admin → Top performers**):

| Category | Player | Team | Value | Note |
| --- | --- | --- | --- | --- |
| Most Runs | Arun Kumar | Padi Panthers | 428 | 9 innings · Strike rate 148.2 |
| Most Wickets | Vignesh R | Padi Panthers | 21 | 9 matches · Best 4/22 |
| Highest Score | Karthik S | Padi Royals | 118* | vs Padi Kings · 54 balls |
| Best Economy | Manoj P | Padi Titans | 5.42 | 24 overs · 9 wickets |

### 2.5 Sponsors

- Eyebrow: `BACKING THE LEAGUE`
- Heading: **Our partners**
- Intro: “The businesses that make Sunday cricket possible.”

Tiers: **Title partner** (Padi Motors), **Powered by** (Sri Balaji Textiles, Kaveri Hospitals),
**Associate partners** (Chennai Coffee Co., Metro Fitness, Zyro Sports, GreenLeaf Organics,
Anna Nagar Opticals). Logos are uploaded in **Admin → Sponsors**; a wordmark is shown when no
image is set.

### 2.6 About us

- Eyebrow: `ABOUT THE LEAGUE`
- Heading: **Built in Padi. Played for pride.**
- Body: “The Padi Cricket League started in 2019 with four teams, one ground and a simple idea —
  give the neighbourhood the kind of cricket it deserves.

  Seven seasons later, PCL is eight teams, 140+ registered players and a packed calendar of
  day-night matches at Padi Ground. Every Sunday the boundary ropes go up, the scoreboard goes live
  and the street turns up to watch.

  The league is built by players, for players. Registrations are open to anyone from Padi and the
  surrounding neighbourhoods — create a player profile, get your player code and wait for the team
  selection day.”
- Stats: Teams **8** · Registered players **140+** · Seasons **7** · Matches played **96**
- Founder signature: **MANIKANDAN**, Founder, Padi Cricket League

### 2.7 Next match

- Eyebrow: `MARK YOUR CALENDAR`
- Heading: **Match 33 — Panthers vs Royals**
- Details: Sunday 20 Dec 2026, 4:00 PM, Padi Ground, Chennai. “Gates open 3:00 PM · Free entry.”
- Countdown: Days / Hrs / Min / Sec
- Button: **MATCH PREVIEW →**
- Footer note: “Match starts at 4:00 PM IST”

The “next match” is the earliest match in **Admin → Matches** with status **upcoming**.

---

## 3. Matches page

Page intro:

- Eyebrow: `PCL 2026 · MATCH CENTRE`
- Heading: **Every ball. Every result.**
- Intro: “Fixtures, scores and player-of-the-match performances from Padi Ground.”

### 3.1 Upcoming tab

- Featured next match card: crests, “Match 33”, Sunday 20 Dec 2026 · 4:00 PM, Padi Ground, Chennai,
  countdown, **MATCH PREVIEW** and **DIRECTIONS** actions.
- Fixture list for all other upcoming games: match number, teams, date/time, venue, status pill.
- Empty state: “No more fixtures scheduled. Follow the league for the next announcement.”

### 3.2 Results tab

- Completed matches, newest first: match number, stage, both teams and scores, result line,
  venue/date, player of the match with figures.
- History currently starts with Match 32 (Final) and runs back through Match 27.
- Empty state: “No completed matches yet. The season is just getting started.”

Both tabs are fed by **Admin → Matches**. Set status to `upcoming` or `completed`; completed
matches need a result line.

---

## 4. Teams page

Page intro:

- Eyebrow: `THE EIGHT`
- Heading: **Eight teams. One ground.**
- Intro: “Every side in PCL 2026, from the defending champions to the new generation.”

Each team card shows crest, team name, “Padi · Captain: [name]”, founding year and a **SQUAD & MATCHES**
button. The pop-up shows the captain, team story, squad list (photo, name, role) and the team's upcoming
and completed matches. Selecting a player opens their profile with batting and bowling style. A
**REGISTER AS A PLAYER →** link closes the panel.

The eight teams:

1. **Padi Panthers** — Captain Arun Kumar, founded 2019. “The most followed side in PCL — back-to-back finalists with the strongest top order in the league.”
2. **Padi Royals** — Captain Karthik S, founded 2019. “Defending champions. Built around patient batting and a spin attack that strangles the middle overs.”
3. **Padi Strikers** — Captain Dinesh M, founded 2020. “The big-hitting entertainers of PCL. No total is safe when the Strikers top order gets going.”
4. **Padi Titans** — Captain Manoj P, founded 2020. “Disciplined, relentless and always in the playoffs. Titans win the moments that matter.”
5. **Padi Chargers** — Captain Sathish V, founded 2021. “A young side that runs hard between the wickets and never gives up a chase.”
6. **Padi Warriors** — Captain Balaji K, founded 2021. “The most experienced dressing room in the league, full of old-school Padi cricket.”
7. **Padi Blasters** — Captain Naveen T, founded 2022. “Explosive, unpredictable and never boring. The Blasters are everyone's second favourite team.”
8. **Padi Kings** — Captain Ramesh N, founded 2023. “A proud neighbourhood side rebuilding around a new generation of Padi cricketers.”

Empty squad state: “No players selected yet. The admin adds players by their player code.”

Teams, crests, captains, colours and stories are managed in **Admin → Teams**.

---

## 5. Player registration page

Page intro:

- Eyebrow: `PLAYER REGISTRATION · PCL 2026`
- Heading: **Your league is calling.**
- Body: “Eight teams, one ground, and a selection day that changes everything. Put your name in the
  hat.”
- Checklist: “Create your profile in two minutes · Get a unique player code · Only the league admin
  can add you to a team.”

### 5.1 Form fields

- **Full name** — as it should appear on the scorecard
- **Phone / WhatsApp** — optional; used for selection-day updates
- **Gmail address** — the login for the player portal (Gmail required)
- **Password** — minimum 8 characters
- **Profile photo** — portrait, PNG/JPG/WEBP up to 3 MB; compressed in the browser before upload
- **Playing role** — Batter · Bowler · All-Rounder · Wicket-Keeper
- **Batting style** — Right-hand bat · Left-hand bat
- **Bowling style** — Right-arm fast · Right-arm medium · Right-arm off-spin · Right-arm leg-spin ·
  Left-arm medium · Left-arm spin · Does not bowl
- Button: **CREATE MY PLAYER ACCOUNT**

Helper copy under the form: “Already registered? **Log in to your dashboard**.” and “By registering
you agree to play by the league's code of conduct.”

### 5.2 Validation messages

- “Please enter your full name.”
- “Please use a Gmail address. The league uses Gmail for player accounts.”
- “Password must be at least 8 characters.”
- “Please upload a profile photo — team selectors use it to identify players.”
- “Choose a valid playing role.”
- Server: “An account already exists with this Gmail. Please log in.”

### 5.3 Success screen

- Kicker: `REGISTRATION COMPLETE`
- Heading: **Welcome to PCL, [first name]**
- Copy: “Your player profile is created and waiting for team selection. This is your unique player
  code — share it with the league admin only.”
- Player code box (example `PCL-8H4K-Q2ND`) with **COPY**
- Note: “Keep this code safe. The admin enters it in the admin panel to add you to a team. You can
  always find it again in your dashboard.”
- Button: **GO TO MY DASHBOARD →**
- Footer: “Access your profile anytime with **[gmail]**.”

### 5.4 Registration closed state

When **Admin → Site & about → Registrations open** is unchecked:

- Kicker: `REGISTRATIONS CLOSED`
- Heading: **Registrations are closed for this season**
- Body: “Player registrations for PCL 2026 are currently closed. Follow the league for the next
  registration window.”
- Button: **FOLLOW THE SEASON →** and a login link for returning players.

---

## 6. Player login page

Page intro:

- Eyebrow: `PLAYER PORTAL`
- Heading: **Welcome back to Padi.**
- Body: “Your player code, your team and your season — all in one place. Log in with the Gmail you
  registered with.”
- Bullets: “Find your unique player code · See which team picked you · Check the next fixture and
  league updates.”

Form: **Gmail address**, **Password**, **SIGN IN**, plus “Forgot your password? Contact the league
office at hello@padicricketleague.com.”

Footer link: “New to the league? **Create your player profile**.”

Error: “Wrong email or password.”

---

## 7. Player dashboard

- Hero: photo/initials, role chip, **name**, Gmail and “Joined Mon YYYY”, status badge and
  **LOG OUT**.
- Status badge: `AWAITING TEAM SELECTION` before selection, `SELECTED · [TEAM]` after.
- **Your player code** panel with **COPY** and helper: “Give this code to the league admin at team
  selection. Do not share it publicly — it is how the admin adds you to a squad.”
- **Team** panel before selection: “Your profile is in the selection pool. The league admin will
  enter your player code to add you to a team. You'll see the team here as soon as you're picked.”
- Team panel after selection: crest, team name, “You have been picked for [season].”
- **Playing profile**: role, batting, bowling, phone, status.
- **League snapshot**: teams, selected players.
- **Next fixture**: teams, date/time, venue, **SEE ALL MATCHES →**.
- **Need help?** league email, phone and founder.
- Account action: **LOG OUT** (returns to the home page).

Profile editing is intentionally limited to the league office so the admin can verify details.

---

## 8. Admin panel

Route: `/admin` (server alias) or `/admin.html`. Login with the credentials in `README.md`.

### 8.1 Login screen

- Kicker: `PCL CONTROL ROOM`
- Heading: **Run the league. Own the story.**
- Body: “Update the hero slider, publish results, manage the points table and pick players into
  teams — all from one place.”
- Form: **Username**, **Password**, **SIGN IN TO ADMIN**
- Note: “First time here? The default admin login is in README.md.”

### 8.2 Dashboard

KPI cards: **Teams** (8), **Registered players** (3 in the demo), **Awaiting team selection** (1),
**Matches scheduled** (7). Plus quick actions and a recent registrations list.

Sections in the left menu:

1. **Dashboard**
2. **Hero slider** — add/edit/delete/reorder slides, hide with the Active toggle, upload image
3. **Banner strip** — add/edit/delete/reorder banners, optional promo image
4. **Recent results** — scorecards, result lines, player of the match
5. **Points table** — team, played, won, lost, NR, NRR, for/against, points, form
6. **Top performers** — category, player, team, value, note, photo
7. **Sponsors** — name, tier, logo, link
8. **Matches** — match number, teams, date/time, venue, upcoming/completed, result, player of the match
9. **Teams** — name, short name, city, captain, colour, crest, description, founded
10. **Players & codes** — search, filter, approve/assign by code, change team, delete
11. **Site & about** — site name, tagline, season, founder, contact, social links, about copy,
    stats, about image, “Registrations open” toggle

### 8.3 The player selection flow (the core script)

1. Player registers and receives a code such as `PCL-7EHC-CRCT`.
2. Player shares the code with the league office.
3. Admin opens **Players & codes**.
4. In the **“Add players to a team by code”** card, the admin types one or more codes separated by
   commas and chooses a team.
5. Admin clicks **ADD TO TEAM**.
6. Confirmation toast: “**N players** added to **[Team name]**.” Codes that were not found are listed
   in the same message.
7. Player status changes to **Selected**, appears in the public squad, and sees the team on their
   dashboard.
8. To move a player later, use the team dropdown in the players table, or tick multiple players and
   use **ADD SELECTED TO TEAM**. To remove them, choose “No team / pending”.

### 8.4 Admin microcopy

- Toasts: “Hero slide saved.” · “Banner saved.” · “Result saved.” · “Team saved.” ·
  “Player added to Padi Titans.” · “Settings saved.” · “Deleted.” · “Order updated.”
- Delete confirmation: “Delete this item? This cannot be undone.”
- Empty table: “Nothing here yet. Click Add to create the first item.”
- Validation: “Please fill in the required fields.”
- Upload: “Uploading…” / “Image uploaded.” / “Upload failed. Try a smaller PNG or JPG.”

---

## 9. Launch content checklist

1. **Site & about** — real phone, email, address, social links; season label; founder name.
2. **Banners** — registration message, match-day message, sponsor message.
3. **Hero slider** — three strong images and headlines (champions, registration, next match).
4. **Teams** — confirm eight teams, captains and uploaded crests.
5. **Matches** — add the next fixture as `upcoming`; move completed games to `completed` with results.
6. **Results / Points / Performers** — update after every match day.
7. **Sponsors** — upload partner logos and links.
8. **Players** — delete demo players, then approve real players by code on selection day.
9. **Registrations** — switch off when the window closes.

---

## 10. Bonus: 45-second promo reel script

| Time | Visual | Voice-over / on-screen text |
| --- | --- | --- |
| 0–4s | Floodlights snap on, dust rises over Padi Ground | “Every Sunday, Padi wakes up to cricket.” |
| 4–10s | Quick cuts: bat swing, ball hitting stumps, crowd roar | “Eight teams. One ground. Seven seasons of pride.” |
| 10–18s | Player registers on a phone, photo uploads, code appears | “Create your profile. Get your player code. Wait for your name.” |
| 18–26s | Admin types the code, selects a team, player smiles | “Only the league picks the team. That's the Padi way.” |
| 26–34s | Scoreboard, points table, trophy lift | “Panthers. Royals. Strikers. Titans. Chargers. Warriors. Blasters. Kings.” |
| 34–41s | Founder Manikandan with the trophy | “Built in Padi. Played for pride.” |
| 41–45s | Logo + URL | **PADI CRICKET LEAGUE** — Register now. |

---

© Padi Cricket League. Founded by MANIKANDAN.
