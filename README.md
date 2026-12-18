# portfolio-website
This is a website that I will use to display my resume as well as a showcase of my projects.

## Two ways to browse

| Page | What it is |
| --- | --- |
| `index.html` | **Crossbar mode**: a handheld-console style menu. A row of category icons scrolls left/right; each category holds a looping (circular) list of items that scrolls up/down. The selected item's details show automatically in a preview pane beside the menu (a bottom sheet on phones). |
| `simple/` | **Simple view**: a plain one-page portfolio (resume, projects, contact) for people who just want to click and read. It opens in dark mode unless the visitor's system is set to light; the sun/moon button in the top bar switches between the two and remembers the choice. Its own address, https://kckchacko.github.io/portfolio-website/simple/, is the one to put on a resume. |

Each page links to the other ("Simple view" / "Crossbar mode").

### Controls (crossbar mode)

- **Keyboard**: ← → change category, ↑ ↓ move through items (the list wraps around). The preview updates as you go. Enter runs the item's action (open a link, change a setting) or moves into the preview so you can scroll it and Tab to its links; Esc goes back. WASD works too.
- **Mouse**: every visible icon is clickable. Click a category icon to jump to it, click an item to select it, and click the selected item again to run its action. The scroll wheel moves through items (Shift + wheel changes category) and scrolls the preview when the pointer is over it.
- **Touch**: tap or swipe sideways for categories, tap or swipe up/down for items, tap the bottom sheet to expand it, swipe right or use Back to collapse it.
- **Settings** category: switch to the simple view, change the background color (defaults to a color that changes each month; the swatches in the preview are clickable), toggle sound effects.

## Editing content

All text lives in **`assets/js/content.js`**, and both pages are built from it: bio, links, experience, education, skills and projects. To offer a resume PDF, add the file (for example `assets/docs/resume.pdf`) and set `resume.pdf` to its path; a download item and button then appear.

## Files

```
index.html             crossbar mode
simple/index.html      simple view (served at /simple/)
assets/js/content.js   all portfolio content (edit this)
assets/js/shared.js    icons, theme colors, helpers used by both pages
assets/js/xmb.js       crossbar menu: layout, input, preview pane, background waves
assets/js/simple.js    renders the simple view
assets/js/scheme.js    simple view light/dark mode (dark by default, follows the system, toggle overrides)
assets/css/xmb.css     crossbar styles
assets/css/simple.css  simple view styles
assets/images/         headshot
```

No build step or dependencies. To preview locally, open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000. GitHub Pages serves the same files as they are.
