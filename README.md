# Viento website

Static website for **Viento**, a hospitality brand with four hotels (under construction) and **Sofrá Halal Restaurant** (open, 115 Sorento, Sunset Town, Phú Quốc, An Giang).

The four hotels are shown as windows with their curtains still drawn. Visitors can see them, but opening one only explains that it's under construction and points to Facebook. The restaurant is the only open property.

No build step and no dependencies: plain HTML, CSS and a little JavaScript.

## Files

```
index.html               Brand home: hero, table request, story, Sofrá, four locked hotels
restaurant.html          Sofrá Halal Restaurant: table request, about, menu, map, directions
assets/css/styles.css    Viento brand styles, hotels (colors and fonts are variables at the top)
assets/css/sofra.css     Sofrá restaurant theme (green, gold, parchment, from the printed menu)
assets/js/main.js        Mobile menu, locked-hotel dialog, table request, footer year
assets/js/curtain.js     The moving curtain in the hero (WebGL)
assets/img/              Sea (sea.jpg), hotel windows (windows/), Sofrá ornaments, dish photos (menu/), favicon
```

## Fill in before launch

Search `restaurant.html` for `EDIT:` to find both places.

| What | Now |
| --- | --- |
| Opening hours | Shows "Message us for today's hours", linked to Facebook |
| Phone number | Hidden; a ready-made row is in a comment |

The menu on `restaurant.html` is filled in from the printed menu (starters & sides, charcoal grill, Turkish pide, sharing combos). Each dish is one `<li class="s-item">` block: copy one to add a dish, and change the price inside `<span class="s-price">`.

Dish photos are in `assets/img/menu/`. They were cropped from photos of the printed menu and upscaled 4× with an AI model (EDSR). To use better photos later, save them with the same file names (for example `hummus.jpg`) and they'll appear automatically.

It's also worth adding `"telephone"` and `"openingHours"` to the JSON-LD block in the `<head>` of `restaurant.html`. Google uses it for search results.

## Table requests

The site has no booking system. The sentence "A table at Sofrá for…" writes a message from the date, time and guests the visitor picks, copies it, and opens the restaurant's Facebook page, where the visitor sends it. Nothing is stored or sent by the site. The Facebook link is at the top of `assets/js/main.js`.

## Naming a hotel (still locked)

Each hotel in `index.html` looks like this:

```html
<h3><button class="hotel__trigger" type="button" data-locked data-hotel-name="" aria-haspopup="dialog">Viento Hotel…</button></h3>
<p>Name and location to be announced</p>
```

Change the button text and the line below it, and put the same name in `data-hotel-name` so the popup says "<name> is still under construction".

## Unlocking a hotel when it opens

1. Create its page, for example `hotel-name.html` (copy `restaurant.html` as a starting point).
2. In `index.html`, find that hotel's `<article class="hotel">`. Remove its lock icon (`<svg class="lock-icon"…>`), and replace the `<button …>` with a link:

   ```html
   <h3><a class="hotel__trigger" href="hotel-name.html">Hotel name</a></h3>
   <p>City</p>
   ```

   Swap the window image for a real photo whenever you have one.
3. Remove the lock icon from the "Hotels" link in the navigation once all hotels are open.

## Publishing

The site works on any static host. With GitHub Pages: go to the repository **Settings → Pages**, choose **Deploy from a branch**, then pick the branch and the `/ (root)` folder.

To preview locally in Visual Studio Code: open this folder, install the recommended **Live Server** extension when VS Code asks, then right-click `index.html` and choose **Open with Live Server** (or click **Go Live** in the status bar). The site opens at http://127.0.0.1:5500 and reloads whenever you save a file.

Without VS Code, open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Design notes

- Viento means wind. The idea is a window left open to the sea: a sheer curtain moves in front of the name, Sofrá is the open window, and the hotels are windows with their curtains still drawn. The curtain is the only thing that moves by itself.
- The sea and the four windows (dawn, noon, dusk, night) are computer-rendered artwork, not photos of the hotels. Replace them with real photos as each hotel opens.
- Viento colors: Deep `#12303a`, Linen `#f8f9f8`, Sky `#b7c4d2`. Marcellus for headings, Hanken Grotesk for text (supports Vietnamese; Marcellus does not, so check any Vietnamese name set in Marcellus).
- Sofrá restaurant (matches the printed menu): Green `#13231c`, Gold `#c9a45c`, Parchment `#f3e3c1`, Brown ink `#3b2616`. Cinzel for headings, EB Garamond for text (supports Vietnamese).
- The curtain pauses when it's off screen and lowers its detail on slower devices. Visitors with reduced motion turned on see it still; without WebGL they see the sea.
