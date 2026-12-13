(() => {
  'use strict';

  // ---- Config -------------------------------------------------------------
  const COLOURS = [
    { name: 'Red',    hex: '#ff3b3b', shape: 'triangle' },
    { name: 'Blue',   hex: '#2f5bff', shape: 'square' },
    { name: 'Green',  hex: '#14a83c', shape: 'plus' },
    { name: 'Yellow', hex: '#ffe600', shape: 'star' },
    { name: 'Orange', hex: '#ff8c1a', shape: 'diamond' },
    { name: 'Purple', hex: '#9b3bff', shape: 'cross' },
    { name: 'Pink',   hex: '#ff5fc1', shape: 'heart' },
    { name: 'Cyan',   hex: '#1ad9ff', shape: 'ring' },
    { name: 'Lime',   hex: '#a8ff2e', shape: 'hexagon' },
    { name: 'White',  hex: '#ffffff', shape: 'bars' },
  ];

  // Colourblind shapes: SVG paths drawn in a box from -20 to 20.
  const poly = (n, r, rot = -90) => 'M' + Array.from({ length: n }, (_, i) => {
    const a = (rot + i * 360 / n) * Math.PI / 180;
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  }).join(' L') + ' Z';
  const star = () => 'M' + Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 8 : 20, a = (-90 + i * 36) * Math.PI / 180;
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  }).join(' L') + ' Z';
  const SHAPES = {
    triangle: 'M0 -17 L19 16 L-19 16 Z',
    square:   'M-15 -15 H15 V15 H-15 Z',
    plus:     'M-6 -19 H6 V-6 H19 V6 H6 V19 H-6 V6 H-19 V-6 H-6 Z',
    star:     star(),
    diamond:  poly(4, 20),
    cross:    'M-15 -7 L-7 -15 L0 -8 L7 -15 L15 -7 L8 0 L15 7 L7 15 L0 8 L-7 15 L-15 7 L-8 0 Z',
    heart:    'M0 17 C-24 2 -20 -18 -8 -17 C-3 -17 0 -12 0 -9 C0 -12 3 -17 8 -17 C20 -18 24 2 0 17 Z',
    ring:     'M0 -19 A19 19 0 1 1 0 19 A19 19 0 1 1 0 -19 Z M0 -10 A10 10 0 1 0 0 10 A10 10 0 1 0 0 -10 Z',
    hexagon:  poly(6, 19, 0),
    bars:     'M-17 -17 H-7 V17 H-17 Z M-5 -17 H5 V17 H-5 Z M7 -17 H17 V17 H7 Z',
  };
  const symbolSvg = (i) =>
    `<svg viewBox="-20 -20 40 40" aria-hidden="true"><path class="symbol" fill-rule="evenodd" d="${SHAPES[COLOURS[i].shape]}"/></svg>`;

  const SEGMENTS = 6;
  // Chance the next colour is the player's grows the longer it hasn't shown:
  // no fixed rhythm to learn, but no long unfair droughts either.
  const BASE_CHANCE = 0.1;
  const CHANCE_STEP = 0.07;
  const START_INTERVAL = 900;   // ms each colour is shown at the start
  const SPEEDUP = 0.8;          // interval multiplier per successful match
  const MIN_INTERVAL = 280;     // never faster than this (human reaction floor)
  const GRACE_MS = 70;          // tolerance for a tap that lands just after a change

  // ---- State --------------------------------------------------------------
  let selected = null;          // index into COLOURS
  let current = -1;             // index currently displayed
  let previous = -1;
  let changedAt = 0;
  let sinceTarget = 0;
  let interval = START_INTERVAL;
  let hits = 0;
  let timer = null;
  let running = false;

  // ---- DOM ----------------------------------------------------------------
  const $ = (s) => document.querySelector(s);
  const screens = document.querySelectorAll('.screen');
  const swatchWrap = $('#swatches');
  const btnStart = $('#btn-start');
  const orb = $('#orb');
  const board = $('#board');
  const segGroup = $('#segments');
  const hint = $('#hint');
  const chip = $('#target-chip');
  const orbSymbol = $('#orb-symbol');
  orbSymbol.setAttribute('fill-rule', 'evenodd');

  // ---- Settings ---------------------------------------------------------
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
  };
  const settings = { sound: true, volume: 0.6, colourblind: store.get('cm-colourblind') === '1' };
  try { Object.assign(settings, JSON.parse(store.get('cm-settings') || '{}')); } catch { /* ignore bad data */ }
  const save = () => store.set('cm-settings', JSON.stringify(settings));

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
    // Chime that climbs in pitch with the streak.
    hit: (n) => {
      const base = 523.25 * 2 ** ((n - 1) * 2 / 12);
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

  // ---- Options screen ----------------------------------------------------
  const optSound = $('#opt-sound');
  const optCb = $('#opt-cb');
  const optVol = $('#opt-vol');
  const volVal = $('#vol-val');
  const rowVolume = $('#row-volume');

  function renderOptions() {
    optSound.setAttribute('aria-checked', String(settings.sound));
    optCb.setAttribute('aria-checked', String(settings.colourblind));
    document.body.classList.toggle('cb', settings.colourblind);
    const pct = Math.round(settings.volume * 100);
    optVol.value = pct;
    optVol.style.setProperty('--fill', pct + '%');
    volVal.textContent = pct + '%';
    rowVolume.classList.toggle('disabled', !settings.sound);
  }

  // A whole row toggles its switch, so the tap target is large on phones.
  document.querySelectorAll('.setting[data-switch]').forEach((row) =>
    row.addEventListener('click', () => {
      const key = row.dataset.switch === 'opt-sound' ? 'sound' : 'colourblind';
      settings[key] = !settings[key];
      save();
      renderOptions();
      sfx.ui();
    }));
  optVol.addEventListener('input', () => {
    settings.volume = optVol.value / 100;
    renderOptions();
  });
  optVol.addEventListener('change', () => { save(); sfx.hit(1); });
  $('#cb-preview').innerHTML = COLOURS.map((c, i) =>
    `<span style="background:${c.hex}">${symbolSvg(i)}</span>`).join('');
  renderOptions();

  function show(name) {
    screens.forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
  }

  document.querySelectorAll('[data-go]').forEach((b) =>
    b.addEventListener('click', () => { stop(); sfx.ui(); show(b.dataset.go); })
  );

  // ---- Colour selection ---------------------------------------------------
  COLOURS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.style.background = c.hex;
    b.style.color = c.hex;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    b.setAttribute('aria-label', c.name);
    b.title = c.name;
    b.innerHTML = symbolSvg(i);
    b.addEventListener('click', () => {
      selected = i;
      swatchWrap.querySelectorAll('.swatch').forEach((s, j) =>
        s.setAttribute('aria-checked', String(j === i)));
      btnStart.disabled = false;
    });
    swatchWrap.appendChild(b);
  });

  btnStart.addEventListener('click', startGame);
  $('#btn-again').addEventListener('click', startGame);
  $('#btn-quit').addEventListener('click', () => { stop(); show('menu'); });

  // ---- Progress segments (six arcs around the circle) ---------------------
  const segEls = [];
  (function buildSegments() {
    const r = 82;
    const gapDeg = 14;
    const span = 360 / SEGMENTS;
    for (let i = 0; i < SEGMENTS; i++) {
      // start at the top, go clockwise
      const a1 = (-90 + i * span + gapDeg / 2) * Math.PI / 180;
      const a2 = (-90 + (i + 1) * span - gapDeg / 2) * Math.PI / 180;
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d',
        `M ${r * Math.cos(a1)} ${r * Math.sin(a1)} A ${r} ${r} 0 0 1 ${r * Math.cos(a2)} ${r * Math.sin(a2)}`);
      p.setAttribute('class', 'segment');
      segGroup.appendChild(p);
      segEls.push(p);
    }
  })();

  function renderSegments() {
    segEls.forEach((p, i) => {
      p.style.stroke = i < hits ? COLOURS[selected].hex : '';
    });
  }

  // ---- Game loop ----------------------------------------------------------
  function pickNext() {
    // Never repeat the same colour twice in a row.
    if (current !== selected && Math.random() < BASE_CHANCE + CHANCE_STEP * sinceTarget) return selected;
    let n;
    do { n = Math.floor(Math.random() * COLOURS.length); } while (n === current || n === selected);
    return n;
  }

  function setColour(i, silent) {
    previous = current;
    current = i;
    changedAt = performance.now();
    sinceTarget = i === selected ? 0 : sinceTarget + 1;
    orb.style.fill = COLOURS[i].hex;
    // scale the 40-unit symbol up to sit inside the 60-radius orb
    orbSymbol.setAttribute('d', SHAPES[COLOURS[i].shape]);
    orbSymbol.setAttribute('transform', 'scale(1.6)');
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
    hits = 0;
    interval = START_INTERVAL;
    sinceTarget = 0;
    current = -1;
    chip.style.background = COLOURS[selected].hex;
    chip.innerHTML = symbolSvg(selected);
    setHint('Tap the circle when it shows ' + COLOURS[selected].name.toLowerCase(), '');
    renderSegments();
    show('game');
    running = true;
    // never open on the target colour
    let first;
    do { first = Math.floor(Math.random() * COLOURS.length); } while (first === selected);
    setColour(first);
    timer = setTimeout(tick, interval);
  }

  function stop() {
    running = false;
    clearTimeout(timer);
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
      if (hits >= SEGMENTS) { sfx.win(); return win(); }
      interval = Math.max(MIN_INTERVAL, interval * SPEEDUP);
      setHint(`${hits} / ${SEGMENTS}`, 'good');
      // move off the target immediately so one showing can't be scored twice
      sfx.hit(hits);
      setColour(pickNext(), true);
      previous = -1; // the grace window must not let a double-tap score twice
      restartCycle();
    } else {
      hits = 0;
      interval = START_INTERVAL;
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
    if ((e.code === 'Space' || e.code === 'Enter') && running) onTap(e);
  });

  function win() {
    stop();
    setTimeout(() => show('win'), 450);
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
    else if (!document.hidden && $('#screen-game').classList.contains('active') && !running && hits < SEGMENTS) {
      running = true;
      restartCycle();
    }
  });
})();
