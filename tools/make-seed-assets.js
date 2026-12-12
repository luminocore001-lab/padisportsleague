'use strict';

/**
 * Generates the starter artwork (team crests, hero posters, favicon).
 * Run with: npm run assets
 * Everything can be replaced later by uploading images in the admin panel.
 */

const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'assets', 'seed');
fs.mkdirSync(OUT, { recursive: true });

const teams = [
  { slug: 'panthers', initials: 'PP', base: '#5b1fa6', accent: '#ffd400' },
  { slug: 'royals', initials: 'PR', base: '#0b3d91', accent: '#ffd400' },
  { slug: 'strikers', initials: 'PS', base: '#d81b60', accent: '#ffffff' },
  { slug: 'titans', initials: 'PT', base: '#00796b', accent: '#ffd400' },
  { slug: 'chargers', initials: 'PC', base: '#e65100', accent: '#ffffff' },
  { slug: 'warriors', initials: 'PW', base: '#6d4c41', accent: '#d7ff3f' },
  { slug: 'blasters', initials: 'PB', base: '#c62828', accent: '#ffe082' },
  { slug: 'kings', initials: 'PK', base: '#283593', accent: '#ffd400' },
];

function crest({ initials, base, accent }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" role="img">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${base}"/>
      <stop offset="1" stop-color="#12061f"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="38%" r="65%">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <path d="M120 12 L208 42 V118 C208 170 168 206 120 226 C72 206 32 170 32 118 V42 Z" fill="url(#g)" stroke="${accent}" stroke-width="5"/>
  <path d="M120 12 L208 42 V118 C208 170 168 206 120 226 C72 206 32 170 32 118 V42 Z" fill="url(#glow)"/>
  <path d="M120 27 L195 53 V116 C195 161 160 194 120 212 C80 194 45 161 45 116 V53 Z" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="2"/>
  <circle cx="120" cy="112" r="52" fill="${accent}" opacity="0.16"/>
  <circle cx="120" cy="112" r="46" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.9"/>
  <text x="120" y="130" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="44" font-weight="900" fill="${accent}">${initials}</text>
  <text x="120" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" letter-spacing="5" fill="#ffffff" opacity="0.9">PCL</text>
  <path d="M78 192 h84" stroke="${accent}" stroke-width="2" opacity="0.5"/>
  <text x="120" y="206" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" letter-spacing="2" fill="#ffffff" opacity="0.55">PADI CRICKET LEAGUE</text>
</svg>`;
}

for (const t of teams) {
  fs.writeFileSync(path.join(OUT, `${t.slug}.svg`), crest(t));
}

const heroes = [
  { slug: 'hero-1', accent: '#ffd400', tone: '#4b1d8f' },
  { slug: 'hero-2', accent: '#ff3d9a', tone: '#3a0f6e' },
  { slug: 'hero-3', accent: '#3ce0c4', tone: '#2a0b52' },
];

function hero({ accent, tone }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1b0733"/>
      <stop offset="0.45" stop-color="#33105f"/>
      <stop offset="1" stop-color="${tone}"/>
    </linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="halo" cx="72%" cy="42%" r="45%">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.35"/>
      <stop offset="0.6" stop-color="${accent}" stop-opacity="0.04"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="#ffffff" opacity="0.10"/>
    </pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#bg)"/>
  <rect width="1600" height="900" fill="url(#dots)"/>
  <rect width="1600" height="900" fill="url(#halo)"/>

  <g opacity="0.5">
    <polygon points="1030,0 1250,0 900,900 690,900" fill="url(#beam)"/>
    <polygon points="1390,0 1480,0 1210,900 1080,900" fill="url(#beam)" opacity="0.7"/>
  </g>

  <g fill="none" stroke="#ffffff" opacity="0.12">
    <circle cx="1230" cy="470" r="290" stroke-width="2"/>
    <circle cx="1230" cy="470" r="360" stroke-width="1.5"/>
    <circle cx="1230" cy="470" r="430" stroke-width="1"/>
    <path d="M700 900 C 900 620 1180 560 1600 610" stroke-width="2"/>
  </g>

  <g opacity="0.8">
    <circle cx="1230" cy="455" r="120" fill="#8f1d2c"/>
    <circle cx="1230" cy="455" r="120" fill="none" stroke="#ffd8c9" stroke-opacity="0.35" stroke-width="3"/>
    <path d="M1160 365 C 1215 430 1245 480 1300 545" fill="none" stroke="#ffe6d8" stroke-opacity="0.65" stroke-width="4"/>
    <path d="M1300 365 C 1245 430 1215 480 1160 545" fill="none" stroke="#ffe6d8" stroke-opacity="0.35" stroke-width="3"/>
  </g>

  <g font-family="Arial Black, Arial, sans-serif" fill="${accent}" opacity="0.10">
    <text x="1010" y="795" font-size="420" letter-spacing="-18">PCL</text>
  </g>

  <g opacity="0.16" fill="none" stroke="${accent}" stroke-width="3">
    <path d="M60 760 h240"/>
    <path d="M1260 190 l40 -40 M1310 240 l40 -40 M1260 240 l40 40 M1310 190 l40 40"/>
  </g>
  <rect x="0" y="0" width="1600" height="900" fill="none"/>
</svg>`;
}

for (const h of heroes) {
  fs.writeFileSync(path.join(OUT, `${h.slug}.svg`), hero(h));
}

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#2a0b52"/>
  <circle cx="32" cy="32" r="21" fill="none" stroke="#ffd400" stroke-width="3"/>
  <path d="M32 12 v40 M12 32 h40" stroke="#ffd400" stroke-width="1.5" opacity="0.4"/>
  <text x="32" y="40" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="19" fill="#ffd400">PCL</text>
</svg>`;
fs.writeFileSync(path.join(OUT, 'favicon.svg'), favicon);

console.log(`Seed artwork written to public/assets/seed (${teams.length} crests, ${heroes.length} hero posters).`);
