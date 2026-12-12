/* Wet Flamingo — animated 3D menu
 * Plain script (no build step). Needs vendor/three.min.js loaded first.
 * Edit the MENU array below to change names, prices, descriptions and the
 * ingredient callouts ("notes"). Each note points at a named part of the 3D model.
 */
(() => {
'use strict';
const T = THREE;
T.ColorManagement.legacyMode = false; // treat hex colours as sRGB (no washed-out pastel look)
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================================================================
 * MENU DATA — edit freely
 * notes: { part, t: title, s: subtitle, side?: 'l'|'r' }
 * ================================================================ */
const CATEGORIES = [
  { id: 'cocktails', name: 'Cocktails' },
  { id: 'shots',     name: 'Shots maison' },
  { id: 'bieres',    name: 'Bières & Vins' },
  { id: 'sushi',     name: 'Sushi' },
  { id: 'pizzas',    name: 'Pizzas' },
  { id: 'tapas',     name: 'Tapas' },
];

const MENU = [
  // ---------- Cocktails ----------
  { id: 'wet-flamingo', cat: 'cocktails', name: 'Wet Flamingo', price: 28, tags: ['Signature'], swatch: '#ff4f8b', icon: 'cocktail',
    desc: "Le cocktail de la maison : rhum ambré, passion et ananas, avec une grenadine qui coule comme le coucher de soleil sur La Goulette.",
    model: 'cocktail', opts: { glass: 'hurricane', liquid: [0xff1f5e, 0xffa64d], fill: .86, ice: 4, garnish: ['straw', 'pineapple', 'cherry', 'umbrella'] },
    notes: [
      { part: 'umbrella', t: 'Ombrelle flamingo', s: 'La touche de la maison' },
      { part: 'pineapple', t: 'Ananas frais', s: 'Quartier sur le bord du verre' },
      { part: 'cherry', t: 'Cerise amarena', s: 'Confite, à croquer' },
      { part: 'liquidTop', t: 'Rhum ambré & passion', s: 'Shaké sur glace' },
      { part: 'liquid', t: 'Dégradé de grenadine', s: 'Le « sunset » rose' },
      { part: 'ice', t: 'Glace pilée', s: 'Toujours bien frappé' },
    ] },
  { id: 'mojito', cat: 'cocktails', name: 'Mojito', price: 22, tags: ['Classique'], swatch: '#5fd08a', icon: 'cocktail',
    desc: "Rhum blanc, menthe fraîche pilée, citron vert, sucre de canne et un trait d'eau gazeuse.",
    model: 'cocktail', opts: { glass: 'highball', liquid: [0xc9f2b4, 0xeaffd9], opacity: .55, fill: .84, ice: 6, garnish: ['straw', 'mint', 'lime', 'bubbles'] },
    notes: [
      { part: 'mint', t: 'Menthe fraîche', s: 'Pilée minute' },
      { part: 'lime', t: 'Citron vert', s: 'Pressé & en rondelle' },
      { part: 'liquidTop', t: 'Rhum blanc', s: 'Sucre de canne' },
      { part: 'bubbles', t: 'Eau gazeuse', s: 'Pour les fines bulles' },
      { part: 'ice', t: 'Glaçons', s: 'À ras bord' },
    ] },
  { id: 'pornstar', cat: 'cocktails', name: 'Pornstar Martini', price: 26, tags: [], swatch: '#ffb43d', icon: 'coupe',
    desc: "Vodka vanille, purée de fruit de la passion et citron vert, servi bien frais dans une coupe.",
    model: 'cocktail', opts: { glass: 'coupe', liquid: [0xffa51f, 0xffd36b], fill: .82, garnish: ['passion'] },
    notes: [
      { part: 'passion', t: 'Demi fruit de la passion', s: 'Flotte sur le cocktail' },
      { part: 'liquidTop', t: 'Vodka vanille', s: 'Shakée sur glace' },
      { part: 'liquid', t: 'Purée de passion', s: 'Citron vert, sirop vanille' },
      { part: 'glass', t: 'Coupe glacée', s: 'Servie sans glaçons' },
    ] },
  { id: 'espresso-martini', cat: 'cocktails', name: 'Espresso Martini', price: 25, tags: [], swatch: '#7a4a2c', icon: 'martini',
    desc: "Vodka, liqueur de café et un espresso tout juste extrait, shakés jusqu'à la mousse.",
    model: 'cocktail', opts: { glass: 'martini', liquid: [0x1c0d06, 0x3a1c0e], opacity: .97, fill: .84, garnish: ['foam', 'beans'] },
    notes: [
      { part: 'beans', t: '3 grains de café', s: 'Santé, richesse, bonheur' },
      { part: 'foam', t: 'Mousse crémeuse', s: 'Née du shaker' },
      { part: 'liquid', t: 'Vodka & espresso', s: 'Liqueur de café' },
      { part: 'glass', t: 'Verre à martini', s: 'Glacé' },
    ] },
  { id: 'spritz', cat: 'cocktails', name: 'Spritz', price: 24, tags: ['Afterwork'], swatch: '#ff6a2b', icon: 'wine',
    desc: "Apéritif à l'orange amère, prosecco et eau gazeuse, sur glace avec une rondelle d'orange.",
    model: 'cocktail', opts: { glass: 'wine', liquid: [0xff4a12, 0xff8f3d], opacity: .82, fill: .78, ice: 3, garnish: ['orange', 'straw', 'bubbles'] },
    notes: [
      { part: 'orange', t: "Rondelle d'orange", s: 'Fraîche' },
      { part: 'liquidTop', t: 'Prosecco', s: '& eau gazeuse' },
      { part: 'liquid', t: 'Apéritif orange amère', s: '' },
      { part: 'ice', t: 'Glaçons', s: '' },
    ] },
  { id: 'virgin-flamingo', cat: 'cocktails', name: 'Virgin Flamingo', price: 16, tags: ['Sans alcool'], swatch: '#ff7aa8', icon: 'cocktail',
    desc: "Fraises mixées, citron vert, sirop maison et eau pétillante. Tout le rose, zéro alcool.",
    model: 'cocktail', opts: { glass: 'highball', liquid: [0xff2d6f, 0xffb8cf], opacity: .86, fill: .84, ice: 5, garnish: ['straw', 'strawberry', 'lime', 'bubbles'] },
    notes: [
      { part: 'strawberry', t: 'Fraise fraîche', s: 'Sur le bord du verre' },
      { part: 'lime', t: 'Citron vert', s: '' },
      { part: 'liquid', t: 'Fraises mixées', s: 'Sirop maison' },
      { part: 'bubbles', t: 'Eau pétillante', s: '' },
    ] },

  // ---------- Shots ----------
  { id: 'duo-shots', cat: 'shots', name: 'Duo de shots maison', price: 12, tags: ['Local'], swatch: '#e9d8ff', icon: 'shot',
    desc: "Nos deux shots locaux aux arômes floraux : l'un laiteux, l'autre souligné d'un fin trait de lait concentré.",
    model: 'shots', opts: {},
    notes: [
      { part: 'shot1', t: 'Shot laiteux', s: 'Arômes floraux', side: 'l' },
      { part: 'line', t: 'Trait de lait concentré', s: 'Le secret du barman', side: 'r' },
      { part: 'shot2', t: 'Shot rosé', s: 'Note de rose', side: 'r' },
      { part: 'tray', t: 'Servis en duo', s: 'Cul sec !', side: 'l' },
    ] },

  // ---------- Bières & vins ----------
  { id: 'pression', cat: 'bieres', name: 'Bière pression', price: 9, tags: [], swatch: '#f0a62a', icon: 'beer',
    desc: "Blonde à la pression, servie bien fraîche avec un beau col de mousse.",
    model: 'cocktail', opts: { glass: 'pint', liquid: [0xc9750f, 0xf2b437], opacity: .9, fill: .8, garnish: ['foamhead', 'bubbles'] },
    notes: [
      { part: 'foamhead', t: 'Col de mousse', s: 'Deux doigts, pas plus' },
      { part: 'liquidTop', t: 'Blonde pression', s: 'Servie à 4°C' },
      { part: 'bubbles', t: 'Fines bulles', s: '' },
      { part: 'glass', t: 'Verre givré', s: '' },
    ] },
  { id: 'vin-rouge', cat: 'bieres', name: 'Verre de vin rouge', price: 14, tags: ['Tunisie'], swatch: '#8a1734', icon: 'wine',
    desc: "Une sélection de vins tunisiens, au verre. Demandez la référence du moment.",
    model: 'cocktail', opts: { glass: 'wine', liquid: [0x3d0614, 0x6e1029], opacity: .93, fill: .42 },
    notes: [
      { part: 'liquidTop', t: 'Vin rouge tunisien', s: 'Robe rubis' },
      { part: 'glass', t: 'Verre à pied', s: 'Pour libérer les arômes' },
      { part: 'coaster', t: 'Au verre ou en bouteille', s: 'Carte des vins sur demande' },
    ] },

  // ---------- Sushi ----------
  { id: 'grand-assortiment', cat: 'sushi', name: 'Grand assortiment', price: 60, tags: ['26 pièces', 'À partager'], swatch: '#ff8a5c', icon: 'sushi',
    desc: "Nigiris, crunchy et maki — 26 pièces fraîches à partager autour d'un cocktail.",
    model: 'sushiPlatter', opts: {},
    notes: [
      { part: 'salmon', t: 'Nigiri saumon', s: 'Riz vinaigré' },
      { part: 'tuna', t: 'Nigiri thon', s: '' },
      { part: 'crunchy', t: 'Crunchy rolls', s: 'Tempura croustillant' },
      { part: 'maki', t: 'Maki', s: 'Saumon, concombre, avocat' },
      { part: 'wasabi', t: 'Wasabi', s: '' },
      { part: 'ginger', t: 'Gingembre mariné', s: '' },
      { part: 'soy', t: 'Sauce soja', s: '' },
    ] },
  { id: 'crunchy-roll', cat: 'sushi', name: 'Crunchy roll', price: 28, tags: ['8 pièces'], swatch: '#ffb36b', icon: 'sushi',
    desc: "Riz à l'extérieur, saumon et avocat à l'intérieur, tempura croustillant, mayo épicée et teriyaki.",
    model: 'rolls', opts: {},
    notes: [
      { part: 'mayo', t: 'Mayo épicée', s: '' },
      { part: 'teriyaki', t: 'Sauce teriyaki', s: '' },
      { part: 'crunch', t: 'Éclats de tempura', s: 'Le croustillant' },
      { part: 'filling', t: 'Saumon & avocat', s: '' },
      { part: 'rice', t: 'Riz & sésame', s: '' },
    ] },

  // ---------- Pizzas ----------
  { id: 'quatre-fromages', cat: 'pizzas', name: 'Pizza 4 Fromages', price: 27, tags: ['Coup de cœur'], swatch: '#f6d36b', icon: 'pizza',
    desc: "Mozzarella, gorgonzola, emmental et parmesan sur une pâte fine et dorée. La préférée des habitués.",
    model: 'pizza', opts: { variant: 'fromages' },
    notes: [
      { part: 'cheese0', t: 'Mozzarella', s: 'Filante' },
      { part: 'cheese1', t: 'Gorgonzola', s: 'Persillé' },
      { part: 'cheese2', t: 'Emmental', s: 'Gratiné' },
      { part: 'cheese3', t: 'Parmesan', s: 'Affiné' },
      { part: 'crust', t: 'Pâte fine', s: 'Bords dorés au four' },
      { part: 'slice', t: 'Coupée en 8', s: '' },
    ] },
  { id: 'stroganoff', cat: 'pizzas', name: 'Pizza Stroganoff', price: 30, tags: ['Maison'], swatch: '#b9773f', icon: 'pizza',
    desc: "Émincé de bœuf, champignons et crème, façon stroganoff, sur mozzarella.",
    model: 'pizza', opts: { variant: 'stroganoff' },
    notes: [
      { part: 'beef', t: 'Émincé de bœuf', s: 'Saisi' },
      { part: 'mushroom', t: 'Champignons', s: 'Poêlés' },
      { part: 'sauce', t: 'Crème stroganoff', s: 'Paprika doux' },
      { part: 'crust', t: 'Pâte fine', s: '' },
      { part: 'parsley', t: 'Persil frais', s: '' },
    ] },
  { id: 'pizza-ail', cat: 'pizzas', name: "Pizza à l'ail", price: 22, tags: [], swatch: '#efe2c0', icon: 'pizza',
    desc: "Crème à l'ail, mozzarella, gousses confites et persil.",
    model: 'pizza', opts: { variant: 'ail' },
    notes: [
      { part: 'garlic', t: "Gousses d'ail confites", s: '' },
      { part: 'sauce', t: "Crème à l'ail", s: '' },
      { part: 'parsley', t: 'Persil', s: '' },
      { part: 'crust', t: 'Pâte fine', s: '' },
    ] },

  // ---------- Tapas ----------
  { id: 'hot-balls', cat: 'tapas', name: 'Hot Balls', price: 18, tags: ['Best-seller'], swatch: '#d9822b', icon: 'balls',
    desc: "Boulettes de bœuf nappées de raclette fondue, servies brûlantes dans leur poêlon.",
    model: 'hotballs', opts: {},
    notes: [
      { part: 'raclette', t: 'Raclette fondue', s: 'Nappée à la minute' },
      { part: 'ball', t: 'Boulettes de bœuf', s: 'Maison' },
      { part: 'parsley', t: 'Persil frais', s: '' },
      { part: 'skillet', t: 'Poêlon en fonte', s: 'Attention, chaud !' },
    ] },
  { id: 'planche', cat: 'tapas', name: 'Planche tapas', price: 25, tags: ['À partager'], swatch: '#9ab35a', icon: 'board',
    desc: "Olives marinées, fromage, pain grillé et harissa : la planche parfaite pour l'afterwork.",
    model: 'board', opts: {},
    notes: [
      { part: 'olives', t: 'Olives marinées', s: '' },
      { part: 'harissa', t: 'Harissa', s: "À l'huile d'olive" },
      { part: 'cheese', t: 'Fromage', s: 'En dés' },
      { part: 'bread', t: 'Pain grillé', s: '' },
      { part: 'board', t: 'Planche en bois', s: 'Pour 2 à 4' },
    ] },
];

/* Small line icons for the list swatches */
const ICONS = {
  cocktail: '<path d="M8 4h8l-1 16H9z"/><path d="M9 9h6"/><path d="M14 4l3-3"/>',
  coupe: '<path d="M5 5h14c0 5-3 8-7 8s-7-3-7-8z"/><path d="M12 13v7M8 20h8"/>',
  martini: '<path d="M4 4h16l-8 9z"/><path d="M12 13v7M8 20h8"/>',
  wine: '<path d="M7 3h10c0 6-2 9-5 9s-5-3-5-9z"/><path d="M12 12v8M8 20h8"/>',
  shot: '<path d="M5 6h6l-1 12H6z"/><path d="M13 6h6l-1 12h-4z"/>',
  beer: '<path d="M6 6h10v14H6z"/><path d="M16 9h2a2 2 0 012 2v3a2 2 0 01-2 2h-2"/><path d="M6 6c0-2 2-3 3-2 1-2 4-2 5 0 1-1 3 0 2 2"/>',
  sushi: '<ellipse cx="12" cy="9" rx="8" ry="3"/><path d="M4 9v6c0 1.7 3.6 3 8 3s8-1.3 8-3V9"/><ellipse cx="12" cy="9" rx="3" ry="1"/>',
  pizza: '<path d="M12 21L3 6c6-3 12-3 18 0z"/><circle cx="10" cy="9" r="1"/><circle cx="14" cy="12" r="1"/><circle cx="12" cy="16" r="1"/>',
  balls: '<circle cx="8" cy="12" r="3.5"/><circle cx="16" cy="12" r="3.5"/><circle cx="12" cy="7" r="3.5"/><path d="M3 17h18"/>',
  board: '<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M19 12h2"/><circle cx="8" cy="12" r="1.5"/><path d="M12 11h4v3h-4z"/>',
};

/* ================================================================
 * Utilities
 * ================================================================ */
let seed = 1;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Canvas textures ---------- */
const TEX = {};
function canvasTex(key, w, h, draw, repeat) {
  if (TEX[key]) return TEX[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new T.CanvasTexture(cv);
  t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return (TEX[key] = t);
}
const texCoaster = () => canvasTex('coaster', 512, 512, (x, w) => {
  x.fillStyle = '#ff4f8b'; x.fillRect(0, 0, w, w);
  x.strokeStyle = '#ffe6ef'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, w / 2, w * .44, 0, 7); x.stroke();
  x.lineWidth = 2; x.beginPath(); x.arc(w / 2, w / 2, w * .4, 0, 7); x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '86px Yellowtail, cursive'; x.fillText('Wet', w / 2, w * .38); x.fillText('Flamingo', w / 2, w * .54);
  x.font = '600 22px Outfit, sans-serif'; x.fillText('L A   G O U L E T T E', w / 2, w * .72);
});
const texCitrus = (key, flesh, light, rind) => canvasTex(key, 256, 256, (x, w) => {
  const c = w / 2; x.fillStyle = rind; x.fillRect(0, 0, w, w);
  x.fillStyle = '#fbf6e4'; x.beginPath(); x.arc(c, c, c * .92, 0, 7); x.fill();
  for (let i = 0; i < 10; i++) {
    const a0 = i / 10 * Math.PI * 2 + .04, a1 = (i + 1) / 10 * Math.PI * 2 - .04;
    const g = x.createRadialGradient(c, c, 4, c, c, c * .85); g.addColorStop(0, light); g.addColorStop(1, flesh);
    x.fillStyle = g; x.beginPath(); x.moveTo(c, c); x.arc(c, c, c * .84, a0, a1); x.closePath(); x.fill();
  }
});
const texStripes = (key, a, b, n) => canvasTex(key, 64, 256, (x, w, h) => {
  x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b;
  for (let i = 0; i < n; i++) { x.save(); x.translate(0, i * h / n); x.transform(1, .5, 0, 1, 0, 0); x.fillRect(0, 0, w, h / n / 2); x.restore(); }
});
const texSalmon = () => canvasTex('salmon', 256, 256, (x, w) => {
  x.fillStyle = '#ff7f50'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(255,240,225,.75)'; x.lineWidth = 6;
  for (let i = -w; i < w * 2; i += 34) { x.beginPath(); x.moveTo(i, 0); x.quadraticCurveTo(i + 30, w / 2, i - 10, w); x.stroke(); }
});
const texTuna = () => canvasTex('tuna', 128, 128, (x, w) => {
  x.fillStyle = '#b3203a'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(255,120,140,.25)'; x.lineWidth = 3;
  for (let i = 0; i < w * 2; i += 18) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - w, w); x.stroke(); }
});
const texGorgonzola = () => canvasTex('gorg', 256, 256, (x, w) => {
  x.fillStyle = '#f3ecd6'; x.fillRect(0, 0, w, w); seed = 7;
  for (let i = 0; i < 40; i++) {
    x.strokeStyle = `rgba(${60 + rnd() * 30},${110 + rnd() * 40},${110 + rnd() * 40},.8)`; x.lineWidth = 1 + rnd() * 4;
    x.beginPath(); let px = rnd() * w, py = rnd() * w; x.moveTo(px, py);
    for (let k = 0; k < 4; k++) { px += (rnd() - .5) * 40; py += (rnd() - .5) * 40; x.lineTo(px, py); } x.stroke();
  }
});
const texWood = () => canvasTex('wood', 512, 256, (x, w, h) => {
  x.fillStyle = '#8b5a33'; x.fillRect(0, 0, w, h); seed = 3;
  for (let i = 0; i < 60; i++) {
    x.strokeStyle = `rgba(${50 + rnd() * 40},${28 + rnd() * 20},${12},${.15 + rnd() * .3})`; x.lineWidth = 1 + rnd() * 3;
    const y = rnd() * h; x.beginPath(); x.moveTo(0, y);
    for (let px = 0; px <= w; px += 32) x.lineTo(px, y + Math.sin(px * .02 + i) * 4); x.stroke();
  }
});
const texSpeckle = (key, base, dot) => canvasTex(key, 256, 256, (x, w) => {
  x.fillStyle = base; x.fillRect(0, 0, w, w); seed = 11;
  for (let i = 0; i < 900; i++) { x.fillStyle = dot; x.globalAlpha = .2 + rnd() * .5; x.beginPath(); x.arc(rnd() * w, rnd() * w, .5 + rnd() * 2.5, 0, 7); x.fill(); }
});
const texSeeds = () => canvasTex('seeds', 256, 256, (x, w) => {
  const c = w / 2; x.fillStyle = '#5b2a52'; x.fillRect(0, 0, w, w);
  x.fillStyle = '#f7f0d8'; x.beginPath(); x.arc(c, c, c * .96, 0, 7); x.fill();
  const g = x.createRadialGradient(c, c, 10, c, c, c * .86); g.addColorStop(0, '#ffd23f'); g.addColorStop(1, '#f39c12');
  x.fillStyle = g; x.beginPath(); x.arc(c, c, c * .86, 0, 7); x.fill(); seed = 5;
  for (let i = 0; i < 70; i++) { const a = rnd() * 7, r = rnd() * c * .78; x.fillStyle = '#1b1208';
    x.beginPath(); x.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, 5, 3.5, a, 0, 7); x.fill(); }
});
const texRadial = (key, stops) => canvasTex(key, 256, 256, (x, w) => {
  const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, w, w);
});

/* ---------- Materials ---------- */
const std = (color, rough = .6, metal = 0, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const phys = (o) => new T.MeshPhysicalMaterial(o);
const glassMat = () => phys({ color: 0xffffff, roughness: .04, metalness: 0, transparent: true, opacity: .2, clearcoat: 1,
  clearcoatRoughness: .04, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2.2, specularIntensity: 1 });
const liquidMat = (opacity = .88) => phys({ color: 0xffffff, vertexColors: true, roughness: .12, transparent: opacity < 1, opacity,
  clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.2, emissive: 0x220010, emissiveIntensity: .25 });
const iceMat = () => phys({ color: 0xe6f7ff, roughness: .08, transparent: true, opacity: .5, clearcoat: 1, envMapIntensity: 2, depthWrite: false });

/* ================================================================
 * Model building context: parts (for callouts) + build animations
 * ================================================================ */
function makeCtx() {
  const g = new T.Group(); const parts = {}; const anims = []; const updaters = []; let k = 0;
  return {
    g, parts, anims, updaters,
    add(mesh, o = {}) {
      (o.parent || g).add(mesh);
      if (o.type !== 'none') anims.push({ m: mesh, type: o.type || 'drop', delay: o.delay ?? (k++ * .06) });
      if (o.name) this.part(o.name, mesh, o.at || [0, 0, 0]);
      return mesh;
    },
    part(name, obj, at = [0, 0, 0]) { if (!parts[name]) parts[name] = { obj, at: V(...at) }; },
  };
}

/* ---------- Glass profiles (radius, height) ---------- */
const GLASSES = {
  highball:  { outer: [[.6, 0], [.64, .04], [.7, 2.3]], inner: [[.6, .2], [.66, 2.3]] },
  pint:      { outer: [[.5, 0], [.54, .05], [.68, 2.0], [.74, 2.35], [.73, 2.6]], inner: [[.46, .2], [.64, 2.0], [.7, 2.35], [.69, 2.6]] },
  hurricane: { outer: [[.55, 0], [.55, .06], [.12, .15], [.1, .45], [.36, .62], [.6, .95], [.55, 1.5], [.48, 1.85], [.63, 2.45]],
               inner: [[.3, .6], [.56, .95], [.51, 1.5], [.44, 1.85], [.59, 2.45]] },
  martini:   { outer: [[.5, 0], [.5, .04], [.06, .08], [.05, 1.1], [.9, 1.95]], inner: [[.03, 1.16], [.86, 1.95]] },
  coupe:     { outer: [[.5, 0], [.5, .04], [.06, .08], [.05, 1.05], [.42, 1.15], [.74, 1.42], [.84, 1.8]],
               inner: [[.03, 1.12], [.4, 1.2], [.7, 1.44], [.8, 1.8]] },
  wine:      { outer: [[.55, 0], [.55, .03], [.06, .07], [.05, .9], [.32, 1.0], [.64, 1.4], [.68, 1.85], [.56, 2.4]],
               inner: [[.03, .98], [.3, 1.04], [.6, 1.4], [.64, 1.85], [.53, 2.4]] },
  shot:      { outer: [[.3, 0], [.4, .9]], inner: [[.25, .2], [.36, .9]] },
};
const lathe = (pts, segs = 64) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), segs);
function glassGeo(def) {
  const pts = [[.001, 0], ...def.outer, ...[...def.inner].reverse(), [.001, def.inner[0][1]]];
  return lathe(pts, 72);
}
function innerR(def, y) {
  const p = def.inner;
  if (y <= p[0][1]) return p[0][0];
  for (let i = 1; i < p.length; i++) if (y <= p[i][1]) {
    const t = (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]); return p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t;
  }
  return p[p.length - 1][0];
}
function liquidGeo(def, fillY, colors) {
  const y0 = def.inner[0][1]; const pts = [[0, y0]];
  def.inner.forEach(p => { if (p[1] < fillY) pts.push([p[0] * .965, p[1]]); });
  pts.push([innerR(def, fillY) * .965, fillY], [0, fillY]);
  const geo = lathe(pts, 56); geo.translate(0, -y0, 0);
  const c0 = new T.Color(colors[0]), c1 = new T.Color(colors[1]), pos = geo.attributes.position, col = [];
  const h = fillY - y0, c = new T.Color();
  for (let i = 0; i < pos.count; i++) { const t = clamp(pos.getY(i) / h, 0, 1); c.copy(c0).lerp(c1, Math.pow(t, .8)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return geo;
}

/* ---------- Garnishes ---------- */
function citrusWheel(key, flesh, light, rind, r = .3) {
  const geo = new T.CylinderGeometry(r, r, .06, 32); geo.rotateX(Math.PI / 2);
  const face = std(0xffffff, .45, 0, { map: texCitrus(key, flesh, light, rind) });
  return new T.Mesh(geo, [std(new T.Color(rind), .5), face, face]);
}
function onRim(c, gx, mesh, angle, delay, name, at) {
  const pv = new T.Group(); pv.rotation.y = angle; gx.cg.add(pv);
  mesh.position.set(gx.rimR * .98, gx.rimY, 0);
  return c.add(mesh, { parent: pv, delay, type: 'drop', name, at });
}
const GARNISH = {
  straw(c, gx, d) {
    const L = (gx.rimY - gx.y0) + .8, tilt = .2;
    const tex = texStripes('straw', '#ff4f8b', '#fff4f8', 10); tex.repeat.set(1, 3);
    const m = new T.Mesh(new T.CylinderGeometry(.045, .045, L, 14), std(0xffffff, .35, 0, { map: tex }));
    const bottom = V(-.12, gx.y0 + .04, .14), dir = V(Math.sin(tilt), Math.cos(tilt), 0);
    m.position.copy(bottom).addScaledVector(dir, L / 2); m.rotation.z = -tilt;
    c.add(m, { parent: gx.cg, delay: d, type: 'drop', name: 'straw', at: [0, L / 2, 0] });
  },
  mint(c, gx, d) {
    const mat = std(0x2fa84f, .5, 0, { side: T.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const m = new T.Mesh(new T.SphereGeometry(.13, 14, 8), mat); m.scale.set(1, .16, .55);
      const a = i * 1.1, r = .12 + rnd() * .1;
      m.position.set(Math.cos(a) * r - .05, gx.fillY + .03 + rnd() * .18, Math.sin(a) * r);
      m.rotation.set(rnd() - .5, a, .6 + rnd() * .5);
      c.add(m, { parent: gx.cg, delay: d + i * .05, type: 'pop', name: 'mint', at: [0, 1, 0] });
    }
  },
  lime(c, gx, d) { onRim(c, gx, citrusWheel('lime', '#7ccf3a', '#d8f59a', '#3d8a1e'), .9, d, 'lime', [0, .3, 0]); },
  orange(c, gx, d) { onRim(c, gx, citrusWheel('orange', '#ff8c1a', '#ffd27a', '#e8650c', .36), -.5, d, 'orange', [0, .36, 0]); },
  pineapple(c, gx, d) {
    const grp = new T.Group();
    const w = new T.Mesh(new T.CylinderGeometry(.55, .55, .14, 8, 1, false, -Math.PI / 6, Math.PI / 3), std(0xffd43b, .5));
    w.rotation.x = Math.PI / 2; w.rotation.y = Math.PI / 2; grp.add(w);
    const leafMat = std(0x3f9a3a, .6, 0, { side: T.DoubleSide });
    for (let i = 0; i < 3; i++) { const l = new T.Mesh(new T.ConeGeometry(.06, .45, 4), leafMat);
      l.position.set(.4, .3 + i * .03, (i - 1) * .04); l.rotation.z = -.5 + i * .25; grp.add(l); }
    grp.position.set(0, 0, 0);
    onRim(c, gx, grp, .5, d, 'pineapple', [.3, .2, 0]);
  },
  cherry(c, gx, d) {
    const grp = new T.Group();
    grp.add(new T.Mesh(new T.SphereGeometry(.13, 24, 16), phys({ color: 0x9a0018, roughness: .15, clearcoat: 1 })));
    const curve = new T.QuadraticBezierCurve3(V(0, .1, 0), V(.05, .3, 0), V(.16, .42, 0));
    grp.add(new T.Mesh(new T.TubeGeometry(curve, 12, .012, 6), std(0x4b6b20)));
    grp.position.set(.12, 0, .12);
    const pv = new T.Group(); pv.rotation.y = .5; gx.cg.add(pv);
    grp.position.set(gx.rimR * .7, gx.rimY + .06, .2);
    c.add(grp, { parent: pv, delay: d, type: 'drop', name: 'cherry', at: [0, .05, .1] });
  },
  umbrella(c, gx, d) {
    const grp = new T.Group();
    const stick = new T.Mesh(new T.CylinderGeometry(.015, .015, 1.4, 6), std(0xd9b38c)); stick.position.y = -.7; grp.add(stick);
    const tex = canvasTex('umb', 256, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff4f8b'; x.fillRect(i * w / 8, 0, w / 8, h); } });
    const can = new T.Mesh(new T.ConeGeometry(.5, .2, 16, 1, true), std(0xffffff, .7, 0, { map: tex, side: T.DoubleSide }));
    can.position.y = .1; grp.add(can);
    grp.position.set(-gx.rimR * .55, gx.rimY + .55, -.1); grp.rotation.z = .45;
    c.add(grp, { parent: gx.cg, delay: d, type: 'drop', name: 'umbrella', at: [0, .15, .3] });
  },
  strawberry(c, gx, d) {
    const grp = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(.17, 20, 14), std(0xe0122f, .35, 0, { map: texSpeckle('straw-seeds', '#e0122f', '#ffe27a') }));
    body.scale.set(1, 1.25, 1); grp.add(body);
    for (let i = 0; i < 5; i++) { const l = new T.Mesh(new T.ConeGeometry(.05, .18, 3), std(0x2f8f2f));
      l.position.set(Math.cos(i * 1.26) * .07, .2, Math.sin(i * 1.26) * .07); l.rotation.set(Math.sin(i * 1.26) * 1.2, 0, -Math.cos(i * 1.26) * 1.2); grp.add(l); }
    onRim(c, gx, grp, -.4, d, 'strawberry', [0, .1, .1]);
  },
  passion(c, gx, d) {
    const grp = new T.Group();
    const shell = new T.Mesh(new T.SphereGeometry(.3, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std(0x5b2a52, .5, 0, { side: T.DoubleSide }));
    grp.add(shell);
    const face = new T.Mesh(new T.CircleGeometry(.295, 32), std(0xffffff, .3, 0, { map: texSeeds() })); face.rotation.x = -Math.PI / 2; face.position.y = .005; grp.add(face);
    grp.position.set(.05, gx.fillY + .1, 0); grp.rotation.z = .12;
    c.add(grp, { parent: gx.cg, delay: d, type: 'drop', name: 'passion', at: [0, .02, 0] });
  },
  foam(c, gx, d) {
    const r = innerR(gx.def, gx.fillY) * .965;
    const m = new T.Mesh(new T.CylinderGeometry(r, r * .98, .06, 48), std(0xd2a878, .9));
    m.position.y = gx.fillY + .02;
    c.add(m, { parent: gx.cg, delay: d, type: 'pop', name: 'foam', at: [r * .8, .03, 0] });
  },
  beans(c, gx, d) {
    const mat = std(0x2b160b, .35);
    [[-.12, .05], [.04, -.1], [.12, .1]].forEach(([x, z], i) => {
      const b = new T.Mesh(new T.SphereGeometry(.06, 14, 10), mat); b.scale.set(1, .6, 1.5);
      b.position.set(x, gx.fillY + .07, z); b.rotation.y = i * 1.3;
      c.add(b, { parent: gx.cg, delay: d + i * .08, type: 'drop', name: 'beans', at: [0, .05, 0] });
    });
  },
  foamhead(c, gx, d) {
    const r = innerR(gx.def, gx.fillY) * .975, r2 = innerR(gx.def, gx.fillY + .3) * .975;
    const grp = new T.Group(); const mat = std(0xfff6e6, .95);
    const cyl = new T.Mesh(new T.CylinderGeometry(r2, r, .3, 48), mat); cyl.position.y = .15; grp.add(cyl);
    const dome = new T.Mesh(new T.SphereGeometry(r2, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat); dome.scale.y = .22; dome.position.y = .3; grp.add(dome);
    grp.position.y = gx.fillY - .01;
    c.add(grp, { parent: gx.cg, delay: d, type: 'rise', name: 'foamhead', at: [r2 * .7, .32, r2 * .4] });
  },
  bubbles(c, gx, d) {
    const N = 70, pos = new Float32Array(N * 3), spd = [];
    for (let i = 0; i < N; i++) {
      const y = gx.y0 + .05 + rnd() * (gx.fillY - gx.y0 - .1), r = innerR(gx.def, y) * .8 * Math.sqrt(rnd()), a = rnd() * 7;
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); spd.push(.25 + rnd() * .5);
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: .045, transparent: true, opacity: .85, depthWrite: false,
      map: texRadial('dot', [[0, 'rgba(255,255,255,1)'], [.4, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']]) }));
    c.add(pts, { parent: gx.cg, delay: d, type: 'pop' });
    c.part('bubbles', pts, [innerR(gx.def, (gx.y0 + gx.fillY) / 2) * .5, (gx.y0 + gx.fillY) * .55, .3]);
    c.updaters.push((dt) => {
      const p = geo.attributes.position;
      for (let i = 0; i < N; i++) {
        let y = p.getY(i) + dt * spd[i];
        if (y > gx.fillY - .02) y = gx.y0 + .05;
        p.setY(i, y);
      }
      p.needsUpdate = true;
    });
  },
};

function coaster(c) {
  const side = std(0xd93a72, .7), top = std(0xffffff, .75, 0, { map: texCoaster() });
  const m = new T.Mesh(new T.CylinderGeometry(.95, .95, .05, 64), [side, top, side]);
  m.position.y = .025;
  return c.add(m, { delay: 0, type: 'pop', name: 'coaster', at: [-.85, .03, .3] });
}

/* ================================================================
 * Builders
 * ================================================================ */
const BUILDERS = {
  cocktail(c, o) {
    coaster(c);
    const def = GLASSES[o.glass];
    const cg = new T.Group(); cg.position.y = .05; c.g.add(cg);
    const rim = def.outer[def.outer.length - 1], rimR = rim[0], rimY = rim[1], y0 = def.inner[0][1];
    const fillY = y0 + (rimY - y0) * (o.fill ?? .82);
    const gx = { cg, def, rimR, rimY, y0, fillY };

    const glass = c.add(new T.Mesh(glassGeo(def), glassMat()), { parent: cg, delay: .08, type: 'drop', name: 'glass', at: [-rimR * .95, rimY * .9, rimR * .2] });
    glass.renderOrder = 3;
    const liq = new T.Mesh(liquidGeo(def, fillY, o.liquid), liquidMat(o.opacity ?? .88));
    liq.position.y = y0; liq.renderOrder = 1;
    c.add(liq, { parent: cg, delay: .5, type: 'fill' });
    const h = fillY - y0;
    c.part('liquid', liq, [-innerR(def, y0 + h * .3) * .75, h * .3, innerR(def, y0 + h * .3) * .55]);
    c.part('liquidTop', liq, [innerR(def, fillY - .1) * .7, h * .88, innerR(def, fillY - .1) * .5]);

    let d = 1.35;
    if (o.ice) {
      const im = iceMat();
      for (let i = 0; i < o.ice; i++) {
        const s = .24 + rnd() * .07, m = new T.Mesh(new T.BoxGeometry(s, s, s), im);
        const y = y0 + s * .6 + (fillY - y0 - s * .5) * (i / Math.max(1, o.ice - 1));
        const r = innerR(def, y) * .45 * rnd(), a = rnd() * 7;
        m.position.set(Math.cos(a) * r, Math.min(y, fillY - s * .1), Math.sin(a) * r);
        m.rotation.set(rnd() * .7, rnd() * 3, rnd() * .7); m.renderOrder = 2;
        c.add(m, { parent: cg, delay: d + i * .07, type: 'drop' });
        if (i === o.ice - 1) c.part('ice', m, [0, s * .4, s * .4]);
      }
      d += o.ice * .07 + .1;
    }
    (o.garnish || []).forEach((gname, i) => GARNISH[gname](c, gx, d + i * .18));
  },

  shots(c) {
    const tray = new T.Mesh(new T.CylinderGeometry(1.25, 1.3, .08, 64), std(0x1d1420, .3, .3, { map: null }));
    tray.position.y = .04; c.add(tray, { delay: 0, type: 'pop', name: 'tray', at: [-1.1, .06, .3] });
    const def = GLASSES.shot;
    [[-.48, [0xf2ece0, 0xfbf7ee], .93, 'shot1'], [.48, [0xff8fb0, 0xffd1df], .7, 'shot2']].forEach(([x, cols, op, name], i) => {
      const cg = new T.Group(); cg.position.set(x, .08, 0); cg.scale.setScalar(1.25); c.g.add(cg);
      const g = c.add(new T.Mesh(glassGeo(def), glassMat()), { parent: cg, delay: .15 + i * .15, type: 'drop' }); g.renderOrder = 3;
      const fillY = .82, liq = new T.Mesh(liquidGeo(def, fillY, cols), liquidMat(op)); liq.position.y = def.inner[0][1]; liq.renderOrder = 1;
      c.add(liq, { parent: cg, delay: .7 + i * .2, type: 'fill', name, at: [x < 0 ? -.3 : .3, .35, .15] });
      if (i === 1) {
        const ly = .5, r = innerR(def, ly) * .97;
        const line = new T.Mesh(new T.CylinderGeometry(r, r, .035, 40), std(0xfff3d6, .6));
        line.position.y = ly; line.renderOrder = 2;
        c.add(line, { parent: cg, delay: 1.4, type: 'pop', name: 'line', at: [r, 0, 0] });
      }
    });
  },

  sushiPlatter(c) {
    const wood = std(0xffffff, .6, 0, { map: texWood() });
    const board = new T.Mesh(new T.BoxGeometry(3.7, .12, 1.8), wood); board.position.y = .26;
    c.add(board, { delay: 0, type: 'pop' });
    [-1.4, 1.4].forEach(x => { const f = new T.Mesh(new T.BoxGeometry(.25, .2, 1.6), wood); f.position.set(x, .1, 0); c.add(f, { delay: .05, type: 'pop' }); });
    const top = .32, cx = .3; let d = .35;
    const rice = std(0xfbf8f0, .9), nori = std(0x16201a, .7);
    const fillings = [0xff7f50, 0x7fc35a, 0xb9e07a];
    const maki = (x, z, fi) => {
      const g = new T.Group();
      const n = new T.Mesh(new T.CylinderGeometry(.15, .15, .22, 24), nori); n.position.y = .11; g.add(n);
      const r = new T.Mesh(new T.CylinderGeometry(.13, .13, .02, 24), rice); r.position.y = .225; g.add(r);
      const f = new T.Mesh(new T.CylinderGeometry(.055, .055, .025, 16), std(fillings[fi % 3], .5)); f.position.y = .232; g.add(f);
      g.position.set(x, top, z); return g;
    };
    const crunchy = (x, z) => {
      const g = new T.Group();
      const r = new T.Mesh(new T.CylinderGeometry(.165, .165, .22, 24), std(0xffffff, .9, 0, { map: texSpeckle('sesame', '#fbf8f0', '#d8c9a3') })); r.position.y = .11; g.add(r);
      const ring = new T.Mesh(new T.RingGeometry(.07, .12, 24), std(0x16201a, .7, 0, { side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .222; g.add(ring);
      const f = new T.Mesh(new T.CircleGeometry(.07, 16), std(0xff7f50, .5)); f.rotation.x = -Math.PI / 2; f.position.y = .223; g.add(f);
      const bitMat = std(0xf0a640, .8);
      for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.BoxGeometry(.05, .03, .04), bitMat);
        b.position.set((rnd() - .5) * .2, .24, (rnd() - .5) * .2); b.rotation.y = rnd() * 3; g.add(b); }
      g.position.set(x, top, z); return g;
    };
    const nigiri = (x, z, fishTex) => {
      const g = new T.Group();
      const r = new T.Mesh(new T.CapsuleGeometry(.1, .2, 4, 12), rice); r.rotation.x = Math.PI / 2; r.scale.set(1.1, 1, .75); r.position.y = .08; g.add(r);
      const fgeo = new T.BoxGeometry(.27, .05, .46, 1, 1, 6); const p = fgeo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - Math.pow(p.getZ(i) / .23, 2) * .05);
      fgeo.computeVertexNormals();
      const f = new T.Mesh(fgeo, std(0xffffff, .35, 0, { map: fishTex })); f.position.y = .175; g.add(f);
      g.position.set(x, top, z); return g;
    };
    // row 1: nigiri
    for (let i = 0; i < 6; i++) {
      const m = nigiri(cx - 1.05 + i * .42, -.6, i % 2 ? texTuna() : texSalmon());
      c.add(m, { delay: d + i * .04, type: 'drop', name: i % 2 ? 'tuna' : 'salmon', at: [0, .2, 0] });
    }
    d += .3;
    // rows 2-3: maki
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
      const m = maki(cx - .95 + i * .38, -.18 + r * .37, i + r);
      c.add(m, { delay: d + (r * 6 + i) * .03, type: 'drop', name: 'maki', at: [0, .23, 0] });
    }
    d += .4;
    // row 4: crunchy
    for (let i = 0; i < 8; i++) {
      const m = crunchy(cx - 1.25 + i * .36, .6);
      c.add(m, { delay: d + i * .03, type: 'drop', name: 'crunchy', at: [0, .24, .1] });
    }
    d += .3;
    // wasabi + ginger on the left end
    const was = new T.Mesh(new T.SphereGeometry(.16, 16, 12), std(0x8bc34a, .85)); was.scale.set(1, .7, 1.1); was.position.set(-1.5, top + .08, -.45);
    c.add(was, { delay: d, type: 'pop', name: 'wasabi', at: [0, .1, 0] });
    const gm = std(0xffb3b8, .5, 0, { side: T.DoubleSide });
    for (let i = 0; i < 5; i++) { const s = new T.Mesh(new T.CircleGeometry(.14, 16), gm);
      s.position.set(-1.5 + (rnd() - .5) * .12, top + .05 + i * .03, .25 + (rnd() - .5) * .15); s.rotation.set(-1.2 + rnd() * .5, rnd() * 3, rnd() * .4);
      c.add(s, { delay: d + .05 + i * .04, type: 'pop', name: 'ginger', at: [0, 0, 0] }); }
    // soy dish + chopsticks
    const dish = new T.Mesh(lathe([[.001, 0], [.3, 0], [.42, .12], [.39, .12], [.27, .03], [.001, .03]], 40), std(0x161616, .25));
    dish.position.set(1.55, 0, 1.35); c.add(dish, { delay: d + .2, type: 'pop' });
    const soy = new T.Mesh(new T.CircleGeometry(.36, 32), phys({ color: 0x2a0f04, roughness: .05, clearcoat: 1 }));
    soy.rotation.x = -Math.PI / 2; soy.position.set(1.55, .08, 1.35); c.add(soy, { delay: d + .35, type: 'pop', name: 'soy', at: [.2, 0, 0] });
    const cm = std(0x2b1a12, .5);
    [-.06, .06].forEach((dz, i) => { const s = new T.Mesh(new T.CylinderGeometry(.018, .03, 2.1, 8), cm);
      s.rotation.z = Math.PI / 2; s.rotation.y = .08 * (i ? 1 : -1); s.position.set(-.3, .04, 1.25 + dz);
      c.add(s, { delay: d + .3 + i * .05, type: 'drop', name: 'chopsticks', at: [0, .5, 0] }); });
  },

  rolls(c) {
    const plate = new T.Mesh(new T.BoxGeometry(3.4, .08, 1.0), std(0xf7f3ec, .3)); plate.position.y = .04;
    c.add(plate, { delay: 0, type: 'pop' });
    const sesame = texSpeckle('sesame', '#fbf8f0', '#d8c9a3'); let d = .25;
    for (let i = 0; i < 8; i++) {
      const g = new T.Group();
      const r = new T.Mesh(new T.CylinderGeometry(.19, .19, .26, 28), std(0xffffff, .9, 0, { map: sesame })); r.position.y = .13; g.add(r);
      const ring = new T.Mesh(new T.RingGeometry(.09, .15, 28), std(0x16201a, .7, 0, { side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .262; g.add(ring);
      const sal = new T.Mesh(new T.CircleGeometry(.09, 20, 0, Math.PI), std(0xff7f50, .4)); sal.rotation.x = -Math.PI / 2; sal.position.y = .263; g.add(sal);
      const avo = new T.Mesh(new T.CircleGeometry(.09, 20, Math.PI, Math.PI), std(0x9ccc65, .5)); avo.rotation.x = -Math.PI / 2; avo.position.y = .263; g.add(avo);
      const bitMat = std(0xf0a640, .8);
      for (let k = 0; k < 7; k++) { const b = new T.Mesh(new T.BoxGeometry(.06, .03, .05), bitMat);
        b.position.set((rnd() - .5) * .26, .28, (rnd() - .5) * .26); b.rotation.set(rnd(), rnd() * 3, rnd()); g.add(b); }
      g.position.set(-1.4 + i * .4, .08, 0); g.rotation.x = -.06;
      c.add(g, { delay: d + i * .06, type: 'drop' });
      if (i === 2) { c.part('rice', r, [0, -.04, .19]); c.part('filling', sal, [0, 0, 0]); c.part('crunch', g, [0, .29, 0]); }
    }
    d += .8;
    const zig = (yOff, zAmp, color, name, delay, phase) => {
      const pts = []; for (let i = 0; i <= 40; i++) { const x = -1.55 + i * (3.1 / 40); pts.push(V(x, .41 + yOff, Math.sin(i * .48 + phase) * zAmp)); }
      const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, .022, 8), phys({ color, roughness: .2, clearcoat: 1 }));
      c.add(m, { delay, type: 'pop', name, at: [0, 0, 0] });
      c.parts[name].at.copy(pts[30]);
    };
    zig(0, .13, 0xff7a3d, 'mayo', d, 0);
    zig(.015, .1, 0x4a1f0c, 'teriyaki', d + .2, 2.2);
  },

  pizza(c, o) {
    const v = o.variant, R = 1.55, N = 8;
    const board = new T.Mesh(new T.CylinderGeometry(R + .25, R + .25, .1, 64), std(0xffffff, .6, 0, { map: texWood() }));
    board.position.y = .05; c.add(board, { delay: 0, type: 'pop' });
    const dough = std(0xedc48c, .85), crustM = std(0xc98a3f, .7), sauceCol = v === 'fromages' ? 0xc8402a : v === 'ail' ? 0xf4ead0 : 0xe8c9a0;
    const sauceM = std(sauceCol, .5);
    const cheeseMats = v === 'fromages'
      ? [std(0xfff1d0, .45), std(0xffffff, .5, 0, { map: texGorgonzola() }), std(0xf8d76d, .4), std(0xf0c060, .7, 0, { map: texSpeckle('parm', '#f2cf7a', '#c79436') })]
      : [std(0xfff0c8, .45)];
    const len = Math.PI * 2 / N;
    for (let i = 0; i < N; i++) {
      const outer = new T.Group(), sl = new T.Group(); outer.add(sl);
      const th0 = i * len + .006, tl = len - .012;
      const base = new T.Mesh(new T.CylinderGeometry(R - .08, R - .08, .08, 10, 1, false, th0, tl), dough); base.position.y = .14; sl.add(base);
      const sauce = new T.Mesh(new T.CylinderGeometry(R - .16, R - .16, .02, 10, 1, false, th0, tl), sauceM); sauce.position.y = .19; sl.add(sauce);
      const cm = cheeseMats[v === 'fromages' ? Math.floor(i / 2) : 0];
      const cheese = new T.Mesh(new T.CylinderGeometry(R - .22, R - .22, .03, 10, 1, false, th0, tl), cm); cheese.position.y = .21; sl.add(cheese);
      const tg = new T.TorusGeometry(R - .12, .11, 10, 10, tl); tg.rotateX(-Math.PI / 2);
      const crust = new T.Mesh(tg, crustM); crust.rotation.y = th0 - Math.PI / 2; crust.position.y = .17; sl.add(crust);
      const mid = th0 + tl / 2, dir = V(Math.sin(mid), 0, Math.cos(mid));
      const put = (mesh, r, y) => { const a = th0 + .06 + rnd() * (tl - .12); mesh.position.set(Math.sin(a) * r, y, Math.cos(a) * r); sl.add(mesh); return mesh; };
      if (v === 'fromages') {
        c.part('cheese' + Math.floor(i / 2), cheese, [Math.sin(mid) * R * .55, .02, Math.cos(mid) * R * .55]);
        for (let k = 0; k < 2; k++) { const ol = new T.Mesh(new T.TorusGeometry(.05, .025, 8, 16), std(0x1a1a1a, .3)); ol.rotation.x = -Math.PI / 2; put(ol, .4 + rnd() * .9, .235); }
      }
      if (v === 'stroganoff') {
        for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.BoxGeometry(.24, .05, .08), std(0x6b3a22, .7)); b.rotation.y = rnd() * 3; put(b, .3 + rnd() * 1, .245);
          if (i === 2 && k === 0) c.part('beef', b, [0, .03, 0]); }
        for (let k = 0; k < 3; k++) { const m = new T.Mesh(new T.CylinderGeometry(.1, .1, .03, 16, 1, false, 0, Math.PI), std(0xcfb08a, .7)); m.rotation.set(0, rnd() * 3, 0); put(m, .3 + rnd() * 1, .245);
          if (i === 5 && k === 0) c.part('mushroom', m, [0, .02, 0]); }
      }
      if (v === 'ail') {
        for (let k = 0; k < 3; k++) { const g = new T.Mesh(new T.SphereGeometry(.07, 12, 8), std(0xf3e2b5, .4)); g.scale.set(1, .6, 1.5); g.rotation.y = rnd() * 3; put(g, .3 + rnd() * 1, .25);
          if (i === 1 && k === 0) c.part('garlic', g, [0, .04, 0]); }
      }
      if (v !== 'fromages') {
        for (let k = 0; k < 8; k++) { const p = new T.Mesh(new T.BoxGeometry(.035, .01, .035), std(0x2e7d32, .6)); p.rotation.y = rnd() * 3; put(p, .2 + rnd() * 1.1, .25);
          if (i === 6 && k === 0) c.part('parsley', p, [0, 0, 0]); }
        if (i === 7) c.part('sauce', sauce, [Math.sin(mid) * (R - .2), .01, Math.cos(mid) * (R - .2)]);
      }
      if (i === 3) c.part('crust', crust, [R - .12, .1, 0]);
      c.add(outer, { delay: .15 + i * .07, type: 'drop' });
      if (i === 0) {
        c.part('slice', sl, [Math.sin(mid) * R * .7, .3, Math.cos(mid) * R * .7]);
        // the "pulled" slice: slides out and lifts once the pizza is built
        let t = 0;
        c.updaters.push((dt, buildT) => { if (buildT < 1.6) return; t += dt;
          const e = easeInOut(clamp(t / 1.2, 0, 1)); sl.position.copy(dir).multiplyScalar(e * .45); sl.position.y = e * .12 + Math.sin(t * 1.5) * .015 * e; sl.rotation.x = -e * .05; });
      }
    }
  },

  hotballs(c) {
    const board = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, .1, 64), std(0xffffff, .6, 0, { map: texWood() })); board.position.y = .05;
    c.add(board, { delay: 0, type: 'pop' });
    const iron = std(0x232326, .55, .6);
    const pan = new T.Mesh(lathe([[.001, 0], [1.2, 0], [1.38, .1], [1.42, .42], [1.34, .42], [1.3, .15], [1.15, .1], [.001, .1]], 64), iron);
    pan.position.y = .1; c.add(pan, { delay: .1, type: 'drop', name: 'skillet', at: [1.4, .3, .2] });
    const handle = new T.Mesh(new T.BoxGeometry(1.1, .1, .22), iron); handle.position.set(1.9, .42, 0); handle.rotation.z = .12;
    c.add(handle, { delay: .15, type: 'drop' });
    const cheeseM = phys({ color: 0xf5b52e, roughness: .25, clearcoat: .8, transparent: true, opacity: .96 });
    const pool = new T.Mesh(new T.CylinderGeometry(1.26, 1.26, .05, 48), cheeseM); pool.position.y = .23;
    c.add(pool, { delay: .4, type: 'fill' });
    const ballM = std(0xffffff, .85, 0, { map: texSpeckle('meat', '#6e3b22', '#2a140a') });
    const spots = [[0, 0], [.62, .1], [-.6, .15], [.25, -.58], [-.3, -.55], [.3, .6], [-.28, .62]];
    spots.forEach(([x, z], i) => {
      const g = new T.Group();
      const b = new T.Mesh(new T.SphereGeometry(.3, 28, 20), ballM); g.add(b);
      const drape = new T.Mesh(new T.SphereGeometry(.315, 28, 14, 0, Math.PI * 2, 0, 1.15 + rnd() * .3), cheeseM); drape.rotation.set((rnd() - .5) * .4, 0, (rnd() - .5) * .4); g.add(drape);
      g.position.set(x, .5, z);
      c.add(g, { delay: .6 + i * .08, type: 'drop' });
      if (i === 1) { c.part('ball', b, [.2, -.15, .2]); c.part('raclette', drape, [0, .31, 0]); }
    });
    const pm = std(0x2e7d32, .6);
    for (let k = 0; k < 26; k++) { const p = new T.Mesh(new T.BoxGeometry(.04, .012, .04), pm);
      const [x, z] = spots[k % spots.length]; p.position.set(x + (rnd() - .5) * .3, .82 + rnd() * .02, z + (rnd() - .5) * .3); p.rotation.y = rnd() * 3;
      c.add(p, { delay: 1.4 + k * .01, type: 'drop' }); if (k === 0) c.part('parsley', p, [0, 0, 0]); }
    // steam
    const N = 40, pos = new Float32Array(N * 3), life = [];
    for (let i = 0; i < N; i++) { pos.set([(rnd() - .5) * 1.8, .8 + rnd() * 1.4, (rnd() - .5) * 1.8], i * 3); life.push(rnd()); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const steam = new T.Points(geo, new T.PointsMaterial({ size: .5, transparent: true, opacity: .16, depthWrite: false,
      map: texRadial('puff', [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]) }));
    c.add(steam, { delay: 1.6, type: 'pop' });
    c.updaters.push(dt => { const p = geo.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) + dt * .35; if (y > 2.4) y = .8; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(y * 3 + i) * dt * .05); } p.needsUpdate = true; });
  },

  board(c) {
    const wood = std(0xffffff, .6, 0, { map: texWood() });
    const b = new T.Mesh(new T.BoxGeometry(3.4, .14, 1.7), wood); b.position.y = .07;
    c.add(b, { delay: 0, type: 'pop', name: 'board', at: [-1.6, .07, .6] });
    const h = new T.Mesh(new T.BoxGeometry(.7, .14, .35), wood); h.position.set(2.0, .07, 0); c.add(h, { delay: .05, type: 'pop' });
    const ceramic = std(0xf2efe8, .3);
    const bowlGeo = () => lathe([[.001, 0], [.3, 0], [.46, .26], [.42, .26], [.28, .05], [.001, .05]], 40);
    const ob = new T.Mesh(bowlGeo(), ceramic); ob.position.set(-1.05, .14, -.3); c.add(ob, { delay: .2, type: 'drop' });
    for (let i = 0; i < 12; i++) { const o = new T.Mesh(new T.SphereGeometry(.09, 14, 10), std(i % 3 ? 0x6b7a1e : 0x2a1a22, .25)); o.scale.set(1, .85, 1.25);
      const a = rnd() * 7, r = rnd() * .26; o.position.set(-1.05 + Math.cos(a) * r, .26 + rnd() * .1, -.3 + Math.sin(a) * r); o.rotation.y = rnd() * 3;
      c.add(o, { delay: .45 + i * .03, type: 'drop', name: 'olives', at: [0, .08, 0] }); }
    const hb = new T.Mesh(bowlGeo(), ceramic); hb.scale.setScalar(.75); hb.position.set(.95, .14, -.4); c.add(hb, { delay: .3, type: 'drop' });
    const har = new T.Mesh(new T.CylinderGeometry(.3, .25, .12, 32), phys({ color: 0xb3200e, roughness: .3, clearcoat: .6 })); har.position.set(.95, .26, -.4);
    c.add(har, { delay: .9, type: 'fill', name: 'harissa', at: [0, .12, 0] });
    const oil = new T.Mesh(new T.CircleGeometry(.12, 20), phys({ color: 0xc9a227, roughness: .05, clearcoat: 1 })); oil.rotation.x = -Math.PI / 2; oil.position.set(.98, .325, -.38);
    c.add(oil, { delay: 1.2, type: 'pop' });
    const chM = std(0xf6d27a, .55);
    for (let i = 0; i < 7; i++) { const s = .2 + rnd() * .04, m = new T.Mesh(new T.BoxGeometry(s, s, s), chM);
      m.position.set(-.15 + (i % 4) * .24, .14 + s / 2 + (i > 3 ? s : 0), .35 + (i > 3 ? -.12 : 0)); m.rotation.y = rnd() * .6;
      c.add(m, { delay: 1.0 + i * .05, type: 'drop', name: 'cheese', at: [0, s / 2, 0] }); }
    const crumb = std(0xf3dcae, .9), crustB = std(0xa86a2c, .7);
    for (let i = 0; i < 4; i++) { const g = new T.Group();
      const sl = new T.Mesh(new T.CylinderGeometry(.32, .32, .1, 24), [crustB, crumb, crumb]); sl.scale.set(1, 1, .7); g.add(sl);
      g.position.set(1.15 + i * .14, .2 + i * .02, .4); g.rotation.set(0, 0, .45); c.add(g, { delay: 1.4 + i * .07, type: 'drop', name: 'bread', at: [0, .06, 0] }); }
  },
};

/* ================================================================
 * Scene
 * ================================================================ */
const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');
const svg = document.getElementById('leaders');
const labelsEl = document.getElementById('labels');
const infoEl = document.getElementById('info');

let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('loader').innerHTML = "La 3D n'est pas disponible sur cet appareil — le menu reste consultable à droite.";
}
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, .1, 100);
const turntable = new T.Group(); scene.add(turntable);

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  // Environment for reflections: a sunset room with pink/warm/teal panels
  const env = new T.Scene();
  const roomGeo = new T.SphereGeometry(20, 32, 16), cols = [], cc = new T.Color();
  const top = new T.Color(0x14122e), mid = new T.Color(0x7a2c48), bot = new T.Color(0x05101a);
  for (let i = 0; i < roomGeo.attributes.position.count; i++) {
    const y = roomGeo.attributes.position.getY(i) / 20;
    if (y > 0) cc.copy(mid).lerp(top, Math.pow(y, .6)); else cc.copy(mid).lerp(bot, Math.pow(-y, .4));
    cols.push(cc.r, cc.g, cc.b);
  }
  roomGeo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  env.add(new T.Mesh(roomGeo, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  const panel = (c, s, p, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(s), side: T.DoubleSide })); m.position.copy(p); m.lookAt(0, 0, 0); env.add(m); };
  panel(0xfff1dd, 2.2, V(4, 8, 8), 8, 5);
  panel(0xff4f8b, 1.6, V(-10, 3, 2), 4, 10);
  panel(0x5fd6ff, 1.2, V(9, 2, -8), 3, 8);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, .04).texture;

  scene.add(new T.HemisphereLight(0xffd9e6, 0x0b2233, .55));
  const key = new T.DirectionalLight(0xfff0e0, 1.6); key.position.set(4, 7, 6); scene.add(key);
  const pink = new T.PointLight(0xff4f8b, 1.4, 14); pink.position.set(-4, 2.5, 2); scene.add(pink);
  const rim = new T.DirectionalLight(0x6fd8ff, .9); rim.position.set(-2, 3, -6); scene.add(rim);

  // Bar counter podium with a neon ring
  var podiumG = new T.Group(); scene.add(podiumG);
  const podium = new T.Mesh(new T.CylinderGeometry(3.6, 3.7, .16, 96), phys({ color: 0x0c0710, roughness: .35, metalness: .1, clearcoat: .4, clearcoatRoughness: .45, envMapIntensity: .18 }));
  podium.position.y = -.08; podiumG.add(podium);
  const ringGeo = new T.TorusGeometry(3.62, .028, 8, 160); ringGeo.rotateX(Math.PI / 2);
  const ring = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: 0xff6fa0, toneMapped: false })); ring.position.y = -.005; podiumG.add(ring);
  const glow = new T.Mesh(new T.PlaneGeometry(10, 10), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    map: texRadial('ringglow', [[0, 'rgba(255,79,139,0)'], [.64, 'rgba(255,79,139,0)'], [.72, 'rgba(255,79,139,.4)'], [.78, 'rgba(255,79,139,0)'], [1, 'rgba(255,79,139,0)']]) }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = .002; podiumG.add(glow);

  // Soft contact shadow, resized per item
  var shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .75,
    map: texRadial('shadow', [[0, 'rgba(0,0,0,.75)'], [.5, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]) }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .004; scene.add(shadow);

  // Floating sparkles
  var sparkN = 140, sparkPos = new Float32Array(sparkN * 3);
  seed = 99;
  for (let i = 0; i < sparkN; i++) { const a = rnd() * 7, r = 2 + rnd() * 6; sparkPos.set([Math.cos(a) * r, rnd() * 6, Math.sin(a) * r - 2], i * 3); }
  var sparkGeo = new T.BufferGeometry(); sparkGeo.setAttribute('position', new T.BufferAttribute(sparkPos, 3));
  scene.add(new T.Points(sparkGeo, new T.PointsMaterial({ size: .09, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffb3cc,
    map: texRadial('spark', [[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,200,220,.6)'], [1, 'rgba(255,79,139,0)']]) })));
}

/* ================================================================
 * Item switching, build animation, callouts
 * ================================================================ */
const DUR = { drop: .75, fill: 1.0, pop: .55, rise: .7 };
let podiumGoal = 1;
let current = null, leaving = [], token = 0;
const camGoal = { pos: V(0, 3, 9), look: V(0, 1, 0) }, camLook = V(0, 1, 0);
let userRot = 0, userTilt = 0, dragging = false, lastInteract = -10, clock = 0;

function disposeTree(o) {
  o.traverse(n => { if (n.geometry) n.geometry.dispose(); const m = n.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => x.dispose()); });
}

function show(item) {
  if (!renderer) return;
  const my = ++token;
  if (current) leaving.push({ g: current.g, t: 0 });
  seed = item.id.length * 97 + 13;
  const c = makeCtx();
  BUILDERS[item.model](c, item.opts || {});
  turntable.rotation.set(0, 0, 0); userRot = 0; userTilt = 0;
  turntable.add(c.g);
  turntable.updateMatrixWorld(true);

  // frame the camera on the finished model
  const box = new T.Box3().setFromObject(c.g), sphere = box.getBoundingSphere(new T.Sphere());
  const aspect = stage.clientWidth / stage.clientHeight, vf = T.MathUtils.degToRad(camera.fov);
  const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
  const narrow = stage.clientWidth < 600;
  const fit = Math.min(vf * (narrow ? .62 : .72), hf * (narrow ? .6 : .5));
  const dist = sphere.radius / Math.sin(fit / 2);
  const elev = item.model === 'cocktail' || item.model === 'shots' ? .2 : .55;
  camGoal.look.set(sphere.center.x, sphere.center.y - sphere.radius * (narrow ? .18 : .08), sphere.center.z);
  camGoal.pos.set(camGoal.look.x, camGoal.look.y + Math.sin(elev) * dist, camGoal.look.z + Math.cos(elev) * dist);
  const sz = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 1.25;
  shadow.scale.set(sz, sz, 1);
  podiumGoal = clamp(sz * .62 / 3.6, .55, 1.1);

  // record final transforms, then hide for the build animation
  c.anims.forEach(a => { a.p = a.m.position.clone(); a.s = a.m.scale.clone(); a.ry = a.m.rotation.y; });
  const end = Math.max(...c.anims.map(a => a.delay + DUR[a.type]));

  // callouts — side by final screen x, order by height
  const cam = camera.clone(); cam.position.copy(camGoal.pos); cam.lookAt(camGoal.look); cam.aspect = aspect; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const notes = (item.notes || []).filter(n => c.parts[n.part]).map(n => {
    const p = c.parts[n.part]; const w = p.obj.localToWorld(p.at.clone()); const s = w.clone().project(cam);
    return { ...n, obj: p.obj, at: p.at, sx: s.x, sy: s.y };
  });
  const sorted = [...notes].sort((a, b) => a.sx - b.sx), half = Math.ceil(sorted.length / 2);
  sorted.forEach((n, i) => { if (!n.side) n.side = i < half ? 'l' : 'r'; });

  current = { item, g: c.g, c, start: clock, end, notes, my, shown: false };
  if (reduceMotion) current.start -= 100;
  buildLabels(current);
  updateInfo(item);
}

function runBuild(cur) {
  const t = clock - cur.start;
  cur.c.anims.forEach(a => {
    const k = clamp((t - a.delay) / DUR[a.type], 0, 1), m = a.m;
    if (k <= 0) { m.visible = false; return; }
    m.visible = true;
    if (cur.done) return;
    switch (a.type) {
      case 'drop': { const e = easeOutCubic(k); m.position.set(a.p.x, a.p.y + (1 - e) * 2.4, a.p.z);
        m.scale.copy(a.s).multiplyScalar(Math.max(.001, Math.min(easeOutBack(k), 1.08))); m.rotation.y = a.ry + (1 - e) * 1.4; break; }
      case 'fill': { const e = easeInOut(k); m.scale.set(a.s.x, Math.max(.001, a.s.y * e), a.s.z); break; }
      case 'pop': m.scale.copy(a.s).multiplyScalar(Math.max(.001, easeOutBack(k))); break;
      case 'rise': { const e = easeOutBack(k); m.scale.set(a.s.x, Math.max(.001, a.s.y * e), a.s.z); m.position.set(a.p.x, a.p.y + (1 - Math.min(e, 1)) * -.2, a.p.z); break; }
    }
  });
  if (t >= cur.end && !cur.done) {
    cur.c.anims.forEach(a => { a.m.position.copy(a.p); a.m.scale.copy(a.s); a.m.rotation.y = a.ry; a.m.visible = true; });
    cur.done = true;
  }
  if (!cur.shown && t >= Math.min(cur.end * .75, cur.end - .3)) { cur.shown = true; revealLabels(cur); }
  cur.c.updaters.forEach(u => u(dtGlobal, t));
}

/* ---------- Callout DOM ---------- */
function buildLabels(cur) {
  labelsEl.innerHTML = ''; svg.innerHTML = '';
  cur.notes.forEach(n => {
    const el = document.createElement('div'); el.className = 'label ' + n.side;
    el.innerHTML = `<b></b>${n.s ? '<span></span>' : ''}`;
    el.querySelector('b').textContent = n.t; if (n.s) el.querySelector('span').textContent = n.s;
    labelsEl.appendChild(el); n.el = el;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = '<path pathLength="1"/><circle class="ring" r="5"/><circle class="dot" r="3.6"/>';
    svg.appendChild(g); n.g = g; n.path = g.querySelector('path'); n.dot = g.querySelector('.dot'); n.ring = g.querySelector('.ring');
  });
  layoutLabels();
}
function layoutLabels() {
  if (!current) return;
  const W = stage.clientWidth, H = stage.clientHeight, narrow = W < 600;
  const pad = narrow ? 8 : 18, top = narrow ? H * .05 : H * .07, bottom = H - infoEl.offsetHeight - (narrow ? 22 : 34);
  ['l', 'r'].forEach(side => {
    const list = current.notes.filter(n => n.side === side).sort((a, b) => b.sy - a.sy);
    if (!list.length) return;
    list.forEach(n => { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
    const span = Math.max(0, bottom - top), maxGap = narrow ? 58 : 96;
    const gap = list.length > 1 ? Math.min(maxGap, (span - list[list.length - 1].h) / (list.length - 1)) : 0;
    const total = gap * (list.length - 1);
    let y0 = top + (span - total) / 2 - (narrow ? 0 : span * .06);
    y0 = clamp(y0, top + list[0].h / 2, bottom);
    list.forEach((n, i) => {
      n.ly = y0 + i * gap; n.lx = side === 'l' ? pad : W - pad - n.w;
      n.el.style.transform = `translate(${n.lx}px, ${n.ly - n.h / 2}px)`;
    });
  });
}
function revealLabels(cur) {
  cur.notes.forEach((n, i) => setTimeout(() => { if (current === cur) { n.el.classList.add('on'); n.g.classList.add('on'); } }, reduceMotion ? 0 : i * 140));
}
const tmpV = V(0, 0, 0), camDir = V(0, 0, 0), ctr = V(0, 0, 0);
function updateLeaders() {
  if (!current) return;
  const W = stage.clientWidth, H = stage.clientHeight;
  camera.getWorldDirection(camDir); ctr.copy(camGoal.look);
  current.notes.forEach(n => {
    if (n.lx == null) return;
    n.obj.localToWorld(tmpV.copy(n.at));
    const back = tmpV.clone().sub(ctr).dot(camDir) > .25;
    tmpV.project(camera);
    const ax = (tmpV.x * .5 + .5) * W, ay = (-tmpV.y * .5 + .5) * H;
    const ex = n.side === 'l' ? n.lx + n.w : n.lx, elbow = n.side === 'l' ? ex + 26 : ex - 26;
    n.path.setAttribute('d', `M${ex.toFixed(1)},${n.ly.toFixed(1)} L${elbow.toFixed(1)},${n.ly.toFixed(1)} L${ax.toFixed(1)},${ay.toFixed(1)}`);
    n.dot.setAttribute('cx', ax.toFixed(1)); n.dot.setAttribute('cy', ay.toFixed(1));
    n.ring.setAttribute('cx', ax.toFixed(1)); n.ring.setAttribute('cy', ay.toFixed(1));
    n.g.classList.toggle('back', back);
  });
}

/* ---------- Info panel ---------- */
const priceHTML = p => `${p}<small>DT</small>`;
function updateInfo(item) {
  infoEl.classList.add('swap');
  setTimeout(() => {
    infoEl.querySelector('.info-cat').textContent = CATEGORIES.find(c => c.id === item.cat).name;
    infoEl.querySelector('.info-name').textContent = item.name;
    infoEl.querySelector('.info-desc').textContent = item.desc;
    infoEl.querySelector('.info-price').innerHTML = priceHTML(item.price);
    const tags = infoEl.querySelector('.info-tags'); tags.innerHTML = '';
    (item.tags || []).forEach(t => { const s = document.createElement('span'); s.className = 'tag'; s.textContent = t; tags.appendChild(s); });
    infoEl.classList.remove('swap');
    requestAnimationFrame(layoutLabels);
  }, reduceMotion ? 0 : 220);
}

/* ================================================================
 * Menu list UI
 * ================================================================ */
const catsEl = document.getElementById('cats'), itemsEl = document.getElementById('items');
let activeCat = 'cocktails', activeItem = null;
function renderCats() {
  catsEl.innerHTML = '';
  CATEGORIES.forEach(cat => {
    const b = document.createElement('button'); b.className = 'cat'; b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = cat.name;
    b.setAttribute('aria-selected', cat.id === activeCat);
    b.onclick = () => { activeCat = cat.id; renderCats(); renderItems(); select(MENU.find(i => i.cat === cat.id)); };
    catsEl.appendChild(b);
  });
}
function renderItems() {
  itemsEl.innerHTML = '';
  MENU.filter(i => i.cat === activeCat).forEach((item, idx) => {
    const li = document.createElement('li'); li.style.animationDelay = (idx * 60) + 'ms';
    const b = document.createElement('button'); b.className = 'item'; b.type = 'button';
    b.setAttribute('aria-current', activeItem === item);
    b.innerHTML = `<span class="swatch" style="--sw:${item.swatch}"><svg viewBox="0 0 24 24">${ICONS[item.icon] || ''}</svg></span>
      <span><span class="item-name"></span><span class="item-desc"></span></span><span class="item-price">${priceHTML(item.price)}</span>`;
    b.querySelector('.item-name').textContent = item.name;
    if (item.tags && item.tags[0]) { const t = document.createElement('span'); t.className = 'badge'; t.textContent = item.tags[0]; b.querySelector('.item-name').appendChild(t); }
    b.querySelector('.item-desc').textContent = item.desc;
    b.onclick = () => { select(item); if (innerWidth <= 920) stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    li.appendChild(b); itemsEl.appendChild(li);
  });
}
function select(item) {
  if (!item || item === activeItem) return;
  activeItem = item;
  itemsEl.querySelectorAll('.item').forEach((b, i) => b.setAttribute('aria-current', MENU.filter(x => x.cat === activeCat)[i] === item));
  show(item);
  if (!renderer) updateInfoStatic(item);
}
function updateInfoStatic(item) { updateInfo(item); }
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const i = MENU.indexOf(activeItem), n = MENU[(i + (e.key === 'ArrowRight' ? 1 : -1) + MENU.length) % MENU.length];
  if (n.cat !== activeCat) { activeCat = n.cat; renderCats(); renderItems(); }
  select(n);
});

/* ---------- Drag to rotate ---------- */
let px = 0, py = 0;
stage.addEventListener('pointerdown', e => { dragging = true; px = e.clientX; py = e.clientY; stage.classList.add('dragging'); stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => { if (!dragging) return;
  userRot += (e.clientX - px) * .01; userTilt = clamp(userTilt + (e.clientY - py) * .004, -.35, .35); px = e.clientX; py = e.clientY; lastInteract = clock; });
const endDrag = () => { dragging = false; stage.classList.remove('dragging'); lastInteract = clock; };
stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);

/* ================================================================
 * Loop
 * ================================================================ */
function resize() {
  if (!renderer) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  layoutLabels();
}
let dtGlobal = 0, last = performance.now(), swayT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last) / 1000); last = now; clock += dt; dtGlobal = dt;
  if (!renderer) return;

  if (current) runBuild(current);
  leaving = leaving.filter(L => {
    L.t += dt; const k = clamp(L.t / .4, 0, 1);
    L.g.scale.setScalar(Math.max(.001, 1 - easeInOut(k))); L.g.rotation.y += dt * 6; L.g.position.y = k * .6;
    if (k >= 1) { turntable.remove(L.g); disposeTree(L.g); return false; }
    return true;
  });

  // turntable: intro spin, then a gentle sway; user drag adds on top
  if (current) {
    const t = clock - current.start;
    const intro = reduceMotion ? 0 : (1 - easeOutCubic(clamp(t / 1.8, 0, 1))) * -Math.PI * 1.2;
    if (!dragging && clock - lastInteract > 3) { swayT += dt; userRot *= Math.pow(.25, dt); userTilt *= Math.pow(.25, dt); }
    const sway = reduceMotion ? 0 : Math.sin(swayT * .45) * .38;
    turntable.rotation.y = intro + sway + userRot;
    current.g.rotation.x = userTilt; current.g.position.y = reduceMotion ? 0 : Math.sin(clock * 1.2) * .025;
  }

  const k = 1 - Math.exp(-dt * 3.2);
  podiumG.scale.setScalar(podiumG.scale.x + (podiumGoal - podiumG.scale.x) * k);
  camera.position.lerp(camGoal.pos, k); camLook.lerp(camGoal.look, k); camera.lookAt(camLook);

  if (sparkGeo) { const p = sparkGeo.attributes.position; for (let i = 0; i < sparkN; i++) { let y = p.getY(i) + dt * .18; if (y > 6) y = 0; p.setY(i, y); } p.needsUpdate = true; }

  renderer.render(scene, camera);
  updateLeaders();
}

/* ---------- Boot ---------- */
function boot() {
  renderCats(); renderItems(); resize();
  if (renderer) { camera.position.set(0, 4, 12); }
  select(MENU[0]);
  document.getElementById('loader').classList.add('done');
  requestAnimationFrame(frame);
}
addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
// Wait for the fonts (the coaster texture uses them), but never more than 2.5s
Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]).then(boot);
})();
