/* dw_loadscreen by Dreamworks Development
   All settings live in config.lua and arrive through window.nuiHandoverData.dw_loadscreen.config. */
(() => {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const root = document.documentElement;
  const app = $('#app');
  const IN_GAME = typeof window.invokeNative === 'function';
  const DEMO = !IN_GAME || /[?&]demo\b/.test(location.search);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  // Browser preview only: ?config=<name>&locale=de&theme=ocean&perf=low&bg=slideshow
  const param = (key) => (DEMO ? params.get(key) : null);

  /* ================================================================ Config */

  // Fallback when the config does not arrive. Mirrors the defaults in config.lua.
  const DEFAULTS = {
    Locale: 'en',
    Server: { Name: 'Your Server', Slogan: '', Logo: '', HeroLogo: false },
    Theme: 'crimson',
    CustomTheme: { Accent: '#c1121f', AccentBright: '#e0313d', Highlight: '#ffcf4a', SceneHue: 0 },
    Performance: 'high',
    Title: '**Welcome** to Los Santos',
    Greeting: 'Hey {name}, good to have you here.',
    GreetingFallback: 'Good to have you here.',
    Background: {
      Mode: 'scene',
      Dim: 0.35,
      Slideshow: { Interval: 10000, Blur: false, Images: [] },
      Video: { File: '', Blur: false },
    },
    Links: [],
    Events: [],
    Tips: [],
    TipInterval: 8000,
    Music: { Volume: 0.25, Shuffle: true, Tracks: [] },
    Credit: true,
    FadeOut: 900,
  };

  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  // Lua tables can arrive as objects with numeric keys
  const list = (v) => (Array.isArray(v) ? v : isObj(v) ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : []);

  /** Deep merge. Objects merge, lists replace. */
  function merge(base, over) {
    const out = {};
    Object.keys(base).forEach((k) => {
      const b = base[k];
      const o = isObj(over) ? over[k] : undefined;
      if (o === undefined || o === null) out[k] = isObj(b) ? merge(b, {}) : Array.isArray(b) ? b.slice() : b;
      else if (isObj(b)) out[k] = merge(b, o);
      else if (Array.isArray(b)) out[k] = list(o);
      else out[k] = o;
    });
    return out;
  }

  /* ================================================================ Locales */

  const LOCALES = {
    en: {
      connected: 'Connected via FiveM',
      online: 'Online',
      events: 'Events',
      phases: ['Core', 'Resources', 'Map', 'Session'],
      stages: ['Starting the game', 'Loading resources', 'Building the map', 'Joining the server'],
      connecting: 'Connecting',
      ready: 'Ready',
      readyLog: 'Almost there. Have fun!',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      badges: { live: 'Live', soon: 'Soon', info: 'Info' },
      paused: 'Paused · Space',
      clickMusic: 'Click for music',
      play: 'Play music',
      pause: 'Pause music',
      next: 'Next track',
      mute: 'Mute',
      unmute: 'Unmute',
      volume: 'Volume (mouse wheel works too)',
      keySpace: 'Space',
      keyMusic: 'Music',
      keyHide: 'Hide interface',
      keyShow: 'Show interface',
      clock: (d) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    },
    de: {
      connected: 'Verbunden über FiveM',
      online: 'Online',
      events: 'Events',
      phases: ['Kern', 'Ressourcen', 'Karte', 'Sitzung'],
      stages: ['Spiel wird gestartet', 'Ressourcen werden geladen', 'Karte wird aufgebaut', 'Verbindung zum Server'],
      connecting: 'Verbinde',
      ready: 'Bereit',
      readyLog: 'Gleich geht’s los. Viel Spaß!',
      months: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
      badges: { live: 'Live', soon: 'Bald', info: 'Info' },
      paused: 'Pausiert · Leertaste',
      clickMusic: 'Klicken für Musik',
      play: 'Musik abspielen',
      pause: 'Musik pausieren',
      next: 'Nächster Titel',
      mute: 'Stumm schalten',
      unmute: 'Ton an',
      volume: 'Lautstärke (auch per Mausrad)',
      keySpace: 'Leertaste',
      keyMusic: 'Musik',
      keyHide: 'Oberfläche ausblenden',
      keyShow: 'Oberfläche einblenden',
      clock: (d) => `${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr`,
    },
  };

  let C = DEFAULTS;
  let L = LOCALES.en;
  let LOW = false;
  let running = true; // false after shutdown, stops all animation loops

  /** Creates an element with class and text content. */
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  const kbd = (key, label) => {
    const span = el('span');
    span.append(el('kbd', null, key), label);
    return span;
  };

  const openUrl = (url) => {
    if (!url) return;
    if (IN_GAME) window.invokeNative('openUrl', url);
    else window.open(url, '_blank', 'noopener');
  };

  /* ================================================================ Theme */

  const THEMES = ['crimson', 'ocean', 'emerald', 'violet', 'amber'];

  const hexRgb = (hex) => {
    let h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  };

  function applyTheme() {
    const theme = param('theme') || C.Theme;
    if (THEMES.includes(theme)) { root.dataset.theme = theme; return; }
    if (theme !== 'custom') { root.dataset.theme = 'crimson'; return; }

    const t = C.CustomTheme;
    const accent = hexRgb(t.Accent) || [193, 18, 31];
    const bright = hexRgb(t.AccentBright) || accent;
    const hl = hexRgb(t.Highlight) || [255, 207, 74];
    const deep = accent.map((v) => Math.round(v * 0.55));
    root.dataset.theme = 'custom';
    root.style.setProperty('--accent-rgb', accent.join(', '));
    root.style.setProperty('--accent2-rgb', bright.join(', '));
    root.style.setProperty('--deep-rgb', deep.join(', '));
    root.style.setProperty('--hl-rgb', hl.join(', '));
    root.style.setProperty('--warm-rgb', bright.join(', '));
    root.style.setProperty('--scene-hue', `${Number(t.SceneHue) || 0}deg`);
  }

  const themeRgb = (name) => getComputedStyle(root).getPropertyValue(`--${name}-rgb`).split(',').map((v) => parseInt(v, 10) || 0);

  /* ================================================================ Background */

  function initBackground() {
    const cfg = C.Background;
    const bg = $('#bg');
    let mode = param('bg') || cfg.Mode;
    if (mode === 'lights') mode = 'scene';
    if (!['scene', 'slideshow', 'video'].includes(mode)) mode = 'scene';

    let sceneOn = false;
    const scene = () => {
      if (sceneOn) return;
      sceneOn = true;
      bg.className = 'bg bg--scene';
      bg.style.setProperty('--dim', 0);
      initScene();
    };

    if (mode === 'slideshow' && !startSlideshow(cfg.Slideshow)) mode = 'scene';
    if (mode === 'video' && !startVideo(cfg.Video, scene)) mode = 'scene';
    if (mode === 'scene') { scene(); return; }

    const sub = mode === 'slideshow' ? cfg.Slideshow : cfg.Video;
    bg.className = `bg bg--${mode}${sub.Blur ? ' bg--blur' : ''}`;
    bg.style.setProperty('--dim', clamp(Number(cfg.Dim) || 0, 0, 1));
  }

  function startSlideshow(cfg) {
    const layers = list(cfg.Images).filter(Boolean).map((src) => {
      const layer = el('div');
      layer.style.backgroundImage = `url("${String(src).replace(/"/g, '%22')}")`;
      $('#bgSlides').appendChild(layer);
      return layer;
    });
    if (!layers.length) return false;

    let index = Math.floor(Math.random() * layers.length);
    layers[index].classList.add('is-on');
    if (layers.length > 1) {
      const timer = setInterval(() => {
        if (!running) { clearInterval(timer); return; }
        layers[index].classList.remove('is-on');
        index = (index + 1) % layers.length;
        layers[index].classList.add('is-on');
      }, Math.max(3000, Number(cfg.Interval) || 10000));
    }
    return true;
  }

  /** Background video, always muted. Falls back to the scene on errors. */
  function startVideo(cfg, fallback) {
    if (!cfg.File) return false;
    const video = $('#bgVideo');
    video.addEventListener('error', fallback, { once: true });
    video.muted = true;
    video.src = cfg.File;
    video.play().catch(() => {});
    return true;
  }

  async function initScene() {
    if (!LOW) initBokeh();
    try {
      const res = await fetch('img/scene.svg');
      if (!res.ok) throw new Error(res.status);
      const svg = await res.text();
      $('#bgScene').innerHTML = svg;
      $('#bgPalms').innerHTML = svg;
      if (!LOW && !REDUCED) animateScene($('#bgScene svg'), $('#bgPalms svg'));
    } catch (e) {
      // Without the scene the gradient and the city lights stay
    }
  }

  const animate = (node, frames, opts) => node.animate(frames, { iterations: Infinity, ...opts });

  /** Origin of an SVG element in user units, from the first "M x,y" of its path. */
  const pathStart = (node) => {
    const m = /M\s*(-?[\d.]+)[ ,](-?[\d.]+)/.exec(node.getAttribute('d') || '');
    return m ? [parseFloat(m[1]), parseFloat(m[2])] : [0, 0];
  };

  const pivot = (node, x, y) => {
    node.style.transformBox = 'view-box';
    node.style.transformOrigin = `${x}px ${y}px`;
  };

  const mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
  });

  function animateScene(scene, palms) {
    // Searchlights swing
    $$('#searchlights path', scene).forEach((beam) => {
      const [x, y] = pathStart(beam);
      pivot(beam, x, y);
      const swing = rand(5, 8);
      animate(beam, [{ transform: `rotate(${-swing}deg)` }, { transform: `rotate(${swing}deg)` }], {
        duration: rand(8000, 13000), delay: -rand(0, 10000), direction: 'alternate', easing: 'ease-in-out',
      });
    });

    // Aircraft warning lights blink
    $$('#aircraft-lights circle', scene).forEach((c) => {
      animate(c, [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0.12, offset: 0.55 }, { opacity: 0.12, offset: 0.95 }, { opacity: 1 }], {
        duration: rand(1800, 2600), delay: -rand(0, 2600),
      });
    });

    // Palm trees sway
    $$('.palm', palms).forEach((palm) => {
      const trunk = $('path', palm);
      if (!trunk) return;
      const [x, y] = pathStart(trunk);
      pivot(palm, x, y);
      const a = rand(0.6, 1.1);
      animate(palm, [{ transform: `rotate(${-a}deg)` }, { transform: `rotate(${a}deg)` }], {
        duration: rand(4500, 7000), delay: -rand(0, 5000), direction: 'alternate', easing: 'ease-in-out',
      });
    });

    // Depth: the palms in front follow the mouse more than the city behind them
    const cur = { x: 0, y: 0 };
    const tick = (t) => {
      if (!running) return;
      const tx = mouse.x * 0.8 + Math.sin(t / 9000) * 0.3;
      const ty = mouse.y * 0.8 + Math.cos(t / 11000) * 0.2;
      cur.x += (tx - cur.x) * 0.04;
      cur.y += (ty - cur.y) * 0.04;
      scene.style.transform = `translate(${(-cur.x * 6).toFixed(2)}px, ${(-cur.y * 3).toFixed(2)}px)`;
      palms.style.transform = `translate(${(-cur.x * 26).toFixed(2)}px, ${(-cur.y * 10).toFixed(2)}px)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /** Soft city lights in the theme colours, drifting slowly and following the mouse a little. */
  function initBokeh() {
    const canvas = $('#bokeh');
    const ctx = canvas.getContext('2d');
    const SCALE = 0.5; // half resolution is enough for soft lights
    const a2 = themeRgb('accent2');
    const a1 = themeRgb('accent');
    const COLORS = [a2, a2, a1, a1, themeRgb('deep'), themeRgb('warm'), themeRgb('hl'), [246, 234, 208]];

    const sprite = ([r, g, b]) => {
      const s = 256;
      const c = document.createElement('canvas');
      c.width = c.height = s;
      const x = c.getContext('2d');
      const grad = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grad.addColorStop(0, `rgba(${r},${g},${b},0.55)`);
      grad.addColorStop(0.72, `rgba(${r},${g},${b},0.7)`);
      grad.addColorStop(0.9, `rgba(${r},${g},${b},0.3)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = grad;
      x.fillRect(0, 0, s, s);
      return c;
    };
    const sprites = COLORS.map(sprite);

    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.width = Math.ceil(innerWidth * SCALE);
      h = canvas.height = Math.ceil(innerHeight * SCALE);
    };
    resize();
    window.addEventListener('resize', resize);

    // Most lights in the middle band, like a blurred street at night
    const lights = Array.from({ length: 36 }, () => {
      const depth = Math.random();
      return {
        x: Math.random(),
        y: clamp(0.66 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.32, 0.08, 0.98),
        r: 0.012 + depth * 0.05,
        a: 0.12 + (1 - depth) * 0.3,
        depth,
        vx: rand(-1, 1) * 0.000004 * (0.4 + depth),
        vy: rand(-1, 1) * 0.0000015,
        tw: rand(0.0003, 0.0011),
        ph: rand(0, Math.PI * 2),
        img: sprites[Math.floor(Math.random() * sprites.length)],
      };
    });

    const cur = { x: 0, y: 0 };
    let last = performance.now();
    const draw = (t) => {
      if (!running) return;
      const dt = Math.min(64, t - last);
      last = t;
      cur.x += (mouse.x - cur.x) * 0.03;
      cur.y += (mouse.y - cur.y) * 0.03;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const unit = Math.max(w, h);
      for (const l of lights) {
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        if (l.x < -0.1) l.x = 1.1;
        if (l.x > 1.1) l.x = -0.1;
        const r = l.r * unit;
        const px = l.x * w - cur.x * l.depth * 28 * SCALE;
        const py = l.y * h - cur.y * l.depth * 14 * SCALE;
        ctx.globalAlpha = l.a * (0.7 + 0.3 * Math.sin(t * l.tw + l.ph));
        ctx.drawImage(l.img, px - r, py - r, r * 2, r * 2);
      }
      if (!REDUCED) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  function makeGrain() {
    const size = 160;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
  }

  /* ================================================================ Content */

  const initials = (name) => {
    const words = String(name).match(/[\p{L}\p{N}]+/gu) || ['?'];
    return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
  };

  function renderBrand() {
    const s = C.Server;
    const name = String(s.Name || '');
    document.title = name || 'Loading';
    $('#serverName').textContent = name;
    $('#slogan').textContent = s.Slogan || '';

    const mark = $('#brandMark');
    const mono = () => { mark.textContent = ''; mark.appendChild(el('span', 'brand__mono', initials(name))); };
    if (s.Logo) {
      const img = el('img');
      img.alt = name;
      img.addEventListener('error', mono, { once: true });
      img.src = s.Logo;
      mark.appendChild(img);
    } else {
      mono();
    }

    // With the big logo in the middle the small one in the top bar would only repeat it
    if (s.HeroLogo && s.Logo) {
      mark.hidden = true;
      const hero = $('#heroLogo');
      hero.alt = name;
      hero.src = s.Logo;
      hero.hidden = false;
      hero.addEventListener('error', () => { hero.hidden = true; }, { once: true });
    }
  }

  /** Text with **bold** parts into a node. */
  const richText = (node, text) => {
    node.textContent = '';
    String(text || '').split(/\*\*(.+?)\*\*/).forEach((part, i) => {
      if (part) node.append(i % 2 ? el('b', null, part) : part);
    });
  };

  function renderContent(hand) {
    const name = String(hand.name || '').trim();

    richText($('#title'), C.Title);

    const greeting = $('#greeting');
    if (name && C.Greeting && C.Greeting.includes('{name}')) {
      const [before, after] = C.Greeting.split('{name}');
      greeting.textContent = before;
      greeting.append(el('em', null, name), after || '');
    } else {
      greeting.textContent = (name ? C.Greeting : C.GreetingFallback) || '';
    }

    if (hand.players != null && hand.maxPlayers) {
      $('#players').textContent = hand.players;
      $('#maxPlayers').textContent = `/${hand.maxPlayers}`;
      $('#statPlayers').hidden = false;
    }

    if (name) {
      $('#userName').textContent = name;
      $('#userAvatar').textContent = (name.match(/[\p{L}\p{N}]/u) || ['?'])[0].toUpperCase();
      $('#user').hidden = false;
    }

    const clock = $('#clock');
    const tickClock = () => { clock.textContent = L.clock(new Date()); };
    tickClock();
    setInterval(tickClock, 10000);

    const links = $('#links');
    list(C.Links).filter((l) => l && l.Label && l.Url).forEach((l) => {
      const btn = el('button', 'link');
      btn.type = 'button';
      if (l.Icon) btn.appendChild(el('i', `${l.Icon} link__icon`));
      btn.append(l.Label, el('i', 'fa-solid fa-arrow-up-right-from-square link__ext'));
      btn.addEventListener('click', () => openUrl(l.Url));
      links.appendChild(btn);
    });

    renderEvents();
    $('#credit').hidden = C.Credit === false;
  }

  function renderEvents() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const parse = (d) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
      return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
    };

    // Past events disappear on their own, the rest is sorted by date
    const events = list(C.Events)
      .filter((e) => e && e.Title)
      .map((e) => ({ ...e, when: parse(e.Date) }))
      .filter((e) => !e.when || e.when >= today)
      .sort((a, b) => (a.when ? a.when.getTime() : Infinity) - (b.when ? b.when.getTime() : Infinity));
    if (!events.length) return;

    const listEl = $('#eventList');
    events.forEach((ev) => {
      const row = el('div', 'event');
      const date = el('div', 'event__date');
      date.append(el('b', null, ev.when ? String(ev.when.getDate()) : '-'), el('small', null, ev.when ? L.months[ev.when.getMonth()] : ''));
      const body = el('div', 'event__body');
      const badge = String(ev.Badge || '').toLowerCase();
      if (badge) {
        const kind = ['live', 'soon', 'info'].includes(badge) ? badge : 'info';
        body.appendChild(el('span', `event__badge event__badge--${kind}`, ev.BadgeText || L.badges[kind]));
      }
      body.appendChild(el('h3', null, ev.Title));
      if (ev.Time) {
        const time = el('span', 'event__time');
        time.append(el('i', 'fa-regular fa-clock'), ev.Time);
        body.appendChild(time);
      }
      row.append(date, body);
      listEl.appendChild(row);
    });
    $('#events').hidden = false;
  }

  function initTips() {
    const tips = list(C.Tips).filter(Boolean);
    if (!tips.length) { $('#tip').style.visibility = 'hidden'; return; }

    const text = $('#tipText');
    let index = Math.floor(Math.random() * tips.length);
    text.textContent = tips[index];
    if (tips.length < 2) return;
    setInterval(() => {
      text.classList.add('is-out');
      setTimeout(() => {
        index = (index + 1) % tips.length;
        text.textContent = tips[index];
        text.classList.remove('is-out');
      }, 350);
    }, Math.max(3000, Number(C.TipInterval) || 8000));
  }

  /** Static texts in index.html marked with data-t. */
  function translate() {
    root.lang = L === LOCALES.de ? 'de' : 'en';
    $$('[data-t]').forEach((node) => { node.textContent = L[node.dataset.t] || ''; });
    $('#stageTitle').textContent = L.connecting;
  }

  /* ================================================================ Hide interface */

  function initKeys(hasMusic) {
    const keys = $('#keys');
    if (hasMusic) keys.appendChild(kbd(L.keySpace, L.keyMusic));
    keys.appendChild(kbd('H', L.keyHide));
    $('#peek').appendChild(kbd('H', L.keyShow));

    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyH' || e.repeat) return;
      app.classList.toggle('is-ui-hidden');
    });
  }

  /* ================================================================ Music */

  // Volume, mute and pause survive reconnects (localStorage of the FiveM browser profile)
  const MUSIC_KEY = 'dw_loadscreen:music';
  const prefs = {
    load() {
      try { return JSON.parse(localStorage.getItem(MUSIC_KEY)) || {}; } catch (e) { return {}; }
    },
    save(p) {
      try { localStorage.setItem(MUSIC_KEY, JSON.stringify(p)); } catch (e) { /* storage not available */ }
    },
  };

  const music = { fadeOut() {} };

  /** Returns true when the player is shown. */
  function initMusic() {
    const cfg = C.Music;
    const tracks = list(cfg.Tracks).filter((t) => t && t.File).map((t) => ({ ...t }));
    if (!tracks.length) return false;

    if (cfg.Shuffle) {
      for (let i = tracks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
      }
    }

    const box = $('#music');
    const vol = $('#musicVol');
    const audio = new Audio();
    const saved = prefs.load();
    const startVolume = clamp(Number(cfg.Volume) || 0, 0, 1);
    const st = {
      volume: clamp(typeof saved.volume === 'number' ? saved.volume : startVolume, 0, 1),
      muted: !!saved.muted,
      paused: !!saved.paused,
      index: 0,
    };
    const persist = () => prefs.save({ volume: st.volume, muted: st.muted, paused: st.paused });
    const level = () => (st.muted ? 0 : st.volume);
    const isPlaying = () => !audio.paused;

    $('#musicNext').title = L.next;
    $('#musicNext').setAttribute('aria-label', L.next);
    $('#musicToggle').title = `${L.play} (${L.keySpace})`;
    $('#musicVolume').title = L.volume;
    vol.setAttribute('aria-label', L.volume);

    const render = () => {
      const playing = isPlaying();
      box.classList.toggle('is-paused', !playing);
      const hint = st.paused ? L.paused : playing ? '' : L.clickMusic;
      $('#musicHint').textContent = hint;
      box.classList.toggle('has-hint', !!hint);
      $('#musicToggle').setAttribute('aria-label', playing ? L.pause : L.play);
    };

    const fmt = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');
    const renderTime = () => { $('#musicTime').textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`; };
    setInterval(renderTime, 500);

    const applyVolume = () => {
      const v = Math.round(level() * 100);
      audio.volume = level();
      vol.value = v;
      vol.style.setProperty('--v', `${v}%`);
      $('#musicPct').textContent = v;
      box.dataset.level = v === 0 ? 0 : v < 50 ? 1 : 2;
      $('#musicMute').setAttribute('aria-label', st.muted ? L.unmute : L.mute);
    };
    const setVolume = (v) => {
      st.volume = clamp(Math.round(v * 100) / 100, 0, 1);
      st.muted = st.volume === 0;
      applyVolume();
      persist();
    };

    const start = () => {
      audio.play().catch(() => {}).then(render);
      setTimeout(render, 450);
    };
    const load = (i) => {
      st.index = (i + tracks.length) % tracks.length;
      const t = tracks[st.index];
      const title = t.Title || String(t.File).split('/').pop();
      $('#musicTitle').textContent = title;
      $('#musicTitle').title = t.Artist ? `${title} - ${t.Artist}` : title;
      audio.src = t.File;
      if (!st.paused) start();
      render();
      renderTime();
    };
    const skip = () => {
      if (!tracks.some((t) => !t.broken)) { box.hidden = true; audio.pause(); return; }
      let i = st.index;
      do i = (i + 1) % tracks.length; while (tracks[i].broken);
      load(i);
    };
    const toggle = () => {
      // If the browser blocked autoplay, the first press starts the music instead of pausing it
      if (!st.paused && !isPlaying()) { start(); return; }
      st.paused = !st.paused;
      persist();
      if (st.paused) { audio.pause(); render(); } else start();
    };

    audio.addEventListener('play', render);
    audio.addEventListener('pause', render);
    audio.addEventListener('ended', skip);
    audio.addEventListener('error', () => {
      tracks[st.index].broken = true;
      skip();
    });

    $('#musicToggle').addEventListener('click', toggle);
    $('#musicNext').addEventListener('click', skip);
    $('#musicMute').addEventListener('click', () => {
      if (st.muted && st.volume === 0) st.volume = clamp(startVolume || 0.25, 0.05, 1);
      st.muted = !st.muted;
      applyVolume();
      persist();
    });
    vol.addEventListener('input', () => setVolume(vol.value / 100));
    box.addEventListener('wheel', (e) => {
      e.preventDefault();
      setVolume(level() + (e.deltaY < 0 ? 0.05 : -0.05));
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' || e.repeat) return;
      e.preventDefault();
      // Drop focus, otherwise Space also clicks the last used button
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
      toggle();
    });
    // Browser preview: autoplay is blocked there until the first interaction
    window.addEventListener('pointerdown', (e) => {
      if (!box.contains(e.target) && !st.paused && !isPlaying()) start();
    });

    music.fadeOut = (ms) => {
      const from = audio.volume;
      const t0 = performance.now();
      const step = (t) => {
        const k = clamp((t - t0) / ms, 0, 1);
        audio.volume = from * (1 - k);
        if (k < 1) requestAnimationFrame(step);
        else audio.pause();
      };
      requestAnimationFrame(step);
    };

    applyVolume();
    box.hidden = false;
    load(0);
    return true;
  }

  /* ================================================================ Loading progress */

  const STEPS = [
    { from: 0, to: 0.1 },
    { from: 0.1, to: 0.55 },
    { from: 0.55, to: 0.88 },
    { from: 0.88, to: 1 },
  ];
  const STEP_OF_TYPE = { INIT_CORE: 0, INIT_BEFORE_MAP_LOADED: 1, INIT_AFTER_MAP_LOADED: 2, INIT_SESSION: 3 };

  const state = { step: -1, target: 0, shown: 0, done: false, counts: {}, data: { count: 0, idx: 0 }, map: 0 };
  const els = { phases: [] };

  function initProgress() {
    Object.assign(els, { pct: $('#pct'), title: $('#stageTitle'), log: $('#log') });
    const ol = $('#phases');
    STEPS.forEach((s, i) => {
      const li = el('li', 'phase');
      const bar = el('div', 'phase__bar');
      const fill = el('i');
      bar.appendChild(fill);
      const label = el('div', 'phase__label');
      label.append(el('b', null, String(i + 1).padStart(2, '0')), el('i', 'fa-solid fa-check'), L.phases[i]);
      li.append(bar, label);
      ol.appendChild(li);
      els.phases.push({ li, fill, cls: '', width: '' });
    });
    requestAnimationFrame(frame);
  }

  function setStep(i) {
    if (i <= state.step || i >= STEPS.length) return;
    state.step = i;
    els.title.textContent = L.stages[i];
    estimate(0);
  }

  /** Raises the target to a point inside the current step (k = 0..1). */
  function estimate(k) {
    const s = STEPS[state.step];
    if (!s) return;
    state.target = Math.max(state.target, s.from + (s.to - s.from) * clamp(k, 0, 1));
  }

  let lastLog = 0;
  function log(msg) {
    const now = performance.now();
    if (now - lastLog < 90) return;
    lastLog = now;
    const clean = String(msg).replace(/\^\d/g, '').replace(/\s+/g, ' ').trim();
    if (clean) els.log.textContent = clean.slice(0, 90);
  }

  function finish() {
    if (state.done) return;
    state.done = true;
    state.target = 1;
    els.title.textContent = L.ready;
    els.log.textContent = L.readyLog;
    app.classList.add('is-done');
  }

  function handle(data) {
    if (!data || !data.eventName) return;
    switch (data.eventName) {
      case 'startInitFunctionOrder':
        if (data.type in STEP_OF_TYPE) setStep(STEP_OF_TYPE[data.type]);
        state.counts[data.type] = data.count || 1;
        break;
      case 'initFunctionInvoking': {
        const step = STEP_OF_TYPE[data.type];
        if (step != null) setStep(step);
        const k = (data.idx + 1) / (state.counts[data.type] || 1);
        if (state.step === STEP_OF_TYPE[data.type]) {
          if (data.type === 'INIT_BEFORE_MAP_LOADED') estimate(k * 0.3);
          else if (data.type === 'INIT_AFTER_MAP_LOADED') estimate(0.7 + k * 0.3);
          else estimate(k);
        }
        if (data.name) log(data.name);
        break;
      }
      case 'startDataFileEntries':
        setStep(1);
        state.data = { count: data.count || 1, idx: 0 };
        break;
      case 'onDataFileEntry':
        state.data.idx++;
        if (state.step === 1) estimate(0.3 + 0.7 * (state.data.idx / state.data.count));
        if (data.name) log(data.name.split(/[\\/]/).pop());
        break;
      case 'performMapLoadFunction':
        setStep(2);
        state.map++;
        if (state.step === 2) estimate(0.7 * (1 - Math.exp(-state.map / 30)));
        break;
      case 'onLogLine':
        log(data.message);
        break;
      case 'loadProgress':
        state.target = Math.max(state.target, clamp(data.loadFraction || 0, 0, 1));
        if (state.target >= 0.999) finish();
        break;
      case 'dw:shutdown':
        finish();
        leave(Number(data.fade) || Number(C.FadeOut) || 900);
        break;
    }
  }

  let lastFrame = performance.now();
  function frame(now) {
    if (!running) return;
    const dt = Math.min(100, now - lastFrame);
    lastFrame = now;

    // Creep forward a little inside the step so nothing looks frozen
    const s = STEPS[state.step];
    if (s && !state.done) {
      const cap = s.to - 0.015;
      if (state.target < cap) state.target = Math.min(cap, state.target + dt * 0.000006);
    }

    state.shown += (state.target - state.shown) * Math.min(1, dt * 0.004);
    if (Math.abs(state.target - state.shown) < 0.0005) state.shown = state.target;

    const pct = state.done && state.shown > 0.995 ? 100 : Math.min(99, Math.floor(state.shown * 100));
    if (els.pct.textContent !== String(pct)) els.pct.textContent = pct;

    STEPS.forEach((step, i) => {
      const p = els.phases[i];
      const k = clamp((state.shown - step.from) / (step.to - step.from), 0, 1);
      const done = state.done ? state.shown > step.to - 0.002 || k >= 1 : state.step > i;
      const cls = done ? 'phase is-done' : i === state.step ? 'phase is-active' : 'phase';
      const width = `${(done ? 100 : k * 100).toFixed(1)}%`;
      if (p.cls !== cls) { p.li.className = cls; p.cls = cls; }
      if (p.width !== width) { p.fill.style.width = width; p.width = width; }
    });
    requestAnimationFrame(frame);
  }

  function leave(ms) {
    root.style.setProperty('--leave-duration', `${ms}ms`);
    app.classList.add('is-leaving');
    music.fadeOut(ms);
    setTimeout(() => { running = false; }, ms);
  }

  /* ================================================================ Demo (browser preview) */

  async function previewConfig() {
    const name = (param('config') || 'default').replace(/[^\w-]/g, '');
    try {
      const res = await fetch(`../dev/preview-${name}.json`, { cache: 'no-store' });
      return res.ok ? await res.json() : {};
    } catch (e) {
      return {};
    }
  }

  function runDemo() {
    const resources = ['oxmysql', 'ox_lib', 'ox_target', 'ox_inventory', 'pma-voice', 'qbx_core', 'qbx_vehicles', 'illenium-appearance', 'dw_loadscreen'];
    const core = ['rage::fwArchetypeManager', 'CStreaming', 'CModelInfo', 'CPedPopulation', 'CScaleformMgr', 'CNetwork'];
    const areas = ['vinewood', 'delperro', 'mirrorpark', 'lsia', 'vespucci', 'rockford', 'downtown', 'lamesa', 'sandy', 'paleto'];
    const queue = [];
    const at = (ms, data) => queue.push([ms, data]);
    let t = 900;

    at(t, { eventName: 'startInitFunctionOrder', type: 'INIT_CORE', count: core.length });
    core.forEach((name, idx) => at((t += 260), { eventName: 'initFunctionInvoking', type: 'INIT_CORE', name, idx }));

    at((t += 400), { eventName: 'startInitFunctionOrder', type: 'INIT_BEFORE_MAP_LOADED', count: 4 });
    for (let idx = 0; idx < 4; idx++) at((t += 300), { eventName: 'initFunctionInvoking', type: 'INIT_BEFORE_MAP_LOADED', name: core[idx], idx });
    at((t += 200), { eventName: 'startDataFileEntries', count: resources.length * 3 });
    resources.forEach((r) => ['stream', 'data', 'meta'].forEach((kind) =>
      at((t += 210), { eventName: 'onDataFileEntry', name: `resources/${r}/${kind}/${r}.ytyp` })));

    for (let idx = 0; idx < 60; idx++) {
      at((t += 85), { eventName: 'performMapLoadFunction', idx });
      if (idx % 6 === 0) at(t, { eventName: 'onLogLine', message: `streaming ${areas[idx / 6]}_01.ymap` });
    }
    at((t += 300), { eventName: 'startInitFunctionOrder', type: 'INIT_AFTER_MAP_LOADED', count: 3 });
    for (let idx = 0; idx < 3; idx++) at((t += 400), { eventName: 'initFunctionInvoking', type: 'INIT_AFTER_MAP_LOADED', name: core[idx + 2], idx });
    at((t += 500), { eventName: 'startInitFunctionOrder', type: 'INIT_SESSION', count: 2 });
    at((t += 900), { eventName: 'onLogLine', message: 'CNetworkSession: joining' });
    at((t += 1600), { eventName: 'loadProgress', loadFraction: 1 });

    queue.forEach(([ms, data]) => setTimeout(() => handle(data), ms));
  }

  /* ================================================================ Start */

  async function boot() {
    const handover = window.nuiHandoverData || {};
    let hand = isObj(handover.dw_loadscreen) ? handover.dw_loadscreen : {};
    let cfg = hand.config;
    if (DEMO && !isObj(cfg)) {
      cfg = await previewConfig();
      hand = { name: 'Alex', players: 87, maxPlayers: 128 };
    }

    C = merge(DEFAULTS, cfg || {});
    L = LOCALES[param('locale') || C.Locale] || LOCALES.en;
    LOW = (param('perf') || C.Performance) === 'low';
    if (LOW) app.classList.add('perf-low');

    applyTheme();
    translate();
    initBackground();
    if (!LOW) makeGrain();
    renderBrand();
    renderContent(hand);
    initTips();
    initProgress();
    initKeys(initMusic());

    // A timer instead of requestAnimationFrame, which can be paused while the window is not painted
    setTimeout(() => app.classList.remove('is-booting'), 60);
    if (DEMO) runDemo();
  }

  // Listen right away so no loading event is missed while the preview config loads
  const early = [];
  let ready = false;
  window.addEventListener('message', (e) => {
    if (ready) handle(e.data);
    else early.push(e.data);
  });

  boot().finally(() => {
    ready = true;
    early.splice(0).forEach(handle);
  });
})();
