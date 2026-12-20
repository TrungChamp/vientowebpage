# Viento website

Static website for **Viento**, a hospitality brand with four hotels (under construction) and **Sofrá Halal Restaurant** (open, 115 Sorento, Sunset Town, Phú Quốc, An Giang).

The four hotels are shown as locked architectural drawings. Visitors can see them, but opening one only explains that it's under construction and points to Facebook. The restaurant is the only open property.

No build step and no dependencies: plain HTML, CSS and a little JavaScript.

## Files

```
index.html               Brand home: hero, the collection (1 open + 4 locked), story, visit
restaurant.html          Sofrá Halal Restaurant: about, menu, hours, map, directions
assets/css/styles.css    Viento brand styles, hotels (colors and fonts are variables at the top)
assets/css/sofra.css     Sofrá restaurant theme (green, gold, parchment, from the printed menu)
assets/js/main.js        Mobile menu, locked-hotel dialog, footer year
assets/img/              Hotel drawings, Sofrá ornaments (lantern, skyline, corners), dish photos (menu/), favicon
```

## Fill in before launch

Placeholders are in square brackets and show up highlighted with amber stripes. Search the HTML for `class="todo"` to find each one.

| What | Where |
| --- | --- |
| Opening days and hours | `index.html` (Visit section), `restaurant.html` (Find us) |
| Phone number | `index.html` (Visit section), `restaurant.html` (Find us) |

The menu on `restaurant.html` is filled in from the printed menu (starters & sides, charcoal grill, Turkish pide, sharing combos). Each dish is one `<li class="s-item">` block: copy one to add a dish, and change the price inside `<span class="s-price">`.

Dish photos are in `assets/img/menu/`. They were cropped from photos of the printed menu and upscaled 4× with an AI model (EDSR). To use better photos later, save them with the same file names (for example `hummus.jpg`) and they'll appear automatically.

When you replace a placeholder, remove its `<span class="todo">…</span>` wrapper too, so the stripes go away.

It's also worth adding `"telephone"` and `"openingHours"` to the JSON-LD block in the `<head>` of `restaurant.html`. Google uses it for search results.

## Naming a hotel (still locked)

Each hotel card in `index.html` looks like this:

```html
<h3><button class="property__trigger" type="button" data-locked data-hotel-name="" aria-haspopup="dialog">Viento Hotel</button></h3>
<p>Name and location to be announced</p>
```

Change the button text and the line below it, and put the same name in `data-hotel-name` so the popup says "<name> is still under construction".

## Unlocking a hotel when it opens

1. Create its page, for example `hotel-name.html` (copy `restaurant.html` as a starting point).
2. In `index.html`, replace that hotel's whole `<article class="property property--locked">…</article>` with a link card:

   ```html
   <a class="property property--locked" href="hotel-name.html">
     <div class="property__art"><img src="assets/img/hotels/hotel-tower.svg" alt="" width="320" height="240"></div>
     <div class="property__body">
       <p class="status status--open">Open now</p>
       <h3>Hotel name</h3>
       <p>City</p>
     </div>
   </a>
   ```

   The `property--locked` class here only keeps the drawing-sheet look; the lock and popup are gone because there is no lock badge or `data-locked` button. Swap the drawing for a real photo whenever you have one.
3. Remove the lock icon from the "Hotels" link in the navigation once all hotels are open.

## Publishing

The site works on any static host. With GitHub Pages: go to the repository **Settings → Pages**, choose **Deploy from a branch**, then pick the branch and the `/ (root)` folder.

To preview locally in Visual Studio Code: open this folder, install the recommended **Live Server** extension when VS Code asks, then right-click `index.html` and choose **Open with Live Server** (or click **Go Live** in the status bar). The site opens at http://127.0.0.1:5500 and reloads whenever you save a file.

Without VS Code, open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Design notes

- Viento brand and hotels: Haze `#e4e9e6`, Paper `#f5f7f4`, Slate ink `#1e2a2e`, Lamp amber `#e8a93c`. Marcellus for headings, Jost for text.
- Sofrá restaurant (matches the printed menu): Green `#13231c`, Gold `#c9a45c`, Parchment `#f3e3c1`, Brown ink `#3b2616`. Cinzel for headings, EB Garamond for text (supports Vietnamese).
- The wind animation in the hero stops for visitors who have reduced motion turned on.

