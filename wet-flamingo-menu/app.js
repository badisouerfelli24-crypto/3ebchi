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
  { id: 'shots',     name: 'Shots' },
  { id: 'bieres',    name: 'Bières & vins' },
  { id: 'sushi',     name: 'Sushi' },
  { id: 'pizzas',    name: 'Pizzas' },
  { id: 'tapas',     name: 'Tapas' },
];

const MENU = [
  // ---------- Cocktails ----------
  { id: 'wet-flamingo', cat: 'cocktails', name: 'Wet Flamingo', price: 28, tags: ['Signature'],
    desc: "Le cocktail maison : rhum ambré, passion et ananas, avec une grenadine qui descend comme un coucher de soleil sur La Goulette.",
    model: 'cocktail', opts: { glass: 'hurricane', liquid: [0xe8103f, 0xff9a2e], fill: .86, ice: 4, garnish: ['straw', 'pineapple', 'cherry', 'umbrella'] },
    notes: [
      { part: 'umbrella', t: 'Ombrelle', s: 'La touche flamingo' },
      { part: 'pineapple', t: 'Ananas frais', s: 'Sur le bord du verre' },
      { part: 'cherry', t: 'Cerise amarena' },
      { part: 'liquidTop', t: 'Rhum ambré & passion', s: 'Shaké sur glace' },
      { part: 'liquid', t: 'Grenadine', s: 'Le dégradé sunset' },
      { part: 'ice', t: 'Glace', s: 'Bien frappé' },
    ] },
  { id: 'negroni', cat: 'cocktails', name: 'Negroni', price: 24, tags: ['Classique'],
    desc: "Gin, bitter italien et vermouth rouge, servi sur un gros glaçon avec une rondelle d'orange.",
    model: 'cocktail', opts: { glass: 'rocks', liquid: [0x8e0a14, 0xd2361c], fill: .72, bigIce: true, garnish: ['orangeIn'] },
    notes: [
      { part: 'orange', t: "Rondelle d'orange", s: 'Zeste exprimé' },
      { part: 'liquidTop', t: 'Gin, bitter, vermouth', s: 'À parts égales' },
      { part: 'ice', t: 'Gros glaçon', s: 'Fond lentement' },
      { part: 'glass', t: 'Verre old fashioned' },
    ] },
  { id: 'mojito', cat: 'cocktails', name: 'Mojito', price: 22, tags: [],
    desc: "Rhum blanc, menthe fraîche pilée, citron vert, sucre de canne et eau gazeuse.",
    model: 'cocktail', opts: { glass: 'highball', liquid: [0xb9d98a, 0xe6f6c8], fill: .84, ice: 6, garnish: ['straw', 'mint', 'lime', 'bubbles'] },
    notes: [
      { part: 'mint', t: 'Menthe fraîche', s: 'Pilée minute' },
      { part: 'lime', t: 'Citron vert' },
      { part: 'liquidTop', t: 'Rhum blanc', s: 'Sucre de canne' },
      { part: 'bubbles', t: 'Eau gazeuse' },
      { part: 'ice', t: 'Glaçons' },
    ] },
  { id: 'espresso-martini', cat: 'cocktails', name: 'Espresso Martini', price: 25, tags: [],
    desc: "Vodka, liqueur de café et un espresso tout juste extrait, shakés jusqu'à la mousse.",
    model: 'cocktail', opts: { glass: 'martini', liquid: [0x1c0d06, 0x3a1c0e], fill: .84, garnish: ['foam', 'beans'] },
    notes: [
      { part: 'beans', t: '3 grains de café' },
      { part: 'foam', t: 'Mousse crémeuse', s: 'Née du shaker' },
      { part: 'liquid', t: 'Vodka & espresso', s: 'Liqueur de café' },
      { part: 'glass', t: 'Verre à martini', s: 'Glacé' },
    ] },
  { id: 'spritz', cat: 'cocktails', name: 'Spritz', price: 24, tags: [],
    desc: "Apéritif à l'orange amère, prosecco et eau gazeuse, sur glace avec une rondelle d'orange.",
    model: 'cocktail', opts: { glass: 'wine', liquid: [0xff4a12, 0xff8f3d], fill: .78, ice: 3, garnish: ['orange', 'straw', 'bubbles'] },
    notes: [
      { part: 'orange', t: "Rondelle d'orange" },
      { part: 'liquidTop', t: 'Prosecco', s: '& eau gazeuse' },
      { part: 'liquid', t: 'Apéritif orange amère' },
      { part: 'ice', t: 'Glaçons' },
    ] },
  { id: 'virgin-flamingo', cat: 'cocktails', name: 'Virgin Flamingo', price: 16, tags: ['Sans alcool'],
    desc: "Fraises mixées, citron vert, sirop maison et eau pétillante. Tout le rose, zéro alcool.",
    model: 'cocktail', opts: { glass: 'highball', liquid: [0xe8174f, 0xff9fbe], fill: .84, ice: 5, garnish: ['straw', 'strawberry', 'lime', 'bubbles'] },
    notes: [
      { part: 'strawberry', t: 'Fraise fraîche' },
      { part: 'lime', t: 'Citron vert' },
      { part: 'liquid', t: 'Fraises mixées', s: 'Sirop maison' },
      { part: 'bubbles', t: 'Eau pétillante' },
    ] },

  // ---------- Shots ----------
  { id: 'shot-layered', cat: 'shots', name: 'Shot bleu & rouge', price: 10, tags: ['Du comptoir'],
    desc: "Le shot en couches du barman : un fond rouge, une couche bleue versée sur la cuillère. On ne mélange pas.",
    model: 'layeredShot', opts: {},
    notes: [
      { part: 'blue', t: 'Couche bleue', s: 'Versée sur la cuillère' },
      { part: 'red', t: 'Fond rouge', s: 'Le plus dense, en bas' },
      { part: 'glass', t: 'Verre à shot', s: 'Cul sec !' },
    ] },
  { id: 'duo-shots', cat: 'shots', name: 'Duo de shots maison', price: 12, tags: ['Local'],
    desc: "Deux shots locaux aux arômes floraux : l'un laiteux, l'autre souligné d'un fin trait de lait concentré.",
    model: 'shots', opts: {},
    notes: [
      { part: 'shot1', t: 'Shot laiteux', s: 'Arômes floraux', side: 'l' },
      { part: 'line', t: 'Trait de lait concentré', side: 'r' },
      { part: 'shot2', t: 'Shot rosé', s: 'Note de rose', side: 'r' },
      { part: 'tray', t: 'Servis en duo', side: 'l' },
    ] },

  // ---------- Bières & vins ----------
  { id: 'pression', cat: 'bieres', name: 'Bière pression', price: 9, tags: [],
    desc: "Blonde à la pression, servie bien fraîche avec un beau col de mousse.",
    model: 'cocktail', opts: { glass: 'pint', liquid: [0xc06a0c, 0xf0b032], fill: .8, garnish: ['foamhead', 'bubbles'] },
    notes: [
      { part: 'foamhead', t: 'Col de mousse', s: 'Deux doigts, pas plus' },
      { part: 'liquidTop', t: 'Blonde pression', s: 'Servie fraîche' },
      { part: 'bubbles', t: 'Fines bulles' },
      { part: 'glass', t: 'Pinte' },
    ] },
  { id: 'vin-rouge', cat: 'bieres', name: 'Verre de vin rouge', price: 14, tags: ['Tunisie'],
    desc: "Une sélection de vins tunisiens au verre. Demandez la référence du moment.",
    model: 'cocktail', opts: { glass: 'wine', liquid: [0x3d0614, 0x6e1029], fill: .42 },
    notes: [
      { part: 'liquidTop', t: 'Vin rouge tunisien', s: 'Robe rubis' },
      { part: 'glass', t: 'Verre à pied' },
      { part: 'coaster', t: 'Au verre ou en bouteille' },
    ] },

  // ---------- Sushi ----------
  { id: 'crunchy-roll', cat: 'sushi', name: 'Crunchy roll', price: 28, tags: ['8 pièces'],
    desc: "Rolls panés et frits, saumon et fromage frais à cœur, nappés de mayo épicée.",
    model: 'rolls', opts: {},
    notes: [
      { part: 'mayo', t: 'Mayo épicée', s: 'Une touche par pièce' },
      { part: 'crunch', t: 'Panure dorée', s: 'Frite minute' },
      { part: 'filling', t: 'Saumon & fromage frais' },
      { part: 'plate', t: 'Assiette de 8' },
    ] },
  { id: 'grand-assortiment', cat: 'sushi', name: 'Grand assortiment', price: 60, tags: ['26 pièces', 'À partager'],
    desc: "Nigiris, crunchy et maki : 26 pièces à partager autour d'un cocktail.",
    model: 'sushiPlatter', opts: {},
    notes: [
      { part: 'salmon', t: 'Nigiri saumon' },
      { part: 'tuna', t: 'Nigiri thon' },
      { part: 'crunchy', t: 'Crunchy rolls', s: 'Panés & frits' },
      { part: 'maki', t: 'Maki', s: 'Saumon, concombre, avocat' },
      { part: 'wasabi', t: 'Wasabi' },
      { part: 'ginger', t: 'Gingembre mariné' },
      { part: 'soy', t: 'Sauce soja' },
    ] },

  // ---------- Pizzas ----------
  { id: 'pizza-olives', cat: 'pizzas', name: 'Pizza aux olives', price: 22, tags: [],
    desc: "Sauce tomate, mozzarella et olives noires, servie sur sa planche en bois.",
    model: 'pizza', opts: { variant: 'olives' },
    notes: [
      { part: 'olive', t: 'Olives noires' },
      { part: 'cheese0', t: 'Mozzarella', s: 'Gratinée' },
      { part: 'sauce', t: 'Sauce tomate' },
      { part: 'crust', t: 'Pâte fine', s: 'Bords dorés' },
      { part: 'slice', t: 'Coupée en 8' },
    ] },
  { id: 'quatre-fromages', cat: 'pizzas', name: 'Pizza 4 fromages', price: 27, tags: ['Coup de cœur'],
    desc: "Mozzarella, gorgonzola, emmental et parmesan sur une pâte fine. La préférée des habitués.",
    model: 'pizza', opts: { variant: 'fromages' },
    notes: [
      { part: 'cheese0', t: 'Mozzarella' },
      { part: 'cheese1', t: 'Gorgonzola' },
      { part: 'cheese2', t: 'Emmental' },
      { part: 'cheese3', t: 'Parmesan' },
      { part: 'crust', t: 'Pâte fine' },
      { part: 'slice', t: 'Coupée en 8' },
    ] },
  { id: 'stroganoff', cat: 'pizzas', name: 'Pizza Stroganoff', price: 30, tags: [],
    desc: "Émincé de bœuf, champignons et crème façon stroganoff, sur mozzarella.",
    model: 'pizza', opts: { variant: 'stroganoff' },
    notes: [
      { part: 'beef', t: 'Émincé de bœuf' },
      { part: 'mushroom', t: 'Champignons' },
      { part: 'sauce', t: 'Crème stroganoff' },
      { part: 'crust', t: 'Pâte fine' },
      { part: 'parsley', t: 'Persil frais' },
    ] },
  { id: 'pizza-ail', cat: 'pizzas', name: "Pizza à l'ail", price: 22, tags: [],
    desc: "Crème à l'ail, mozzarella, gousses confites et persil.",
    model: 'pizza', opts: { variant: 'ail' },
    notes: [
      { part: 'garlic', t: "Gousses d'ail confites" },
      { part: 'sauce', t: "Crème à l'ail" },
      { part: 'parsley', t: 'Persil' },
      { part: 'crust', t: 'Pâte fine' },
    ] },

  // ---------- Tapas ----------
  { id: 'hot-balls', cat: 'tapas', name: 'Hot Balls', price: 18, tags: ['Best-seller'],
    desc: "Boulettes de bœuf nappées de raclette fondue, servies brûlantes dans leur poêlon.",
    model: 'hotballs', opts: {},
    notes: [
      { part: 'raclette', t: 'Raclette fondue' },
      { part: 'ball', t: 'Boulettes de bœuf', s: 'Maison' },
      { part: 'parsley', t: 'Persil frais' },
      { part: 'skillet', t: 'Poêlon en fonte', s: 'Attention, chaud' },
    ] },
  { id: 'planche', cat: 'tapas', name: 'Planche tapas', price: 25, tags: ['À partager'],
    desc: "Olives marinées, fromage, pain grillé et harissa : la planche de l'afterwork.",
    model: 'board', opts: {},
    notes: [
      { part: 'olives', t: 'Olives marinées' },
      { part: 'harissa', t: 'Harissa', s: "À l'huile d'olive" },
      { part: 'cheese', t: 'Fromage en dés' },
      { part: 'bread', t: 'Pain grillé' },
      { part: 'board', t: 'Pour 2 à 4' },
    ] },
];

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
const glassMat = () => phys({ color: 0xffffff, transmission: 1, thickness: .05, ior: 1.45, roughness: .03, metalness: 0,
  clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.7, specularIntensity: 1, side: T.DoubleSide });
const liquidMat = () => phys({ color: 0xffffff, vertexColors: true, roughness: .07, clearcoat: 1, clearcoatRoughness: .04,
  envMapIntensity: 1.15, sheen: .3, sheenColor: 0xffffff });
const iceMat = () => phys({ color: 0xdaeef6, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.9 });
let LOGO_TEX = null;
const logoTex = () => {
  if (!LOGO_TEX) { LOGO_TEX = new T.TextureLoader().load('assets/logo-512.png'); LOGO_TEX.encoding = T.sRGBEncoding; LOGO_TEX.anisotropy = 4; }
  return LOGO_TEX;
};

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
  rocks:     { outer: [[.64, 0], [.67, .03], [.7, 1.3]], inner: [[.6, .32], [.66, 1.3]] },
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
  orangeIn(c, gx, d) {
    const m = citrusWheel('orange', '#ff8c1a', '#ffd27a', '#e8650c', .42);
    m.rotation.y = Math.PI / 2; m.rotation.x = .12;
    m.position.set(-innerR(gx.def, gx.y0 + .5) * .62, gx.y0 + .52, .05);
    c.add(m, { parent: gx.cg, delay: d, type: 'drop', name: 'orange', at: [0, .3, .2] });
  },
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
    const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: .05, alphaTest: .5,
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
  const side = std(0xe9b800, .7), top = std(0xffffff, .8, 0, { map: logoTex() });
  const m = new T.Mesh(new T.CylinderGeometry(.95, .95, .05, 64), [side, top, side]);
  m.position.y = .025; m.rotation.y = Math.PI * .5;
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
    glass.userData.noShadow = true;
    const liq = new T.Mesh(liquidGeo(def, fillY, o.liquid), liquidMat());
    liq.position.y = y0; liq.renderOrder = 1;
    c.add(liq, { parent: cg, delay: .5, type: 'fill' });
    const h = fillY - y0;
    c.part('liquid', liq, [-innerR(def, y0 + h * .3) * .75, h * .3, innerR(def, y0 + h * .3) * .55]);
    c.part('liquidTop', liq, [innerR(def, fillY - .1) * .7, h * .88, innerR(def, fillY - .1) * .5]);

    let d = 1.35;
    if (o.bigIce) {
      const s = .82, m = new T.Mesh(new T.BoxGeometry(s, s, s, 1, 1, 1), iceMat());
      m.position.set(0, y0 + s / 2 + .02, 0); m.rotation.y = .5;
      c.add(m, { parent: cg, delay: d, type: 'drop', name: 'ice', at: [s * .3, s * .5, s * .3] });
      d += .3;
    }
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
      const g = c.add(new T.Mesh(glassGeo(def), glassMat()), { parent: cg, delay: .15 + i * .15, type: 'drop' }); g.userData.noShadow = true;
      const fillY = .82, liq = new T.Mesh(liquidGeo(def, fillY, cols), liquidMat()); liq.position.y = def.inner[0][1]; liq.renderOrder = 1;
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
    const plate = new T.Mesh(lathe([[.001, 0], [1.5, 0], [1.75, .14], [1.7, .16], [1.45, .06], [.001, .06]], 72), std(0xf6f3ee, .25));
    c.add(plate, { delay: 0, type: 'pop', name: 'plate', at: [1.62, .12, .5] });
    const panko = std(0xffffff, .95, 0, { map: texSpeckle('panko', '#c9862f', '#7a4410') });
    const rice = std(0xfbf8f0, .9), cream = std(0xfff6e8, .7), sal = std(0xff7f50, .45);
    const mayo = phys({ color: 0xff7a24, roughness: .25, clearcoat: .8 });
    const d = .25;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + .2, r = i % 2 ? 1.04 : .98;
      const g = new T.Group();
      const body = new T.Mesh(new T.CylinderGeometry(.27, .29, .3, 28), panko); body.position.y = .15; g.add(body);
      for (let k = 0; k < 16; k++) { // rough panko crumbs
        const b = new T.Mesh(new T.IcosahedronGeometry(.03 + rnd() * .025, 0), panko), aa = rnd() * 7;
        b.position.set(Math.cos(aa) * .285, .04 + rnd() * .23, Math.sin(aa) * .285); b.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(b);
      }
      const face = new T.Mesh(new T.CircleGeometry(.235, 28), rice); face.rotation.x = -Math.PI / 2; face.position.y = .302; g.add(face);
      const nori = new T.Mesh(new T.RingGeometry(.13, .16, 28), std(0x16201a, .7, 0, { side: T.DoubleSide })); nori.rotation.x = -Math.PI / 2; nori.position.y = .304; g.add(nori);
      const fs = new T.Mesh(new T.CircleGeometry(.13, 20, 0, Math.PI), sal); fs.rotation.x = -Math.PI / 2; fs.position.y = .305; g.add(fs);
      const fc = new T.Mesh(new T.CircleGeometry(.13, 20, Math.PI, Math.PI), cream); fc.rotation.x = -Math.PI / 2; fc.position.y = .305; g.add(fc);
      const dollop = new T.Mesh(new T.SphereGeometry(.12, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mayo); dollop.scale.set(1, .8, 1); dollop.position.set(.04, .3, -.02); g.add(dollop);
      const tip = new T.Mesh(new T.ConeGeometry(.05, .1, 12), mayo); tip.position.set(.04, .42, -.02); g.add(tip);
      g.position.set(Math.cos(a) * r, .06, Math.sin(a) * r); g.rotation.y = -a;
      c.add(g, { delay: d + i * .07, type: 'drop' });
      if (i === 2) { c.part('crunch', body, [0, -.02, .3]); c.part('filling', fs, [0, 0, 0]); c.part('mayo', tip, [0, .05, 0]); }
    }
    const gm = std(0xffb3b8, .5, 0, { side: T.DoubleSide }); // pickled ginger in the middle
    for (let i = 0; i < 5; i++) {
      const s2 = new T.Mesh(new T.CircleGeometry(.17, 16), gm);
      s2.position.set((rnd() - .5) * .15, .1 + i * .03, (rnd() - .5) * .15); s2.rotation.set(-1.2 + rnd() * .5, rnd() * 3, rnd() * .4);
      c.add(s2, { delay: d + .7 + i * .04, type: 'pop' });
    }
  },

  layeredShot(c) {
    const matTex = canvasTex('barmat', 256, 256, (x, w) => {
      x.fillStyle = '#161616'; x.fillRect(0, 0, w, w); x.fillStyle = '#303030';
      for (let yy = 8; yy < w; yy += 16) for (let xx = 8; xx < w; xx += 16) { x.beginPath(); x.arc(xx, yy, 5, 0, 7); x.fill(); }
    }, [3, 2]);
    const mat = new T.Mesh(new T.BoxGeometry(2.6, .06, 1.7), std(0xffffff, .85, 0, { map: matTex }));
    mat.position.y = .03; c.add(mat, { delay: 0, type: 'pop', name: 'mat', at: [-1.2, .06, .6] });
    const def = GLASSES.shot, cg = new T.Group(); cg.position.y = .06; cg.scale.setScalar(1.9); c.g.add(cg);
    const g = c.add(new T.Mesh(glassGeo(def), glassMat()), { parent: cg, delay: .15, type: 'drop', name: 'glass', at: [-.39, .75, .08] });
    g.userData.noShadow = true;
    const y0 = def.inner[0][1], split = .5, top = .84;
    const red = new T.Mesh(liquidGeo(def, split, [0x7a000e, 0xd0102a]), liquidMat()); red.position.y = y0;
    c.add(red, { parent: cg, delay: .6, type: 'fill', name: 'red', at: [-.22, (split - y0) * .45, .14] });
    const bg = lathe([[0, split], [innerR(def, split) * .965, split], [innerR(def, top) * .965, top], [0, top]], 56); bg.translate(0, -split, 0);
    const cols = [], cA = new T.Color(0x0a5cff), cB = new T.Color(0x3fd0ff), cc = new T.Color(), P = bg.attributes.position;
    for (let i = 0; i < P.count; i++) { cc.copy(cA).lerp(cB, clamp(P.getY(i) / (top - split), 0, 1)); cols.push(cc.r, cc.g, cc.b); }
    bg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    const blue = new T.Mesh(bg, liquidMat()); blue.position.y = split;
    c.add(blue, { parent: cg, delay: 1.3, type: 'fill', name: 'blue', at: [.26, (top - split) * .6, .14] });
  },

  pizza(c, o) {
    const v = o.variant, R = 1.55, N = 8;
    const board = new T.Mesh(new T.CylinderGeometry(R + .25, R + .25, .1, 64), std(0xffffff, .6, 0, { map: texWood() }));
    board.position.y = .05; c.add(board, { delay: 0, type: 'pop' });
    const dough = std(0xedc48c, .85), crustM = std(0xc98a3f, .7), sauceCol = v === 'fromages' || v === 'olives' ? 0xb8321c : v === 'ail' ? 0xf4ead0 : 0xe8c9a0;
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
      const cr = v === 'olives' ? R - .42 : R - .22;
      const cheese = new T.Mesh(new T.CylinderGeometry(cr, cr, .03, 10, 1, false, th0, tl), cm); cheese.position.y = .21; sl.add(cheese);
      const tg = new T.TorusGeometry(R - .12, .11, 10, 10, tl); tg.rotateX(-Math.PI / 2);
      const crust = new T.Mesh(tg, crustM); crust.rotation.y = th0 - Math.PI / 2; crust.position.y = .17; sl.add(crust);
      const mid = th0 + tl / 2, dir = V(Math.sin(mid), 0, Math.cos(mid));
      const put = (mesh, r, y) => { const a = th0 + .06 + rnd() * (tl - .12); mesh.position.set(Math.sin(a) * r, y, Math.cos(a) * r); sl.add(mesh); return mesh; };
      if (v === 'fromages') {
        c.part('cheese' + Math.floor(i / 2), cheese, [Math.sin(mid) * R * .55, .02, Math.cos(mid) * R * .55]);
        for (let k = 0; k < 2; k++) { const ol = new T.Mesh(new T.TorusGeometry(.05, .025, 8, 16), std(0x1a1a1a, .3)); ol.rotation.x = -Math.PI / 2; put(ol, .4 + rnd() * .9, .235); }
      }
      if (v === 'olives') {
        if (i === 2) c.part('cheese0', cheese, [Math.sin(mid) * R * .5, .02, Math.cos(mid) * R * .5]);
        for (let k = 0; k < 4; k++) { const ol = new T.Mesh(new T.TorusGeometry(.055, .03, 10, 18), std(0x15100f, .25)); ol.rotation.x = -Math.PI / 2; put(ol, .25 + rnd() * 1.05, .24);
          if (i === 4 && k === 0) c.part('olive', ol, [0, .03, 0]); }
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
      if (v === 'olives' && i === 7) c.part('sauce', sauce, [Math.sin(mid) * (R - .25), .01, Math.cos(mid) * (R - .25)]);
      if (v !== 'fromages' && v !== 'olives') {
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
 * Scene — the bar: bottle-green wall, a yellow sun painted on it,
 * a walnut/copper bar top, Edison bulbs out of focus behind.
 * ================================================================ */
const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');
const svg = document.getElementById('leaders');
const labelsEl = document.getElementById('labels');
const infoEl = document.getElementById('info');

const WALL = 0x123b2a;
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('loader').textContent = "La 3D n'est pas disponible sur cet appareil. La carte reste consultable.";
}
const scene = new T.Scene();
scene.background = new T.Color(WALL);
scene.fog = new T.Fog(WALL, 12, 30);
const camera = new T.PerspectiveCamera(32, 1, .1, 120);
const turntable = new T.Group(); scene.add(turntable);
let sunDisc, bulbs, keyLight;

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  // Reflection environment: a warm bar room (green walls, bulb strip, a yellow glow)
  const env = new T.Scene();
  const roomGeo = new T.SphereGeometry(20, 32, 16), cols = [], cc = new T.Color();
  const top = new T.Color(0x2a1a0e), mid = new T.Color(0x1d4a33), bot = new T.Color(0x2b1608);
  for (let i = 0; i < roomGeo.attributes.position.count; i++) {
    const y = roomGeo.attributes.position.getY(i) / 20;
    if (y > 0) cc.copy(mid).lerp(top, Math.pow(y, .7)); else cc.copy(mid).lerp(bot, Math.pow(-y, .5));
    cols.push(cc.r, cc.g, cc.b);
  }
  roomGeo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  env.add(new T.Mesh(roomGeo, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  const panel = (c, s, p, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(s), side: T.DoubleSide })); m.position.copy(p); m.lookAt(0, 0, 0); env.add(m); };
  panel(0xffd9a0, 4, V(3, 9, 6), 10, 3);      // bulb strip above the bar
  panel(0xfcd205, 1.5, V(0, 3, -12), 10, 10);  // the yellow sun on the back wall
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, .04).texture;

  scene.add(new T.HemisphereLight(0xffe2b8, 0x1b2a1e, .5));
  keyLight = new T.DirectionalLight(0xffe3c2, 2.1);
  keyLight.position.set(3.5, 8, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.radius = 6;
  keyLight.shadow.bias = -.0004;
  keyLight.shadow.normalBias = .02;
  Object.assign(keyLight.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 22 });
  scene.add(keyLight);
  const warm = new T.PointLight(0xffa64d, 1.1, 16); warm.position.set(-4, 3.5, 2.5); scene.add(warm);
  const rim = new T.DirectionalLight(0xfff1d6, .7); rim.position.set(-2, 4, -6); scene.add(rim);

  // Walnut bar top with copper glints
  const woodTop = canvasTex('bartop', 1024, 1024, (x, w, h) => {
    x.fillStyle = '#5a2f17'; x.fillRect(0, 0, w, h); seed = 21;
    const planks = 6, ph = h / planks;
    for (let p = 0; p < planks; p++) {
      const tone = 70 + rnd() * 30;
      x.fillStyle = `rgb(${tone + 20},${tone * .55},${tone * .28})`; x.globalAlpha = .55; x.fillRect(0, p * ph, w, ph); x.globalAlpha = 1;
      for (let i = 0; i < 70; i++) {
        x.strokeStyle = `rgba(${30 + rnd() * 30},${14 + rnd() * 12},6,${.12 + rnd() * .3})`; x.lineWidth = .6 + rnd() * 2.2;
        const y = p * ph + rnd() * ph; x.beginPath(); x.moveTo(0, y);
        for (let px = 0; px <= w; px += 24) x.lineTo(px, y + Math.sin(px * .012 + i) * 3 + Math.sin(px * .05 + p) * 1.2);
        x.stroke();
      }
      x.fillStyle = 'rgba(20,8,2,.8)'; x.fillRect(0, p * ph, w, 3);
    }
  }, [5, 5]);
  const table = new T.Mesh(new T.PlaneGeometry(60, 60), phys({ map: woodTop, roughness: .5, metalness: .02, clearcoat: .3, clearcoatRoughness: .35, envMapIntensity: .45, color: 0xe6d2c4 }));
  table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);

  // The yellow sun painted on the wall, brushed edge like the logo
  const sunTex = canvasTex('sun', 1024, 1024, (x, w) => {
    const c = w / 2; x.clearRect(0, 0, w, w); seed = 4;
    x.fillStyle = '#fcd205'; x.beginPath(); x.arc(c, c, c * .9, 0, 7); x.fill();
    for (let i = 0; i < 260; i++) {
      const a = rnd() * Math.PI * 2, r = c * (.86 + rnd() * .1), len = .05 + rnd() * .35;
      x.strokeStyle = `rgba(252,210,5,${.4 + rnd() * .6})`; x.lineWidth = 1 + rnd() * 5;
      x.beginPath(); x.arc(c, c, r, a, a + len); x.stroke();
    }
  });
  sunDisc = new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshBasicMaterial({ map: sunTex, alphaTest: .45, fog: false, toneMapped: false, color: 0xd9b504 }));
  scene.add(sunDisc);

  // Edison bulbs, far and out of focus
  const N = 26, pos = new Float32Array(N * 3); seed = 77;
  for (let i = 0; i < N; i++) pos.set([(rnd() - .5) * 26, 3.5 + rnd() * 5, -14 - rnd() * 6], i * 3);
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(pos, 3));
  bulbs = new T.Points(bg, new T.PointsMaterial({ size: 1.4, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
    map: texRadial('bulb', [[0, 'rgba(255,214,150,.95)'], [.18, 'rgba(255,190,110,.55)'], [.5, 'rgba(255,150,60,.12)'], [1, 'rgba(255,140,40,0)']]) }));
  scene.add(bulbs);
}

/* ================================================================
 * Item switching, build animation, callouts
 * ================================================================ */
const DUR = { drop: .75, fill: 1.0, pop: .55, rise: .7 };
let current = null, leaving = [], token = 0;
const camGoal = { pos: V(0, 3, 9), look: V(0, 1, 0) }, camLook = V(0, 1, 0), sunGoal = { pos: V(0, 2, -4), r: 2 };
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
  const elev = ['cocktail', 'shots', 'layeredShot'].includes(item.model) ? .16 : .62;
  camGoal.look.set(sphere.center.x, sphere.center.y - sphere.radius * (narrow ? .18 : .08), sphere.center.z);
  camGoal.pos.set(camGoal.look.x, camGoal.look.y + Math.sin(elev) * dist, camGoal.look.z + Math.cos(elev) * dist);
  const sz = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 1.25;
  // the yellow sun sits on the wall behind the dish; fog fades the bar top into the wall
  const back = Math.max(2.6, sphere.radius * 2.1), sunR = sphere.radius * (elev > .3 ? 1.5 : 1.25);
  sunGoal.pos.set(sphere.center.x + sphere.radius * .35, Math.max(sunR * .55, sphere.center.y + sphere.radius * .25), sphere.center.z - back);
  sunGoal.r = sunR;
  scene.fog.near = dist * 1.05; scene.fog.far = dist * 2.6 + back;
  keyLight.shadow.camera.left = keyLight.shadow.camera.bottom = -Math.max(3, sz);
  keyLight.shadow.camera.right = keyLight.shadow.camera.top = Math.max(3, sz);
  keyLight.shadow.camera.updateProjectionMatrix();
  c.g.traverse(o => { if (o.isMesh) { o.castShadow = !o.userData.noShadow; o.receiveShadow = true; } });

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
  labelsEl.innerHTML = '';
  svg.innerHTML = '<defs><marker id="arrowhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z"/></marker></defs>';
  cur.notes.forEach(n => {
    const el = document.createElement('div'); el.className = 'label ' + n.side;
    el.innerHTML = `<b></b>${n.s ? '<span></span>' : ''}`;
    el.querySelector('b').textContent = n.t; if (n.s) el.querySelector('span').textContent = n.s;
    labelsEl.appendChild(el); n.el = el;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = '<path class="lead" pathLength="1"/><circle class="ring" r="6"/><circle class="dot" r="2.6"/>';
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
    // a hand-drawn style curve: leaves the label horizontally, bends into the part, stops just short with an arrowhead
    const ex = n.side === 'l' ? n.lx + n.w + 6 : n.lx - 6, ey = n.ly;
    const cx = ex + (ax - ex) * .62, cy = ey - Math.min(40, Math.abs(ax - ex) * .12);
    let tx = ax - cx, ty = ay - cy; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const bx = ax - tx * 9, by = ay - ty * 9;
    n.path.setAttribute('d', `M${ex.toFixed(1)},${ey.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`);
    n.dot.setAttribute('cx', ax.toFixed(1)); n.dot.setAttribute('cy', ay.toFixed(1));
    n.ring.setAttribute('cx', ax.toFixed(1)); n.ring.setAttribute('cy', ay.toFixed(1));
    n.g.classList.toggle('back', back);
  });
}

/* ---------- Info panel ---------- */
const priceHTML = p => `${p}<small> DT</small>`;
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
    b.innerHTML = `<span class="item-line"><span class="item-name"></span><span class="leader" aria-hidden="true"></span><span class="item-price">${priceHTML(item.price)}</span></span>
      <span class="item-desc"></span><span class="item-tags"></span>`;
    b.querySelector('.item-name').textContent = item.name;
    (item.tags || []).forEach(tg => { const t = document.createElement('span'); t.className = 'badge'; t.textContent = tg; b.querySelector('.item-tags').appendChild(t); });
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
  if (sunDisc) { sunDisc.position.lerp(sunGoal.pos, k); const r = sunDisc.scale.x + (sunGoal.r - sunDisc.scale.x) * k; sunDisc.scale.set(r, r, 1); sunDisc.lookAt(camera.position.x, sunDisc.position.y, camera.position.z); }
  camera.position.lerp(camGoal.pos, k); camLook.lerp(camGoal.look, k); camera.lookAt(camLook);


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
