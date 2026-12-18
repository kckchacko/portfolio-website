# portfolio-website
This is a website that I will use to display my resume as well as a showcase of my projects.

## Two ways to browse

| Page | What it is |
| --- | --- |
| `index.html` | **Crossbar mode**: a handheld-console style menu. A row of category icons scrolls left/right; each category holds a looping (circular) list of items that scrolls up/down. Enter opens a detail panel. |
| `simple.html` | **Simple view**: a plain one-page portfolio (resume, projects, contact) for people who just want to click and read. |

Each page links to the other ("Simple view" / "Crossbar mode").

### Controls (crossbar mode)

- **Keyboard**: ← → change category, ↑ ↓ move through items (the list wraps around), Enter opens, Esc goes back. WASD works too.
- **Mouse**: scroll wheel moves through items (Shift + wheel changes category), click an icon to jump to it, click the selected item to open it.
- **Touch**: swipe sideways for categories, up/down for items, tap to open, swipe right on a panel to close it.
- **Settings** category: switch to the simple view, change the background color (defaults to a color that changes each month), toggle sound effects.

## Editing content

All text lives in **`assets/js/content.js`**, and both pages are built from it. Lines marked `TODO` are placeholders: bio, experience, education, projects, LinkedIn and email. To offer a resume PDF, add the file (for example `assets/docs/resume.pdf`) and set `resume.pdf` to its path; a download item and button then appear.

## Files

```
index.html             crossbar mode
simple.html            simple view
assets/js/content.js   all portfolio content (edit this)
assets/js/shared.js    icons, theme colors, helpers used by both pages
assets/js/xmb.js       crossbar menu: layout, input, panels, background waves
assets/js/simple.js    renders the simple view
assets/css/xmb.css     crossbar styles
assets/css/simple.css  simple view styles
assets/images/         headshot
```

No build step or dependencies. To preview locally, open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000. GitHub Pages serves the same files as they are.
