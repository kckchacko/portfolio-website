/*
 * Crossbar view.
 *
 * The menu is a row of categories (left/right, clamped at the ends). Each
 * category holds a circular list of items (up/down wraps around). The
 * selected item's details always show in the preview pane: beside the menu
 * on wide screens, as a bottom sheet on phones. Items can also carry a
 * primary action (open a link, switch view, change a setting) that Enter or
 * a second click runs. The menu itself is built from window.PORTFOLIO.
 */
(function () {
  'use strict';

  const P = window.PORTFOLIO;
  const S = window.Shared;
  const icon = S.icon;
  const esc = S.esc;
  const $ = function (sel) { return document.querySelector(sel); };
  const clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };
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

  /* ================================================================ previews */
  // Each builder returns { kicker, title, sub, body } where body is HTML.
  function paragraphs(list) { return (list || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
  function bullets(list) { return list && list.length ? '<ul>' + list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
  function chips(list) { return '<div class="chips">' + list.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</div>'; }
  function buttons(links) {
    if (!links || !links.length) return '';
    return '<div class="pv-links">' + links.map(function (l) {
      return '<a class="btn" ' + S.linkAttrs(l.url) + '>' + icon(l.icon || 'link') + '<span>' + esc(l.label) + '</span></a>';
    }).join('') + '</div>';
  }
  function joinDots(parts) { return parts.filter(Boolean).join(' · '); }

  function themeLabel() {
    const choice = S.getThemeChoice();
    const t = S.resolveTheme(choice);
    return choice === 'auto' ? 'Auto: ' + t.label + ' this month' : t.label;
  }

  function swatchGrid() {
    const choice = S.getThemeChoice();
    const auto = S.resolveTheme('auto');
    const all = [{ id: 'auto', label: 'Auto', top: auto.top, bottom: auto.bottom }].concat(S.THEMES);
    return '<div class="swatches">' + all.map(function (t) {
      const current = t.id === choice;
      return '<button type="button" class="swatch-btn' + (current ? ' is-current' : '') + '" data-theme-choice="' + esc(t.id) +
        '" aria-pressed="' + current + '"><span class="swatch" style="--a:' + esc(t.top) + ';--b:' + esc(t.bottom) + '"></span>' +
        '<span>' + esc(t.label) + '</span></button>';
    }).join('') + '</div>';
  }

  const previews = {
    about: function () {
      const img = P.headshot ? '<img class="headshot" src="' + esc(P.headshot) + '" alt="Portrait of ' + esc(P.name) + '">' : '';
      return {
        kicker: 'Profile', title: P.name, sub: joinDots([P.role, P.location]),
        body: '<div class="pv-hero">' + img + '<div>' + paragraphs(P.about) + '</div></div>' + buttons(P.links)
      };
    },
    contact: function () {
      return { kicker: 'Profile', title: 'Contact', sub: 'The best ways to reach me', body: buttons(P.links) };
    },
    job: function (j) {
      return {
        kicker: 'Resume · Experience', title: j.org, sub: j.location || '',
        body: S.positions(j).map(function (p) {
          return '<div class="pv-pos"><div class="pv-pos-head"><b>' + esc(p.role) + '</b><span>' + esc(p.dates) + '</span></div>' + bullets(p.bullets) + '</div>';
        }).join('')
      };
    },
    school: function (e) {
      return { kicker: 'Resume · Education', title: e.degree, sub: joinDots([e.school, e.dates, e.location]), body: bullets(e.details) };
    },
    skills: function () {
      return {
        kicker: 'Resume', title: 'Skills', sub: '',
        body: P.resume.skills.map(function (g) { return '<h3>' + esc(g.group) + '</h3>' + chips(g.items); }).join('')
      };
    },
    resumePdf: function () {
      return { kicker: 'Resume', title: 'Resume (PDF)', sub: 'The full document', body: '<p>Download a copy to read offline or pass along.</p>' };
    },
    project: function (p) {
      return {
        kicker: joinDots(['Projects', p.year]), title: p.title, sub: p.summary,
        body: paragraphs(p.description) +
          (p.tech && p.tech.length ? '<h3>Built with</h3>' + chips(p.tech) : '') +
          buttons(p.links)
      };
    },
    link: function (l) {
      return { kicker: 'Network', title: l.label, sub: l.handle || l.url, body: '' };
    },
    simple: function () {
      return {
        kicker: 'Settings', title: 'Simple View', sub: 'The plain portfolio layout',
        body: '<p>Everything on this menu as one scrolling page: resume, projects and contact. Handy for a quick read.</p>'
      };
    },
    theme: function () {
      return {
        kicker: 'Settings', title: 'Theme Color', sub: themeLabel(),
        body: '<p>The background changes color every month. Pick a color to keep it fixed.</p>' + swatchGrid()
      };
    },
    sound: function () {
      return {
        kicker: 'Settings', title: 'Sound Effects', sub: Sound.enabled ? 'On' : 'Off',
        body: '<p>Short synthesized blips as you move through the menu.</p>'
      };
    },
    controls: function () {
      return {
        kicker: 'Settings', title: 'Controls', sub: 'Keyboard, mouse and touch',
        body: '<dl class="controls">' +
          '<dt>Change category</dt><dd><kbd>←</kbd><kbd>→</kbd> or <kbd>A</kbd><kbd>D</kbd>, click an icon, or swipe sideways</dd>' +
          '<dt>Move through items</dt><dd><kbd>↑</kbd><kbd>↓</kbd> or <kbd>W</kbd><kbd>S</kbd>, the scroll wheel, click an item, or swipe up/down. Lists loop around.</dd>' +
          '<dt>Details</dt><dd>Shown here for whatever is selected. <kbd>Enter</kbd> moves into this pane to scroll it and reach its links.</dd>' +
          '<dt>Open a link or setting</dt><dd><kbd>Enter</kbd>, or click the selected item again</dd>' +
          '<dt>Back</dt><dd><kbd>Esc</kbd>, <kbd>Backspace</kbd> or <kbd>←</kbd></dd>' +
          '</dl>'
      };
    }
  };

  function openUrl(url) {
    if (/^https?:/i.test(url)) window.open(url, '_blank', 'noopener');
    else window.location.href = url;
  }

  /* ================================================================ menu model */
  // An item: { title, sub, icon, preview(), and optionally a primary action:
  //   href (a link) or action (a function), with actionLabel / actionIcon,
  //   and button: false to leave the action out of the preview pane }.
  function buildCategories() {
    const resumeItems = [];
    if (P.resume.pdf) {
      resumeItems.push({
        title: 'Download Resume', sub: 'PDF', icon: 'download', preview: previews.resumePdf,
        href: P.resume.pdf, actionLabel: 'Download PDF', actionIcon: 'download'
      });
    }
    P.resume.experience.forEach(function (j) {
      const latest = S.positions(j)[0];
      resumeItems.push({ title: j.org, sub: joinDots([latest.role, latest.dates]), icon: 'briefcase', preview: function () { return previews.job(j); } });
    });
    P.resume.education.forEach(function (e) {
      resumeItems.push({ title: e.degree, sub: joinDots([e.school, e.dates]), icon: 'cap', preview: function () { return previews.school(e); } });
    });
    resumeItems.push({
      title: 'Skills', icon: 'sparkle', preview: previews.skills,
      sub: P.resume.skills.map(function (g) { return g.group; }).join(' · ')
    });

    return [
      {
        label: 'Profile', icon: 'user',
        items: [
          { title: 'About Me', sub: joinDots([P.role, P.location]), icon: 'info', preview: previews.about },
          { title: 'Contact', sub: 'The best ways to reach me', icon: 'mail', preview: previews.contact }
        ]
      },
      { label: 'Resume', icon: 'document', items: resumeItems },
      {
        label: 'Projects', icon: 'gamepad',
        items: P.projects.map(function (p) {
          return { title: p.title, sub: p.summary, icon: p.icon || 'code', preview: function () { return previews.project(p); } };
        })
      },
      {
        label: 'Network', icon: 'globe',
        items: P.links.map(function (l) {
          return {
            title: l.label, sub: l.handle || l.url, icon: l.icon || 'link', preview: function () { return previews.link(l); },
            href: l.url, actionLabel: /^mailto:/i.test(l.url) ? 'Send an email' : 'Open ' + l.label, actionIcon: 'external'
          };
        })
      },
      {
        label: 'Settings', icon: 'sliders',
        items: [
          { title: 'Simple View', sub: 'Switch to the plain portfolio layout', icon: 'monitor', preview: previews.simple, href: 'simple/index.html', actionLabel: 'Switch to simple view', actionIcon: 'monitor' },
          { title: 'Theme Color', sub: themeLabel, icon: 'palette', preview: previews.theme, action: openThemeOptions, actionLabel: 'Choose color', button: false },
          {
            title: 'Sound Effects', sub: function () { return Sound.enabled ? 'On' : 'Off'; }, icon: 'speaker', preview: previews.sound,
            action: toggleSound, actionLabel: function () { return Sound.enabled ? 'Turn sound off' : 'Turn sound on'; }, actionIcon: 'speaker'
          },
          { title: 'Controls', sub: 'Keyboard, mouse and touch', icon: 'help', preview: previews.controls }
        ]
      }
    ].filter(function (c) { return c.items.length; });
  }

  function hasAction(item) { return Boolean(item.href || item.action); }
  function actionLabel(item) { return typeof item.actionLabel === 'function' ? item.actionLabel() : (item.actionLabel || 'Open'); }
  function subText(item) { return (typeof item.sub === 'function' ? item.sub() : item.sub) || ''; }

  /* ================================================================ state & DOM */
  const cats = buildCategories();
  const state = { cat: 0, sel: cats.map(function () { return 0; }), mode: 'menu', opt: null };
  const els = {
    root: $('#crossbar'), cats: $('#categories'), lists: $('#item-lists'),
    preview: $('#preview'), pvContent: $('#pv-content'), pvBack: $('#preview-back'),
    options: $('#options'), optTitle: $('#options-title'), optList: $('#options-list'),
    hintEnter: $('#hint-enter'), live: $('#live'),
    clockDate: $('#clock .clock-date'), clockTime: $('#clock .clock-time')
  };

  function build() {
    $('#status-name').innerHTML = '<b>' + esc(P.name) + '</b><span>' + esc(P.role || '') + '</span>';
    els.pvBack.innerHTML = icon('back') + '<span>Back to menu</span>';

    cats.forEach(function (cat, ci) {
      const li = document.createElement('li');
      li.className = 'cat';
      li.innerHTML = '<div class="cat-icon">' + icon(cat.icon) + '</div><span class="cat-label">' + esc(cat.label) + '</span>';
      li.addEventListener('click', function () { onCategoryClick(ci); });
      els.cats.appendChild(li);
      cat.el = li;

      const ul = document.createElement('ul');
      ul.className = 'items';
      cat.items.forEach(function (item, ii) {
        const el = document.createElement('li');
        el.className = 'item';
        el.innerHTML = '<div class="item-icon">' + icon(item.icon) + '</div>' +
          '<div class="item-text"><span class="item-title">' + esc(item.title) + '</span><span class="item-sub"></span></div>';
        el.addEventListener('click', function () { onItemClick(ci, ii); });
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
  // Wide screens put the preview beside the menu; narrow ones use a bottom sheet.
  function metrics() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const small = w <= 700 || h <= 520;
    const m = {
      wide: w >= 860 || w > h * 1.3,
      small: small,
      catSize: small ? 52 : 68,
      itemIcon: small ? 40 : 48,
      itemH: small ? 54 : 64,
      labelH: small ? 26 : 30,
      statusH: 48
    };
    m.selH = m.itemH + (small ? 12 : 18);

    if (m.wide) {
      m.focusX = Math.round(Math.max(small ? 24 : 40, w * 0.07));
      m.barY = Math.round(h * (small ? 0.24 : 0.27));
      // Full-height panel on the right, narrowed where needed so the whole
      // row of category icons fits to its left (the panel would block clicks).
      const rowWidth = m.focusX + (cats.length - 1) * (small ? 70 : 84) + m.catSize + 12;
      m.pvW = Math.round(Math.max(w * 0.42, Math.min(760, w * 0.56, w - rowWidth)));
      m.pvLeft = w - m.pvW;
      m.pvTop = 0;
      m.pvH = h;
      m.rightLimit = m.pvLeft - 4;
      m.bottomLimit = h - 52;
      const room = (m.rightLimit - 8 - m.focusX - m.catSize) / Math.max(1, cats.length - 1);
      m.catGap = Math.round(clamp(room, small ? 70 : 84, 120));
    } else {
      m.focusX = Math.round(Math.max(18, w * 0.06));
      m.barY = Math.round(h * 0.2);
      m.pvW = w;
      m.pvLeft = 0;
      m.pvH = Math.round(clamp(h * 0.36, 180, 340));
      m.pvTop = h - m.pvH;
      m.rightLimit = w - 8;
      m.bottomLimit = m.pvTop - 8;
      m.catGap = 84;
    }

    m.itemX = m.focusX + (m.catSize - m.itemIcon) / 2;
    m.textMax = Math.max(120, m.rightLimit - 12 - (m.itemX + m.itemIcon + 18));
    m.y0 = m.barY + m.catSize + m.labelH; // top of the selected item
    m.aboveGap = 10;
    m.maxAbove = Math.max(0, Math.min(2, Math.floor((m.barY - m.aboveGap - m.statusH) / m.itemH)));
    m.maxBelow = Math.max(0, Math.floor((m.bottomLimit - m.y0 - m.selH) / m.itemH));
    return m;
  }

  let M = null;

  function applyMetrics() {
    M = metrics();
    document.body.dataset.layout = M.wide ? 'wide' : 'narrow';
    const s = document.documentElement.style;
    s.setProperty('--cat-size', M.catSize + 'px');
    s.setProperty('--item-icon', M.itemIcon + 'px');
    s.setProperty('--item-h', M.itemH + 'px');
    s.setProperty('--text-max', M.textMax + 'px');
    s.setProperty('--pv-left', M.pvLeft + 'px');
    s.setProperty('--pv-top', M.pvTop + 'px');
    s.setProperty('--pv-w', M.pvW + 'px');
    s.setProperty('--pv-h', M.pvH + 'px');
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
      el.style.opacity = String(visible ? itemOpacity(d) : 0);
      el.classList.toggle('is-hidden', !visible);
      el.classList.toggle('is-selected', d === 0);
      const sub = subText(item);
      if (item.subEl.textContent !== sub) item.subEl.textContent = sub;
    });
  }

  function render() {
    cats.forEach(function (cat, ci) {
      const off = ci - state.cat;
      const x = M.focusX + off * M.catGap;
      const visible = x >= -M.catSize / 2 && x + M.catSize <= M.rightLimit;
      cat.el.style.transform = 'translate(' + x + 'px,' + M.barY + 'px)';
      cat.el.style.opacity = String(!visible ? 0 : off === 0 ? 1 : Math.max(0.35, 1 - Math.abs(off) * 0.15));
      cat.el.classList.toggle('is-hidden', !visible);
      cat.el.classList.toggle('is-active', off === 0);
      cat.listEl.classList.toggle('is-active', off === 0);
      layoutItems(cat, ci);
    });
    renderPreview(false);
    const item = currentItem();
    els.hintEnter.textContent = hasAction(item) ? actionLabel(item) : 'Details';
    announce();
  }

  // Redraw the preview pane when the selection changes (or when forced, after
  // a setting changes what it shows). New content fades in.
  let previewKey = null;
  function renderPreview(force) {
    const key = state.cat + ':' + state.sel[state.cat];
    const changed = key !== previewKey;
    if (!changed && !force) return;
    previewKey = key;

    const item = currentItem();
    const p = item.preview();
    let action = '';
    if (item.button !== false && item.href) {
      action = '<div class="pv-action"><a class="btn primary" ' + S.linkAttrs(item.href) + '>' + icon(item.actionIcon || 'link') + '<span>' + esc(actionLabel(item)) + '</span></a></div>';
    } else if (item.button !== false && item.action) {
      action = '<div class="pv-action"><button type="button" class="btn primary" data-act="primary">' + icon(item.actionIcon || 'link') + '<span>' + esc(actionLabel(item)) + '</span></button></div>';
    }
    els.pvContent.innerHTML =
      '<p class="pv-kicker">' + esc(p.kicker || '') + '</p>' +
      '<h2 class="pv-title" id="pv-title">' + esc(p.title || '') + '</h2>' +
      (p.sub ? '<p class="pv-sub">' + esc(p.sub) + '</p>' : '') +
      '<div class="pv-body">' + (p.body || '') + '</div>' + action;

    if (changed) {
      els.preview.scrollTop = 0;
      els.pvContent.classList.add('is-entering');
      void els.pvContent.offsetWidth;
      els.pvContent.classList.remove('is-entering');
    }
  }

  let lastAnnounced = '';
  function announce() {
    const cat = cats[state.cat];
    const i = state.sel[state.cat];
    const item = cat.items[i];
    const sub = subText(item).replace(/\.$/, '');
    const text = cat.label + ': ' + item.title + (sub ? ', ' + sub : '') + '. Item ' + (i + 1) + ' of ' + cat.items.length + '.';
    if (text !== lastAnnounced) { els.live.textContent = text; lastAnnounced = text; }
  }

  /* ================================================================ navigation */
  function setMode(mode) {
    state.mode = mode;
    document.body.dataset.mode = mode;
    els.options.inert = mode !== 'options';
  }

  function currentItem() { return cats[state.cat].items[state.sel[state.cat]]; }

  function setCat(ci) {
    if (ci === state.cat || ci < 0 || ci >= cats.length) return;
    state.cat = ci;
    Sound.play('move');
    render();
  }

  function moveCat(dir) { setCat(state.cat + dir); }

  function setItem(i) {
    if (i === state.sel[state.cat]) return;
    state.sel[state.cat] = i;
    Sound.play('move');
    render();
  }

  function moveItem(dir) {
    const n = cats[state.cat].items.length;
    if (n < 2) return;
    setItem(((state.sel[state.cat] + dir) % n + n) % n);
  }

  // Enter / second click: run the item's action, or move into the preview.
  function activate() {
    const item = currentItem();
    if (item.href) { Sound.play('confirm'); openUrl(item.href); }
    else if (item.action) { Sound.play('confirm'); item.action(); }
    else enterPreview();
  }

  function enterPreview() {
    Sound.play('confirm');
    setMode('preview');
    els.preview.focus({ preventScroll: true });
  }

  function exitPreview(silent) {
    if (!silent) Sound.play('back');
    setMode('menu');
    els.root.focus({ preventScroll: true });
  }

  // Clicking anything in the menu works from any mode.
  function leaveOverlays() {
    if (state.mode === 'options') { cancelOptions(); return false; }
    if (state.mode === 'preview') exitPreview(true);
    return true;
  }

  function onCategoryClick(ci) {
    if (!leaveOverlays()) return;
    setCat(ci);
  }

  function onItemClick(ci, ii) {
    if (!leaveOverlays() || ci !== state.cat) return;
    if (state.sel[ci] === ii) activate();
    else setItem(ii);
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
    renderPreview(true);
    els.root.focus({ preventScroll: true });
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

  function setTheme(choice) {
    S.setThemeChoice(choice);
    S.applyTheme(choice);
    Sound.play('confirm');
    render();
    renderPreview(true);
  }

  function toggleSound() {
    Sound.toggle();
    Sound.play('confirm');
    render();
    renderPreview(true);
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

    if (state.mode === 'preview') {
      if (k === 'Escape' || k === 'Backspace' || (k === 'ArrowLeft' && !onControl)) exitPreview();
      else if (k === 'ArrowDown' || k === 'ArrowUp') {
        els.preview.scrollBy({ top: k === 'ArrowDown' ? 90 : -90, behavior: reducedMotion ? 'auto' : 'smooth' });
      } else return; // let Tab / Enter work on links inside the preview
      e.preventDefault();
      return;
    }

    if ((k === 'Enter' || k === ' ') && onControl) return; // a focused link or button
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
  // scrolling doesn't skip half the list. Over a preview that has more to
  // show, the wheel scrolls the preview instead.
  let wheelAcc = 0;
  let wheelLockUntil = 0;
  function onWheel(e) {
    if (state.mode !== 'options' && els.preview.contains(e.target) &&
        els.preview.scrollHeight > els.preview.clientHeight + 1) return;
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
    if (state.mode === 'options') { moveOption(dir); return; }
    if (state.mode === 'preview') exitPreview(true);
    if (horizontal) moveCat(dir);
    else moveItem(dir);
  }

  // Touch: swipe sideways for categories, up/down for items (longer swipes
  // move further). Touches that start on the preview scroll it instead, and
  // a right swipe there leaves the preview. Taps fall through to click.
  let touchStart = null;
  function onTouchStart(e) {
    if (e.touches.length !== 1 || state.mode === 'options') { touchStart = null; return; }
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, inPreview: els.preview.contains(e.target) };
  }
  function onTouchEnd(e) {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    const inPreview = touchStart.inPreview;
    touchStart = null;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (inPreview) {
      if (state.mode === 'preview' && dx > 80 && ax > ay * 2) exitPreview();
      return;
    }
    if (Math.max(ax, ay) < 30) return;
    if (state.mode === 'preview') exitPreview(true);
    if (ax > ay) moveCat(dx < 0 ? 1 : -1);
    else {
      const steps = Math.min(4, Math.max(1, Math.round(ay / (M.itemH * 1.5))));
      for (let s = 0; s < steps; s++) moveItem(dy < 0 ? 1 : -1);
    }
  }

  function onPreviewClick(e) {
    if (e.target.closest('[data-act="primary"]')) { activate(); return; }
    const swatch = e.target.closest('[data-theme-choice]');
    if (swatch) { setTheme(swatch.dataset.themeChoice); return; }
    if (e.target.closest('a, button')) return;
    // On phones, tapping the sheet expands it.
    if (!M.wide && state.mode === 'menu') enterPreview();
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
  els.preview.addEventListener('click', onPreviewClick);
  // While the menu is collapsed for the preview, a click anywhere on it goes back.
  els.root.addEventListener('click', function (e) {
    if (state.mode === 'preview' && !e.target.closest('.cat, .item')) exitPreview();
  });
  els.pvBack.addEventListener('click', function () { exitPreview(); });

  // Turn transitions on only after the first layout has been painted.
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { document.body.classList.remove('booting'); });
  });

  // Small hook for debugging / tests.
  window.Crossbar = { state: state, categories: cats };
})();
