// Level themes. Each scene is an SVG string drawn on a 1600x900 canvas that is
// cropped to fill any screen (preserveAspectRatio slice), so the same artwork
// serves as the full-screen background and the small preview on the level card.
window.CM_LEVELS = (() => {
  'use strict';

  // Seeded random numbers so a scene looks the same every time it is drawn.
  const rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const f = (n) => n.toFixed(1);
  const wrap = (defs, body) =>
    `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;

  // ---- Classic: the original dark look -----------------------------------
  function classic() {
    return wrap(
      `<radialGradient id="cl-g" cx="50%" cy="45%" r="65%">
         <stop offset="0" stop-color="#1a1e2b"/><stop offset="1" stop-color="#0f1117"/>
       </radialGradient>`,
      `<rect width="1600" height="900" fill="url(#cl-g)"/>`);
  }

  // ---- Forest: misty pine forest at dusk with fireflies -------------------
  function pine(x, base, h) {
    const w = h * 0.42;
    // trunk drawn clockwise like the tiers, so overlaps fill instead of cutting holes
    let d = `M${f(x - w * 0.05)} ${f(base)} v${f(-h * 0.2)} h${f(w * 0.1)} v${f(h * 0.2)} Z`;
    for (let t = 0; t < 4; t++) {
      const top = base - h + t * h * 0.2;
      const bottom = top + h * 0.36;
      const hw = w * (0.22 + t * 0.12);
      d += ` M${f(x)} ${f(top)} L${f(x + hw)} ${f(bottom)} L${f(x - hw)} ${f(bottom)} Z`;
    }
    return d;
  }
  function treeLayer(r, base, minH, maxH, count, fill) {
    let d = '';
    for (let i = 0; i < count; i++) {
      const x = (i + r() * 0.8) * (1700 / count) - 50;
      d += pine(x, base + r() * 30, minH + r() * (maxH - minH));
    }
    return `<path d="${d}" fill="${fill}"/>`;
  }
  function forest() {
    const r = rng(7);
    const mist = (y, h) => `<rect y="${y}" width="1600" height="${h}" fill="url(#fo-mist)"/>`;
    let flies = '';
    for (let i = 0; i < 34; i++) {
      const x = r() * 1600, y = 430 + r() * 440, s = 7 + r() * 10;
      flies += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="url(#fo-fly)"/><circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="#fff6c2"/>`;
    }
    let ridge = 'M0 560';
    for (let x = 0; x <= 1600; x += 80) ridge += ` L${x} ${f(470 + Math.sin(x / 170) * 40 + r() * 35)}`;
    ridge += ' L1600 900 L0 900 Z';
    return wrap(
      `<linearGradient id="fo-sky" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#0b1f1c"/><stop offset=".45" stop-color="#1d4a3c"/>
         <stop offset=".75" stop-color="#5f9a6e"/><stop offset="1" stop-color="#a8c98a"/>
       </linearGradient>
       <linearGradient id="fo-mist" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#e8f5e0" stop-opacity="0"/>
         <stop offset=".5" stop-color="#e8f5e0" stop-opacity=".16"/>
         <stop offset="1" stop-color="#e8f5e0" stop-opacity="0"/>
       </linearGradient>
       <radialGradient id="fo-moon"><stop offset="0" stop-color="#f3f0cf" stop-opacity=".55"/><stop offset="1" stop-color="#f3f0cf" stop-opacity="0"/></radialGradient>
       <radialGradient id="fo-fly"><stop offset="0" stop-color="#ffe98a" stop-opacity=".85"/><stop offset="1" stop-color="#ffe98a" stop-opacity="0"/></radialGradient>`,
      `<rect width="1600" height="900" fill="url(#fo-sky)"/>
       <circle cx="1240" cy="170" r="170" fill="url(#fo-moon)"/>
       <circle cx="1240" cy="170" r="52" fill="#f3f0cf"/>
       <path d="${ridge}" fill="#3f7458" opacity=".7"/>
       ${treeLayer(r, 640, 150, 260, 30, '#2a5a44')}
       ${mist(520, 180)}
       ${treeLayer(r, 740, 230, 360, 20, '#183d2e')}
       ${mist(620, 200)}
       ${treeLayer(r, 900, 330, 520, 12, '#0a2118')}
       <rect y="870" width="1600" height="30" fill="#07160f"/>
       ${flies}`);
  }

  // ---- Sunset: sun sinking into the sea between hills ---------------------
  function sunset() {
    const r = rng(11);
    let clouds = '';
    for (let i = 0; i < 9; i++) {
      const y = 150 + r() * 320;
      clouds += `<ellipse cx="${f(r() * 1600)}" cy="${f(y)}" rx="${f(150 + r() * 220)}" ry="${f(10 + r() * 16)}" fill="${y < 300 ? '#c4508c' : '#ff9a7a'}" opacity=".55"/>`;
    }
    let glints = '';
    for (let y = 612; y < 900; y += 14) {
      const k = (y - 600) / 300;
      const w = 260 * (1 - k * 0.55) * (0.5 + r() * 0.6);
      glints += `<rect x="${f(800 - w / 2 + (r() - 0.5) * 40)}" y="${y}" width="${f(w)}" height="4" rx="2" fill="#ffd08a" opacity="${f(0.75 - k * 0.6)}"/>`;
    }
    let birds = '';
    for (let i = 0; i < 6; i++) {
      const x = 380 + r() * 420, y = 230 + r() * 140, s = 8 + r() * 8;
      birds += `M${f(x)} ${f(y)} q${f(s)} ${f(-s * 0.8)} ${f(s * 2)} 0 q${f(s)} ${f(-s * 0.8)} ${f(s * 2)} 0 `;
    }
    return wrap(
      `<linearGradient id="su-sky" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#24154f"/><stop offset=".3" stop-color="#6b2a85"/>
         <stop offset=".55" stop-color="#d9456b"/><stop offset=".8" stop-color="#ff8a55"/>
         <stop offset="1" stop-color="#ffc56a"/>
       </linearGradient>
       <linearGradient id="su-sea" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#7a3a72"/><stop offset="1" stop-color="#1c0f33"/>
       </linearGradient>
       <linearGradient id="su-sun" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#fff3b8"/><stop offset="1" stop-color="#ffab45"/>
       </linearGradient>
       <radialGradient id="su-glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>`,
      `<rect width="1600" height="600" fill="url(#su-sky)"/>
       <circle cx="800" cy="575" r="430" fill="url(#su-glow)"/>
       ${clouds}
       <circle cx="800" cy="575" r="135" fill="url(#su-sun)"/>
       <rect y="600" width="1600" height="300" fill="url(#su-sea)"/>
       ${glints}
       <path d="M0 470 C120 430 260 440 360 500 S520 590 600 606 L0 606 Z" fill="#2a1240"/>
       <path d="M1600 420 C1460 400 1330 450 1240 520 S1080 595 1000 606 L1600 606 Z" fill="#2a1240"/>
       <path d="M0 540 C90 520 180 540 260 606 L0 606 Z" fill="#1b0a2c"/>
       <path d="M1600 500 C1500 500 1400 560 1350 606 L1600 606 Z" fill="#1b0a2c"/>
       <path d="${birds}" fill="none" stroke="#2a1240" stroke-width="3" stroke-linecap="round"/>`);
  }

  const cache = {};
  const scene = (key, draw) => () => (cache[key] ??= draw());
  return [
    { key: 'classic', name: 'Classic', desc: 'The original. Just you and the colours.', scene: scene('classic', classic) },
    { key: 'forest',  name: 'Forest',  desc: 'Misty pines at dusk, lit by fireflies.',   scene: scene('forest', forest) },
    { key: 'sunset',  name: 'Sunset',  desc: 'The sun sinks into the sea.',               scene: scene('sunset', sunset) },
  ];
})();
