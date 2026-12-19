/*
 * Simple view: a plain, scrollable portfolio rendered from the same
 * window.PORTFOLIO content as the crossbar view.
 */
(function () {
  'use strict';

  const P = window.PORTFOLIO;
  const S = window.Shared;
  const esc = S.esc;
  const icon = S.icon;

  function joinDots(parts) { return parts.filter(Boolean).join(' · '); }
  function bullets(list) { return list && list.length ? '<ul>' + list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
  function chips(list) { return '<div class="chips">' + list.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</div>'; }
  function linkButton(l, cls) {
    return '<a class="btn ' + (cls || '') + '" ' + S.linkAttrs(l.url) + '>' + icon(l.icon || 'link') + '<span>' + esc(l.label) + '</span></a>';
  }

  const pdfButton = P.resume.pdf ? linkButton({ label: 'Download PDF', url: P.resume.pdf, icon: 'download' }, 'primary') : '';

  // One card per employer, with each role as its own block (as on the printed resume).
  const experience = P.resume.experience.map(function (j) {
    return '<article class="entry">' +
      '<div class="entry-head"><h4>' + esc(j.org) + '</h4>' +
      (j.location ? '<span class="meta">' + esc(j.location) + '</span>' : '') + '</div>' +
      S.positions(j).map(function (p) {
        return '<div class="position"><div class="position-head"><span class="position-role">' + esc(p.role) + '</span>' +
          '<span class="meta">' + esc(p.dates) + '</span></div>' + bullets(p.bullets) + '</div>';
      }).join('') +
      '</article>';
  }).join('');

  const education = P.resume.education.map(function (e) {
    return '<article class="entry">' +
      '<div class="entry-head"><h4>' + esc(e.degree) + ' <span class="at">' + esc(e.school) + '</span></h4>' +
      '<span class="meta">' + esc(joinDots([e.dates, e.location])) + '</span></div>' +
      bullets(e.details) + '</article>';
  }).join('');

  const skills = P.resume.skills.map(function (g) {
    return '<div class="skill-group"><h4>' + esc(g.group) + '</h4>' + chips(g.items) + '</div>';
  }).join('');

  const projects = P.projects.map(function (p) {
    return '<article class="card">' +
      '<div class="card-top"><span class="card-icon">' + icon(p.icon || 'code') + '</span>' +
      (p.year ? '<span class="meta">' + esc(p.year) + '</span>' : '') + '</div>' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<p class="summary">' + esc(p.summary) + '</p>' +
      (p.description && p.description.length
        ? '<details><summary>Details</summary>' + p.description.map(function (d) { return '<p>' + esc(d) + '</p>'; }).join('') + '</details>'
        : '') +
      (p.tech && p.tech.length ? chips(p.tech) : '') +
      (p.links && p.links.length ? '<div class="card-links">' + p.links.map(function (l) { return linkButton(l, 'small'); }).join('') + '</div>' : '') +
      '</article>';
  }).join('');

  const headshot = P.headshot ? '<img class="headshot" src="' + esc(S.url(P.headshot)) + '" alt="Portrait of ' + esc(P.name) + '">' : '';

  document.getElementById('app').innerHTML =
    '<header class="hero" id="top">' +
      '<nav class="topnav" aria-label="Sections">' +
        '<a class="brand" href="#top">' + esc(P.name) + '</a>' +
        '<div class="topnav-links">' +
          '<a href="#resume">Resume</a><a href="#projects">Projects</a><a href="#contact">Contact</a>' +
          '<a class="mode" href="' + esc(S.url('index.html')) + '">' + icon('gamepad') + '<span>Crossbar mode</span></a>' +
          '<button type="button" class="scheme-toggle" id="scheme-toggle"></button>' +
        '</div>' +
      '</nav>' +
      '<div class="hero-body">' + headshot +
        '<div class="hero-text">' +
          '<h1>' + esc(P.name) + '</h1>' +
          '<p class="role">' + esc(joinDots([P.role, P.location])) + '</p>' +
          P.about.map(function (p) { return '<p class="lede">' + esc(p) + '</p>'; }).join('') +
          '<div class="cta">' +
            '<a class="btn light" href="#resume">' + icon('document') + '<span>Resume</span></a>' +
            '<a class="btn light" href="#projects">' + icon('gamepad') + '<span>Projects</span></a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</header>' +
    '<main>' +
      '<section id="resume">' +
        '<div class="section-head"><h2>Resume</h2>' + pdfButton + '</div>' +
        '<h3>Experience</h3>' + experience +
        '<h3>Education</h3>' + education +
        '<h3>Skills</h3><div class="skills">' + skills + '</div>' +
      '</section>' +
      '<section id="projects">' +
        '<div class="section-head"><h2>Projects</h2></div>' +
        '<div class="grid">' + projects + '</div>' +
      '</section>' +
      '<section id="contact">' +
        '<div class="section-head"><h2>Contact</h2></div>' +
        '<div class="contact-links">' + P.links.map(function (l) {
          return '<a class="contact" ' + S.linkAttrs(l.url) + '>' + icon(l.icon || 'link') +
            '<span><b>' + esc(l.label) + '</b><small>' + esc(l.handle || l.url) + '</small></span></a>';
        }).join('') + '</div>' +
      '</section>' +
    '</main>' +
    '<footer class="footer"><span>© ' + new Date().getFullYear() + ' ' + esc(P.name) + '</span>' +
      '<a href="' + esc(S.url('index.html')) + '">Try the crossbar mode</a></footer>';

  // Light/dark toggle (the mode itself lives in scheme.js). It shows the mode you'd switch to.
  const schemeBtn = document.getElementById('scheme-toggle');
  function syncSchemeButton() {
    const toLight = window.Scheme.current() === 'dark';
    const label = toLight ? 'Switch to light mode' : 'Switch to dark mode';
    schemeBtn.innerHTML = icon(toLight ? 'sun' : 'moon');
    schemeBtn.setAttribute('aria-label', label);
    schemeBtn.title = label;
  }
  schemeBtn.addEventListener('click', function () { window.Scheme.toggle(); });
  document.addEventListener('schemechange', syncSchemeButton);
  syncSchemeButton();
})();
