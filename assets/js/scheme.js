/*
 * Light/dark mode for the simple view. Loaded in <head>, after shared.js, so the
 * mode is set before first paint.
 *
 * Dark is the default. If the visitor's system asks for light, the page follows it
 * (and keeps following it if the system setting changes). The toggle in the top bar
 * overrides both; switching back to whatever the system wants clears the override.
 */
(function () {
  'use strict';
  const KEY = 'portfolio-scheme';
  const root = document.documentElement;
  const wantsLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function saved() {
    const v = Shared.store.get(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  }
  function system() { return wantsLight && wantsLight.matches ? 'light' : 'dark'; }
  function current() { return saved() || system(); }

  function apply() {
    root.dataset.scheme = current();
    document.dispatchEvent(new CustomEvent('schemechange', { detail: root.dataset.scheme }));
  }

  function set(scheme) {
    // Matching the system again means "follow the system" from now on.
    if (scheme === system()) Shared.store.remove(KEY);
    else Shared.store.set(KEY, scheme);
    apply();
  }

  if (wantsLight) {
    const onChange = function () { if (!saved()) apply(); };
    if (wantsLight.addEventListener) wantsLight.addEventListener('change', onChange);
    else if (wantsLight.addListener) wantsLight.addListener(onChange);
  }

  window.Scheme = {
    current: current,
    set: set,
    toggle: function () { set(current() === 'dark' ? 'light' : 'dark'); }
  };
  apply();
})();
