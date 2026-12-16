# Wet Flamingo: animated 3D menu

A one-page menu for **Wet Flamingo**, the tapas and cocktail bar at 126 avenue de la République, La Goulette.
The look comes from the bar's own Facebook page: the magenta wordmark on a sunflower-yellow brushed circle,
bottle-green walls, walnut tables under Edison bulbs, the retro layered-sunset happy-hour posters, and the
tagline "Cozy. Loud. Ours."

When you tap a dish or drink, its 3D model builds itself on a walnut bar top in front of a green wall and a painted
yellow sun. The glass drops in, the liquid fills, the ice and garnishes land, and curved arrows point to each
ingredient. Drag the model to turn it. The left and right arrow keys step through the menu.

## Files

| path | what it is |
|------|------------|
| `index.html`, `styles.css` | the page: logo header, 3D stage, printed menu card, happy-hour section, footer |
| `app.js` | the menu data, the procedural 3D models (Three.js) and the callouts |
| `vendor/three.min.js` | Three.js r149, so the page needs no build step |
| `assets/logo*.png` | the official logo, cut out (also used as the texture of the drink coasters) |
| `assets/video/hero-waves.mp4` | header background: an 8 s seamless sunset-waves loop made with **Remotion** (`../wet-flamingo-video/remotion-hero`) |
| `assets/video/happy-hour.mp4` | the 10 s happy-hour clip made with **HyperFrames** (`../wet-flamingo-video/hyperframes-happyhour`) |

## Run it

Plain static files. Open `index.html` through any web server, for example:

```bash
cd wet-flamingo-menu && python3 -m http.server 8000   # then open http://localhost:8000
```

To publish, upload the folder as is (it is on Netlify; `netlify.toml` publishes this folder).
The only outside request is Google Fonts (Shrikhand and Instrument Sans).

## Edit the menu

Everything is in the `MENU` array at the top of `app.js`:

| field   | meaning |
|---------|---------|
| `name`, `desc`, `price`, `tags` | text shown in the card and on the stage (prices are in DT) |
| `cat`   | the category tab (`cocktails`, `shots`, `bieres`, `sushi`, `pizzas`, `tapas`) |
| `model` + `opts` | which 3D model to build (cocktail glasses, `layeredShot`, `rolls`, `pizza` with variants such as `olives`, and so on) |
| `notes` | the arrow callouts: `part` is the 3D part the arrow points to, `t` and `s` are the title and subtitle |

## Re-render the videos

```bash
# header loop (Remotion)
cd wet-flamingo-video/remotion-hero && npm install
npx remotion render SunsetWaves out/hero-waves.mp4 --codec=h264 --crf=26

# happy-hour clip (HyperFrames; texts are variables you can change in its Studio)
cd wet-flamingo-video/hyperframes-happyhour
npx hyperframes check && npx hyperframes render -o renders/happy-hour.mp4
```

Copy the results into `assets/video/`. Each video also has a `.jpg` poster, shown to visitors who turn off motion.

## Prices

Only three prices come from a published review (Lepetitjournal Tunis, January 2022):
Grand assortiment de sushi 60 DT, Hot Balls 18 DT and Pizza 4 Fromages 27 DT.
All the other prices, and most of the ingredient details, are placeholders. Check them against the current menu before going live.
