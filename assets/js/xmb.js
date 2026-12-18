/*
 * Crossbar view.
 *
 * The menu is a row of categories (left/right, clamped at the ends). Each
 * category holds a circular list of items (up/down wraps around). Every item
 * either opens a detail panel or runs an action (open a link, switch view,
 * change a setting). The menu itself is built from window.PORTFOLIO.
 */
(function () {
  'use strict';

  const P = window.PORTFOLIO;
  const S = window.Shared;
  const icon = S.icon;
  const esc = S.esc;
  const $ = function (sel) { return document.querySelector(sel); };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================================================================ sound */
  // Tiny synthesized blips; off by default, toggled from Settings.
  const Sound = {
    enabled: S.store.get('portfolio-sound') === 'on',
    ctx: null,
    toggle: function () {
      this.enabled = !this.enabled;
      S.store.set('portfolio-sound', this.enabled ? 'on' : 'off');
    },
    play: function (kind) {
      if (!this.enabled) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = this.ctx || new AC();
      const ctx = this.ctx;
      const tones = {
        move: [[1400, 0.03]],
        confirm: [[880, 0.05], [1320, 0.08]],
        back: [[700, 0.05], [470, 0.07]]
      }[kind] || [];
      let start = ctx.currentTime;
      tones.forEach(function (tone) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = tone[0];
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.07, start + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + tone[1]);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + tone[1] + 0.02);
        start += tone[1] * 0.8;
      });
    }
  };

  /* ================================================================ panels */
  // Each builder returns { kicker, title, sub, body } where body is HTML.
  function paragraphs(list) { return (list || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
  function bullets(list) { return list && list.length ? '<ul>' + list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
  function chips(list) { return '<div class="chips">' + list.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</div>'; }
  function buttons(links) {
    if (!links || !links.length) return '';
    return '<div class="panel-links">' + links.map(function (l) {
      return '<a class="btn" ' + S.linkAttrs(l.url) + '>' + icon(l.icon || 'link') + '<span>' + esc(l.label) + '</span></a>';
    }).join('') + '</div>';
  }
  function joinDots(parts) { return parts.filter(Boolean).join(' · '); }

  const panels = {
    about: function () {
      const img = P.headshot ? '<img class="headshot" src="' + esc(P.headshot) + '" alt="Portrait of ' + esc(P.name) + '">' : '';
      return {
        kicker: 'Profile', title: P.name, sub: joinDots([P.role, P.location]),
        body: '<div class="panel-hero">' + img + '<div>' + paragraphs(P.about) + '</div></div>' + buttons(P.links)
      };
    },
    contact: function () {
      return { kicker: 'Profile', title: 'Contact', sub: 'The best ways to reach me', body: buttons(P.links) };
    },
    job: function (j) {
      return { kicker: 'Resume · Experience', title: j.role, sub: joinDots([j.org, j.dates, j.location]), body: bullets(j.bullets) };
    },
    school: function (e) {
      return { kicker: 'Resume · Education', title: e.degree, sub: joinDots([e.school, e.dates]), body: bullets(e.details) };
    },
    skills: function () {
      return {
        kicker: 'Resume', title: 'Skills', sub: '',
        body: P.resume.skills.map(function (g) { return '<h3>' + esc(g.group) + '</h3>' + chips(g.items); }).join('')
      };
    },
    project: function (p) {
      return {
        kicker: joinDots(['Projects', p.year]), title: p.title, sub: p.summary,
        body: paragraphs(p.description) +
          (p.tech && p.tech.length ? '<h3>Built with</h3>' + chips(p.tech) : '') +
          buttons(p.links)
      };
    },
    controls: function () {
      return {
        kicker: 'Settings', title: 'Controls', sub: 'Keyboard, mouse and touch',
        body: '<dl class="controls">' +
          '<dt>Change category</dt><dd><kbd>←</kbd><kbd>→</kbd> or <kbd>A</kbd><kbd>D</kbd>, click an icon, or swipe sideways</dd>' +
          '<dt>Move through items</dt><dd><kbd>↑</kbd><kbd>↓</kbd> or <kbd>W</kbd><kbd>S</kbd>, the scroll wheel, or swipe up/down. Lists loop around.</dd>' +
          '<dt>Open</dt><dd><kbd>Enter</kbd> or <kbd>Space</kbd>, or click / tap the selected item</dd>' +
          '<dt>Back</dt><dd><kbd>Esc</kbd>, <kbd>Backspace</kbd> or <kbd>←</kbd>, or swipe right on a panel</dd>' +
          '</dl>'
      };
    }
  };

  function openUrl(url) {
    if (/^https?:/i.test(url)) window.open(url, '_blank', 'noopener');
    else window.location.href = url;
  }

  /* ================================================================ menu model */
  function themeLabel() {
    const choice = S.getThemeChoice();
    const t = S.resolveTheme(choice);
    return choice === 'auto' ? 'Auto: ' + t.label + ' this month' : t.label;
  }

  function buildCategories() {
    const resumeItems = [];
    if (P.resume.pdf) {
      resumeItems.push({ title: 'Download Resume', sub: 'PDF', icon: 'download', action: function () { openUrl(P.resume.pdf); } });
    }
    P.resume.experience.forEach(function (j) {
      resumeItems.push({ title: j.role, sub: joinDots([j.org, j.dates]), icon: 'briefcase', panel: function () { return panels.job(j); } });
    });
    P.resume.education.forEach(function (e) {
      resumeItems.push({ title: e.degree, sub: joinDots([e.school, e.dates]), icon: 'cap', panel: function () { return panels.school(e); } });
    });
    resumeItems.push({
      title: 'Skills', icon: 'sparkle', panel: panels.skills,
      sub: P.resume.skills.map(function (g) { return g.group; }).join(' · ')
    });

    return [
      {
        label: 'Profile', icon: 'user',
        items: [
          { title: 'About Me', sub: joinDots([P.role, P.location]), icon: 'info', panel: panels.about },
          { title: 'Contact', sub: 'The best ways to reach me', icon: 'mail', panel: panels.contact }
        ]
      },
      { label: 'Resume', icon: 'document', items: resumeItems },
      {
        label: 'Projects', icon: 'gamepad',
        items: P.projects.map(function (p) {
          return { title: p.title, sub: p.summary, icon: p.icon || 'code', panel: function () { return panels.project(p); } };
        })
      },
      {
        label: 'Network', icon: 'globe',
        items: P.links.map(function (l) {
          return { title: l.label, sub: l.handle || l.url, icon: l.icon || 'link', action: function () { openUrl(l.url); } };
        })
      },
      {
        label: 'Settings', icon: 'sliders',
        items: [
          { title: 'Simple View', sub: 'Switch to the plain portfolio layout', icon: 'monitor', action: function () { window.location.href = 'simple.html'; } },
          { title: 'Theme Color', sub: themeLabel, icon: 'palette', action: openThemeOptions },
          { title: 'Sound Effects', sub: function () { return Sound.enabled ? 'On' : 'Off'; }, icon: 'speaker', action: toggleSound },
          { title: 'Controls', sub: 'Keyboard, mouse and touch', icon: 'help', panel: panels.controls }
        ]
      }
    ].filter(function (c) { return c.items.length; });
  }

  /* ================================================================ state & DOM */
  const cats = buildCategories();
  const state = { cat: 0, sel: cats.map(function () { return 0; }), mode: 'menu', opt: null, lastFocus: null };
  const els = {
    root: $('#crossbar'), cats: $('#categories'), lists: $('#item-lists'),
    panel: $('#panel'), panelInner: $('#panel .panel-inner'), panelBack: $('#panel-back'),
    panelKicker: $('#panel-kicker'), panelTitle: $('#panel-title'), panelSub: $('#panel-sub'), panelBody: $('#panel-body'),
    options: $('#options'), optTitle: $('#options-title'), optList: $('#options-list'),
    live: $('#live'), clockDate: $('#clock .clock-date'), clockTime: $('#clock .clock-time')
  };

  function build() {
    $('#status-name').innerHTML = '<b>' + esc(P.name) + '</b><span>' + esc(P.role || '') + '</span>';
    els.panelBack.innerHTML = icon('back') + '<span>Back</span>';

    cats.forEach(function (cat, ci) {
      const li = document.createElement('li');
      li.className = 'cat';
      li.innerHTML = '<div class="cat-icon">' + icon(cat.icon) + '</div><span class="cat-label">' + esc(cat.label) + '</span>';
      li.addEventListener('click', function () {
        if (state.mode === 'menu' && ci !== state.cat) setCat(ci);
      });
      els.cats.appendChild(li);
      cat.el = li;

      const ul = document.createElement('ul');
      ul.className = 'items';
      cat.items.forEach(function (item, ii) {
        const el = document.createElement('li');
        el.className = 'item';
        el.innerHTML = '<div class="item-icon">' + icon(item.icon) + '</div>' +
          '<div class="item-text"><span class="item-title">' + esc(item.title) + '</span><span class="item-sub"></span></div>';
        el.addEventListener('click', function () {
          if (state.mode !== 'menu' || ci !== state.cat) return;
          if (state.sel[ci] === ii) activate();
          else { state.sel[ci] = ii; Sound.play('move'); render(); }
        });
        ul.appendChild(el);
        item.el = el;
        item.subEl = el.querySelector('.item-sub');
        item.d = null;
      });
      els.lists.appendChild(ul);
      cat.listEl = ul;
    });
  }

  /* ================================================================ layout */
  function metrics() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const compact = w <= 700 || h <= 520;
    const m = {
      compact: compact,
      catSize: compact ? 52 : 68,
      catGap: compact ? 84 : 120,
      itemIcon: compact ? 40 : 48,
      itemH: compact ? 54 : 64,
      focusX: Math.round(compact ? Math.max(18, w * 0.06) : Math.max(72, w * 0.17)),
      barY: Math.round(h * (compact ? 0.24 : 0.27)),
      labelH: compact ? 26 : 30,
      statusH: 48,
      hintsH: compact ? 92 : 56
    };
    m.selH = m.itemH + (compact ? 12 : 18);
    m.itemX = m.focusX + (m.catSize - m.itemIcon) / 2;
    m.y0 = m.barY + m.catSize + m.labelH; // top of the selected item
    m.aboveGap = 10;
    // How many items fit above the category row and below the selected item.
    m.maxAbove = Math.max(0, Math.min(2, Math.floor((m.barY - m.aboveGap - m.statusH) / m.itemH)));
    m.maxBelow = Math.max(1, Math.floor((h - m.hintsH - m.y0 - m.selH) / m.itemH));
    return m;
  }

  let M = metrics();

  function applyMetrics() {
    M = metrics();
    const s = document.documentElement.style;
    s.setProperty('--cat-size', M.catSize + 'px');
    s.setProperty('--item-icon', M.itemIcon + 'px');
    s.setProperty('--item-h', M.itemH + 'px');
  }

  // Signed distance of item i from the selection in a circular list of n,
  // biased so that at most `above` items sit above the selection.
  function circularOffset(i, sel, n, above) {
    let d = ((i - sel) % n + n) % n;
    if (d > n - 1 - above) d -= n;
    return d;
  }

  function itemY(d) {
    if (d === 0) return M.y0;
    if (d > 0) return M.y0 + M.selH + (d - 1) * M.itemH;
    return M.barY - M.aboveGap + d * M.itemH;
  }

  function itemOpacity(d) {
    if (d === 0) return 1;
    if (d < 0) return d === -1 ? 0.55 : 0.3;
    return Math.max(0.3, 0.85 - (d - 1) * 0.12);
  }

  function layoutItems(cat, ci) {
    const n = cat.items.length;
    const sel = state.sel[ci];
    const above = Math.min(M.maxAbove, Math.floor((n - 1) / 2));
    cat.items.forEach(function (item, i) {
      const d = circularOffset(i, sel, n, above);
      const visible = d >= -above && d <= M.maxBelow;
      const el = item.el;
      const transform = 'translate(' + M.itemX + 'px,' + itemY(d) + 'px)';
      const opacity = visible ? itemOpacity(d) : 0;

      // An item that wrapped from one end of the loop to the other jumps
      // straight to its new spot and fades in, instead of flying across.
      if (item.d !== null && Math.abs(d - item.d) > 1) {
        el.classList.add('no-anim');
        el.style.opacity = '0';
        el.style.transform = transform;
        void el.offsetWidth; // commit the jump before re-enabling transitions
        el.classList.remove('no-anim');
      }
      item.d = d;
      el.style.transform = transform;
      el.style.opacity = String(opacity);
      el.style.pointerEvents = visible ? '' : 'none';
      el.classList.toggle('is-selected', d === 0);
      const sub = typeof item.sub === 'function' ? item.sub() : item.sub;
      if (item.subEl.textContent !== (sub || '')) item.subEl.textContent = sub || '';
    });
  }

  function render() {
    cats.forEach(function (cat, ci) {
      const off = ci - state.cat;
      const x = M.focusX + off * M.catGap;
      cat.el.style.transform = 'translate(' + x + 'px,' + M.barY + 'px)';
      cat.el.style.opacity = String(off === 0 ? 1 : Math.max(0.25, 1 - Math.abs(off) * 0.18));
      cat.el.classList.toggle('is-active', off === 0);
      cat.listEl.classList.toggle('is-active', off === 0);
      layoutItems(cat, ci);
    });
    announce();
  }

  let lastAnnounced = '';
  function announce() {
    const cat = cats[state.cat];
    const i = state.sel[state.cat];
    const item = cat.items[i];
    const sub = typeof item.sub === 'function' ? item.sub() : item.sub;
    const text = cat.label + ': ' + item.title + (sub ? ', ' + sub.replace(/\.$/, '') : '') + '. Item ' + (i + 1) + ' of ' + cat.items.length + '.';
    if (text !== lastAnnounced) { els.live.textContent = text; lastAnnounced = text; }
  }

  /* ================================================================ navigation */
  function setMode(mode) {
    state.mode = mode;
    document.body.dataset.mode = mode;
    els.panel.inert = mode !== 'panel';
    els.options.inert = mode !== 'options';
  }

  function setCat(ci) {
    if (ci === state.cat || ci < 0 || ci >= cats.length) return;
    state.cat = ci;
    Sound.play('move');
    render();
  }

  function moveCat(dir) { setCat(state.cat + dir); }

  function moveItem(dir) {
    const n = cats[state.cat].items.length;
    if (n < 2) return;
    state.sel[state.cat] = ((state.sel[state.cat] + dir) % n + n) % n;
    Sound.play('move');
    render();
  }

  function currentItem() { return cats[state.cat].items[state.sel[state.cat]]; }

  function activate() {
    const item = currentItem();
    Sound.play('confirm');
    if (item.panel) openPanel(item.panel());
    else if (item.action) item.action();
  }

  function openPanel(p) {
    els.panelKicker.textContent = p.kicker || '';
    els.panelTitle.textContent = p.title || '';
    els.panelSub.textContent = p.sub || '';
    els.panelBody.innerHTML = p.body || '';
    els.panel.scrollTop = 0;
    state.lastFocus = document.activeElement;
    setMode('panel');
    els.panelInner.focus({ preventScroll: true });
  }

  function closePanel() {
    Sound.play('back');
    setMode('menu');
    focusMenu();
  }

  function focusMenu() {
    const target = state.lastFocus && state.lastFocus !== document.body && document.contains(state.lastFocus) ? state.lastFocus : els.root;
    target.focus({ preventScroll: true });
    state.lastFocus = null;
  }

  /* ---------------------------------------------------------------- options menu */
  function openOptions(cfg) {
    state.opt = Object.assign({}, cfg, { i: cfg.index || 0 });
    els.optTitle.textContent = cfg.title;
    els.optList.innerHTML = '';
    cfg.options.forEach(function (o, i) {
      const li = document.createElement('li');
      li.className = 'option';
      li.setAttribute('role', 'option');
      li.innerHTML = (o.swatch ? '<span class="swatch" style="--a:' + esc(o.swatch[0]) + ';--b:' + esc(o.swatch[1]) + '"></span>' : '') +
        '<span>' + esc(o.label) + '</span>' + (i === cfg.index ? '<span class="check">current</span>' : '');
      li.addEventListener('click', function () {
        if (state.mode !== 'options') return;
        if (state.opt.i === i) confirmOption();
        else selectOption(i);
      });
      els.optList.appendChild(li);
    });
    state.lastFocus = document.activeElement;
    setMode('options');
    renderOptions();
  }

  function selectOption(i) {
    const o = state.opt;
    o.i = i;
    Sound.play('move');
    renderOptions();
    if (o.onMove) o.onMove(o.options[i]);
  }

  function moveOption(dir) {
    const n = state.opt.options.length;
    selectOption(((state.opt.i + dir) % n + n) % n);
  }

  function renderOptions() {
    Array.prototype.forEach.call(els.optList.children, function (li, i) {
      li.classList.toggle('is-selected', i === state.opt.i);
      li.setAttribute('aria-selected', String(i === state.opt.i));
    });
    els.optList.children[state.opt.i].scrollIntoView({ block: 'nearest' });
  }

  function confirmOption() {
    const o = state.opt;
    Sound.play('confirm');
    if (o.onConfirm) o.onConfirm(o.options[o.i]);
    closeOptions();
  }

  function cancelOptions() {
    Sound.play('back');
    if (state.opt.onCancel) state.opt.onCancel();
    closeOptions();
  }

  function closeOptions() {
    state.opt = null;
    setMode('menu');
    render();
    focusMenu();
  }

  /* ---------------------------------------------------------------- settings */
  function openThemeOptions() {
    const saved = S.getThemeChoice();
    const auto = S.resolveTheme('auto');
    const options = [{ label: 'Auto (by month)', value: 'auto', swatch: [auto.top, auto.bottom] }]
      .concat(S.THEMES.map(function (t) { return { label: t.label, value: t.id, swatch: [t.top, t.bottom] }; }));
    openOptions({
      title: 'Theme Color',
      options: options,
      index: Math.max(0, options.findIndex(function (o) { return o.value === saved; })),
      onMove: function (o) { S.applyTheme(o.value); },
      onConfirm: function (o) { S.setThemeChoice(o.value); S.applyTheme(o.value); },
      onCancel: function () { S.applyTheme(saved); }
    });
  }

  function toggleSound() {
    Sound.toggle();
    Sound.play('confirm');
    render();
  }

  /* ================================================================ input */
  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    const onControl = e.target.closest && e.target.closest('a, button, input, textarea');

    if (state.mode === 'options') {
      if (k === 'ArrowDown' || k === 's' || k === 'S') moveOption(1);
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') moveOption(-1);
      else if (k === 'Enter' || k === ' ') confirmOption();
      else if (k === 'Escape' || k === 'Backspace' || k === 'ArrowLeft') cancelOptions();
      else return;
      e.preventDefault();
      return;
    }

    if (state.mode === 'panel') {
      if (k === 'Escape' || k === 'Backspace' || (k === 'ArrowLeft' && !onControl)) closePanel();
      else if (k === 'ArrowDown' || k === 'ArrowUp') {
        els.panel.scrollBy({ top: k === 'ArrowDown' ? 90 : -90, behavior: reducedMotion ? 'auto' : 'smooth' });
      } else return; // let Tab / Enter work on links inside the panel
      e.preventDefault();
      return;
    }

    if ((k === 'Enter' || k === ' ') && onControl) return; // e.g. the "Simple view" link
    switch (k) {
      case 'ArrowLeft': case 'a': case 'A': moveCat(-1); break;
      case 'ArrowRight': case 'd': case 'D': moveCat(1); break;
      case 'ArrowUp': case 'w': case 'W': moveItem(-1); break;
      case 'ArrowDown': case 's': case 'S': moveItem(1); break;
      case 'Enter': case ' ': activate(); break;
      default: return;
    }
    e.preventDefault();
  }

  // Wheel / trackpad: one step per notch, with a short lock so momentum
  // scrolling doesn't skip half the list.
  let wheelAcc = 0;
  let wheelLockUntil = 0;
  function onWheel(e) {
    if (state.mode === 'panel') return; // the panel scrolls natively
    e.preventDefault();
    const horizontal = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const delta = horizontal ? (e.deltaX || e.deltaY) : e.deltaY;
    const now = performance.now();
    if (now < wheelLockUntil) return;
    if (Math.sign(delta) !== Math.sign(wheelAcc)) wheelAcc = 0;
    wheelAcc += e.deltaMode === 1 ? delta * 30 : delta;
    if (Math.abs(wheelAcc) < 40) return;
    const dir = Math.sign(wheelAcc);
    wheelAcc = 0;
    wheelLockUntil = now + 140;
    if (state.mode === 'options') moveOption(dir);
    else if (horizontal) moveCat(dir);
    else moveItem(dir);
  }

  // Touch: swipe sideways for categories, up/down for items (longer swipes
  // move further), swipe right on a panel to close it. Taps fall through to click.
  let touchStart = null;
  function onTouchStart(e) {
    if (e.touches.length !== 1 || state.mode === 'options') { touchStart = null; return; }
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  function onTouchEnd(e) {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    touchStart = null;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (state.mode === 'panel') {
      if (dx > 80 && ax > ay * 2) closePanel();
      return;
    }
    if (Math.max(ax, ay) < 30) return;
    if (ax > ay) moveCat(dx < 0 ? 1 : -1);
    else {
      const steps = Math.min(4, Math.max(1, Math.round(ay / (M.itemH * 1.5))));
      for (let s = 0; s < steps; s++) moveItem(dy < 0 ? 1 : -1);
    }
  }

  /* ================================================================ background waves */
  function startWaves(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const TAU = Math.PI * 2;
    let W = 0, H = 0;
    const ribbons = [
      { y: 0.6, amp: 0.07, k: 0.9, speed: 0.05, twist: 0.05, twistK: 1.3, twistSpeed: 0.07, lines: 16, alpha: 0.11, phase: 0 },
      { y: 0.66, amp: 0.05, k: 1.3, speed: -0.04, twist: 0.035, twistK: 0.8, twistSpeed: 0.05, lines: 10, alpha: 0.08, phase: 2.1 }
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // y of line i (of n) of ribbon r at x, time t. Lines share a base wave and
    // are spread by a second wave, so the ribbon pinches and fans out as it moves.
    function lineY(r, x, t, i, n) {
      const u = x / W;
      const spread = (i / (n - 1)) - 0.5;
      const base = r.y * H + Math.sin(u * r.k * TAU + t * r.speed * TAU + r.phase) * r.amp * H;
      const twist = Math.sin(u * r.twistK * TAU - t * r.twistSpeed * TAU + r.phase) * r.twist * H;
      return base + spread * (twist * 2 + 8);
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      const step = Math.max(6, W / 240);
      ribbons.forEach(function (r) {
        const fade = ctx.createLinearGradient(0, 0, W, 0);
        fade.addColorStop(0, 'rgba(255,255,255,0)');
        fade.addColorStop(0.25, 'rgba(255,255,255,' + r.alpha * 0.7 + ')');
        fade.addColorStop(0.75, 'rgba(255,255,255,' + r.alpha * 0.7 + ')');
        fade.addColorStop(1, 'rgba(255,255,255,0.01)');

        // translucent body of the ribbon
        ctx.beginPath();
        for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, lineY(r, x, t, 0, r.lines));
        for (let x = W + step; x >= -step; x -= step) ctx.lineTo(x, lineY(r, x, t, r.lines - 1, r.lines));
        ctx.closePath();
        ctx.fillStyle = fade;
        ctx.fill();

        // fine silk lines
        ctx.lineWidth = 1;
        for (let i = 0; i < r.lines; i++) {
          const edge = 1 - Math.abs(i / (r.lines - 1) - 0.5) * 2; // 1 in the middle, 0 at the edges
          ctx.strokeStyle = 'rgba(255,255,255,' + (r.alpha * (0.5 + edge)).toFixed(3) + ')';
          ctx.beginPath();
          for (let x = -step; x <= W + step; x += step) ctx.lineTo(x, lineY(r, x, t, i, r.lines));
          ctx.stroke();
        }
      });
    }

    resize();
    window.addEventListener('resize', function () { resize(); if (reducedMotion) draw(0); });
    if (reducedMotion) { draw(0); return; }
    (function loop(now) {
      draw(now / 1000);
      window.requestAnimationFrame(loop);
    })(performance.now());
  }

  /* ================================================================ clock */
  function tick() {
    const d = new Date();
    els.clockDate.textContent = (d.getMonth() + 1) + '/' + d.getDate();
    els.clockTime.textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  /* ================================================================ boot */
  build();
  applyMetrics();
  setMode('menu');
  render();
  tick();
  setInterval(tick, 15000);
  startWaves($('#waves'));
  els.root.focus({ preventScroll: true });

  window.addEventListener('keydown', onKey);
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('resize', function () { applyMetrics(); render(); });
  els.panelBack.addEventListener('click', closePanel);

  // Turn transitions on only after the first layout has been painted.
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { document.body.classList.remove('booting'); });
  });

  // Small hook for debugging / tests.
  window.Crossbar = { state: state, categories: cats };
})();
