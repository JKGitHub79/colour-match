(() => {
  'use strict';

  // ---- Colours ------------------------------------------------------------
  // `extra` colours only appear with the Colour chaos challenge.
  // `dark` colours get a light symbol so it stays visible in colourblind mode.
  const COLOURS = [
    { name: 'Red',      hex: '#ff3b3b', shape: 'triangle' },
    { name: 'Blue',     hex: '#2f5bff', shape: 'square' },
    { name: 'Green',    hex: '#14a83c', shape: 'plus' },
    { name: 'Yellow',   hex: '#ffe600', shape: 'star' },
    { name: 'Orange',   hex: '#ff8c1a', shape: 'diamond' },
    { name: 'Purple',   hex: '#9b3bff', shape: 'cross' },
    { name: 'Pink',     hex: '#ff5fc1', shape: 'heart' },
    { name: 'Cyan',     hex: '#1ad9ff', shape: 'ring' },
    { name: 'Lime',     hex: '#a8ff2e', shape: 'hexagon' },
    { name: 'White',    hex: '#ffffff', shape: 'bars' },
    { name: 'Magenta',  hex: '#e000e0', shape: 'moon',      extra: true },
    { name: 'Teal',     hex: '#00a090', shape: 'arrow',     extra: true },
    { name: 'Brown',    hex: '#8b5a2b', shape: 'tee',       extra: true, dark: true },
    { name: 'Gold',     hex: '#c9a000', shape: 'bolt',      extra: true },
    { name: 'Coral',    hex: '#ff7a66', shape: 'half',      extra: true },
    { name: 'Lavender', hex: '#c4a8ff', shape: 'dots',      extra: true },
    { name: 'Mint',     hex: '#7dffcc', shape: 'hourglass', extra: true },
    { name: 'Sky',      hex: '#7cc4ff', shape: 'chevron',   extra: true },
    { name: 'Maroon',   hex: '#9a1b3d', shape: 'pentagon',  extra: true, dark: true },
    { name: 'Grey',     hex: '#8c8c8c', shape: 'dot',       extra: true },
  ];

  // Colourblind symbols: SVG paths drawn in a box from -20 to 20.
  const pts = (list) => 'M' + list.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L') + ' Z';
  const poly = (n, r, rot = -90) => pts(Array.from({ length: n }, (_, i) => {
    const a = (rot + i * 360 / n) * Math.PI / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  }));
  const star = pts(Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 8 : 20, a = (-90 + i * 36) * Math.PI / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  }));
  const circ = (cx, r) => `M${cx - r} 0 A${r} ${r} 0 1 1 ${cx + r} 0 A${r} ${r} 0 1 1 ${cx - r} 0 Z`;
  const SHAPES = {
    triangle:  'M0 -17 L19 16 L-19 16 Z',
    square:    'M-15 -15 H15 V15 H-15 Z',
    plus:      'M-6 -19 H6 V-6 H19 V6 H6 V19 H-6 V6 H-19 V-6 H-6 Z',
    star,
    diamond:   poly(4, 20),
    cross:     'M-15 -7 L-7 -15 L0 -8 L7 -15 L15 -7 L8 0 L15 7 L7 15 L0 8 L-7 15 L-15 7 L-8 0 Z',
    heart:     'M0 17 C-24 2 -20 -18 -8 -17 C-3 -17 0 -12 0 -9 C0 -12 3 -17 8 -17 C20 -18 24 2 0 17 Z',
    ring:      circ(0, 19) + ' ' + circ(0, 10),
    hexagon:   poly(6, 19, 0),
    bars:      'M-17 -17 H-7 V17 H-17 Z M-5 -17 H5 V17 H-5 Z M7 -17 H17 V17 H7 Z',
    moon:      'M6 -18 A19 19 0 1 0 6 18 A14 14 0 1 1 6 -18 Z',
    arrow:     'M0 -19 L17 0 H7 V19 H-7 V0 H-17 Z',
    tee:       'M-18 -17 H18 V-7 H5 V18 H-5 V-7 H-18 Z',
    bolt:      'M4 -20 L-13 3 H-1 L-5 20 L13 -4 H1 Z',
    half:      'M-19 7 A19 19 0 0 1 19 7 Z',
    dots:      circ(-9, 7) + ' ' + circ(9, 7),
    hourglass: 'M-16 -17 H16 L0 0 L16 17 H-16 L0 0 Z',
    chevron:   'M-18 2 L0 -14 L18 2 V14 L0 -2 L-18 14 Z',
    pentagon:  poly(5, 20),
    dot:       circ(0, 9),
  };
  const symbolFill = (c) => (c.dark ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.6)');
  const symbolSvg = (i) =>
    `<svg viewBox="-20 -20 40 40" aria-hidden="true"><path class="symbol" fill-rule="evenodd" style="fill:${symbolFill(COLOURS[i])}" d="${SHAPES[COLOURS[i].shape]}"/></svg>`;

  // Shapes of the thing you tap, in board units (ring of bars sits at radius 82).
  const ORB_SHAPES = {
    circle:   { d: 'M-60 0 A60 60 0 1 1 60 0 A60 60 0 1 1 -60 0 Z', stroke: 0, symbolScale: 1.6 },
    // Equilateral triangle centred on its centroid; a round stroke softens the corners.
    triangle: { d: 'M0 -60 L51.96 30 L-51.96 30 Z', stroke: 14, symbolScale: 1.0 },
  };

  // ---- Challenges ---------------------------------------------------------
  const CHALLENGES = [
    { key: 'nightmare', name: 'Nightmare',     desc: 'Colours cycle twice as fast. The last bar needs near-perfect reactions.' },
    { key: 'triangle',  name: 'Triangle',      desc: 'Swaps the circle for a triangle.' },
    { key: 'chaos',     name: 'Colour chaos',  desc: 'Adds 10 extra colours, many close to the originals.' },
    { key: 'moving',    name: 'Moving shapes', desc: 'The shape drifts around the screen while you play.' },
    { key: 'marathon',  name: 'Marathon',      desc: 'Fill 12 bars in a row instead of 6. Speed stops rising after the 6th.' },
  ];

  // ---- Timing -------------------------------------------------------------
  // Chance the next colour is the player's grows the longer it hasn't shown:
  // no fixed rhythm to learn, but no long unfair droughts either.
  const BASE_CHANCE = 0.1;
  const CHANCE_STEP = 0.07;
  const SPEEDUP = 0.8;      // interval multiplier per successful match
  const SPEED_STEPS = 5;    // speed rises for the first 5 hits, so bar 6 onwards is top speed
  const GRACE_MS = 70;      // tolerance for a tap that lands just after a change
  // Normal:    900 720 576 461 369 295 ms per colour.
  // Nightmare: 450 360 288 230 184 170 ms (floored at 170: with the grace window that leaves
  //            ~240 ms to see the colour and tap, near the limit of human reaction time).
  const SPEEDS = {
    normal:    { start: 900, floor: 280 },
    nightmare: { start: 450, floor: 170 },
  };
  const MOVE_SPEED = 0.35;  // Moving shapes: board widths per second

  // ---- Settings -----------------------------------------------------------
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
  };
  const settings = {
    sound: true,
    volume: 0.6,
    colourblind: store.get('cm-colourblind') === '1',
    challenges: Object.fromEntries(CHALLENGES.map((c) => [c.key, false])),
  };
  try {
    const saved = JSON.parse(store.get('cm-settings') || '{}');
    const { challenges, ...rest } = saved;
    Object.assign(settings, rest);
    Object.assign(settings.challenges, challenges);
  } catch { /* ignore bad data */ }
  const save = () => store.set('cm-settings', JSON.stringify(settings));
  const ch = settings.challenges;

  // ---- State --------------------------------------------------------------
  let selected = null;      // index into COLOURS
  let palette = [];         // indices in play this round
  let current = -1;
  let previous = -1;
  let changedAt = 0;
  let sinceTarget = 0;
  let hits = 0;
  let goal = 6;
  let speed = SPEEDS.normal;
  let interval = speed.start;
  let timer = null;
  let running = false;

  // ---- DOM ----------------------------------------------------------------
  const $ = (s) => document.querySelector(s);
  const screens = document.querySelectorAll('.screen');
  const swatchWrap = $('#swatches');
  const btnStart = $('#btn-start');
  const orb = $('#orb');
  const orbSymbol = $('#orb-symbol');
  const board = $('#board');
  const arena = $('#arena');
  const mover = $('#mover');
  const segGroup = $('#segments');
  const hint = $('#hint');
  const chip = $('#target-chip');

  // ---- Sound (synthesised with Web Audio, no files needed) ---------------
  let actx = null, master = null;
  function audio() {
    if (!settings.sound || settings.volume <= 0) return null;
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        master = actx.createGain();
        master.connect(actx.destination);
      }
      if (actx.state === 'suspended') actx.resume();
      master.gain.value = settings.volume;
      return actx;
    } catch { return null; }
  }
  function tone(freq, dur, { type = 'sine', vol = 0.3, delay = 0, slideTo = 0 } = {}) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + delay;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  const sfx = {
    // Same tick for every colour on purpose: a per-colour pitch would let players play by ear.
    tick: () => tone(1200, 0.035, { type: 'triangle', vol: 0.1 }),
    // Chime that climbs with the streak (capped so a 12-bar marathon doesn't get shrill).
    hit: (n) => {
      const base = 523.25 * 2 ** (Math.min(n - 1, 8) * 2 / 12);
      tone(base, 0.12, { vol: 0.32 });
      tone(base * 1.5, 0.22, { vol: 0.28, delay: 0.07 });
    },
    miss: () => {
      tone(240, 0.38, { type: 'sawtooth', vol: 0.16, slideTo: 80 });
      tone(120, 0.38, { type: 'square', vol: 0.07, slideTo: 60 });
    },
    win: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(f, i === 3 ? 0.6 : 0.16, { type: 'triangle', vol: 0.3, delay: i * 0.11 })),
    ui: () => tone(700, 0.05, { vol: 0.12 }),
  };

  // ---- Levels -------------------------------------------------------------
  const LEVELS = window.CM_LEVELS;
  let browsing = Math.min(Math.max(0, settings.level | 0), LEVELS.length - 1); // card on show
  let level = browsing;                                                         // level being played

  // Full-screen themed background, crossfaded when it changes.
  const bg = $('#bg');
  let bgShown = -1;
  function setBackground(i) {
    if (bgShown === i) return;
    bgShown = i;
    const layer = document.createElement('div');
    layer.className = 'bg-layer';
    if (i !== 0) layer.classList.add('themed');
    layer.innerHTML = LEVELS[i].scene();
    const old = [...bg.children];
    bg.appendChild(layer);
    requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('in')));
    setTimeout(() => old.forEach((o) => o.remove()), 600);
  }

  // Small board drawn over the level preview; its circle cycles colours.
  const miniBoard = (() => {
    const r = 82, gap = 14, span = 60;
    const segs = Array.from({ length: 6 }, (_, i) => {
      const a1 = (-90 + i * span + gap / 2) * Math.PI / 180;
      const a2 = (-90 + (i + 1) * span - gap / 2) * Math.PI / 180;
      const fill = i < 2 ? COLOURS[3].hex : '#2a2e3b';
      return `<path d="M ${f2(r * Math.cos(a1))} ${f2(r * Math.sin(a1))} A ${r} ${r} 0 0 1 ${f2(r * Math.cos(a2))} ${f2(r * Math.sin(a2))}" fill="none" stroke="${fill}" stroke-width="11" stroke-linecap="round"/>`;
    }).join('');
    return `<svg class="mini" viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="97" fill="rgba(10,12,18,0.62)"/>${segs}
      <circle class="orb-mini" r="60" fill="${COLOURS[0].hex}"/></svg>`;
  })();
  function f2(n) { return n.toFixed(2); }

  const preview = $('#level-preview');
  let previewTimer = null;
  function renderLevels(dir) {
    const L = LEVELS[browsing];
    preview.innerHTML = `<div class="scene">${L.scene().replace('<svg ', '<svg class="scene-svg" ')}</div>${miniBoard}`;
    preview.setAttribute('aria-label', `${L.name} preview`);
    if (dir) {
      preview.classList.remove('enter-next', 'enter-prev');
      void preview.offsetWidth;
      preview.classList.add(dir > 0 ? 'enter-next' : 'enter-prev');
    }
    $('#level-num').textContent = `Level ${browsing + 1} of ${LEVELS.length}`;
    $('#level-name').textContent = L.name;
    $('#level-desc').textContent = L.desc;
    $('#lvl-prev').disabled = browsing === 0;
    $('#lvl-next').disabled = browsing === LEVELS.length - 1;
    $('#level-dots').innerHTML = LEVELS.map((l, i) =>
      `<button aria-label="Level ${i + 1}: ${l.name}" aria-current="${i === browsing}" data-i="${i}"></button>`).join('');
    setBackground(browsing);
  }
  function goLevel(i) {
    if (i < 0 || i >= LEVELS.length || i === browsing) return;
    const dir = i > browsing ? 1 : -1;
    browsing = i;
    sfx.ui();
    renderLevels(dir);
  }
  function startPreviewCycle() {
    clearInterval(previewTimer);
    let k = 0;
    previewTimer = setInterval(() => {
      const o = preview.querySelector('.orb-mini');
      if (o) o.setAttribute('fill', COLOURS[(k = (k + 1) % 10)].hex);
    }, 650);
  }

  $('#lvl-prev').addEventListener('click', () => goLevel(browsing - 1));
  $('#lvl-next').addEventListener('click', () => goLevel(browsing + 1));
  $('#level-dots').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) goLevel(+b.dataset.i);
  });
  // Swipe left/right on the preview.
  let swipeX = null;
  preview.addEventListener('pointerdown', (e) => { swipeX = e.clientX; });
  preview.addEventListener('pointerup', (e) => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 40) goLevel(browsing + (dx < 0 ? 1 : -1));
  });
  document.addEventListener('keydown', (e) => {
    if (!$('#screen-levels').classList.contains('active')) return;
    if (e.key === 'ArrowLeft') goLevel(browsing - 1);
    if (e.key === 'ArrowRight') goLevel(browsing + 1);
  });
  $('#btn-level').addEventListener('click', () => {
    level = browsing;
    settings.level = level;
    save();
    sfx.ui();
    show('select');
  });

  // ---- Navigation ---------------------------------------------------------
  function show(name) {
    if (name === 'select') renderSelect();
    if (name === 'levels') { renderLevels(0); startPreviewCycle(); } else clearInterval(previewTimer);
    // Menu and options use the classic look; everything after choosing a level uses its theme.
    const themeOf = { levels: browsing, select: level, game: level, win: level };
    const t = themeOf[name] ?? 0;
    setBackground(t);
    document.body.classList.toggle('themed', t !== 0);
    document.body.classList.toggle('picking', name === 'levels');
    screens.forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
  }
  document.querySelectorAll('[data-go]').forEach((b) =>
    b.addEventListener('click', () => { stop(); sfx.ui(); show(b.dataset.go); }));

  // ---- Options screen -----------------------------------------------------
  $('#challenge-list').innerHTML = CHALLENGES.map((c) => `
    <div class="setting" data-key="ch:${c.key}">
      <div class="setting-text">
        <span class="setting-name" id="lbl-${c.key}">${c.name}</span>
        <span class="setting-desc">${c.desc}</span>
      </div>
      <button class="switch" role="switch" aria-checked="false" aria-labelledby="lbl-${c.key}"><span class="knob"></span></button>
    </div>`).join('');
  $('#cb-preview').innerHTML = COLOURS.filter((c) => !c.extra).map((c, i) =>
    `<span style="background:${c.hex}">${symbolSvg(i)}</span>`).join('');

  const optVol = $('#opt-vol');
  const getKey = (k) => (k.startsWith('ch:') ? ch[k.slice(3)] : settings[k]);
  function setKey(k, v) {
    if (k.startsWith('ch:')) ch[k.slice(3)] = v; else settings[k] = v;
  }

  function renderOptions() {
    document.querySelectorAll('.setting[data-key]').forEach((row) =>
      row.querySelector('.switch').setAttribute('aria-checked', String(!!getKey(row.dataset.key))));
    document.body.classList.toggle('cb', settings.colourblind);
    const pct = Math.round(settings.volume * 100);
    optVol.value = pct;
    optVol.style.setProperty('--fill', pct + '%');
    $('#vol-val').textContent = pct + '%';
    $('#row-volume').classList.toggle('disabled', !settings.sound);
  }

  // A whole row toggles its switch, so the tap target is large on phones.
  document.querySelectorAll('.setting[data-key]').forEach((row) =>
    row.addEventListener('click', () => {
      setKey(row.dataset.key, !getKey(row.dataset.key));
      save();
      renderOptions();
      sfx.ui();
    }));
  optVol.addEventListener('input', () => {
    settings.volume = optVol.value / 100;
    renderOptions();
  });
  optVol.addEventListener('change', () => { save(); sfx.hit(1); });
  renderOptions();
  show('menu');

  // ---- Colour selection ---------------------------------------------------
  const swatches = COLOURS.map((c, i) => {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.style.background = c.hex;
    b.style.color = c.hex;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    b.setAttribute('aria-label', c.name);
    b.title = c.name;
    b.innerHTML = symbolSvg(i);
    b.addEventListener('click', () => { selected = i; renderSelect(); });
    swatchWrap.appendChild(b);
    return b;
  });

  function activeChallengeNames() {
    return CHALLENGES.filter((c) => ch[c.key]).map((c) => c.name);
  }

  function renderSelect() {
    // An extra colour can't stay picked once Colour chaos is off.
    if (selected !== null && COLOURS[selected].extra && !ch.chaos) selected = null;
    swatches.forEach((s, i) => {
      s.classList.toggle('hidden', !!COLOURS[i].extra && !ch.chaos);
      s.setAttribute('aria-checked', String(i === selected));
    });
    btnStart.disabled = selected === null;
    const names = activeChallengeNames();
    $('#active-ch').textContent = names.length ? 'Challenges: ' + names.join(', ') : '';
  }

  btnStart.addEventListener('click', startGame);
  $('#btn-again').addEventListener('click', startGame);
  $('#btn-quit').addEventListener('click', () => { stop(); sfx.ui(); show('menu'); });

  // ---- Progress bars around the shape ------------------------------------
  let segEls = [];
  function buildSegments(count) {
    const r = 82;
    const gapDeg = count > 6 ? 9 : 14;
    const span = 360 / count;
    segGroup.innerHTML = '';
    segEls = Array.from({ length: count }, (_, i) => {
      // start at the top, go clockwise
      const a1 = (-90 + i * span + gapDeg / 2) * Math.PI / 180;
      const a2 = (-90 + (i + 1) * span - gapDeg / 2) * Math.PI / 180;
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d',
        `M ${r * Math.cos(a1)} ${r * Math.sin(a1)} A ${r} ${r} 0 0 1 ${r * Math.cos(a2)} ${r * Math.sin(a2)}`);
      p.setAttribute('class', 'segment');
      if (count > 6) p.style.strokeWidth = '9';
      segGroup.appendChild(p);
      return p;
    });
  }
  function renderSegments() {
    segEls.forEach((p, i) => { p.style.stroke = i < hits ? COLOURS[selected].hex : ''; });
  }

  // ---- Moving shapes ------------------------------------------------------
  const motion = { x: 0, y: 0, vx: 0, vy: 0, last: 0, raf: 0 };
  function startMotion() {
    arena.classList.add('moving');
    const maxX = arena.clientWidth - mover.offsetWidth;
    const maxY = arena.clientHeight - mover.offsetHeight;
    motion.x = maxX / 2;
    motion.y = maxY / 2;
    const a = Math.random() * Math.PI * 2;
    motion.vx = Math.cos(a);
    motion.vy = Math.sin(a);
    motion.last = performance.now();
    cancelAnimationFrame(motion.raf);
    motion.raf = requestAnimationFrame(stepMotion);
  }
  function stepMotion(now) {
    const dt = Math.min(0.05, (now - motion.last) / 1000);
    motion.last = now;
    const maxX = Math.max(0, arena.clientWidth - mover.offsetWidth);
    const maxY = Math.max(0, arena.clientHeight - mover.offsetHeight);
    const v = MOVE_SPEED * mover.offsetWidth;
    motion.x += motion.vx * v * dt;
    motion.y += motion.vy * v * dt;
    // bounce off the edges of the play area
    if (motion.x < 0) { motion.x = 0; motion.vx = Math.abs(motion.vx); }
    if (motion.x > maxX) { motion.x = maxX; motion.vx = -Math.abs(motion.vx); }
    if (motion.y < 0) { motion.y = 0; motion.vy = Math.abs(motion.vy); }
    if (motion.y > maxY) { motion.y = maxY; motion.vy = -Math.abs(motion.vy); }
    mover.style.transform = `translate(${motion.x}px, ${motion.y}px)`;
    if (running) motion.raf = requestAnimationFrame(stepMotion);
  }
  function stopMotion() {
    cancelAnimationFrame(motion.raf);
  }
  function resetMotion() {
    stopMotion();
    arena.classList.remove('moving');
    mover.style.transform = '';
  }

  // ---- Game loop ----------------------------------------------------------
  const randomFrom = (list, not) => {
    let n;
    do { n = list[Math.floor(Math.random() * list.length)]; } while (not.includes(n));
    return n;
  };
  function pickNext() {
    // Never repeat the same colour twice in a row.
    if (current !== selected && Math.random() < BASE_CHANCE + CHANCE_STEP * sinceTarget) return selected;
    return randomFrom(palette, [current, selected]);
  }
  const intervalFor = (h) => Math.max(speed.floor, speed.start * SPEEDUP ** Math.min(h, SPEED_STEPS));

  function setColour(i, silent) {
    previous = current;
    current = i;
    changedAt = performance.now();
    sinceTarget = i === selected ? 0 : sinceTarget + 1;
    const c = COLOURS[i];
    orb.style.fill = c.hex;
    orb.style.stroke = c.hex;
    orbSymbol.setAttribute('d', SHAPES[c.shape]);
    orbSymbol.style.fill = symbolFill(c);
    if (!silent) sfx.tick();
  }

  function tick() {
    if (!running) return;
    setColour(pickNext());
    timer = setTimeout(tick, interval);
  }

  function startGame() {
    if (selected === null) return;
    stop();
    resetMotion();
    palette = COLOURS.map((c, i) => i).filter((i) => ch.chaos || !COLOURS[i].extra);
    speed = ch.nightmare ? SPEEDS.nightmare : SPEEDS.normal;
    goal = ch.marathon ? 12 : 6;
    hits = 0;
    interval = intervalFor(0);
    sinceTarget = 0;
    current = -1;

    const shape = ORB_SHAPES[ch.triangle ? 'triangle' : 'circle'];
    orb.setAttribute('d', shape.d);
    orb.style.strokeWidth = shape.stroke;
    orbSymbol.setAttribute('transform', `scale(${shape.symbolScale})`);

    buildSegments(goal);
    renderSegments();
    chip.style.background = COLOURS[selected].hex;
    chip.innerHTML = symbolSvg(selected);
    const names = activeChallengeNames();
    setHint(names.length ? names.join(' · ') : 'Tap when it shows ' + COLOURS[selected].name.toLowerCase(), '');
    show('game');
    running = true;
    if (ch.moving) startMotion();
    setColour(randomFrom(palette, [selected])); // never open on the target colour
    timer = setTimeout(tick, interval);
  }

  function stop() {
    running = false;
    clearTimeout(timer);
    stopMotion();
  }

  function restartCycle() {
    clearTimeout(timer);
    timer = setTimeout(tick, interval);
  }

  function onTap(e) {
    e.preventDefault();
    if (!running) return;
    const now = performance.now();
    const isMatch = current === selected ||
      (previous === selected && now - changedAt < GRACE_MS);

    if (isMatch) {
      hits++;
      renderSegments();
      flash('pop');
      if (hits >= goal) { sfx.win(); return win(); }
      interval = intervalFor(hits);
      setHint(`${hits} / ${goal}`, 'good');
      sfx.hit(hits);
      // move off the target immediately so one showing can't be scored twice
      setColour(pickNext(), true);
      previous = -1; // the grace window must not let a double-tap score twice
      restartCycle();
    } else {
      hits = 0;
      interval = intervalFor(0);
      renderSegments();
      flash('shake');
      sfx.miss();
      setHint('Wrong colour! Back to the start', 'bad');
      if (navigator.vibrate) navigator.vibrate(120);
      restartCycle();
    }
  }

  // pointerdown fires immediately (no click delay on mobile)
  orb.addEventListener('pointerdown', onTap);
  document.addEventListener('keydown', (e) => {
    // No keyboard shortcut with Moving shapes: the point is to hit a moving target.
    if ((e.code === 'Space' || e.code === 'Enter') && running && !ch.moving) onTap(e);
  });

  function win() {
    stop();
    const names = activeChallengeNames();
    $('#win-text').textContent = `${goal} in a row without a mistake.` +
      (names.length ? ` Challenges: ${names.join(', ')}.` : '');
    setTimeout(() => { resetMotion(); show('win'); }, 450);
  }

  function flash(cls) {
    board.classList.remove('pop', 'shake');
    void board.getBoundingClientRect(); // restart animation
    board.classList.add(cls);
  }

  function setHint(text, cls) {
    hint.textContent = text;
    hint.className = 'muted hint ' + cls;
  }

  // Pause when the tab is hidden so the player isn't punished for switching away
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) stop();
    else if (!document.hidden && $('#screen-game').classList.contains('active') && !running && hits < goal) {
      running = true;
      restartCycle();
      if (ch.moving) { motion.last = performance.now(); motion.raf = requestAnimationFrame(stepMotion); }
    }
  });
})();
