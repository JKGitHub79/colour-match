// World themes. Each scene is an SVG string drawn on a 1600x900 canvas that is
// cropped to fill any screen (preserveAspectRatio slice), so the same artwork
// serves as the full-screen background and the small preview on the world card.
window.CM_WORLDS = (() => {
  'use strict';

  // Seeded random numbers so a scene looks the same every time it is drawn.
  const rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const f = (n) => n.toFixed(1);
  const pts = (list) => 'M' + list.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ' Z';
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
  // Snow resting on the top of each tier of a pine.
  function pineSnow(x, base, h) {
    const w = h * 0.42;
    let d = '';
    for (let t = 0; t < 4; t++) {
      const top = base - h + t * h * 0.2;
      const tier = h * 0.36;
      const hw = w * (0.22 + t * 0.12);
      d += ` M${f(x)} ${f(top)} L${f(x + hw * 0.62)} ${f(top + tier * 0.62)} L${f(x + hw * 0.25)} ${f(top + tier * 0.5)}` +
           ` L${f(x)} ${f(top + tier * 0.6)} L${f(x - hw * 0.3)} ${f(top + tier * 0.48)} L${f(x - hw * 0.62)} ${f(top + tier * 0.62)} Z`;
    }
    return d;
  }
  function treeLayer(r, base, minH, maxH, count, fill, snow) {
    let d = '', s = '';
    for (let i = 0; i < count; i++) {
      const x = (i + r() * 0.8) * (1700 / count) - 50;
      const b = base + r() * 30, h = minH + r() * (maxH - minH);
      d += pine(x, b, h);
      if (snow) s += pineSnow(x, b, h);
    }
    return `<path d="${d}" fill="${fill}"/>` + (snow ? `<path d="${s}" fill="${snow}"/>` : '');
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

  // ---- Snow: snowy peaks and pines under falling snow ---------------------
  function mountain(px, py, bw, base, fill) {
    const h = base - py;
    const cap = [[px, py], [px + bw * 0.32, py + h * 0.32], [px + bw * 0.16, py + h * 0.4], [px + bw * 0.04, py + h * 0.33],
      [px - bw * 0.12, py + h * 0.42], [px - bw * 0.22, py + h * 0.34], [px - bw * 0.32, py + h * 0.32]];
    return `<path d="M${px - bw} ${base} L${px} ${py} L${px + bw} ${base} Z" fill="${fill}"/>` +
      `<path d="M${px} ${py} L${px + bw} ${base} L${px} ${base} Z" fill="#0d1f3a" opacity=".18"/>` +
      `<path d="${pts(cap)}" fill="#eef5fc"/>`;
  }
  function snow() {
    const r = rng(23);
    let flakes = '';
    for (let i = 0; i < 140; i++) {
      const s = r() < 0.15 ? 3 + r() * 3 : 1.2 + r() * 2;
      flakes += `<circle cx="${f(r() * 1600)}" cy="${f(r() * 900)}" r="${f(s)}" fill="#fff" opacity="${f(0.45 + r() * 0.5)}"/>`;
    }
    let stars = '';
    for (let i = 0; i < 40; i++) stars += `<circle cx="${f(r() * 1600)}" cy="${f(r() * 280)}" r="${f(0.8 + r() * 1.4)}" fill="#fff" opacity="${f(0.3 + r() * 0.5)}"/>`;
    return wrap(
      `<linearGradient id="sn-sky" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#16264a"/><stop offset=".45" stop-color="#3c5f95"/>
         <stop offset=".8" stop-color="#8fb3dc"/><stop offset="1" stop-color="#c9ddf2"/>
       </linearGradient>
       <linearGradient id="sn-ground" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#f4f8fd"/><stop offset="1" stop-color="#c5d7ec"/>
       </linearGradient>`,
      `<rect width="1600" height="900" fill="url(#sn-sky)"/>
       ${stars}
       ${mountain(260, 300, 420, 680, '#7f9cc4')}
       ${mountain(1320, 260, 460, 680, '#7f9cc4')}
       ${mountain(760, 340, 380, 680, '#6a89b4')}
       ${mountain(1020, 400, 300, 680, '#5d7ca8')}
       ${treeLayer(r, 690, 120, 200, 26, '#2c4f6b', '#e3eef9')}
       <path d="M0 700 C300 670 520 720 800 690 S1300 670 1600 700 L1600 900 L0 900 Z" fill="#dbe7f5"/>
       ${treeLayer(r, 800, 220, 340, 14, '#1b3a52', '#f1f7fd')}
       <path d="M0 800 C260 760 560 830 860 790 S1340 760 1600 800 L1600 900 L0 900 Z" fill="url(#sn-ground)"/>
       ${flakes}`);
  }

  const cache = {};
  const scene = (key, draw) => () => (cache[key] ??= draw());
  return [
    { key: 'classic', name: 'Classic', desc: 'The original. Just you and the colours.', scene: scene('classic', classic) },
    { key: 'forest',  name: 'Forest',  desc: 'Misty pines at dusk, lit by fireflies.',   scene: scene('forest', forest) },
    { key: 'sunset',  name: 'Sunset',  desc: 'The sun sinks into the sea.',               scene: scene('sunset', sunset) },
    { key: 'snow',    name: 'Snow',    desc: 'Snowy peaks and pines under falling snow.', scene: scene('snow', snow) },
  ];
})();
