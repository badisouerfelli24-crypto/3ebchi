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
  { id: 'bieres',    name: 'Bières' },
  { id: 'vins',      name: 'Vins' },
  { id: 'spirits',   name: 'Spirits' },
  { id: 'bouteilles',name: 'Bouteilles' },
  { id: 'softs',     name: 'Softs' },
  { id: 'sushis',    name: 'Sushis' },
  { id: 'pizzas',    name: 'Pizzas' },
  { id: 'tacos',     name: 'Tacos & co' },
  { id: 'tapas',     name: 'Tapas' },
  { id: 'chef',      name: "Chef's show-offs" },
  { id: 'desserts',  name: 'Desserts' },
];

/* Prices and names come from the bar's own menu (Facebook posts).
 * Descriptions only say what the menu says, or what the dish is by definition. */
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const HH = p => `Happy hour : ${p} DT`;

// ---------- families ----------
const WINE = {
  rouge: { group: 'Rouges', tint: 0x1c2a14, liquid: [0x3d0614, 0x6e1029], label: 'Vin rouge', s: 'Servi chambré' },
  blanc: { group: 'Blancs', tint: 0x6b7a3a, liquid: [0xe8d77a, 0xf6eaa8], label: 'Vin blanc', s: 'Servi frais' },
  rose:  { group: 'Rosés',  tint: 0xf1c8c4, liquid: [0xf08a8a, 0xffc2b8], label: 'Vin rosé', s: 'Servi frais' },
};
const wine = (col, name, price) => { const w = WINE[col]; return {
  id: slug(`vin-${col}-${name}`), cat: 'vins', group: w.group, name, price,
  desc: `${w.label}, à la bouteille.`,
  model: 'bottle', opts: { shape: 'wine', tint: w.tint, clear: col === 'rose', liquid: w.liquid, glass: 'wine', fill: .42 },
  notes: [
    { part: 'bottle', t: 'La bouteille', s: 'Prix à la bouteille' },
    { part: 'liquidTop', t: w.label, s: w.s },
    { part: 'glass', t: 'Verre à pied' },
  ] }; };

const SPIRIT = {
  vodka:   { liquid: [0xa9c6d0, 0xd6e8ee], ice: 4, glass: 'rocks', label: 'Vodka' },
  whisky:  { liquid: [0x8a4510, 0xc77a2a], ice: 3, glass: 'rocks', label: 'Whisky' },
  honey:   { liquid: [0xb06a12, 0xe0a33a], ice: 3, glass: 'rocks', label: 'Whisky au miel' },
  gin:     { liquid: [0xa9c6d0, 0xd6e8ee], ice: 4, glass: 'rocks', label: 'Gin', garnish: ['lime'] },
  rosso:   { liquid: [0x5a0a12, 0x9a1f26], ice: 3, glass: 'rocks', label: 'Vermouth rouge', garnish: ['orangeIn'] },
  bianco:  { liquid: [0xe6dca0, 0xf4eecb], ice: 3, glass: 'rocks', label: 'Vermouth blanc', garnish: ['lime'] },
  pastis:  { liquid: [0xe9dc8a, 0xf5edc0], ice: 3, glass: 'highball', label: 'Pastis', s: "Allongé d'eau fraîche" },
  limoncello: { liquid: [0xf2df3a, 0xfff07a], glass: 'shot', label: 'Limoncello', s: 'Servi glacé' },
  menthe:  { liquid: [0x0f8a3a, 0x3fd06a], ice: 4, glass: 'rocks', label: 'Crème de menthe' },
  baileys: { liquid: [0xb58a5e, 0xe8d2b0], ice: 3, glass: 'rocks', label: 'Crème de whisky' },
};
const spirit = (group, kind, name, price) => { const s = SPIRIT[kind]; return {
  id: slug('spirit-' + name), cat: 'spirits', group, name, price,
  desc: `${s.label}, au verre.`,
  model: 'cocktail', opts: { glass: s.glass, liquid: s.liquid, fill: s.glass === 'highball' ? .62 : s.glass === 'shot' ? .8 : .48, ice: s.ice, garnish: s.garnish },
  notes: [
    { part: 'liquidTop', t: name, s: s.s || s.label },
    ...(s.ice ? [{ part: 'ice', t: 'Sur glace' }] : []),
    ...(s.garnish ? [{ part: s.garnish[0] === 'orangeIn' ? 'orange' : 'lime', t: s.garnish[0] === 'orangeIn' ? "Rondelle d'orange" : 'Citron vert' }] : []),
    { part: 'glass', t: s.glass === 'shot' ? 'Petit verre' : s.glass === 'highball' ? 'Verre long' : 'Verre bas' },
  ] }; };

const BTL = {
  vodka:  { shape: 'spirit', liquid: 0xbcd6de, label: 'Vodka' },
  whisky: { shape: 'spirit', liquid: 0xa65a16, label: 'Whisky' },
  square: { shape: 'square', liquid: 0x9a4c10, label: 'Whiskey' },
  honey:  { shape: 'square', liquid: 0xc98220, label: 'Whiskey au miel' },
};
const bottleService = (kind, name, p50, p1l) => { const b = BTL[kind]; return {
  id: slug('btl-' + name), cat: 'bouteilles', name, price: p50, prices: [[p50, '50 cl'], [p1l, '1 L']],
  desc: `${b.label} à la bouteille, en 50 cl ou en 1 litre.`,
  model: 'bottle', opts: { shape: b.shape, liquid: [b.liquid, b.liquid], glass: 'rocks', fill: .4, ice: 2, bucket: true },
  notes: [
    { part: 'bottle', t: name, s: '50 cl ou 1 litre' },
    { part: 'bucket', t: 'Seau à glace' },
    { part: 'glass', t: 'Verre bas', s: 'Sur glace' },
  ] }; };

const BEER = { celtia: 0x6a3a12, becks: 0x1f5a2a, heineken: 0x1f6a30, amstel: 0x6a3a12 };
const beerBottle = (name, key) => ({
  id: slug('biere-' + name), cat: 'bieres', group: 'En bouteille', name, price: 8, tags: [HH(6)],
  desc: 'Bière blonde en bouteille, servie fraîche.',
  model: 'bottle', opts: { shape: 'beer', tint: BEER[key], liquid: [0xc06a0c, 0xf0b032], glass: 'pint', fill: .78, foam: true },
  notes: [
    { part: 'bottle', t: name, s: 'En bouteille' },
    { part: 'foamhead', t: 'Col de mousse' },
    { part: 'liquidTop', t: 'Blonde', s: 'Bien fraîche' },
  ] });

const draft = (size, price, glass, scale) => ({
  id: slug('celtia-' + size), cat: 'bieres', group: 'Pression', name: `Celtia ${size}`, price,
  desc: `Celtia à la pression, ${size}.`,
  model: 'cocktail', opts: { glass, scale, handle: glass === 'mug', liquid: [0xc06a0c, 0xf0b032], fill: .8, garnish: ['foamhead', 'bubbles'] },
  notes: [
    { part: 'foamhead', t: 'Col de mousse' },
    { part: 'liquidTop', t: 'Celtia pression', s: size },
    { part: 'bubbles', t: 'Fines bulles' },
    { part: 'glass', t: glass === 'mug' ? 'La chope' : 'Le verre' },
  ] });

const ROLL_FILL = { saumon: 'Saumon', crevettes: 'Crevettes', poulet: 'Poulet' };
const roll = (style, fill, price, n) => {
  const group = { maki: 'Makis', california: 'California rolls', crunchy: 'Crunchys' }[style];
  const name = { maki: `Maki ${fill}`, california: `California ${fill}`, crunchy: `Crunchy ${fill}` }[style];
  const notes = {
    maki: [{ part: 'nori', t: 'Feuille de nori' }, { part: 'rice', t: 'Riz vinaigré' }, { part: 'filling', t: ROLL_FILL[fill] }],
    california: [{ part: 'rice', t: 'Riz à l’extérieur', s: 'Roulé au sésame' }, { part: 'nori', t: 'Nori à l’intérieur' }, { part: 'filling', t: ROLL_FILL[fill] }],
    crunchy: [{ part: 'crunch', t: 'Panure croustillante' }, { part: 'filling', t: ROLL_FILL[fill] }, { part: 'mayo', t: 'Sauce', s: 'Une touche par pièce' }],
  }[style];
  return { id: slug(`${style}-${fill}`), cat: 'sushis', group, name, price, tags: [`${n} pièces`],
    desc: { maki: `${n} makis au ${fill === 'crevettes' ? 'crevettes' : 'saumon'}, roulés dans la feuille de nori.`,
            california: `${n} california rolls ${fill === 'crevettes' ? 'aux crevettes' : 'au saumon'}, le riz à l’extérieur.`,
            crunchy: `${n} rolls panés et frits, ${fill === 'poulet' ? 'au poulet' : fill === 'saumon' ? 'au saumon' : 'aux crevettes'}.` }[style]
      .replace('au crevettes', 'aux crevettes'),
    model: 'rolls', opts: { style, fill, n },
    notes: [...notes, { part: 'plate', t: `${n} pièces` }] };
};

const pizza = (name, price, desc, opts, notes) => ({ id: slug('pizza-' + name), cat: 'pizzas', name, price, desc, model: 'pizza', opts,
  notes: [...notes, { part: 'crust', t: 'Pâte maison', s: 'Bords dorés' }, { part: 'slice', t: 'Pizza rectangle', s: 'Coupée en 8' }] });

const dish = (cat, group, name, price, kind, desc, notes, tags = []) => ({ id: slug(`${cat}-${name}`), cat, group, name, price, tags, desc, model: 'dish', opts: { kind }, notes });

const MENU = [
  // ---------- Cocktails ----------
  { id: 'margarita', cat: 'cocktails', group: 'Cocktails', name: 'Margarita', price: 20,
    desc: 'Tequila, liqueur d’orange et citron vert, servie dans un verre givré au sel.',
    model: 'cocktail', opts: { glass: 'coupe', liquid: [0xc9dc6a, 0xeef5b8], fill: .86, garnish: ['saltRim', 'lime'] },
    notes: [{ part: 'salt', t: 'Bord givré au sel' }, { part: 'lime', t: 'Citron vert' }, { part: 'liquidTop', t: 'Tequila & orange', s: 'Shakée' }, { part: 'glass', t: 'Coupe' }] },
  { id: 'basil-smash', cat: 'cocktails', group: 'Cocktails', name: 'Basil Smash', price: 20,
    desc: 'Gin, basilic frais écrasé, citron et sucre, sur glace.',
    model: 'cocktail', opts: { glass: 'rocks', liquid: [0x86b83a, 0xcbe68a], fill: .76, ice: 4, garnish: ['basil'] },
    notes: [{ part: 'basil', t: 'Basilic frais', s: 'Écrasé minute' }, { part: 'liquidTop', t: 'Gin & citron' }, { part: 'ice', t: 'Glace' }, { part: 'glass', t: 'Verre bas' }] },
  { id: 'whisky-sour', cat: 'cocktails', group: 'Cocktails', name: 'Whisky Sour', price: 20,
    desc: 'Whisky, jus de citron et sucre, shakés jusqu’à la mousse.',
    model: 'cocktail', opts: { glass: 'rocks', liquid: [0xb06a1c, 0xe3a64e], fill: .62, bigIce: true, garnish: ['foamWhite', 'cherry'] },
    notes: [{ part: 'foam', t: 'Mousse soyeuse' }, { part: 'cherry', t: 'Cerise' }, { part: 'liquid', t: 'Whisky & citron' }, { part: 'ice', t: 'Gros glaçon' }] },
  { id: 'negroni', cat: 'cocktails', group: 'Cocktails', name: 'Negroni', price: 20,
    desc: "Gin, bitter et vermouth rouge à parts égales, sur glace avec une rondelle d'orange.",
    model: 'cocktail', opts: { glass: 'rocks', liquid: [0x8e0a14, 0xd2361c], fill: .72, bigIce: true, garnish: ['orangeIn'] },
    notes: [{ part: 'orange', t: "Rondelle d'orange" }, { part: 'liquidTop', t: 'Gin, bitter, vermouth', s: 'À parts égales' }, { part: 'ice', t: 'Gros glaçon' }, { part: 'glass', t: 'Verre bas' }] },
  { id: 'special-mix', cat: 'cocktails', group: 'Make your own drink', name: 'Special Mix', price: 24, tags: [HH(19)],
    desc: 'Choisissez le profil : sucré (floral, fruité ou onctueux) ou acide (floral ou fruité), puis fruit rouge ou exotique. Le barman fait le reste.',
    model: 'cocktail', opts: { glass: 'highball', liquid: [0xc8103f, 0xff8fb0], fill: .84, ice: 5, garnish: ['straw', 'strawberry', 'lime'] },
    notes: [{ part: 'strawberry', t: 'Fruit rouge', s: 'ou exotique' }, { part: 'liquidTop', t: 'Sucré ou acide', s: 'Vous choisissez' }, { part: 'liquid', t: 'Floral, fruité', s: 'ou onctueux' }, { part: 'ice', t: 'Glace' }] },
  { id: 'top-shelf-mix', cat: 'cocktails', group: 'Make your own drink', name: 'Top Shelf Mix', price: 30, tags: [HH(25)],
    desc: 'Le même principe avec les alcools du haut de l’étagère : sucré ou acide, floral ou fruité, fruit rouge ou exotique.',
    model: 'cocktail', opts: { glass: 'hurricane', liquid: [0xe8501f, 0xffc23d], fill: .86, ice: 4, garnish: ['straw', 'pineapple', 'cherry'] },
    notes: [{ part: 'pineapple', t: 'Exotique', s: 'ou fruit rouge' }, { part: 'liquidTop', t: 'Alcools premium' }, { part: 'liquid', t: 'Sucré ou acide', s: 'Vous choisissez' }, { part: 'cherry', t: 'La cerise' }] },

  // ---------- Shots ----------
  { id: 'shot-tequila', cat: 'shots', name: 'Tequila', price: 10, desc: 'Le shot de tequila, avec sel et citron vert.',
    model: 'shot', opts: { liquid: [0xd6cba0, 0xeee6c6], extras: ['salt', 'lime'] },
    notes: [{ part: 'liquidTop', t: 'Tequila' }, { part: 'salt', t: 'Sel' }, { part: 'lime', t: 'Citron vert' }, { part: 'glass', t: 'Verre à shot' }] },
  { id: 'shot-vodka', cat: 'shots', name: 'Vodka', price: 10, desc: 'Le shot de vodka, bien frappé.',
    model: 'shot', opts: { liquid: [0xa9c6d0, 0xd6e8ee], frost: true },
    notes: [{ part: 'liquidTop', t: 'Vodka', s: 'Servie glacée' }, { part: 'glass', t: 'Verre à shot', s: 'Givré' }, { part: 'mat', t: 'Cul sec !' }] },
  { id: 'shot-sambucca', cat: 'shots', name: 'Sambucca', price: 10, desc: 'Le shot de sambuca, l’anisé italien, avec ses grains de café.',
    model: 'shot', opts: { liquid: [0xa9c6d0, 0xd6e8ee], extras: ['beans'] },
    notes: [{ part: 'beans', t: 'Grains de café' }, { part: 'liquidTop', t: 'Sambuca', s: 'Anisée' }, { part: 'glass', t: 'Verre à shot' }] },
  { id: 'shot-layered', cat: 'shots', name: 'Layered', price: 14, desc: 'Le shot en couches du barman : on superpose, on ne mélange pas.',
    model: 'layeredShot', opts: {},
    notes: [{ part: 'blue', t: 'Couche du dessus', s: 'Versée sur la cuillère' }, { part: 'red', t: 'Couche du fond', s: 'La plus dense' }, { part: 'glass', t: 'Verre à shot' }] },
  { id: 'shot-big', cat: 'shots', name: 'Big Shot', price: 16, desc: 'Le grand format du shot.',
    model: 'shot', opts: { liquid: [0xa8501a, 0xe08a3a], big: true },
    notes: [{ part: 'liquidTop', t: 'Double dose' }, { part: 'glass', t: 'Grand verre à shot' }, { part: 'mat', t: 'Pour les braves' }] },

  // ---------- Bières ----------
  draft('30 cl', 7, 'highball', .82),
  draft('50 cl', 10, 'pint', 1),
  draft('1 L', 17, 'mug', 1.12),
  { id: 'celtia-3l', cat: 'bieres', group: 'Pression', name: 'Celtia 3 L', price: 46, tags: ['À partager'],
    desc: 'La colonne de Celtia pression, 3 litres à se servir à table.',
    model: 'tower', opts: {},
    notes: [{ part: 'foamhead', t: 'Col de mousse' }, { part: 'liquid', t: '3 litres de Celtia' }, { part: 'tap', t: 'Le robinet', s: 'Servez-vous' }, { part: 'tube', t: 'Colonne réfrigérée' }] },
  beerBottle('Celtia', 'celtia'),
  beerBottle("Beck's", 'becks'),
  beerBottle('Heineken', 'heineken'),
  beerBottle('Amstel', 'amstel'),

  // ---------- Vins ----------
  ...[['K', 54], ['Magon', 58], ['Shadrapa', 72], ['Magon Signature', 68], ['Selian', 69], ['Jour & Nuit', 72], ['Magnifique', 78], ['Kurubis', 79], ['Vieux Magon', 85], ['Soltane', 85]].map(([n, p]) => wine('rouge', n, p)),
  ...[['The Mad Cat', 54], ['Magon', 58], ['Muscat', 68], ['Chardonnay', 68], ['Selian', 69], ['Jour & Nuit', 72], ['Magnifique', 78], ['Kurubis', 79], ['Verdejo', 85]].map(([n, p]) => wine('blanc', n, p)),
  ...[['Drink Pink', 54], ['Magon', 58], ['Désir', 65], ['Selian', 69], ['Jour et Nuit', 72], ['Magnifique', 78], ['Gioia', 79], ['Soltan', 85]].map(([n, p]) => wine('rose', n, p)),

  // ---------- Spirits (au verre) ----------
  spirit('Vodka & whisky', 'vodka', 'Absolut', 19),
  spirit('Vodka & whisky', 'whisky', 'Jameson', 20),
  spirit('Vodka & whisky', 'whisky', 'Red Label', 20),
  spirit('Vodka & whisky', 'whisky', "Jack Daniel's", 26),
  spirit('Vodka & whisky', 'honey', "Jack Daniel's Honey", 28),
  spirit('Vodka & whisky', 'whisky', 'Black Label', 28),
  spirit('Vodka & whisky', 'whisky', 'Chivas Regal', 30),
  spirit('Vodka & whisky', 'whisky', 'Double Black', 38),
  spirit('Gin', 'gin', "Gordon's Gin", 18),
  spirit('Gin', 'gin', 'Tanqueray Gin', 19),
  spirit('Gin', 'gin', "Hendrick's", 30),
  spirit('Martini', 'rosso', 'Martini Rosso', 14),
  spirit('Martini', 'bianco', 'Martini Bianco', 14),
  spirit('Pastis & liqueurs', 'pastis', 'Pastis', 14),
  spirit('Pastis & liqueurs', 'limoncello', 'Limoncello', 15),
  spirit('Pastis & liqueurs', 'menthe', 'Crème de menthe', 15),
  spirit('Pastis & liqueurs', 'baileys', "Bailey's", 19),

  // ---------- Bouteilles ----------
  bottleService('vodka', 'Absolut', 180, 320),
  bottleService('whisky', 'Red Label', 180, 320),
  bottleService('whisky', 'Black Label', 250, 470),
  bottleService('square', "Jack Daniel's", 230, 440),
  bottleService('honey', 'Jack Honey', 250, 470),
  bottleService('whisky', 'Chivas', 250, 470),
  bottleService('whisky', 'Double Black', 300, 590),

  // ---------- Softs ----------
  { id: 'eau-plate', cat: 'softs', name: 'Eau plate', price: 6, desc: 'Eau minérale plate.',
    model: 'bottle', opts: { shape: 'water', liquid: [0xb3cfd9, 0xdcecf1], glass: 'highball', fill: .6, ice: 2 },
    notes: [{ part: 'bottle', t: 'Eau minérale' }, { part: 'liquidTop', t: 'Plate' }, { part: 'ice', t: 'Glaçons' }] },
  { id: 'eau-gazeuse', cat: 'softs', name: 'Eau gazeuse', price: 6, desc: 'Eau minérale gazeuse.',
    model: 'bottle', opts: { shape: 'water', tint: 0x2f7a46, liquid: [0xb3cfd9, 0xdcecf1], glass: 'highball', fill: .6, ice: 2, bubbles: true },
    notes: [{ part: 'bottle', t: 'Eau gazeuse' }, { part: 'bubbles', t: 'Les bulles' }, { part: 'ice', t: 'Glaçons' }] },
  { id: 'cafe', cat: 'softs', name: 'Café', price: 6, desc: 'Un espresso.',
    model: 'cup', opts: {},
    notes: [{ part: 'crema', t: 'La crème', s: 'Espresso' }, { part: 'cup', t: 'Tasse chaude' }, { part: 'sugar', t: 'Sucre' }, { part: 'saucer', t: 'Soucoupe' }] },
  { id: 'soda', cat: 'softs', name: 'Soda', price: 8, desc: 'Un soda bien frais sur glace.',
    model: 'cocktail', opts: { glass: 'highball', liquid: [0x2a0f06, 0x5a2410], fill: .82, ice: 5, garnish: ['straw', 'bubbles'] },
    notes: [{ part: 'liquidTop', t: 'Soda', s: 'Au choix' }, { part: 'bubbles', t: 'Pétillant' }, { part: 'ice', t: 'Glaçons' }, { part: 'straw', t: 'La paille' }] },
  { id: 'jus', cat: 'softs', name: 'Jus', price: 10, desc: 'Un verre de jus. Demandez les parfums du moment.',
    model: 'cocktail', opts: { glass: 'highball', liquid: [0xff8a12, 0xffc04a], fill: .84, ice: 3, garnish: ['straw', 'orange'] },
    notes: [{ part: 'liquidTop', t: 'Jus', s: 'Selon la saison' }, { part: 'orange', t: "Rondelle d'orange" }, { part: 'ice', t: 'Glaçons' }] },
  { id: 'energy', cat: 'softs', name: 'Energy drink', price: 12, desc: 'Une boisson énergisante, servie avec un verre de glace.',
    model: 'can', opts: {},
    notes: [{ part: 'can', t: 'La canette' }, { part: 'liquidTop', t: 'Energy drink' }, { part: 'ice', t: 'Verre de glace' }] },
  { id: 'virgin', cat: 'softs', name: 'Virgin Cocktail', price: 16, tags: ['Sans alcool'], desc: 'Le cocktail sans alcool du barman, aux fruits.',
    model: 'cocktail', opts: { glass: 'hurricane', liquid: [0xe8174f, 0xff9fbe], fill: .84, ice: 4, garnish: ['straw', 'strawberry', 'lime'] },
    notes: [{ part: 'strawberry', t: 'Fruits frais' }, { part: 'lime', t: 'Citron vert' }, { part: 'liquidTop', t: 'Zéro alcool' }, { part: 'ice', t: 'Glace' }] },

  // ---------- Sushis ----------
  roll('maki', 'saumon', 19, 6),
  roll('maki', 'crevettes', 20, 6),
  roll('california', 'saumon', 19, 6),
  roll('california', 'crevettes', 20, 6),
  roll('crunchy', 'poulet', 18, 8),
  roll('crunchy', 'saumon', 27, 8),
  roll('crunchy', 'crevettes', 29, 8),

  // ---------- Pizzas ----------
  pizza('Margherita', 20, 'Sauce tomate et mozzarella.', { sauce: 'tomate', top: [{ k: 'basil', n: 1, part: 'basil' }] },
    [{ part: 'cheese0', t: 'Mozzarella' }, { part: 'sauce', t: 'Sauce tomate' }, { part: 'basil', t: 'Basilic' }]),
  pizza('Végétarienne', 23, 'Sauce tomate et légumes grillés, selon la saison.', { sauce: 'tomate', top: [{ k: 'pepper', n: 3, col: 0xd62a1a, part: 'veg' }, { k: 'pepper', n: 2, col: 0x2f8f2f }, { k: 'zucchini', n: 3, part: 'zucchini' }, { k: 'onion', n: 2 }] },
    [{ part: 'veg', t: 'Légumes grillés', s: 'Selon la saison' }, { part: 'zucchini', t: 'Courgette grillée' }, { part: 'sauce', t: 'Sauce tomate' }]),
  pizza('Thon', 23, 'Sauce tomate, thon et mozzarella.', { sauce: 'tomate', top: [{ k: 'tuna', n: 4, part: 'tuna' }] },
    [{ part: 'tuna', t: 'Thon' }, { part: 'cheese0', t: 'Mozzarella' }, { part: 'sauce', t: 'Sauce tomate' }]),
  pizza('Pepperoni', 27, 'Sauce tomate, pepperoni et mozzarella.', { sauce: 'tomate', top: [{ k: 'pepperoni', n: 3, part: 'pepperoni' }] },
    [{ part: 'pepperoni', t: 'Pepperoni' }, { part: 'cheese0', t: 'Mozzarella' }, { part: 'sauce', t: 'Sauce tomate' }]),
  pizza('Quatre Fromages', 27, 'Mozzarella, camembert, bleu et parmesan.', { sauce: 'tomate', fromages: true },
    [{ part: 'cheese0', t: 'Mozzarella' }, { part: 'cheese1', t: 'Bleu' }, { part: 'cheese2', t: 'Camembert' }, { part: 'cheese3', t: 'Parmesan' }]),
  pizza('Funghi', 30, 'Mozzarella, champignons de Paris, poulet et brie.', { sauce: 'creme', top: [{ k: 'mushroom', n: 3, part: 'mushroom' }, { k: 'chicken', n: 2, part: 'chicken' }, { k: 'brie', n: 1, part: 'brie' }] },
    [{ part: 'mushroom', t: 'Champignons de Paris' }, { part: 'chicken', t: 'Poulet' }, { part: 'brie', t: 'Brie' }, { part: 'cheese0', t: 'Mozzarella' }]),
  pizza('Mexicaine', 35, 'Mozzarella, viande hachée, poivrons, oignons et sauce piquante.', { sauce: 'tomate', top: [{ k: 'mince', n: 6, part: 'mince' }, { k: 'pepper', n: 2, col: 0x2f8f2f, part: 'pepper' }, { k: 'onion', n: 1, part: 'onion' }, { k: 'hot', n: 3, part: 'hot' }] },
    [{ part: 'mince', t: 'Viande hachée' }, { part: 'pepper', t: 'Poivrons' }, { part: 'onion', t: 'Oignons' }, { part: 'hot', t: 'Sauce piquante' }]),

  // ---------- Tacos & co ----------
  dish('tacos', 'Tacos', 'Tacos Chicken', 18, 'tacos-chicken', 'Galette grillée et pliée, garnie de poulet.',
    [{ part: 'wrap', t: 'Galette grillée' }, { part: 'filling', t: 'Poulet' }, { part: 'sauce', t: 'Sauce fromagère' }, { part: 'fries', t: 'Frites' }]),
  dish('tacos', 'Tacos', 'Tacos Viande hachée', 22, 'tacos-beef', 'Galette grillée et pliée, garnie de viande hachée.',
    [{ part: 'wrap', t: 'Galette grillée' }, { part: 'filling', t: 'Viande hachée' }, { part: 'sauce', t: 'Sauce fromagère' }, { part: 'fries', t: 'Frites' }]),
  dish('tacos', 'Quesadillas', 'Quesadilla Chicken', 19, 'quesadilla-chicken', 'Tortilla dorée au fromage fondu et au poulet, coupée en pointes.',
    [{ part: 'tortilla', t: 'Tortilla dorée' }, { part: 'cheese', t: 'Fromage fondu' }, { part: 'filling', t: 'Poulet' }, { part: 'salsa', t: 'Sauce' }]),
  dish('tacos', 'Quesadillas', 'Quesadilla Viande hachée', 23, 'quesadilla-beef', 'Tortilla dorée au fromage fondu et à la viande hachée, coupée en pointes.',
    [{ part: 'tortilla', t: 'Tortilla dorée' }, { part: 'cheese', t: 'Fromage fondu' }, { part: 'filling', t: 'Viande hachée' }, { part: 'salsa', t: 'Sauce' }]),
  dish('tacos', 'Sambousek', 'Sambousek Cheese', 12, 'sambousek-cheese', 'Chaussons frits farcis au fromage.',
    [{ part: 'pastry', t: 'Pâte frite' }, { part: 'filling', t: 'Fromage' }, { part: 'lemon', t: 'Citron' }]),
  dish('tacos', 'Sambousek', 'Sambousek Chicken', 14, 'sambousek-chicken', 'Chaussons frits farcis au poulet.',
    [{ part: 'pastry', t: 'Pâte frite' }, { part: 'filling', t: 'Poulet' }, { part: 'lemon', t: 'Citron' }]),
  dish('tacos', 'Sambousek', 'Sambousek Viande hachée', 16, 'sambousek-beef', 'Chaussons frits farcis à la viande hachée.',
    [{ part: 'pastry', t: 'Pâte frite' }, { part: 'filling', t: 'Viande hachée' }, { part: 'lemon', t: 'Citron' }]),
  dish('tacos', 'Brochettes', 'Brochettes Poulet', 19, 'brochettes-chicken', 'Brochettes de poulet grillé.',
    [{ part: 'meat', t: 'Poulet grillé' }, { part: 'veg', t: 'Poivron & oignon' }, { part: 'skewer', t: 'Brochette' }, { part: 'lemon', t: 'Citron' }]),
  dish('tacos', 'Brochettes', 'Brochettes Crevettes', 32, 'brochettes-shrimp', 'Brochettes de crevettes grillées.',
    [{ part: 'meat', t: 'Crevettes grillées' }, { part: 'skewer', t: 'Brochette' }, { part: 'lemon', t: 'Citron' }, { part: 'herbs', t: 'Persil' }]),

  // ---------- Tapas ----------
  dish('tapas', null, 'Patatas Bravas', 10, 'bravas', 'Pommes de terre frites en cubes, sauce brava.',
    [{ part: 'potato', t: 'Pommes de terre', s: 'Frites en cubes' }, { part: 'sauce', t: 'Sauce brava', s: 'Relevée' }, { part: 'aioli', t: 'Sauce blanche' }]),
  dish('tapas', null, 'Chicken Wings', 16, 'wings', 'Ailes de poulet laquées.',
    [{ part: 'wing', t: 'Ailes de poulet' }, { part: 'glaze', t: 'Laquage' }, { part: 'dip', t: 'Sauce' }]),
  dish('tapas', null, 'Chicken Fingers', 20, 'fingers', 'Aiguillettes de poulet panées.',
    [{ part: 'finger', t: 'Poulet pané' }, { part: 'crumb', t: 'Panure croustillante' }, { part: 'dip', t: 'Sauce' }]),
  dish('tapas', null, 'Kefta', 18, 'kefta', 'Huit keftas de viande hachée aux épices.',
    [{ part: 'kefta', t: 'Kefta', s: 'Viande hachée épicée' }, { part: 'herbs', t: 'Persil' }, { part: 'dip', t: 'Sauce' }], ['8 pièces']),
  dish('tapas', null, 'Croquette de fromage', 22, 'croq-cheese', 'Huit croquettes panées au cœur de fromage fondant.',
    [{ part: 'croquette', t: 'Croquette panée' }, { part: 'inside', t: 'Cœur de fromage' }, { part: 'dip', t: 'Sauce' }], ['8 pièces']),
  dish('tapas', null, 'Croquette de poulet', 22, 'croq-chicken', 'Huit croquettes panées au poulet.',
    [{ part: 'croquette', t: 'Croquette panée' }, { part: 'inside', t: 'Poulet' }, { part: 'dip', t: 'Sauce' }], ['8 pièces']),
  dish('tapas', null, 'Sardine panée', 22, 'sardines', 'Sardines panées et frites.',
    [{ part: 'sardine', t: 'Sardines', s: 'Panées & frites' }, { part: 'lemon', t: 'Citron' }, { part: 'herbs', t: 'Persil' }]),

  // ---------- Chef's show-offs ----------
  dish('chef', null, 'Foie de volaille', 18, 'foie', 'Foies de volaille poêlés aux oignons.',
    [{ part: 'liver', t: 'Foies de volaille', s: 'Poêlés' }, { part: 'onion', t: 'Oignons' }, { part: 'sauce', t: 'Jus de cuisson' }, { part: 'herbs', t: 'Persil' }]),
  dish('chef', null, 'Croque-Monsieur', 18, 'croque', 'Pain de mie, jambon et fromage gratiné.',
    [{ part: 'cheese', t: 'Fromage gratiné' }, { part: 'ham', t: 'Jambon' }, { part: 'bread', t: 'Pain de mie' }]),
  dish('chef', null, 'Bnadak viande', 19, 'bnadak', 'Cinq boulettes de viande en sauce.',
    [{ part: 'ball', t: 'Boulettes de viande' }, { part: 'sauce', t: 'Sauce tomate' }, { part: 'herbs', t: 'Persil' }, { part: 'pan', t: 'Le plat' }], ['5 pièces']),
  dish('chef', null, 'Honey Garlic Chicken', 22, 'honey', 'Poulet laqué au miel et à l’ail.',
    [{ part: 'chicken', t: 'Poulet' }, { part: 'glaze', t: 'Laque miel & ail' }, { part: 'sesame', t: 'Sésame' }, { part: 'onion', t: 'Oignon vert' }]),
  dish('chef', null, 'Poulet à la crème de parmesan', 30, 'parmesan', 'Poulet nappé d’une crème au parmesan.',
    [{ part: 'chicken', t: 'Poulet' }, { part: 'cream', t: 'Crème de parmesan' }, { part: 'parmesan', t: 'Copeaux de parmesan' }, { part: 'herbs', t: 'Persil' }]),
  dish('chef', null, 'Camembert au four', 35, 'camembert', 'Un camembert entier rôti au four, à partager avec du pain grillé.',
    [{ part: 'cheese', t: 'Camembert rôti', s: 'Cœur coulant' }, { part: 'box', t: 'Dans sa boîte' }, { part: 'bread', t: 'Pain grillé' }, { part: 'herbs', t: 'Thym' }]),

  // ---------- Desserts ----------
  dish('desserts', null, 'Tiramisu', 12, 'tiramisu', 'Biscuits au café, crème au mascarpone, cacao.',
    [{ part: 'cocoa', t: 'Cacao' }, { part: 'cream', t: 'Crème mascarpone' }, { part: 'biscuit', t: 'Biscuits au café' }]),
  dish('desserts', null, 'Assiette de fruits', 28, 'fruits', 'Une assiette de fruits frais, selon la saison.',
    [{ part: 'watermelon', t: 'Pastèque' }, { part: 'orange', t: 'Orange' }, { part: 'grapes', t: 'Raisin' }, { part: 'kiwi', t: 'Kiwi' }, { part: 'strawberry', t: 'Fraises' }], ['Selon la saison']),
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
  for (let i = 0; i < 40; i++) { const px = rnd() * w, py = rnd() * w, r = 10 + rnd() * 40, g = x.createRadialGradient(px, py, 0, px, py, r);
    const lt = rnd() > .5; g.addColorStop(0, lt ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  for (let i = 0; i < 900; i++) { x.fillStyle = dot; x.globalAlpha = .2 + rnd() * .5; x.beginPath(); x.arc(rnd() * w, rnd() * w, .5 + rnd() * 2.5, 0, 7); x.fill(); }
});
// baked cheese: golden melt with browned blisters
const texGratin = (key, base) => canvasTex('gratin-' + key, 512, 512, (x, w) => {
  x.fillStyle = base; x.fillRect(0, 0, w, w); seed = 31;
  for (let i = 0; i < 70; i++) { const px = rnd() * w, py = rnd() * w, r = 20 + rnd() * 60, g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(236,${170 + rnd() * 30 | 0},70,${.25 + rnd() * .3})`); g.addColorStop(1, 'rgba(236,180,70,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  for (let i = 0; i < 110; i++) { const px = rnd() * w, py = rnd() * w, r = 4 + rnd() * 14, g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, 'rgba(104,48,12,.95)'); g.addColorStop(.55, 'rgba(170,92,30,.7)'); g.addColorStop(1, 'rgba(200,130,50,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r, r * (.6 + rnd() * .4), rnd() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,250,225,${.2 + rnd() * .3})`; x.beginPath(); x.arc(rnd() * w, rnd() * w, .6 + rnd() * 1.6, 0, 7); x.fill(); }
});
// fine grain used as a bump map on matte surfaces (food, rice, dough, wood)
const texGrain = () => canvasTex('grain', 256, 256, (x, w) => {
  x.fillStyle = '#808080'; x.fillRect(0, 0, w, w); seed = 9;
  for (let i = 0; i < 2600; i++) { const v = rnd() * 255 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.beginPath(); x.arc(rnd() * w, rnd() * w, .6 + rnd() * 2.2, 0, 7); x.fill(); }
}, [3, 3]);
// sushi rice: packed grains
const texRice = () => canvasTex('rice', 256, 256, (x, w) => {
  x.fillStyle = '#e9e4d6'; x.fillRect(0, 0, w, w); seed = 17;
  for (let i = 0; i < 900; i++) { const v = 238 + rnd() * 17 | 0; x.fillStyle = `rgb(${v},${v - 3},${v - 12})`; x.strokeStyle = 'rgba(150,140,120,.35)'; x.lineWidth = .6;
    x.beginPath(); x.ellipse(rnd() * w, rnd() * w, 4 + rnd() * 2, 2 + rnd(), rnd() * 3.2, 0, 7); x.fill(); x.stroke(); }
}, [2, 2]);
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
const std = (color, rough = .6, metal = 0, extra = {}) => {
  const m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  // surface relief: matte food and wood get a little bump so they don't read as plastic
  if (!m.bumpMap && metal < .3 && rough >= .45 && !m.transparent) { m.bumpMap = m.map || texGrain(); m.bumpScale = m.map ? .012 : .006; }
  return m;
};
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
  mug:       { outer: [[.74, 0], [.77, .05], [.78, 2.2]], inner: [[.66, .28], [.7, 2.2]] },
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
  saltRim(c, gx, d) {
    const m = new T.Mesh(new T.TorusGeometry(gx.rimR * .99, .035, 8, 64), std(0xffffff, .95, 0, { map: texSpeckle('salt', '#f4f4f0', '#c9c9c4') }));
    m.rotation.x = Math.PI / 2; m.position.y = gx.rimY - .01;
    c.add(m, { parent: gx.cg, delay: d, type: 'pop', name: 'salt', at: [-gx.rimR, 0, .1] });
  },
  basil(c, gx, d) {
    const mat = std(0x1f7a35, .45, 0, { side: T.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const m = new T.Mesh(new T.SphereGeometry(.17, 14, 8), mat); m.scale.set(1, .14, .6);
      const a = i * 1.3; m.position.set(Math.cos(a) * .15, gx.fillY + .05 + i * .03, Math.sin(a) * .15);
      m.rotation.set(rnd() - .5, a, .5 + rnd() * .4);
      c.add(m, { parent: gx.cg, delay: d + i * .05, type: 'pop', name: 'basil', at: [0, 1, 0] });
    }
  },
  foamWhite(c, gx, d) {
    const r = innerR(gx.def, gx.fillY) * .965;
    const m = new T.Mesh(new T.CylinderGeometry(r, r * .98, .14, 48), std(0xfbf4e4, .95));
    m.position.y = gx.fillY + .06;
    c.add(m, { parent: gx.cg, delay: d, type: 'rise', name: 'foam', at: [r * .8, .06, 0] });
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

/* ---------- Bottles (lathe profiles: radius, height) ---------- */
const BOTTLES = {
  wine:   [[.001, 0], [.36, 0], [.38, .03], [.38, 1.75], [.34, 2.0], [.16, 2.35], [.14, 3.1], [.15, 3.3], [.001, 3.3]],
  beer:   [[.001, 0], [.3, 0], [.32, .03], [.32, 1.25], [.27, 1.55], [.13, 1.95], [.11, 2.4], [.13, 2.55], [.001, 2.55]],
  spirit: [[.001, 0], [.44, 0], [.47, .04], [.47, 1.55], [.42, 1.8], [.17, 2.0], [.15, 2.45], [.16, 2.6], [.001, 2.6]],
  water:  [[.001, 0], [.33, 0], [.35, .03], [.35, 1.45], [.3, 1.8], [.13, 2.15], [.12, 2.5], [.13, 2.6], [.001, 2.6]],
};

function barMat(c) {
  const matTex = canvasTex('barmat', 256, 256, (x, w) => {
    x.fillStyle = '#161616'; x.fillRect(0, 0, w, w); x.fillStyle = '#303030';
    for (let yy = 8; yy < w; yy += 16) for (let xx = 8; xx < w; xx += 16) { x.beginPath(); x.arc(xx, yy, 5, 0, 7); x.fill(); }
  }, [3, 2]);
  const mat = new T.Mesh(new T.BoxGeometry(2.6, .06, 1.7), std(0xffffff, .85, 0, { map: matTex }));
  mat.position.y = .03; return c.add(mat, { delay: 0, type: 'pop', name: 'mat', at: [-1.2, .06, .6] });
}

/* ---------- Food helpers ---------- */
const fried = () => std(0xffffff, .85, 0, { map: texSpeckle('fried', '#d9993f', '#8a4f14') });
const breaded = () => std(0xffffff, .95, 0, { map: texSpeckle('panko', '#c9862f', '#7a4410') });
const meatM = () => std(0xffffff, .8, 0, { map: texSpeckle('meat', '#6e3b22', '#2a140a') });
const herbM = () => std(0x2e7d32, .6);

// the vessel each dish sits on; returns the height of its top surface
function vessel(c, kind, R = 1.6, at) {
  let m, top;
  if (kind === 'plate') { m = new T.Mesh(lathe([[.001, 0], [R * .84, 0], [R, .14], [R * .97, .16], [R * .82, .06], [.001, .06]], 72), std(0xf6f3ee, .25)); top = .06; }
  if (kind === 'board') { m = new T.Mesh(new T.BoxGeometry(R * 2.2, .14, R * 1.3), std(0xffffff, .6, 0, { map: texWood() })); m.position.y = .07; top = .14; }
  if (kind === 'slate') { m = new T.Mesh(new T.BoxGeometry(R * 2.2, .06, R * 1.25), std(0x2b2b30, .75)); m.position.y = .03; top = .06; }
  if (kind === 'dish') { m = new T.Mesh(lathe([[.001, 0], [R * .8, 0], [R * .95, .34], [R * .91, .36], [R * .77, .08], [.001, .08]], 64), std(0xf1ebe0, .2)); m.scale.z = .72; top = .08; }
  if (kind === 'clay') { m = new T.Mesh(lathe([[.001, 0], [R * .82, 0], [R * .95, .32], [R * .9, .34], [R * .78, .09], [.001, .09]], 64), std(0xa8481f, .55)); top = .09; }
  if (kind === 'skillet') {
    const iron = std(0x232326, .55, .6);
    m = new T.Mesh(lathe([[.001, 0], [R * .85, 0], [R * .97, .1], [R, .38], [R * .95, .38], [R * .92, .15], [R * .82, .1], [.001, .1]], 64), iron);
    const handle = new T.Mesh(new T.BoxGeometry(1.0, .1, .22), iron); handle.position.set(R + .45, .34, 0); handle.rotation.z = .12;
    c.add(handle, { delay: .05, type: 'drop' }); top = .1;
  }
  c.add(m, { delay: 0, type: 'pop', name: at ? at[0] : undefined, at: at ? at[1] : undefined });
  return top;
}
function ramekin(c, x, z, y, sauceCol, d, name = 'dip') {
  const bowl = new T.Mesh(lathe([[.001, 0], [.24, 0], [.34, .24], [.31, .24], [.22, .04], [.001, .04]], 40), std(0xf2efe8, .25));
  bowl.position.set(x, y, z); c.add(bowl, { delay: d, type: 'drop' });
  const s = new T.Mesh(new T.CircleGeometry(.3, 32), phys({ color: sauceCol, roughness: .2, clearcoat: .7 })); s.rotation.x = -Math.PI / 2; s.position.set(x, y + .2, z);
  c.add(s, { delay: d + .3, type: 'fill', name, at: [.12, 0, .12] });
}
function lemon(c, x, y, z, d) {
  const m = citrusWheel('lemon', '#f4d23c', '#fff3a0', '#d9b000', .3); m.rotation.set(1.1, .4, 0); m.position.set(x, y + .12, z);
  c.add(m, { delay: d, type: 'drop', name: 'lemon', at: [0, 0, .05] });
}
function sprinkle(c, n, spot, d, name = 'herbs') {
  const pm = herbM();
  for (let k = 0; k < n; k++) { const p = new T.Mesh(new T.BoxGeometry(.05, .012, .05), pm); const [x, y, z] = spot(k); p.position.set(x, y, z); p.rotation.y = rnd() * 3;
    c.add(p, { delay: d + k * .008, type: 'drop', name, at: [0, 0, 0] }); }
}
function sesame(c, n, spot, d) {
  const sm = std(0xf4e6c2, .6);
  for (let k = 0; k < n; k++) { const s = new T.Mesh(new T.SphereGeometry(.018, 6, 4), sm); s.scale.set(1, .5, 1.6); const [x, y, z] = spot(k); s.position.set(x, y, z); s.rotation.y = rnd() * 3;
    c.add(s, { delay: d + k * .005, type: 'drop', name: 'sesame', at: [0, 0, 0] }); }
}
// irregular lump (meat chunk, liver, chicken piece)
function lump(r, mat, sx = 1, sy = .7, sz = 1) {
  const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 17 + p.getZ(i) * 11) + Math.sin(p.getY(i) * 13)) * .06; p.setXYZ(i, p.getX(i) * k * sx, p.getY(i) * k * sy, p.getZ(i) * k * sz); }
  g.computeVertexNormals(); return new T.Mesh(g, mat);
}

const DISHES = {
  tacos(c, v) {
    const top = vessel(c, 'board', 1.6);
    const wrapTex = canvasTex('wrap', 256, 256, (x, w) => { x.fillStyle = '#e8c48a'; x.fillRect(0, 0, w, w); seed = 9;
      x.strokeStyle = 'rgba(90,45,10,.75)'; x.lineWidth = 9; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(0, i * 40 + 10); x.lineTo(w, i * 40 + 30); x.stroke(); }
      for (let i = 0; i < 300; i++) { x.fillStyle = 'rgba(160,100,40,.4)'; x.beginPath(); x.arc(rnd() * w, rnd() * w, rnd() * 3, 0, 7); x.fill(); } });
    const wrapM = std(0xffffff, .7, 0, { map: wrapTex }), fill = v === 'beef' ? std(0xffffff, .8, 0, { map: texSpeckle('mince', '#7a4024', '#3a1a0c') }) : std(0xffffff, .8, 0, { map: texSpeckle('chick', '#ecd2a6', '#c89a5c') });
    const sauceM = phys({ color: 0xf2c94c, roughness: .3, clearcoat: .6 });
    [[-.55, .12], [.55, -.1]].forEach(([x, rz], i) => {
      const g = new T.Group();
      const shell = new T.Mesh(new T.BoxGeometry(1.0, .32, 1.15), [wrapM, wrapM, wrapM, wrapM, wrapM, fill]); shell.position.y = .16; g.add(shell);
      const s = new T.Mesh(new T.BoxGeometry(.9, .05, .02), sauceM); s.position.set(0, .2, .58); g.add(s);
      g.position.set(x, top, i ? -.05 : .1); g.rotation.y = rz + (i ? Math.PI : 0) ;
      c.add(g, { delay: .2 + i * .15, type: 'drop' });
      if (i === 0) { c.part('wrap', shell, [0, .16, -.3]); c.part('filling', shell, [.15, 0, .58]); c.part('sauce', s, [0, 0, 0]); }
    });
    const fm = std(0xf0c45a, .7);
    for (let i = 0; i < 22; i++) { const f = new T.Mesh(new T.BoxGeometry(.07, .07, .55 + rnd() * .2), fm);
      f.position.set(1.2 + (rnd() - .5) * .5, top + .05 + rnd() * .15, .45 + (rnd() - .5) * .5); f.rotation.set((rnd() - .5) * .5, rnd() * 3, (rnd() - .5) * .3);
      c.add(f, { delay: .7 + i * .02, type: 'drop', name: 'fries', at: [0, .05, 0] }); }
  },
  quesadilla(c, v) {
    const top = vessel(c, 'plate', 1.7);
    const tortM = std(0xffffff, .75, 0, { map: canvasTex('tort', 256, 256, (x, w) => { x.fillStyle = '#ecca8e'; x.fillRect(0, 0, w, w); seed = 4;
      for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${120 + rnd() * 40},${60 + rnd() * 30},20,${.3 + rnd() * .4})`; x.beginPath(); x.ellipse(rnd() * w, rnd() * w, 3 + rnd() * 9, 2 + rnd() * 5, rnd() * 3, 0, 7); x.fill(); } }) });
    const cheeseM = phys({ color: 0xf6c13c, roughness: .3, clearcoat: .7 }), fillM = v === 'beef' ? meatM() : std(0xe9cfa0, .7);
    for (let i = 0; i < 4; i++) {
      const g = new T.Group(), a0 = i * Math.PI / 2 + .05, len = Math.PI / 2 - .1;
      const t1 = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, .05, 20, 1, false, a0, len), tortM); t1.position.y = .03; g.add(t1);
      const ch = new T.Mesh(new T.CylinderGeometry(1.06, 1.06, .08, 20, 1, false, a0, len), cheeseM); ch.position.y = .09; g.add(ch);
      const t2 = t1.clone(); t2.position.y = .155; g.add(t2);
      const mid = a0 + len / 2; g.position.set(Math.sin(mid) * .12, top, Math.cos(mid) * .12);
      for (let k = 0; k < 3; k++) { const b = lump(.05, fillM); const a = a0 + rnd() * len, r = 1.06; b.position.set(Math.sin(a) * r, .09, Math.cos(a) * r); g.add(b); if (i === 1 && k === 0) c.part('filling', b, [0, 0, 0]); }
      c.add(g, { delay: .2 + i * .12, type: 'drop' });
      if (i === 1) { c.part('tortilla', t2, [Math.sin(mid) * .6, .03, Math.cos(mid) * .6]); c.part('cheese', ch, [Math.sin(mid) * 1.06, 0, Math.cos(mid) * 1.06]); }
    }
    ramekin(c, 1.25, -1.0, top, 0xc0391b, .9, 'salsa');
  },
  sambousek(c, v) {
    const top = vessel(c, 'plate', 1.6), pm = fried();
    const inside = v === 'cheese' ? std(0xfff1c8, .5) : v === 'chicken' ? std(0xe9cfa0, .7) : meatM();
    for (let i = 0; i < 6; i++) {
      const g = new T.Group();
      const geo = new T.CylinderGeometry(.42, .42, .14, 24, 1, false, 0, Math.PI); const half = new T.Mesh(geo, pm); half.scale.set(1, 1.6, 1); g.add(half);
      const rim = new T.Mesh(new T.TorusGeometry(.42, .05, 8, 24, Math.PI), pm); rim.rotation.x = Math.PI / 2; rim.rotation.z = Math.PI / 2; g.add(rim);
      if (i === 0) { const cut = new T.Mesh(new T.PlaneGeometry(.8, .12), inside); cut.rotation.y = Math.PI / 2; cut.position.x = -.001; g.add(cut); c.part('filling', cut, [0, 0, 0]); }
      const a = i / 6 * Math.PI * 2; g.position.set(Math.cos(a) * .78, top + .1 + (i % 2) * .02, Math.sin(a) * .78); g.rotation.set(0, -a + Math.PI / 2, (i % 2 - .5) * .2);
      c.add(g, { delay: .2 + i * .1, type: 'drop' }); if (i === 2) c.part('pastry', half, [.2, .08, .1]);
    }
    lemon(c, 0, top, 0, 1.0);
  },
  brochettes(c, v) {
    const top = vessel(c, 'slate', 1.6), stick = std(0xd9b38c, .7);
    const meat = v === 'shrimp' ? phys({ color: 0xff7a4a, roughness: .35, clearcoat: .6 }) : std(0xffffff, .7, 0, { map: texSpeckle('grill', '#d29a52', '#6b3a12') });
    for (let s = 0; s < 3; s++) {
      const g = new T.Group();
      const sk = new T.Mesh(new T.CylinderGeometry(.025, .025, 3.0, 8), stick); sk.rotation.z = Math.PI / 2; g.add(sk);
      for (let k = 0; k < 6; k++) {
        const x = -1.1 + k * .44; let m;
        if (v === 'shrimp') { m = new T.Mesh(new T.TorusGeometry(.15, .08, 10, 16, Math.PI * 1.4), meat); m.rotation.y = Math.PI / 2; }
        else if (k % 2) { m = new T.Mesh(new T.BoxGeometry(.06, .3, .3), std(k % 4 === 1 ? 0xc8321e : 0xf3eedb, .5)); if (s === 1 && k === 1) c.part('veg', m, [0, .15, 0]); }
        else { m = lump(.19, meat, 1, .9, 1); }
        m.position.x = x; g.add(m); if (s === 1 && k === 2) c.part('meat', m, [0, .1, .1]);
      }
      g.position.set(0, top + .2, -.55 + s * .55); g.rotation.y = (s - 1) * .08;
      c.add(g, { delay: .2 + s * .2, type: 'drop' }); if (s === 2) c.part('skewer', sk, [0, -1.4, 0]);
    }
    lemon(c, -1.35, top, .95, 1.0);
    sprinkle(c, 18, () => [(rnd() - .5) * 2.2, top + .42, -.55 + Math.floor(rnd() * 3) * .55], 1.2);
  },
  bravas(c) {
    const top = vessel(c, 'clay', 1.5), pm = fried();
    for (let i = 0; i < 18; i++) { const s = .3 + rnd() * .06, m = new T.Mesh(new T.BoxGeometry(s, s * .85, s), pm);
      const a = rnd() * 7, r = Math.sqrt(rnd()) * .9; m.position.set(Math.cos(a) * r, top + s * .45 + (i > 11 ? .22 : 0), Math.sin(a) * r); m.rotation.set(rnd() * .4, rnd() * 3, rnd() * .4);
      c.add(m, { delay: .2 + i * .04, type: 'drop', name: 'potato', at: [0, s * .4, s * .4] }); }
    const sauceM = phys({ color: 0xc0331a, roughness: .25, clearcoat: .8 }), aioliM = std(0xfaf3df, .4);
    const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(V(-.8 + t * 1.6, top + .58, Math.sin(t * 14) * .45)); }
    c.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, .05, 8), sauceM), { delay: 1.2, type: 'pop', name: 'sauce', at: [0, .05, 0] });
    for (let i = 0; i < 7; i++) { const d = new T.Mesh(new T.SphereGeometry(.07, 12, 8), aioliM); d.scale.y = .6; d.position.set(-.6 + i * .2, top + .62, (rnd() - .5) * .7);
      c.add(d, { delay: 1.5 + i * .04, type: 'pop', name: 'aioli', at: [0, .04, 0] }); }
  },
  wings(c) {
    const top = vessel(c, 'board', 1.5), glaze = phys({ color: 0xa8360f, roughness: .2, clearcoat: 1, clearcoatRoughness: .1 });
    for (let i = 0; i < 9; i++) { const w = new T.Mesh(new T.CapsuleGeometry(.16, .38, 6, 14), glaze); w.scale.set(1, 1, .8);
      const a = rnd() * 7, r = Math.sqrt(rnd()) * .95; w.position.set(Math.cos(a) * r - .4, top + .18 + (i > 5 ? .2 : 0), Math.sin(a) * r * .7); w.rotation.set(Math.PI / 2, 0, rnd() * 3);
      c.add(w, { delay: .2 + i * .07, type: 'drop', name: i === 3 ? 'glaze' : 'wing', at: [0, 0, .17] }); }
    sesame(c, 50, () => [(rnd() - .5) * 2 - .4, top + .45, (rnd() - .5) * 1.2], 1.0);
    ramekin(c, 1.45, .35, top, 0xf5efe0, 1.2);
  },
  fingers(c) {
    const top = vessel(c, 'board', 1.5), bm = breaded();
    for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.CapsuleGeometry(.14, .75, 6, 14), bm); f.scale.set(1.15, 1, .8);
      f.rotation.set(Math.PI / 2, 0, .4 + (rnd() - .5) * .5); f.position.set(-.9 + i * .26, top + .14 + (i % 2) * .12, (rnd() - .5) * .3);
      c.add(f, { delay: .2 + i * .08, type: 'drop', name: i === 2 ? 'crumb' : 'finger', at: [0, .2, .14] }); }
    ramekin(c, 1.4, -.25, top, 0xe8a33a, 1.0);
  },
  kefta(c) {
    const top = vessel(c, 'plate', 1.7), mm = meatM();
    for (let i = 0; i < 8; i++) { const k = new T.Mesh(new T.CapsuleGeometry(.13, .45, 6, 14), mm); k.rotation.set(Math.PI / 2, 0, i / 8 * Math.PI * 2);
      const a = i / 8 * Math.PI * 2; k.position.set(Math.cos(a) * .85, top + .14, Math.sin(a) * .85); k.rotation.z = -a + Math.PI / 2;
      c.add(k, { delay: .2 + i * .07, type: 'drop', name: 'kefta', at: [0, .12, .1] }); }
    sprinkle(c, 30, k => { const a = rnd() * 7; return [Math.cos(a) * .85, top + .29, Math.sin(a) * .85]; }, 1.0);
    ramekin(c, 0, 0, top, 0xc0391b, .9);
  },
  croq(c, v) {
    const top = vessel(c, 'slate', 1.5), bm = breaded(), inside = v === 'cheese' ? phys({ color: 0xf6c13c, roughness: .3, clearcoat: .6 }) : std(0xf1dfbc, .7);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, x = Math.cos(a) * 1.0, z = Math.sin(a) * .55;
      if (i === 0) { // cut in half to show the inside
        const g = new T.Group();
        const h = new T.Mesh(new T.SphereGeometry(.22, 24, 16, 0, Math.PI), bm); g.add(h);
        const face = new T.Mesh(new T.CircleGeometry(.215, 24), inside); g.add(face);
        g.rotation.x = -Math.PI / 2; g.position.set(x, top + .02, z); c.add(g, { delay: .2, type: 'drop' }); c.part('inside', face, [0, 0, 0]);
      } else { const m = new T.Mesh(new T.SphereGeometry(.22, 24, 16), bm); m.position.set(x, top + .22, z);
        c.add(m, { delay: .2 + i * .06, type: 'drop', name: 'croquette', at: [0, .15, .12] }); }
    }
    ramekin(c, 0, 0, top, 0xf5efe0, 1.0);
  },
  sardines(c) {
    const top = vessel(c, 'plate', 1.7), bm = breaded();
    for (let i = 0; i < 5; i++) { const g = new T.Group();
      const body = new T.Mesh(new T.SphereGeometry(.2, 20, 14), bm); body.scale.set(3.2, .7, 1); g.add(body);
      const tail = new T.Mesh(new T.ConeGeometry(.16, .3, 3), bm); tail.rotation.z = Math.PI / 2; tail.scale.set(1, 1, .3); tail.position.x = -.75; g.add(tail);
      g.position.set(-.1 + (rnd() - .5) * .2, top + .15 + i * .03, -.8 + i * .4); g.rotation.y = (rnd() - .5) * .4;
      c.add(g, { delay: .2 + i * .1, type: 'drop' }); if (i === 2) c.part('sardine', body, [.3, .1, .15]); }
    lemon(c, 1.05, top, .6, 1.0);
    sprinkle(c, 20, () => [(rnd() - .5) * 1.4, top + .32, (rnd() - .5) * 1.8], 1.2);
  },
  foie(c) {
    const top = vessel(c, 'skillet', 1.45);
    const sauce = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, .05, 48), phys({ color: 0x6a2a10, roughness: .25, clearcoat: .7 })); sauce.position.y = top + .03;
    c.add(sauce, { delay: .3, type: 'fill', name: 'sauce', at: [1.0, .03, .5] });
    const lm = phys({ color: 0x5a1a12, roughness: .4, clearcoat: .4 });
    for (let i = 0; i < 12; i++) { const m = lump(.2, lm, 1.4, .6, 1); const a = rnd() * 7, r = Math.sqrt(rnd()) * 1.0; m.position.set(Math.cos(a) * r, top + .14, Math.sin(a) * r); m.rotation.y = rnd() * 3;
      c.add(m, { delay: .5 + i * .05, type: 'drop', name: 'liver', at: [0, .1, .1] }); }
    const om = std(0xe9d6b0, .5, 0, { transparent: true, opacity: .92 });
    for (let i = 0; i < 10; i++) { const o = new T.Mesh(new T.TorusGeometry(.14 + rnd() * .06, .025, 6, 20, Math.PI * (1 + rnd())), om); o.rotation.set(Math.PI / 2, 0, rnd() * 6);
      const a = rnd() * 7, r = Math.sqrt(rnd()) * 1.0; o.position.set(Math.cos(a) * r, top + .26, Math.sin(a) * r); c.add(o, { delay: 1.1 + i * .04, type: 'drop', name: 'onion', at: [.14, 0, 0] }); }
    sprinkle(c, 30, () => { const a = rnd() * 7, r = Math.sqrt(rnd()) * 1.1; return [Math.cos(a) * r, top + .3, Math.sin(a) * r]; }, 1.5);
  },
  croque(c) {
    const top = vessel(c, 'board', 1.5);
    const crumb = std(0xf6e8c8, .9), crust = std(0xc8873a, .7), ham = std(0xe89a92, .6), cheese = std(0xffffff, .5, 0, { map: texSpeckle('gratin', '#f0b23c', '#9a5a14') });
    [[-.5, .2, .3], [.55, -.15, -.2]].forEach(([x, z, ry], i) => {
      const g = new T.Group(), tri = (h, y, mats) => { const m = new T.Mesh(new T.CylinderGeometry(.85, .85, h, 3), mats); m.position.y = y; m.scale.z = .9; g.add(m); return m; };
      const b1 = tri(.18, .09, [crust, crumb, crumb]), hm = tri(.05, .205, ham), b2 = tri(.18, .32, [crust, crumb, crumb]), ch = tri(.07, .44, cheese);
      g.position.set(x, top, z); g.rotation.y = ry + i * Math.PI;
      c.add(g, { delay: .2 + i * .25, type: 'drop' });
      if (i === 0) { c.part('bread', b1, [.4, 0, 0]); c.part('ham', hm, [.42, 0, 0]); c.part('cheese', ch, [0, .04, 0]); }
    });
  },
  bnadak(c) {
    const top = vessel(c, 'clay', 1.4, ['pan', [1.3, .3, 0]]);
    const sauce = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, .14, 48), phys({ color: 0xb02a14, roughness: .3, clearcoat: .7 })); sauce.position.y = top + .08;
    c.add(sauce, { delay: .3, type: 'fill', name: 'sauce', at: [.9, .07, .4] });
    const mm = meatM();
    [[0, 0], [.55, .2], [-.5, .25], [.2, -.55], [-.3, -.5]].forEach(([x, z], i) => { const b = new T.Mesh(new T.SphereGeometry(.28, 24, 18), mm); b.position.set(x, top + .28, z);
      c.add(b, { delay: .6 + i * .1, type: 'drop', name: 'ball', at: [0, .15, .2] }); });
    sprinkle(c, 30, () => { const a = rnd() * 7, r = Math.sqrt(rnd()) * .9; return [Math.cos(a) * r, top + .5, Math.sin(a) * r]; }, 1.3);
  },
  honey(c) {
    const top = vessel(c, 'plate', 1.6), gm = phys({ color: 0xa8580f, roughness: .15, clearcoat: 1, clearcoatRoughness: .05 });
    for (let i = 0; i < 14; i++) { const m = lump(.22, gm, 1.2, .75, 1); const a = rnd() * 7, r = Math.sqrt(rnd()) * .85; m.position.set(Math.cos(a) * r, top + .16 + (i > 9 ? .18 : 0), Math.sin(a) * r); m.rotation.y = rnd() * 3;
      c.add(m, { delay: .2 + i * .05, type: 'drop', name: i === 4 ? 'glaze' : 'chicken', at: [0, .1, .15] }); }
    sesame(c, 60, () => { const a = rnd() * 7, r = Math.sqrt(rnd()) * .85; return [Math.cos(a) * r, top + .38, Math.sin(a) * r]; }, 1.0);
    const om = std(0x3fa34a, .5);
    for (let i = 0; i < 12; i++) { const o = new T.Mesh(new T.TorusGeometry(.05, .018, 6, 14), om); o.rotation.set(rnd() * 3, rnd() * 3, 0);
      const a = rnd() * 7, r = Math.sqrt(rnd()) * .8; o.position.set(Math.cos(a) * r, top + .4, Math.sin(a) * r); c.add(o, { delay: 1.3 + i * .03, type: 'drop', name: 'onion', at: [0, .04, 0] }); }
  },
  parmesan(c) {
    const top = vessel(c, 'dish', 1.6);
    const cream = new T.Mesh(new T.CylinderGeometry(1.32, 1.32, .12, 48), phys({ color: 0xf3e3b8, roughness: .3, clearcoat: .5 })); cream.scale.z = .72; cream.position.y = top + .06;
    c.add(cream, { delay: .3, type: 'fill', name: 'cream', at: [1.1, .06, .2] });
    const chM = std(0xffffff, .6, 0, { map: texSpeckle('grill', '#d29a52', '#6b3a12') });
    for (let i = 0; i < 5; i++) { const s = new T.Mesh(new T.CylinderGeometry(.35, .35, .16, 24), chM); s.scale.set(1.2, 1, .7); s.position.set(-.8 + i * .4, top + .18, (i % 2 - .5) * .15); s.rotation.set(0, .3, .25);
      c.add(s, { delay: .6 + i * .1, type: 'drop', name: 'chicken', at: [0, .08, .2] }); }
    const pm = std(0xf6e2a8, .6);
    for (let i = 0; i < 10; i++) { const p = new T.Mesh(new T.BoxGeometry(.22, .015, .1), pm); p.position.set((rnd() - .5) * 2, top + .3, (rnd() - .5) * .7); p.rotation.set(rnd() * .4, rnd() * 3, rnd() * .4);
      c.add(p, { delay: 1.2 + i * .04, type: 'drop', name: 'parmesan', at: [0, .01, 0] }); }
    sprinkle(c, 25, () => [(rnd() - .5) * 2, top + .31, (rnd() - .5) * .7], 1.5);
  },
  camembert(c) {
    const top = vessel(c, 'board', 1.6), wood = std(0xd9b88a, .8);
    const box = new T.Mesh(lathe([[.001, 0], [.72, 0], [.72, .28], [.68, .28], [.68, .04], [.001, .04]], 48), wood); box.position.y = top;
    c.add(box, { delay: .1, type: 'drop', name: 'box', at: [.72, .2, 0] });
    const rind = std(0xfaf6ec, .9), runny = phys({ color: 0xf6dd8a, roughness: .25, clearcoat: .8 });
    const cheese = new T.Mesh(new T.CylinderGeometry(.66, .66, .24, 48), rind); cheese.position.y = top + .16; c.add(cheese, { delay: .4, type: 'drop' });
    const pool = new T.Mesh(new T.CylinderGeometry(.48, .5, .06, 40), runny); pool.position.y = top + .29; c.add(pool, { delay: .9, type: 'fill', name: 'cheese', at: [.2, .03, .2] });
    const tm = herbM();
    for (let i = 0; i < 3; i++) { const sp = new T.Mesh(new T.CylinderGeometry(.008, .008, .5, 5), std(0x6b5a2a, .8)); sp.rotation.set(Math.PI / 2, rnd() * 3, 1.2); sp.position.set((rnd() - .5) * .4, top + .33, (rnd() - .5) * .4);
      c.add(sp, { delay: 1.2 + i * .05, type: 'drop', name: 'herbs', at: [0, 0, 0] });
      for (let k = 0; k < 8; k++) { const l = new T.Mesh(new T.SphereGeometry(.03, 6, 4), tm); l.scale.set(1, .4, 1.6); l.position.set(sp.position.x + (k - 4) * .05, top + .34, sp.position.z + (rnd() - .5) * .04); c.add(l, { delay: 1.25 + i * .05, type: 'drop' }); } }
    const crumb = std(0xf3dcae, .9), crustB = std(0xa86a2c, .7);
    for (let i = 0; i < 5; i++) { const g = new T.Group(); const sl = new T.Mesh(new T.CylinderGeometry(.3, .3, .1, 24), [crustB, crumb, crumb]); sl.scale.set(1, 1, .7); g.add(sl);
      const a = -.6 + i * .3; g.position.set(Math.cos(a) * 1.35, top + .1 + i * .015, Math.sin(a) * 1.0); g.rotation.set(0, -a, .4);
      c.add(g, { delay: 1.4 + i * .07, type: 'drop', name: 'bread', at: [0, .06, 0] }); }
  },
  tiramisu(c) {
    const top = vessel(c, 'plate', 1.5);
    const biscuit = std(0xffffff, .85, 0, { map: texSpeckle('biscuit', '#7a4420', '#3a1a08') }), cream = std(0xfbf1dc, .6), cocoa = std(0xffffff, .95, 0, { map: texSpeckle('cocoa', '#4a2410', '#2a1006') });
    const g = new T.Group(); let y = 0;
    [[biscuit, .16], [cream, .2], [biscuit, .16], [cream, .22], [cocoa, .03]].forEach(([m, h], i) => { const l = new T.Mesh(new T.BoxGeometry(1.2, h, 1.0), m); l.position.y = y + h / 2; y += h; g.add(l);
      if (i === 0) c.part('biscuit', l, [.6, 0, .2]); if (i === 3) c.part('cream', l, [.6, 0, .25]); if (i === 4) c.part('cocoa', l, [0, .02, 0]); });
    g.position.y = top; g.rotation.y = .5; c.add(g, { delay: .2, type: 'rise' });
    const leaf = new T.Mesh(new T.SphereGeometry(.12, 14, 8), std(0x2fa84f, .5)); leaf.scale.set(1, .15, .5); leaf.position.set(.15, top + y + .03, 0); c.add(leaf, { delay: 1.0, type: 'drop' });
  },
  fruits(c) {
    const top = vessel(c, 'plate', 1.8);
    const wm = [std(0x2e7d32, .5), std(0xffffff, .5, 0, { map: canvasTex('melon', 256, 256, (x, w) => { x.fillStyle = '#e8384a'; x.fillRect(0, 0, w, w); x.fillStyle = '#1b1208'; seed = 2; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(rnd() * w, rnd() * w * .7, 4, 7, 0, 0, 7); x.fill(); } }) })];
    for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.CylinderGeometry(.75, .75, .18, 24, 1, false, 0, Math.PI / 3), [wm[0], wm[1], wm[1]]);
      m.rotation.set(Math.PI / 2, 0, 0); m.position.set(-.9 + i * .25, top + .5, -.5); m.rotation.y = .2; c.add(m, { delay: .2 + i * .1, type: 'drop', name: 'watermelon', at: [.4, 0, 0] }); }
    for (let i = 0; i < 4; i++) { const o = citrusWheel('orange', '#ff8c1a', '#ffd27a', '#e8650c', .3); o.rotation.set(Math.PI / 2 - .2, 0, 0); o.position.set(.5 + i * .18, top + .06 + i * .04, -.55 + i * .05);
      c.add(o, { delay: .5 + i * .06, type: 'drop', name: 'orange', at: [0, 0, .05] }); }
    const kiwiTex = canvasTex('kiwi', 256, 256, (x, w) => { const cc = w / 2; x.fillStyle = '#6b4a22'; x.fillRect(0, 0, w, w); x.fillStyle = '#7cc242'; x.beginPath(); x.arc(cc, cc, cc * .92, 0, 7); x.fill();
      x.fillStyle = '#f4f2d0'; x.beginPath(); x.arc(cc, cc, cc * .3, 0, 7); x.fill(); x.fillStyle = '#111'; for (let i = 0; i < 30; i++) { const a = i / 30 * 7; x.beginPath(); x.ellipse(cc + Math.cos(a) * cc * .4, cc + Math.sin(a) * cc * .4, 3, 6, a, 0, 7); x.fill(); } });
    for (let i = 0; i < 3; i++) { const k = new T.Mesh(new T.CylinderGeometry(.24, .24, .08, 24), [std(0x6b4a22, .8), std(0xffffff, .5, 0, { map: kiwiTex }), std(0xffffff, .5, 0, { map: kiwiTex })]);
      k.position.set(-.6 + i * .3, top + .05 + i * .02, .55); c.add(k, { delay: .8 + i * .06, type: 'drop', name: 'kiwi', at: [0, .04, 0] }); }
    const gm = phys({ color: 0x5b8a2a, roughness: .25, clearcoat: .8 });
    for (let i = 0; i < 14; i++) { const g = new T.Mesh(new T.SphereGeometry(.11, 16, 12), gm); g.scale.y = 1.15; g.position.set(.8 + (rnd() - .5) * .45, top + .11 + (i > 8 ? .15 : 0), .5 + (rnd() - .5) * .45);
      c.add(g, { delay: 1.0 + i * .03, type: 'drop', name: 'grapes', at: [0, .1, 0] }); }
    const sm = std(0xe0122f, .35, 0, { map: texSpeckle('straw-seeds', '#e0122f', '#ffe27a') });
    for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.SphereGeometry(.15, 18, 12), sm); s.scale.set(1, 1.25, 1); s.position.set(-1.2 + i * .2, top + .16, .05 + (i % 2) * .2); s.rotation.z = Math.PI;
      c.add(s, { delay: 1.3 + i * .06, type: 'drop', name: 'strawberry', at: [0, .1, .1] }); }
  },
};

/* ================================================================
 * Builders
 * ================================================================ */
const BUILDERS = {
  cocktail(c, o) {
    coaster(c);
    const def = GLASSES[o.glass];
    const cg = new T.Group(); cg.position.y = .05; if (o.scale) cg.scale.setScalar(o.scale); c.g.add(cg);
    const rim = def.outer[def.outer.length - 1], rimR = rim[0], rimY = rim[1], y0 = def.inner[0][1];
    const fillY = y0 + (rimY - y0) * (o.fill ?? .82);
    const gx = { cg, def, rimR, rimY, y0, fillY };

    const glass = c.add(new T.Mesh(glassGeo(def), glassMat()), { parent: cg, delay: .08, type: 'drop', name: 'glass', at: [-rimR * .95, rimY * .9, rimR * .2] });
    glass.userData.noShadow = true;
    if (o.handle) { const hd = new T.Mesh(new T.TorusGeometry(.48, .09, 12, 28, Math.PI), glassMat()); hd.rotation.z = -Math.PI / 2; hd.position.set(rimR + .02, rimY * .52, 0); hd.userData.noShadow = true; c.add(hd, { parent: cg, delay: .2, type: 'drop' }); }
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

  rolls(c, o) {
    const style = o.style || 'crunchy', n = o.n || 8;
    const plate = new T.Mesh(lathe([[.001, 0], [1.5, 0], [1.75, .14], [1.7, .16], [1.45, .06], [.001, .06]], 72), std(0xf6f3ee, .25));
    c.add(plate, { delay: 0, type: 'pop', name: 'plate', at: [1.62, .12, .5] });
    const rice = std(0xffffff, .9, 0, { map: texRice() }), noriM = std(0x16201a, .7, 0, { side: T.DoubleSide });
    const sesameRice = std(0xffffff, .9, 0, { map: texSpeckle('sesame', '#fbf8f0', '#cdb88a') });
    const panko = std(0xffffff, .95, 0, { map: texSpeckle('panko', '#c9862f', '#7a4410') });
    const fillCol = { saumon: 0xff7f50, crevettes: 0xff9f86, poulet: 0xe7c89a }[o.fill] || 0xff7f50;
    const fillM = o.fill === 'crevettes' ? std(0xffffff, .45, 0, { map: texStripes('shrimp', '#ffb39a', '#ff6a3d', 4) }) : o.fill === 'saumon' ? std(0xffffff, .45, 0, { map: texSalmon() }) : std(fillCol, .6);
    const cream = std(0xfff6e8, .7), mayo = phys({ color: 0xff7a24, roughness: .25, clearcoat: .8 });
    const d = .25;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + .2, r = 1.0;
      const g = new T.Group(); let outer;
      if (style === 'maki') {
        outer = new T.Mesh(new T.CylinderGeometry(.27, .27, .32, 28), noriM); outer.position.y = .16; g.add(outer);
        const face = new T.Mesh(new T.CircleGeometry(.255, 28), rice); face.rotation.x = -Math.PI / 2; face.position.y = .321; g.add(face);
        const f = new T.Mesh(new T.CircleGeometry(.11, 20), fillM); f.rotation.x = -Math.PI / 2; f.position.y = .323; g.add(f);
        if (i === 2) { c.part('nori', outer, [0, 0, .28]); c.part('rice', face, [.17, 0, .05]); c.part('filling', f, [0, 0, 0]); }
      } else if (style === 'california') {
        outer = new T.Mesh(new T.CylinderGeometry(.29, .29, .3, 28), sesameRice); outer.position.y = .15; g.add(outer);
        const face = new T.Mesh(new T.CircleGeometry(.285, 28), rice); face.rotation.x = -Math.PI / 2; face.position.y = .301; g.add(face);
        const ring = new T.Mesh(new T.RingGeometry(.15, .175, 28), noriM); ring.rotation.x = -Math.PI / 2; ring.position.y = .303; g.add(ring);
        const f = new T.Mesh(new T.CircleGeometry(.15, 20), fillM); f.rotation.x = -Math.PI / 2; f.position.y = .304; g.add(f);
        if (i === 2) { c.part('rice', outer, [0, 0, .3]); c.part('nori', ring, [.16, 0, 0]); c.part('filling', f, [0, 0, 0]); }
      } else {
        outer = new T.Mesh(new T.CylinderGeometry(.27, .29, .3, 28), panko); outer.position.y = .15; g.add(outer);
        for (let k = 0; k < 16; k++) { const b = new T.Mesh(new T.IcosahedronGeometry(.03 + rnd() * .025, 0), panko), aa = rnd() * 7;
          b.position.set(Math.cos(aa) * .285, .04 + rnd() * .23, Math.sin(aa) * .285); b.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(b); }
        const face = new T.Mesh(new T.CircleGeometry(.235, 28), rice); face.rotation.x = -Math.PI / 2; face.position.y = .302; g.add(face);
        const nori = new T.Mesh(new T.RingGeometry(.13, .16, 28), noriM); nori.rotation.x = -Math.PI / 2; nori.position.y = .304; g.add(nori);
        const fs = new T.Mesh(new T.CircleGeometry(.13, 20, 0, Math.PI), fillM); fs.rotation.x = -Math.PI / 2; fs.position.y = .305; g.add(fs);
        const fc = new T.Mesh(new T.CircleGeometry(.13, 20, Math.PI, Math.PI), cream); fc.rotation.x = -Math.PI / 2; fc.position.y = .305; g.add(fc);
        const dollop = new T.Mesh(new T.SphereGeometry(.12, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mayo); dollop.scale.set(1, .8, 1); dollop.position.set(.04, .3, -.02); g.add(dollop);
        const tip = new T.Mesh(new T.ConeGeometry(.05, .1, 12), mayo); tip.position.set(.04, .42, -.02); g.add(tip);
        if (i === 2) { c.part('crunch', outer, [0, -.02, .3]); c.part('filling', fs, [0, 0, 0]); c.part('mayo', tip, [0, .05, 0]); }
      }
      g.position.set(Math.cos(a) * r, .06, Math.sin(a) * r); g.rotation.y = -a;
      c.add(g, { delay: d + i * .07, type: 'drop' });
    }
    const gm = std(0xffb3b8, .5, 0, { side: T.DoubleSide }); // pickled ginger in the middle
    for (let i = 0; i < 5; i++) {
      const s2 = new T.Mesh(new T.CircleGeometry(.17, 16), gm);
      s2.position.set((rnd() - .5) * .15, .1 + i * .03, (rnd() - .5) * .15); s2.rotation.set(-1.2 + rnd() * .5, rnd() * 3, rnd() * .4);
      c.add(s2, { delay: d + .7 + i * .04, type: 'pop', name: 'ginger', at: [0, 0, 0] });
    }
  },

  pizza(c, o) {
    // The house pizza is a rectangle, baked in the tray and cut in 8 (4 x 2)
    const W = 3.6, D = 2.0, COLS = 4, ROWS = 2, cw = W / COLS, rd = D / ROWS;
    const bgeo = new T.BoxGeometry(W + .55, .1, D + .55);
    const wood = std(0xffffff, .6, 0, { map: texWood() }); wood.map = wood.map.clone(); wood.map.needsUpdate = true; wood.map.wrapS = wood.map.wrapT = T.RepeatWrapping; wood.map.repeat.set(.6, .4);
    const board = new T.Mesh(bgeo, wood); board.position.y = .05; c.add(board, { delay: 0, type: 'pop' });
    const handle = new T.Mesh(new T.BoxGeometry(.7, .1, .5), wood); handle.position.set(W / 2 + .6, .05, 0); c.add(handle, { delay: 0, type: 'pop' });
    const hole = new T.Mesh(new T.CylinderGeometry(.09, .09, .101, 20), std(0x2a160a, .9)); hole.position.set(W / 2 + .72, .05, 0); c.add(hole, { delay: 0, type: 'pop' });
    const dough = std(0xe9bd82, .85, 0, { map: texSpeckle('dough', '#e9bd82', '#a8743c') });
    const crustM = std(0xffffff, .72, 0, { map: texSpeckle('crustchar', '#cf8c3e', '#4a230c') });
    const sauceM = std(0xffffff, .45, 0, { map: o.sauce === 'creme' ? texSpeckle('creme', '#f4ead0', '#c9b98a') : texSpeckle('tomato', '#b02e18', '#e05a2a') });
    const gratin = (k, base) => std(0xffffff, .42, 0, { map: texGratin(k, base) });
    const cheeseMats = o.fromages
      ? [gratin('moz', '#f6e0a4'), std(0xffffff, .5, 0, { map: texGorgonzola() }), gratin('cam', '#f4e6c2'), std(0xffffff, .7, 0, { map: texSpeckle('parm', '#f2cf7a', '#b77f22') })]
      : [gratin('moz', '#f6e0a4')];
    const TOP = {
      basil: () => { const m = new T.Mesh(new T.SphereGeometry(.14, 14, 8), std(0x2f8f2f, .45)); m.scale.set(1, .12, .6); return m; },
      pepper: t => { const m = new T.Mesh(new T.TorusGeometry(.12, .035, 6, 14, Math.PI * .9), std(t.col, .35)); m.rotation.x = -Math.PI / 2; m.scale.z = .5; return m; },
      zucchini: () => new T.Mesh(new T.CylinderGeometry(.11, .11, .03, 20), [std(0x2f6b2a, .5), std(0xe8eab0, .55), std(0xe8eab0, .55)]),
      onion: () => { const m = new T.Mesh(new T.TorusGeometry(.11, .02, 6, 18, Math.PI * 1.2), std(0xb07ab0, .5)); m.rotation.x = -Math.PI / 2; return m; },
      tuna: () => lump(.07, std(0xc9a07a, .7), 1.2, .5, 1),
      pepperoni: () => { const m = new T.Mesh(new T.CylinderGeometry(.15, .15, .025, 24), std(0xffffff, .4, 0, { map: texSpeckle('pepperoni', '#a8221a', '#f0b0a0') })); m.rotation.x = (rnd() - .5) * .15; return m; },
      mushroom: () => new T.Mesh(new T.CylinderGeometry(.1, .1, .03, 16, 1, false, 0, Math.PI), std(0xcfb08a, .7)),
      chicken: () => lump(.08, std(0xe9cfa0, .7), 1.3, .5, 1),
      brie: () => new T.Mesh(new T.CylinderGeometry(.22, .22, .05, 12, 1, false, 0, .7), [std(0xfaf6ec, .9), std(0xf6e7b8, .5), std(0xf6e7b8, .5)]),
      mince: () => lump(.05, meatM(), 1, .7, 1),
      hot: () => { const m = new T.Mesh(new T.SphereGeometry(.05, 10, 8), phys({ color: 0xc0201a, roughness: .2, clearcoat: .8 })); m.scale.y = .4; return m; },
    };
    const v2 = (x, z) => new T.Vector2(x, z);
    // a piece's rectangle, inset more on the outer (crust) sides than on the cut sides
    const rectIn = (r, dOut, dCut) => {
      const [x0, z0, x1, z1] = r, o4 = r.outer;
      return [x0 + (o4.l ? dOut : dCut), z0 + (o4.b ? dOut : dCut), x1 - (o4.r ? dOut : dCut), z1 - (o4.f ? dOut : dCut)];
    };
    const slab = (r, h, mat, y) => {
      const [x0, z0, x1, z1] = r, sh = new T.Shape([v2(x0, -z0), v2(x1, -z0), v2(x1, -z1), v2(x0, -z1)]);
      const geo = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: .015, bevelSize: .025, bevelSegments: 2 });
      geo.rotateX(-Math.PI / 2);
      const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * .35, uv.getY(k) * .35);
      const m = new T.Mesh(geo, mat); m.position.y = y; return m;
    };
    // melted cheese: a gently bumpy sheet that slumps at the edges
    const cheeseSheet = (r, mat, y) => {
      const [x0, z0, x1, z1] = r, w = x1 - x0, d = z1 - z0;
      const geo = new T.PlaneGeometry(w, d, 14, 9); geo.rotateX(-Math.PI / 2);
      const p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const ex = Math.min(p.getX(k) + w / 2, w / 2 - p.getX(k)) / (w / 2), ez = Math.min(p.getZ(k) + d / 2, d / 2 - p.getZ(k)) / (d / 2);
        const edge = Math.min(1, Math.min(ex, ez) * 4);
        p.setY(k, (.01 + rnd() * .02) * edge + .002);
      }
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); return m;
    };
    const inRect = (r) => v2(r[0] + rnd() * (r[2] - r[0]), r[1] + rnd() * (r[3] - r[1]));
    const PULL = 4; // front-left piece slides out
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
      const i = row * COLS + col;
      const r = [-W / 2 + col * cw, -D / 2 + row * rd, -W / 2 + (col + 1) * cw, -D / 2 + (row + 1) * rd];
      r.outer = { l: col === 0, r: col === COLS - 1, b: row === 0, f: row === ROWS - 1 };
      const outer = new T.Group(), sl = new T.Group(); outer.add(sl);
      sl.add(slab(rectIn(r, .02, .02), .06, dough, .12));
      const sauceR = rectIn(r, .17, .03), sauce = slab(sauceR, .008, sauceM, .195); sl.add(sauce);
      const cheeseR = rectIn(r, .22, .0), cheese = cheeseSheet(cheeseR, cheeseMats[o.fromages ? col : 0], .205); sl.add(cheese);
      // crust along the outer sides only
      const ci = .13, [cx0, cz0, cx1, cz1] = [r[0] + (r.outer.l ? ci : 0), r[1] + (r.outer.b ? ci : 0), r[2] - (r.outer.r ? ci : 0), r[3] - (r.outer.f ? ci : 0)];
      const sides = [];
      if (r.outer.b) sides.push([v2(cx0, cz0), v2(cx1, cz0)]);
      if (r.outer.f) sides.push([v2(cx0, cz1), v2(cx1, cz1)]);
      if (r.outer.l) sides.push([v2(cx0, cz0), v2(cx0, cz1)]);
      if (r.outer.r) sides.push([v2(cx1, cz0), v2(cx1, cz1)]);
      sides.forEach(([p, q], si) => {
        const path = new T.CatmullRomCurve3([0, .25, .5, .75, 1].map(t => V(p.x + (q.x - p.x) * t, .2 + (t % 1 && t !== .5 ? (rnd() - .5) * .025 : 0), p.y + (q.y - p.y) * t)));
        const crust = new T.Mesh(new T.TubeGeometry(path, 16, .1, 14), crustM); crust.scale.y = .85; sl.add(crust);
        [p, q].forEach(e => { const k = new T.Mesh(new T.SphereGeometry(.1, 16, 12), crustM); k.position.set(e.x, .2, e.y); k.scale.y = .85; sl.add(k); });
        if (i === 3 && si === 0) c.part('crust', crust, [(p.x + q.x) / 2, .08, (p.y + q.y) / 2]);
      });
      const cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2;
      if (o.fromages) { if (row === 0) c.part('cheese' + col, cheese, [0, .04, 0]); }
      else if (i === 1) c.part('cheese0', cheese, [0, .04, 0]);
      if (i === 6) c.part('sauce', sauce, [cx, .02, (sauceR[3] + cheeseR[3]) / 2]);
      (o.top || []).forEach((t, ti) => {
        const nn = Math.max(1, Math.round(t.n * .9));
        for (let k = 0; k < nn; k++) { const p = inRect(rectIn(r, .4, .14)), m = TOP[t.k](t); m.position.set(p.x, .24 + ti * .004, p.y); m.rotation.y += rnd() * 3; sl.add(m);
          if (t.part && i === [1, 2, 5, 6, 3, 7][ti % 6] && k === 0) c.part(t.part, m, [0, .03, 0]); }
      });
      c.add(outer, { delay: .15 + (col * ROWS + row) * .08, type: 'drop' });
      if (i === PULL) {
        c.part('slice', sl, [cx, .3, cz]);
        const dir = V(-.55, 0, 1).normalize();
        let t = 0; // the pulled piece slides out once the pizza is built
        c.updaters.push((dt, buildT) => { if (buildT < 1.6) return; t += dt;
          const e = easeInOut(clamp(t / 1.2, 0, 1)); sl.position.copy(dir).multiplyScalar(e * .45); sl.position.y = e * .12 + Math.sin(t * 1.5) * .015 * e; sl.rotation.x = e * .05; });
      }
    }
  },

  shot(c, o) {
    barMat(c);
    const def = GLASSES.shot, sc = o.big ? 2.5 : 1.9, cg = new T.Group(); cg.position.y = .06; cg.scale.set(sc, o.big ? sc * 1.25 : sc, sc); c.g.add(cg);
    const gm = glassMat(); if (o.frost) { gm.roughness = .35; gm.color.set(0xf4fbff); }
    const g = c.add(new T.Mesh(glassGeo(def), gm), { parent: cg, delay: .15, type: 'drop', name: 'glass', at: [-.39, .75, .08] });
    g.userData.noShadow = true;
    const y0 = def.inner[0][1], fillY = .8;
    const liq = new T.Mesh(liquidGeo(def, fillY, o.liquid), liquidMat()); liq.position.y = y0; liq.renderOrder = 1;
    c.add(liq, { parent: cg, delay: .6, type: 'fill', name: 'liquidTop', at: [.25, (fillY - y0) * .8, .15] });
    let d = 1.2;
    (o.extras || []).forEach(x => {
      if (x === 'salt') {
        const s = new T.Mesh(new T.ConeGeometry(.28, .16, 24), std(0xffffff, .95, 0, { map: texSpeckle('salt', '#f4f4f0', '#c9c9c4') }));
        s.position.set(-.95, .14, .35); c.add(s, { delay: d, type: 'pop', name: 'salt', at: [0, .06, 0] }); d += .15;
      }
      if (x === 'lime') {
        const w = new T.Mesh(new T.CylinderGeometry(.32, .32, .16, 24, 1, false, 0, Math.PI),
          [std(0x3d8a1e, .5), std(0xffffff, .45, 0, { map: texCitrus('lime', '#7ccf3a', '#d8f59a', '#3d8a1e') }), std(0xffffff, .45, 0, { map: texCitrus('lime', '#7ccf3a', '#d8f59a', '#3d8a1e') })]);
        w.rotation.set(Math.PI / 2, 0, .3); w.position.set(.95, .08, .45);
        c.add(w, { delay: d, type: 'drop', name: 'lime', at: [0, 0, .1] }); d += .15;
      }
      if (x === 'beans') {
        const mat = std(0x2b160b, .35);
        [[-.08, .03], [.06, -.06], [.07, .08]].forEach(([x2, z], i) => {
          const b = new T.Mesh(new T.SphereGeometry(.045, 14, 10), mat); b.scale.set(1, .6, 1.5);
          b.position.set(x2, fillY + .02, z); b.rotation.y = i * 1.3;
          c.add(b, { parent: cg, delay: d + i * .08, type: 'drop', name: 'beans', at: [0, .04, 0] });
        });
      }
    });
  },

  bottle(c, o) {
    coaster(c);
    // the glass, poured, on the coaster
    const def = GLASSES[o.glass], cg = new T.Group(); cg.position.set(.15, .05, .15); c.g.add(cg);
    const rim = def.outer[def.outer.length - 1], y0 = def.inner[0][1], fillY = y0 + (rim[1] - y0) * (o.fill ?? .5);
    const glass = c.add(new T.Mesh(glassGeo(def), glassMat()), { parent: cg, delay: .9, type: 'drop', name: 'glass', at: [rim[0] * .9, rim[1] * .85, rim[0] * .3] });
    glass.userData.noShadow = true;
    const liq = new T.Mesh(liquidGeo(def, fillY, o.liquid), liquidMat()); liq.position.y = y0; liq.renderOrder = 1;
    c.add(liq, { parent: cg, delay: 1.4, type: 'fill' });
    const h = fillY - y0;
    c.part('liquidTop', liq, [innerR(def, fillY - .05) * .7, h * .85, innerR(def, fillY - .05) * .5]);
    const gx = { cg, def, rimR: rim[0], rimY: rim[1], y0, fillY };
    let d = 1.9;
    if (o.ice) { const im = iceMat(); for (let i = 0; i < o.ice; i++) { const s = .26, m = new T.Mesh(new T.BoxGeometry(s, s, s), im);
      m.position.set((i - .5) * .2, y0 + s * .55 + i * .12, (rnd() - .5) * .1); m.rotation.set(rnd() * .5, rnd() * 3, rnd() * .5); m.renderOrder = 2;
      c.add(m, { parent: cg, delay: d + i * .08, type: 'drop', name: 'ice', at: [0, s * .4, s * .4] }); } d += .3; }
    if (o.foam) GARNISH.foamhead(c, gx, d);
    if (o.bubbles) GARNISH.bubbles(c, gx, d);

    // the bottle beside it
    const bg = new T.Group(); bg.position.set(-1.25, 0, -.35); c.g.add(bg);
    const P = BOTTLES[o.shape];
    let body;
    if (o.shape === 'square') {
      body = new T.Group();
      const shell = new T.Mesh(new T.BoxGeometry(.9, 1.9, .9, 2, 2, 2), glassMat()); shell.position.y = .95; shell.userData.noShadow = true; body.add(shell);
      const inner = new T.Mesh(new T.BoxGeometry(.8, 1.5, .8), std(o.liquid[0], .2)); inner.position.y = .8; body.add(inner);
      const neck = new T.Mesh(lathe([[.45, 0], [.2, .25], [.17, .7], [.001, .7]], 32), glassMat()); neck.position.y = 1.9; neck.userData.noShadow = true; body.add(neck);
      const cap = new T.Mesh(new T.CylinderGeometry(.2, .2, .32, 32), std(0x111111, .4)); cap.position.y = 2.72; body.add(cap);
      const label = new T.Mesh(new T.BoxGeometry(.92, .7, .92), std(0x161616, .6));
      label.position.y = .95; label.scale.set(1, 1, .98); body.add(label);
    } else {
      const transparent = o.shape === 'spirit' || o.shape === 'water' || o.clear;
      const shellMat = transparent ? glassMat() : phys({ color: o.tint, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.6 });
      if (transparent && o.tint) shellMat.color.set(o.tint).lerp(new T.Color(0xffffff), .55);
      body = new T.Group();
      const shell = new T.Mesh(lathe(P, 56), shellMat); shell.userData.noShadow = transparent; body.add(shell);
      if (transparent) {
        const top = P[3][1] * .95, r = P[3][0] * .93;
        const inner = new T.Mesh(lathe([[.001, .05], [r, .05], [r, top], [.001, top]], 40), liquidMat());
        const cols = [], cc = new T.Color(o.liquid[0]); for (let i = 0; i < inner.geometry.attributes.position.count; i++) cols.push(cc.r, cc.g, cc.b);
        inner.geometry.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); body.add(inner);
      }
      const labH = o.shape === 'wine' ? [.45, 1.35] : o.shape === 'beer' ? [.35, .95] : o.shape === 'water' ? [.5, 1.0] : [.4, 1.2];
      const lr = P[2][0] + .006;
      const label = new T.Mesh(new T.CylinderGeometry(lr, lr, labH[1] - labH[0], 48, 1, true, -1.1, 2.2), std(o.shape === 'wine' ? 0xf4ead4 : 0xfff6e2, .8, 0, { side: T.DoubleSide }));
      label.position.y = (labH[0] + labH[1]) / 2; body.add(label);
      const band = new T.Mesh(new T.CylinderGeometry(lr + .002, lr + .002, .08, 48, 1, true, -1.1, 2.2), std(0xfd0760, .5, 0, { side: T.DoubleSide }));
      band.position.y = labH[1] - .12; body.add(band);
      const topY = P[P.length - 2][1], neckR = P[P.length - 2][0];
      const cap = new T.Mesh(new T.CylinderGeometry(neckR + .015, neckR + .015, o.shape === 'wine' ? .45 : .12, 32),
        std(o.shape === 'wine' ? 0x5a0a1e : o.shape === 'beer' ? 0xd9b100 : 0x1b4fa0, .35, .6));
      cap.position.y = topY - (o.shape === 'wine' ? .2 : 0); body.add(cap);
    }
    c.add(body, { parent: bg, delay: .1, type: 'drop', name: 'bottle', at: o.shape === 'square' ? [-.45, 1.1, .3] : [-.35, 1.0, .25] });

    if (o.bucket) {
      const steel = std(0xc8ccd0, .25, .9);
      const bk = new T.Mesh(lathe([[.001, 0], [.55, 0], [.68, 1.0], [.72, 1.02], [.7, 1.06], [.64, 1.04], [.52, .08], [.001, .08]], 48), steel);
      bk.position.set(1.65, 0, -.9); c.add(bk, { delay: .4, type: 'drop', name: 'bucket', at: [.6, .9, .2] });
      const im = iceMat();
      for (let i = 0; i < 9; i++) { const s = .24, m = new T.Mesh(new T.BoxGeometry(s, s, s), im);
        const a = i * .8, r = .3 * Math.sqrt((i + 1) / 9);
        m.position.set(1.65 + Math.cos(a) * r, .9 + (i % 3) * .05, -.9 + Math.sin(a) * r); m.rotation.set(rnd(), rnd() * 3, rnd());
        c.add(m, { delay: .9 + i * .04, type: 'drop' }); }
    }
  },

  cup(c) {
    const ceramic = std(0xfbfaf6, .22);
    const saucer = new T.Mesh(lathe([[.001, 0], [.6, 0], [.95, .1], [.92, .12], [.58, .05], [.001, .05]], 64), ceramic);
    c.add(saucer, { delay: 0, type: 'pop', name: 'saucer', at: [-.9, .1, .3] });
    const cupG = new T.Group(); cupG.position.y = .05; c.g.add(cupG);
    const cup = new T.Mesh(lathe([[.001, 0], [.3, 0], [.36, .06], [.44, .45], [.46, .62], [.42, .62], [.4, .47], [.32, .12], [.001, .12]], 56), ceramic);
    c.add(cup, { parent: cupG, delay: .2, type: 'drop', name: 'cup', at: [-.44, .35, .15] });
    const hg = new T.TorusGeometry(.17, .045, 12, 24, Math.PI * 1.3); const handle = new T.Mesh(hg, ceramic);
    handle.position.set(.5, .37, 0); handle.rotation.z = -Math.PI * .65; c.add(handle, { parent: cupG, delay: .3, type: 'drop' });
    const coffee = new T.Mesh(new T.CircleGeometry(.405, 40), std(0xffffff, .25, 0, { map: texRadial('crema', [[0, '#d49a5c'], [.55, '#b8773b'], [.9, '#5a2c10'], [1, '#2b1206']]) }));
    coffee.rotation.x = -Math.PI / 2; coffee.position.y = .56; c.add(coffee, { parent: cupG, delay: .7, type: 'fill', name: 'crema', at: [.1, 0, .1] });
    const spoon = new T.Mesh(new T.CapsuleGeometry(.035, .9, 4, 8), std(0xd8dade, .2, .95)); spoon.rotation.set(Math.PI / 2, 0, .9); spoon.position.set(.25, .1, .62);
    c.add(spoon, { delay: .9, type: 'drop' });
    const sugar = new T.Mesh(new T.BoxGeometry(.7, .06, .16), std(0xfd0760, .6)); sugar.position.set(-.35, .12, .66); sugar.rotation.y = -.3;
    c.add(sugar, { delay: 1.0, type: 'drop', name: 'sugar', at: [0, .04, 0] });
    // a curl of steam
    const N = 24, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) pos.set([(rnd() - .5) * .3, .7 + rnd() * 1, (rnd() - .5) * .3], i * 3);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    c.add(new T.Points(geo, new T.PointsMaterial({ size: .35, transparent: true, opacity: .12, depthWrite: false, map: texRadial('puff', [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]) })), { delay: 1.1, type: 'pop' });
    c.updaters.push(dt => { const p = geo.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) + dt * .25; if (y > 1.8) y = .7; p.setY(i, y); } p.needsUpdate = true; });
  },

  can(c) {
    coaster(c);
    const def = GLASSES.highball, cg = new T.Group(); cg.position.set(.35, .05, .1); c.g.add(cg);
    const glass = c.add(new T.Mesh(glassGeo(def), glassMat()), { parent: cg, delay: .7, type: 'drop', name: 'glass', at: [.6, 1.8, .2] }); glass.userData.noShadow = true;
    const y0 = def.inner[0][1], fillY = 1.6, liq = new T.Mesh(liquidGeo(def, fillY, [0xe8d94a, 0xf6ee9a]), liquidMat()); liq.position.y = y0;
    c.add(liq, { parent: cg, delay: 1.2, type: 'fill', name: 'liquidTop', at: [.45, fillY - y0 - .15, .3] });
    const im = iceMat(); for (let i = 0; i < 5; i++) { const s = .26, m = new T.Mesh(new T.BoxGeometry(s, s, s), im);
      m.position.set((rnd() - .5) * .3, y0 + .2 + i * .27, (rnd() - .5) * .3); m.rotation.set(rnd(), rnd() * 3, rnd()); m.renderOrder = 2;
      c.add(m, { parent: cg, delay: 1.5 + i * .06, type: 'drop', name: 'ice', at: [0, .1, .12] }); }
    GARNISH.bubbles(c, { cg, def, rimR: .7, rimY: 2.3, y0, fillY }, 1.8);
    const canG = new T.Group(); canG.position.set(-1.15, 0, -.2);
    const tex = canvasTex('can', 512, 256, (x, w, h) => { x.fillStyle = '#1b2a6b'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9cdd3';
      for (let i = 0; i < 6; i++) { x.save(); x.translate(i * w / 6, 0); x.transform(1, 0, .5, 1, 0, 0); x.fillRect(0, 0, w / 24, h); x.restore(); }
      x.fillStyle = '#fcd205'; x.fillRect(0, h * .42, w, h * .16); });
    const bodyM = std(0xffffff, .3, .7, { map: tex }), lid = std(0xd5d8dc, .25, .95);
    const body = new T.Mesh(new T.CylinderGeometry(.42, .42, 1.6, 48, 1, true), bodyM); body.position.y = .9; canG.add(body);
    const top = new T.Mesh(lathe([[.001, 1.78], [.36, 1.78], [.4, 1.74], [.42, 1.7], [.42, 1.68]], 48), lid); canG.add(top);
    const bot = new T.Mesh(lathe([[.001, .02], [.36, .02], [.4, .04], [.42, .1]], 48), lid); canG.add(bot);
    c.add(canG, { delay: .1, type: 'drop', name: 'can', at: [-.42, 1.0, .1] });
  },

  tower(c) {
    const base = new T.Mesh(new T.CylinderGeometry(.75, .8, .12, 48), std(0x161616, .35, .3));
    base.position.y = .06; c.add(base, { delay: 0, type: 'pop' });
    const tg = new T.Group(); tg.position.y = .12; c.g.add(tg);
    const tube = new T.Mesh(lathe([[.001, 0], [.42, 0], [.42, 3.3], [.38, 3.3], [.38, .1], [.001, .1]], 56), glassMat()); tube.userData.noShadow = true;
    c.add(tube, { parent: tg, delay: .1, type: 'drop', name: 'tube', at: [.42, 2.2, 0] });
    const core = new T.Mesh(new T.CylinderGeometry(.09, .09, 3.0, 16), std(0xd5d8dc, .2, .9)); core.position.y = 1.6; c.add(core, { parent: tg, delay: .3, type: 'drop' });
    const liq = new T.Mesh(liquidGeo({ inner: [[.37, .1], [.37, 3.3]] }, 2.9, [0xb0600a, 0xf0b032]), liquidMat()); liq.position.y = .1;
    c.add(liq, { parent: tg, delay: .6, type: 'fill', name: 'liquid', at: [.3, 1.2, .2] });
    const gx = { cg: tg, def: { inner: [[.37, .1], [.37, 3.3]] }, y0: .1, fillY: 2.9 };
    GARNISH.foamhead(c, gx, 1.6);
    GARNISH.bubbles(c, gx, 1.6);
    const capM = std(0x161616, .35, .3);
    const cap = new T.Mesh(new T.CylinderGeometry(.46, .46, .18, 48), capM); cap.position.y = 3.38; c.add(cap, { parent: tg, delay: .5, type: 'drop' });
    const chrome = std(0xdfe2e6, .12, 1);
    const tapG = new T.Group(); tapG.position.set(.55, .5, 0);
    const spout = new T.Mesh(new T.CylinderGeometry(.06, .06, .35, 16), chrome); spout.rotation.z = Math.PI / 2; tapG.add(spout);
    const nose = new T.Mesh(new T.CylinderGeometry(.05, .04, .18, 16), chrome); nose.position.set(.16, -.1, 0); tapG.add(nose);
    const lever = new T.Mesh(new T.CapsuleGeometry(.05, .3, 4, 10), std(0xfd0760, .4)); lever.position.set(.12, .22, 0); tapG.add(lever);
    c.add(tapG, { parent: tg, delay: 1.1, type: 'drop', name: 'tap', at: [.18, .1, 0] });
  },

  dish(c, o) { DISHES[o.kind.split('-')[0]](c, o.kind.split('-')[1]); },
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
  const dist = sphere.radius / Math.sin(fit / 2) * (item.model === 'pizza' ? .78 : 1);
  const elev = ['cocktail', 'shots', 'layeredShot', 'shot', 'bottle', 'cup', 'can', 'tower'].includes(item.model) ? (item.model === 'cup' ? .5 : .16) : item.model === 'pizza' ? .85 : .62;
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
  // soft contact shadow where the model meets the bar top
  const cs = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texRadial('contact', [[0, 'rgba(0,0,0,.55)'], [.45, 'rgba(0,0,0,.28)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, toneMapped: false }));
  cs.rotation.x = -Math.PI / 2; cs.scale.set((box.max.x - box.min.x) * 1.35 + .3, (box.max.z - box.min.z) * 1.35 + .3, 1);
  cs.position.set((box.min.x + box.max.x) / 2, .004, (box.min.z + box.max.z) / 2); cs.renderOrder = -1; c.g.add(cs);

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
const priceHTML = it => it.prices ? it.prices.map(([v, l]) => `${v}<small> DT ${l}</small>`).join(' <span class="or">/</span> ') : `${it.price}<small> DT</small>`;
function updateInfo(item) {
  infoEl.classList.add('swap');
  setTimeout(() => {
    infoEl.querySelector('.info-cat').textContent = CATEGORIES.find(c => c.id === item.cat).name;
    infoEl.querySelector('.info-name').textContent = item.name;
    infoEl.querySelector('.info-desc').textContent = item.desc;
    infoEl.querySelector('.info-price').innerHTML = priceHTML(item);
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
  let lastGroup = null;
  MENU.filter(i => i.cat === activeCat).forEach((item, idx) => {
    if (item.group && item.group !== lastGroup) { const h = document.createElement('li'); h.className = 'group'; h.textContent = item.group; itemsEl.appendChild(h); }
    lastGroup = item.group;
    const li = document.createElement('li'); li.style.animationDelay = (idx * 60) + 'ms';
    const b = document.createElement('button'); b.className = 'item'; b.type = 'button';
    b.setAttribute('aria-current', activeItem === item);
    b.innerHTML = `<span class="item-line"><span class="item-name"></span><span class="leader" aria-hidden="true"></span><span class="item-price">${priceHTML(item)}</span></span>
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
