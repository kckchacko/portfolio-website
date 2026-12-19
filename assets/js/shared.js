/*
 * Helpers shared by the crossbar view (xmb.js) and the simple view (simple.js):
 * icons, theme colors, HTML escaping and safe localStorage access.
 * Loaded in <head> so the saved theme color is applied before first paint.
 */
(function () {
  'use strict';

  // 24x24 line icons, drawn with stroke="currentColor".
  const ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    document: '<path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5M9 12h8M9 16h8M9 8h3"/>',
    gamepad: '<path d="M7 8h10a5 5 0 0 1 4.6 7l-1 2.3a2.5 2.5 0 0 1-4.3.4L14.5 16h-5l-1.8 1.7a2.5 2.5 0 0 1-4.3-.4l-1-2.3A5 5 0 0 1 7 8z"/><path d="M7 10.5v3M5.5 12h3"/><circle cx="16" cy="11" r=".6"/><circle cx="18" cy="13" r=".6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h2M10 18h10"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
    sparkle: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4 8.2 8.2 0 1 0 20 14.6z"/>',
    chart: '<path d="M4 20h16M7 17v-5M12 17V6M17 17v-8"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10M18 9v1a4 4 0 0 1-4 4H9a3 3 0 0 0-3 3"/>',
    idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14 10h4M14 14h4"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1.1.2-2.2 1.4-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.01"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };

  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || ICONS.info) + '</svg>';
  }

  // One background color per month; "auto" follows the calendar.
  const THEMES = [
    { id: 'silver', label: 'Silver', top: '#8f98a8', bottom: '#262b35' },
    { id: 'gold', label: 'Gold', top: '#c9a227', bottom: '#433409' },
    { id: 'lime', label: 'Lime', top: '#7fb03a', bottom: '#213810' },
    { id: 'blossom', label: 'Blossom', top: '#d97aa6', bottom: '#461b30' },
    { id: 'emerald', label: 'Emerald', top: '#3fa65c', bottom: '#0e3519' },
    { id: 'amethyst', label: 'Amethyst', top: '#8a63c9', bottom: '#261543' },
    { id: 'teal', label: 'Teal', top: '#2aa6a1', bottom: '#0a3533' },
    { id: 'sky', label: 'Sky', top: '#3d8fd9', bottom: '#0c2848' },
    { id: 'indigo', label: 'Indigo', top: '#6a5acd', bottom: '#1b1642' },
    { id: 'amber', label: 'Amber', top: '#d9822b', bottom: '#452307' },
    { id: 'bronze', label: 'Bronze', top: '#a8743f', bottom: '#35210e' },
    { id: 'crimson', label: 'Crimson', top: '#c43b4b', bottom: '#3f0f18' }
  ];

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode / file:// */ } },
    remove(key) { try { localStorage.removeItem(key); } catch (e) { /* private mode / file:// */ } }
  };

  const THEME_KEY = 'portfolio-theme';

  function getThemeChoice() { return store.get(THEME_KEY) || 'auto'; }
  function setThemeChoice(choice) { store.set(THEME_KEY, choice); }

  function resolveTheme(choice) {
    const monthly = THEMES[new Date().getMonth()];
    if (!choice || choice === 'auto') return monthly;
    return THEMES.find(function (t) { return t.id === choice; }) || monthly;
  }

  function applyTheme(choice) {
    const t = resolveTheme(choice);
    const s = document.documentElement.style;
    s.setProperty('--theme-top', t.top);
    s.setProperty('--theme-bottom', t.bottom);
    return t;
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Attributes for a link: external http(s) links open in a new tab.
  // The site root, worked out from this script's own address (<root>/assets/js/shared.js).
  // Paths in content.js are relative to the root, so pages in subfolders (simple/)
  // resolve them through url() instead of using them as-is.
  const ROOT = document.currentScript ? new URL('../../', document.currentScript.src).href : '';
  function url(path) {
    return !path || /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(path) ? path : ROOT + path;
  }

  // An experience entry's roles, newest first. A flat { role, dates, bullets } entry counts as one role.
  function positions(job) {
    return job.positions && job.positions.length ? job.positions : [{ role: job.role, dates: job.dates, bullets: job.bullets }];
  }

  // External links (http/https in content.js) open in a new tab; site pages don't.
  function linkAttrs(path) {
    const attrs = 'href="' + esc(url(path)) + '"';
    return /^https?:/i.test(path) ? attrs + ' target="_blank" rel="noopener"' : attrs;
  }

  window.Shared = {
    ICONS: ICONS, icon: icon, THEMES: THEMES, store: store,
    getThemeChoice: getThemeChoice, setThemeChoice: setThemeChoice,
    resolveTheme: resolveTheme, applyTheme: applyTheme,
    esc: esc, url: url, linkAttrs: linkAttrs, positions: positions
  };

  applyTheme(getThemeChoice());
})();
