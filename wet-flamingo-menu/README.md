# Wet Flamingo — animated 3D menu

A one-page menu for **Wet Flamingo · La Goulette**, styled after the bar's identity:
a cocktail, tapas and sushi lounge with a sea view, flamingo-pink neon over a La Goulette sunset.

When you tap a dish or drink, its 3D model builds itself piece by piece: the glass drops in, the
liquid fills, then the ice and garnishes land on top. Glowing arrows then point to each ingredient.
Drag the model to turn it.

## Run it

Plain static files with no build step. Open `index.html` through any web server, for example:

```bash
cd wet-flamingo-menu && python3 -m http.server 8000   # then open http://localhost:8000
```

To publish it, upload the folder as is to Netlify, Vercel, GitHub Pages or any web host.
Three.js is bundled in `vendor/`, so the only outside request is Google Fonts.

## Edit the menu

Everything is in the `MENU` array at the top of `app.js`:

| field   | meaning |
|---------|---------|
| `name`, `desc`, `price`, `tags` | text shown in the list and the info card (prices are in DT) |
| `cat`   | the category tab (`cocktails`, `shots`, `bieres`, `sushi`, `pizzas`, `tapas`) |
| `model` + `opts` | which 3D model to build. Cocktails take a glass type (`hurricane`, `highball`, `coupe`, `martini`, `wine`, `pint`), two liquid colours (bottom→top), ice and garnishes (`straw`, `mint`, `lime`, `orange`, `pineapple`, `cherry`, `umbrella`, `strawberry`, `passion`, `foam`, `beans`, `foamhead`, `bubbles`) |
| `notes` | the arrow callouts: `part` is the 3D part the arrow points to, `t` and `s` are the title and subtitle |

## Logo

Save the official logo as `assets/logo.png`. It replaces the neon "Wet Flamingo" wordmark automatically.

## Prices

Only three prices come from a published review (Lepetitjournal Tunis, January 2022):
Grand assortiment de sushi 60 DT, Hot Balls 18 DT and Pizza 4 Fromages 27 DT.
All the other prices, and most of the ingredient details, are placeholders. Check them against the current menu before going live.
