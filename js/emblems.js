/* Emblems: every row in the game gets its own badge, drawn here as SVG.
   An emblem is a frame (shape and colour) with a glyph in the middle.
   The glyph is picked from the row's icon hint, then from words in its name; the frame
   comes from a hash of the name, so two different things never look the same.
   Mods can set { emblem: { glyph, color, shape } } on any job, career, asset, activity or item,
   or add glyphs with Y.emblems.addGlyph(name, svgPathData). */
(function (Y) {
  const E = Y.emblems = {};
  // Glyphs on a 24 by 24 grid, drawn as white lines. Each entry is SVG markup made only of simple shapes.
  const p = d => '<path d="' + d + '"/>', c = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>', r = (x, y, w, h, rx = 1) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/>';
  E.G = {
    briefcase: r(3, 8, 18, 12, 2) + p('M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18'),
    wrench: p('M14.5 5.5a4 4 0 0 0 4.9 4.9L20 11l-9 9-3-3 9-9 .6-.6A4 4 0 0 1 14.5 5.5z'),
    hammer: p('M4 20l9-9M11 9l4-4 4 4-4 4zM15 5l2-2'),
    tools: p('M5 19l8-8M13 11l2-5 3 3-5 2M17 17l-4-4M15 19a2 2 0 1 0 4-4'),
    medic: p('M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z'),
    stetho: p('M6 3v6a5 5 0 0 0 10 0V3M11 14v2a4 4 0 0 0 8 0v-3') + c(19, 11, 2),
    pill: p('M8.5 15.5l7-7a3.5 3.5 0 0 0-5-5l-7 7a3.5 3.5 0 0 0 5 5zM7 7l5 5'),
    syringe: p('M18 3l3 3M15 6l3 3M17 7L8 16l-2-2 9-9M6 14l-3 3 4 4 3-3M10 9l2 2M12 7l2 2'),
    tooth: p('M7 3c-3 0-4 3-3 6 1 2 1 5 2 8 1 3 3 3 3 0 0-2 1-4 3-4s3 2 3 4c0 3 2 3 3 0 1-3 1-6 2-8 1-3 0-6-3-6-2 0-3 1-5 1S9 3 7 3z'),
    brain: p('M12 5a3 3 0 0 0-6 1 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1zM12 5a3 3 0 0 1 6 1 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1z'),
    gavel: p('M13 4l7 7M11 6l7 7M12 5l6 6-2 2-6-6zM9 11l-6 6 2 2 6-6M4 21h10'),
    scales: p('M12 3v18M7 21h10M4 7h16M7 7l-3 6h6zM17 7l-3 6h6z'),
    book: p('M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7'),
    cap: p('M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v5'),
    pencil: p('M4 20l1-5L16 4l4 4L9 19zM14 6l4 4'),
    pen: p('M12 19l7-7 3 3-7 7zM18 13l-1.5-7.5L3 2l3.5 13.5L14 17M3 2l7.6 7.6') + c(11, 11, 2),
    paper: p('M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7'),
    news: p('M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4'),
    mail: r(3, 6, 18, 12, 2) + p('M3 7l9 6 9-6'),
    phone: r(7, 2, 10, 20, 2) + p('M11 18h2'),
    laptop: r(5, 5, 14, 10, 1) + p('M2 19h20l-2-4H4z'),
    code: p('M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16'),
    chart: p('M4 20V4M4 20h16M7 16l4-5 3 3 5-7'),
    down: p('M4 4v16h16M7 8l4 5 3-3 5 7'),
    coin: c(12, 12, 8) + p('M12 7v10M15 9.5c-.5-1-1.5-1.5-3-1.5-2 0-3 1-3 2s1 1.7 3 2c2 .3 3 1 3 2s-1 2-3 2c-1.5 0-2.5-.5-3-1.5'),
    bag: p('M8 7c0-3 8-3 8 0M5 9c0-1 1-2 2-2h10c1 0 2 1 2 2l1 10c0 1-1 2-2 2H6c-1 0-2-1-2-2zM12 11v6M14 12.5c-.5-.5-1-.5-2-.5s-2 .5-2 1.5 4 .5 4 2-1 1.5-2 1.5-1.5 0-2-.5'),
    card: r(2, 6, 20, 13, 2) + p('M2 10h20M6 15h4'),
    bank: p('M3 9l9-5 9 5M5 9v9M9 9v9M15 9v9M19 9v9M3 20h18'),
    cards: r(4, 5, 10, 14, 1.5) + p('M10 4l8 2-3 14') + c(9, 12, 1.5),
    dice: r(4, 4, 16, 16, 3) + c(8.5, 8.5, 1) + c(15.5, 15.5, 1) + c(12, 12, 1) + c(15.5, 8.5, 1) + c(8.5, 15.5, 1),
    crown: p('M3 8l4 4 5-7 5 7 4-4-2 11H5zM5 19h14'),
    shield: p('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'),
    star: p('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'),
    flame: p('M12 21c-4 0-7-3-7-7 0-4 4-6 4-10 2 1 4 3 4 6 1-1 2-2 2-4 2 2 4 5 4 8 0 4-3 7-7 7zM12 21c-2 0-3-1.5-3-3.5S12 13 12 13s3 2.5 3 4.5-1 3.5-3 3.5z'),
    leaf: p('M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19c3-4 6-7 10-9'),
    tree: p('M12 22v-6M12 3l6 7h-3l4 6H5l4-6H6z'),
    paw: c(7, 9, 2) + c(17, 9, 2) + c(10, 5, 2) + c(14, 5, 2) + p('M12 12c-3 0-6 4-6 6 0 2 2 3 6 3s6-1 6-3c0-2-3-6-6-6z'),
    fish: p('M3 12c3-5 10-6 15 0-5 6-12 5-15 0zM18 12l3-3v6z') + c(8, 11, .8),
    bird: p('M4 14c2 0 4-1 5-3 1-3 3-5 6-5 2 0 3 1 4 2l2 1-2 1c0 5-4 9-10 9-3 0-5-2-5-5zM15 9h.01'),
    bee: '<ellipse cx="12" cy="14" rx="5" ry="6"/>' + p('M7.5 12h9M7.5 16h9M12 8c-2-4-6-4-6-1s3 3 6 1zM12 8c2-4 6-4 6-1s-3 3-6 1z'),
    horse: p('M7 21v-6c-2-1-3-3-2-6l3-5 2 2 3-1c4 0 7 3 7 8v8M15 9l3 4M10 11h.01'),
    tent: p('M12 3L2 20h20zM12 3v17M8 20l4-6 4 6'),
    mountain: p('M2 20l7-12 4 6 3-4 6 10zM8 10l1.5 2L11 10'),
    wave: p('M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 7c2-3 4-3 6 0s4 3 6 0 4-3 6 0'),
    globe: c(12, 12, 9) + p('M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'),
    plane: p('M2 13l20-8-6 15-3-6-5 3 1-5z'),
    car: p('M3 16v-3l2-5h14l2 5v3zM3 16v2h3v-2M18 16v2h3v-2M5 13h14') + c(7, 13.5, .5) + c(17, 13.5, .5),
    truck: p('M2 6h12v10H2zM14 9h4l3 4v3h-7') + c(6, 17, 2) + c(17, 17, 2),
    bike: c(6, 16, 4) + c(18, 16, 4) + p('M6 16l4-8h5M18 16l-4-8M10 8l2 8'),
    boat: p('M3 15h18l-3 5H6zM12 3v12M12 4l7 9h-7'),
    anchor: c(12, 5, 2) + p('M12 7v14M5 13a7 7 0 0 0 14 0M8 10h8'),
    rocket: p('M12 2c4 3 5 8 3 13H9C7 10 8 5 12 2zM9 15l-3 4h4M15 15l3 4h-4M12 8h.01'),
    house: p('M3 11l9-7 9 7M5 9v11h14V9M10 20v-6h4v6'),
    key: c(8, 15, 4) + p('M11 12l9-9M17 6l3 3M14 9l2 2'),
    lock: r(5, 11, 14, 10, 2) + p('M8 11V7a4 4 0 0 1 8 0v4M12 15v2'),
    door: p('M6 21V3h12v18M3 21h18') + c(15, 12, .8),
    sofa: p('M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M2 12a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2zM5 17v2M19 17v2'),
    bed: p('M2 18V6M2 14h20v4M22 14v-2a3 3 0 0 0-3-3H10v5') + c(6, 11, 2),
    box: p('M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10'),
    gift: r(3, 8, 18, 4, 1) + r(5, 12, 14, 9, 0) + p('M12 8v13M12 8c-2-4-6-4-6-1 0 1 1 1 6 1zM12 8c2-4 6-4 6-1 0 1-1 1-6 1z'),
    heart: p('M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z'),
    broken: p('M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM12 8l-2 4 3 2-2 4'),
    ring: c(12, 15, 6) + p('M9 6l3-3 3 3-3 3z'),
    baby: c(12, 8, 4) + p('M6 21c0-4 3-7 6-7s6 3 6 7M10 8h.01M14 8h.01'),
    people: c(9, 8, 3) + c(17, 9, 2.5) + p('M3 20c0-4 3-6 6-6s6 2 6 6M15 14c3 0 6 2 6 5'),
    hands: p('M3 12l4-4 5 3 5-3 4 4-6 6c-1 1-2 1-3 0zM7 8l3 9M17 8l-3 9'),
    chat: p('M4 5h16v10H9l-5 4z'),
    mic: r(9, 2, 6, 12, 3) + p('M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8'),
    note: p('M9 18V5l11-2v13') + c(6, 18, 3) + c(17, 16, 3),
    guitar: p('M14 4l6 6M17 7l-6 6M11 13a4 4 0 1 0-1 6 3 3 0 0 0 4-4 4 4 0 0 0-3-2z') + c(10, 16, 1),
    film: r(3, 5, 18, 14, 1) + p('M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4'),
    clapper: p('M3 9h18v11H3zM3 9l2-5 16 2-1 3M8 4.5l1 4M14 5l1 3.5'),
    camera: r(3, 7, 18, 13, 2) + c(12, 13, 4) + p('M8 7l2-3h4l2 3'),
    mask: p('M4 6c3-1 5-1 8 1 3-2 5-2 8-1 0 7-3 12-8 12S4 13 4 6zM8 10h2M14 10h2M9 14c2 1 4 1 6 0'),
    palette: p('M12 3a9 9 0 1 0 0 18c1 0 2-1 2-2s-1-2 0-3 2-1 3-1a4 4 0 0 0 4-4c0-4-4-8-9-8z') + c(8, 10, 1) + c(12, 7, 1) + c(16, 10, 1),
    trophy: p('M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 14v4M8 21h8M10 18h4'),
    medal: c(12, 15, 5) + p('M8 3l4 7 4-7M12 13l1 2h2l-1.5 1 .5 2-2-1-2 1 .5-2L9 15h2z'),
    ball: c(12, 12, 9) + p('M12 3c-3 3-3 15 0 18M3 12h18M5 6c4 2 10 2 14 0M5 18c4-2 10-2 14 0'),
    dumbbell: p('M2 12h20M5 8v8M8 6v12M16 6v12M19 8v8'),
    run: c(14, 4, 2) + p('M8 21l3-6 3 2v5M6 11l3-3 4 1 2 4 3 1M11 15l-2-4'),
    fist: p('M7 10V6a2 2 0 0 1 4 0v4M11 9V5a2 2 0 0 1 4 0v4M15 9V7a2 2 0 0 1 4 0v6a8 8 0 0 1-8 8 6 6 0 0 1-6-6v-3a2 2 0 0 1 2-2h3'),
    target: c(12, 12, 9) + c(12, 12, 5) + c(12, 12, 1),
    gamepad: p('M6 9h12a4 4 0 0 1 4 4v1a3 3 0 0 1-5 2l-2-2H9l-2 2a3 3 0 0 1-5-2v-1a4 4 0 0 1 4-4zM7 11v4M5 13h4M16 12h.01M18 14h.01'),
    puzzle: p('M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H4v-4a2 2 0 1 0 0-4z'),
    cup: p('M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3'),
    glass: p('M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v7M8 21h8M7.5 7h9'),
    fork: p('M6 3v7a2 2 0 0 0 4 0V3M8 10v11M16 21V3c-2 1-3 4-3 8h3'),
    chef: p('M7 14a4 4 0 0 1-1-8 5 5 0 0 1 12 0 4 4 0 0 1-1 8v6H7zM7 17h10'),
    apple: p('M12 7c-3-2-8-1-8 5s4 9 6 9c1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 6-3 6-9s-5-7-8-5zM12 7c0-2 1-4 3-4'),
    scissors: c(6, 6, 3) + c(6, 18, 3) + p('M8.5 8L20 18M8.5 16L20 6'),
    needle: p('M5 19L19 5M17 4a2 2 0 1 1 3 3M5 19c2-1 3 0 4 1s2 2 4 1'),
    broom: p('M14 3l-4 10M10 13l-5 2-2 6 6-2 3-5zM7 17l2 2M10 13l3 2'),
    drop: p('M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z'),
    bolt: p('M13 2L4 14h7l-1 8 9-12h-7z'),
    gear: c(12, 12, 3) + p('M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2'),
    flask: p('M9 3h6M10 3v6L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-10V3M7 14h10'),
    scope: p('M3 14l11-6 2 4-11 6zM14 8l3-2 2 4-3 2M9 15l-2 6M11 14l3 7'),
    dna: p('M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12s10 6 10 6M8 7h8M8 17h8M9 12h6'),
    church: p('M12 2v4M10 4h4M6 21V11l6-5 6 5v10M4 21h16M10 21v-4h4v4'),
    candle: r(9, 9, 6, 12, 1) + p('M12 9V7M12 3c1 1 1.5 2 0 3-1.5-1-1-2 0-3z'),
    moon: p('M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z'),
    sun: c(12, 12, 4) + p('M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5'),
    clock: c(12, 12, 9) + p('M12 7v5l3 3'),
    hourglass: p('M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9'),
    skull: p('M5 11a7 7 0 0 1 14 0c0 3-2 4-2 6v3H7v-3c0-2-2-3-2-6zM10 20v-3M14 20v-3') + c(9, 11, 1.5) + c(15, 11, 1.5),
    tomb: p('M6 21V9a6 6 0 0 1 12 0v12M4 21h16M10 12h4M12 10v6'),
    cuffs: c(7, 15, 4) + c(17, 15, 4) + p('M11 15h2M7 11V7M17 11V7M5 7h4M15 7h4'),
    bars: r(4, 3, 16, 18, 1) + p('M8 3v18M12 3v18M16 3v18'),
    eye: p('M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z') + c(12, 12, 3),
    spy: p('M3 11h18M6 11l2-6h8l2 6') + c(7, 16, 3) + c(17, 16, 3) + p('M10 16h4'),
    mag: c(10, 10, 6) + p('M15 15l6 6'),
    flag: p('M5 21V3M5 4h12l-2 4 2 4H5'),
    vote: r(4, 11, 16, 10, 1) + p('M8 11V5h8v6M10 8l1.5 1.5L14 7'),
    megaphone: p('M3 10v4l11 5V5zM14 9a3 3 0 0 1 0 6M6 14l1 6h3l-1-5'),
    tv: r(3, 6, 18, 12, 2) + p('M8 3l4 3 4-3M8 21h8'),
    wifi: p('M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01'),
    party: p('M4 20l4-12 8 8zM8 8l3-5M14 7l4-2M16 13l5 1M13 4l1 1M19 9l1 1'),
    balloon: '<ellipse cx="12" cy="9" rx="6" ry="7"/>' + p('M12 16l-1 2h2zM12 18c-2 2 2 3 0 5'),
    music2: p('M9 18V6l10-2v12') + c(6, 18, 3) + c(16, 16, 3) + p('M9 10l10-2'),
    paint: r(3, 3, 14, 6, 1) + p('M17 6h3v5h-9v3M10 14h2v7h-2z'),
    ladder: p('M7 3v18M17 3v18M7 7h10M7 11h10M7 15h10M7 19h10'),
    shovel: p('M14 3l7 7M17.5 6.5L9 15M5 13l6 6-3 3-6-6z'),
    pick: p('M3 9c5-5 13-5 18 0M12 6v15'),
    hat: p('M3 16c2-1 4-1 9-1s7 0 9 1M6 15V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v7M6 11h12'),
    glasses: c(7, 14, 4) + c(17, 14, 4) + p('M11 14h2M3 14l1-6M21 14l-1-6'),
    gem: p('M6 3h12l4 6-10 12L2 9zM2 9h20M9 3l3 18M15 3l-3 18'),
    watch: c(12, 12, 6) + p('M9 6l1-4h4l1 4M9 18l1 4h4l1-4M12 9v3l2 1'),
    piano: r(3, 5, 18, 14, 1) + p('M7 5v9M11 5v9M15 5v9M19 5v9M3 14h18'),
    violin: p('M12 3v4M10 7h4c2 0 3 2 2 4 2 1 2 5-1 6 0 2-2 4-3 4s-3-2-3-4c-3-1-3-5-1-6-1-2 0-4 2-4zM12 11v6M10 21h4'),
    mirror: '<ellipse cx="12" cy="9" rx="6" ry="7"/>' + p('M12 16v6M9 22h6M9 7l3-2'),
    sparkle: p('M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4M5 17v4M3 19h4'),
    bandage: p('M4 14l10-10a3 3 0 0 1 4 0l2 2a3 3 0 0 1 0 4L10 20a3 3 0 0 1-4 0l-2-2a3 3 0 0 1 0-4zM10 10l4 4M11 13h.01M13 11h.01'),
    ambulance: p('M2 6h12v10H2zM14 9h4l3 4v3h-7M8 8v6M5 11h6') + c(6, 17, 2) + c(17, 17, 2),
    island: p('M3 20c4-3 14-3 18 0M12 18V9M12 9c-3-3-7-2-8 0 3-1 5 0 8 0zM12 9c3-3 7-2 8 0-3-1-5 0-8 0zM12 9c-1-3 1-6 4-6'),
    castle: p('M3 21V9h3V6h3v3h2V6h2v3h2V6h3v3h3v12zM10 21v-5a2 2 0 0 1 4 0v5'),
    shop: p('M3 9l2-5h14l2 5M3 9c0 2 2 3 3.5 3S9 11 9 9c0 2 1.5 3 3 3s3-1 3-3c0 2 1.5 3 3 3S21 11 21 9M5 12v9h14v-9M10 21v-5h4v5'),
    factory: p('M3 21V10l6 4V10l6 4V5h4v16zM7 17h2M12 17h2M17 17h1'),
    building: r(5, 3, 14, 18, 1) + p('M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3'),
    tag: p('M3 12V4h8l10 10-8 8zM7 8h.01'),
    sign: p('M12 3v18M5 6h12l2 2-2 2H5zM19 13H7l-2 2 2 2h12z'),
    map: p('M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'),
    compass: c(12, 12, 9) + p('M15.5 8.5l-2 5-5 2 2-5z'),
    clown: c(12, 12, 8) + c(12, 13, 2) + p('M9 9h.01M15 9h.01M9 16c2 1 4 1 6 0M4 6l3 2M20 6l-3 2'),
    ghost: p('M6 21V10a6 6 0 0 1 12 0v11l-2-2-2 2-2-2-2 2-2-2zM10 10h.01M14 10h.01'),
    bat: p('M2 10c2 0 3 2 3 4 1-2 3-2 4-1l3-3 3 3c1-1 3-1 4 1 0-2 1-4 3-4-1 4-4 7-10 9-6-2-9-5-10-9z'),
    wand: p('M4 20L16 8M15 3v3M18 6h3M19 3l-2 2M13 6l5 5'),
    potion: p('M10 3h4M10 3v5l-4 5a6 6 0 1 0 12 0l-4-5V3M7 15h10'),
    crystal: c(12, 10, 6) + p('M7 18h10l1 3H6zM9 8c1-2 3-2 4-2'),
    ufo: '<ellipse cx="12" cy="13" rx="9" ry="3"/>' + p('M7 11a5 5 0 0 1 10 0M8 18l-1 3M16 18l1 3M12 17v4'),
    sword: p('M14 4h6v6L9 21l-3-3zM5 15l4 4M3 21l3-3'),
    bomb: c(10, 14, 6) + p('M14 10l3-3M17 7l2-2M19 3v2M21 5h-2'),
    knife: p('M4 20l10-10 2 2L6 22zM14 10l6-6c1 3 0 6-3 8z'),
    cigar: r(2, 12, 16, 4, 1) + p('M14 12v4M20 12v4M21 9c0-2-2-2-2-4'),
    money: r(2, 6, 20, 12, 2) + c(12, 12, 3) + p('M6 9v.01M18 15v.01'),
    receipt: p('M6 3h12v18l-2-1-2 1-2-1-2 1-2-1-2 1zM9 8h6M9 12h6M9 16h4'),
    calendar: r(3, 5, 18, 16, 2) + p('M3 10h18M8 3v4M16 3v4'),
    trash: p('M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3'),
    up: p('M12 20V4M5 11l7-7 7 7'),
    wheel: c(12, 12, 9) + c(12, 12, 3) + p('M12 3v6M12 15v6M3 12h6M15 12h6'),
    flower: c(12, 9, 2.5) + p('M12 6.5c0-3 3-3 3 0M12 6.5c0-3-3-3-3 0M14.5 9c3 0 3 3 0 3M9.5 9c-3 0-3 3 0 3M12 11.5V21M12 16c-2-2-4-2-5-1M12 18c2-2 4-2 5-1'),
    pray: p('M12 3c-1 3-2 7-2 10l-4 6h12l-4-6c0-3-1-7-2-10zM12 3v10'),
    yoga: c(12, 4, 2) + p('M12 6v7M5 10l7 3 7-3M8 21l4-8 4 8M5 18h14'),
    swim: c(17, 6, 2) + p('M3 13l5-4 4 3 5-3M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0'),
    sleep: p('M4 4h6l-6 7h6M14 10h5l-5 6h5'),
    smile: c(12, 12, 9) + p('M8 14c2 2 6 2 8 0M9 9h.01M15 9h.01'),
    frown: c(12, 12, 9) + p('M8 16c2-2 6-2 8 0M9 9h.01M15 9h.01'),
    angry: c(12, 12, 9) + p('M8 16c2-2 6-2 8 0M7 8l3 2M17 8l-3 2'),
    halo: '<ellipse cx="12" cy="4" rx="6" ry="2"/>' + c(12, 14, 6) + p('M9.5 13h.01M14.5 13h.01M10 16c1 1 3 1 4 0'),
    devil: c(12, 13, 7) + p('M6 8L4 3l5 3M18 8l2-5-5 3M9 12h.01M15 12h.01M9 16c2 1 4 1 6 0'),
    blank: c(12, 12, 6)
  };
  E.addGlyph = (name, d) => { if (typeof name === 'string' && typeof d === 'string' && /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]{1,2000}$/.test(d)) E.G[name] = p(d); };

  // Icon hints (the emoji already used in the game's data) mapped to glyphs.
  const HINT = {
    briefcase: '💼🧑‍💼🕴️🗂️🗃️📋', wrench: '🔧🛠️🪛', hammer: '🔨🏗️⛏️🪓', medic: '🏥➕🩹', stetho: '🩺🧑‍⚕️', pill: '💊🧪', syringe: '💉🩸', tooth: '🦷', brain: '🧠', gavel: '🧑‍⚖️🔨', scales: '⚖️',
    book: '📚📖📕📗📔📓📒🧑‍🏫👩‍🏫', cap: '🎓🧑‍🎓🏫', pencil: '✏️📝🖍️✍️', pen: '🖋️✒️🖊️🖌️', paper: '📄📜🧾🗒️📃', news: '📰🗞️', mail: '✉️📧📬📮💌📥📤📨', phone: '📱📲☎️📞📵📶', laptop: '💻🖥️💾⌨️', code: '🤖', chart: '📈📊', down: '📉',
    coin: '🪙💲🤑', bag: '💰👛', card: '💳🪪', bank: '🏦🏧🏛️', cards: '🃏♠️♥️', dice: '🎲', crown: '👑🤴👸🏰', shield: '🛡️👮🚓🚔🚨', star: '⭐🌟✨🎖️', flame: '🔥🧯🚒', leaf: '🌱🌿🍃🥦🥒', tree: '🌳🌲🪵', paw: '🐾🐶🐕🐈🐈‍⬛🐕‍🦺🦮🐹', fish: '🐟🎣🐠🐡', bird: '🐦🦜🦢🦩🦃🐣', bee: '🐝🐞🪲', horse: '🏇🐴🦄🦒🦁🐯🦌🐸🐍🐀🦝🐊', tent: '⛺🏕️', mountain: '🏔️⛰️🧗🥾', wave: '🌊🏖️🏄', globe: '🌍🌎🌏🗺️🧳', plane: '✈️🛩️🪂🛫', car: '🚗🚙🚘🏎️🚕🛞', truck: '🚚🚜🚐🚌🚂', bike: '🚲🛹🏍️🛵', boat: '⛵🛥️🛳️🚢🚤', anchor: '⚓🛟', rocket: '🚀🛸', house: '🏡🏠🏘️🏚️', key: '🔑🗝️', lock: '🔒🔓🔐', door: '🚪🪟', sofa: '🛋️🪑', bed: '🛏️😴🛁', box: '📦🫙', gift: '🎁🎀', heart: '❤️💛💘💗💖💕💞💑🫂🥰😍', broken: '💔', ring: '💍💒💐', baby: '👶🍼🧸🧒🐣', people: '👥👯👪🧑‍🤝‍🧑🙋🧓👵🧑🧔👴', hands: '🤝🫴🤲🙌', chat: '💬🗣️🗯️💭', mic: '🎤🎙️', note: '🎵🎶', guitar: '🎸🪕🤘', film: '🎞️📼📹🎥', clapper: '🎬', camera: '📸📷', mask: '🎭🦹😷', palette: '🎨🖼️', trophy: '🏆🥇', medal: '🏅🎗️', ball: '⚽🏀🏈⚾🏐🎾🏓🏒🥎', dumbbell: '🏋️💪', run: '🏃🚶👟👣', fist: '👊🥊🥋✊🤼', target: '🎯', gamepad: '🎮🕹️', puzzle: '🧩♟️', cup: '☕🍵🫖', glass: '🥂🍷🍸🍾🍺🥃🍹', fork: '🍽️🥄🍴', chef: '🍳🧑‍🍳👨‍🍳🍲🍝🍜', apple: '🍎🍏🥑🍋🍪🍫🍬🍦🍿🍔🌮🥪🥗🥧🧀🧂🧅🫘🥜🌶️🍱🍗',
    scissors: '✂️💇', needle: '🧵🪡🧥🧤🧢', broom: '🧹🧽🧺', drop: '💧🚰', bolt: '⚡🔌', gear: '⚙️', flask: '🧫🔬⚗️', scope: '🔭', dna: '🧬', church: '⛪🕌🙏', candle: '🕯️', moon: '🌙🌑🌃', sun: '☀️🌞', clock: '⏰⏱️⏲️', hourglass: '⏳⌛', skull: '💀☠️', tomb: '🪦⚰️⚱️', cuffs: '⛓️', bars: '🔐', eye: '👁️👀', spy: '🕵️🕶️', mag: '🔍🔎', flag: '🏳️🏁🚩', vote: '🗳️', megaphone: '📣📢🔊', tv: '📺', wifi: '📡', party: '🎉🎊🪩🎆🎇', balloon: '🎈🎂', music2: '🎹🎺🎷🥁🪘', paint: '🎨', ladder: '🪜', shovel: '🕳️', hat: '🎩🧙', glasses: '👓', gem: '💎', watch: '⌚', piano: '🎹', violin: '🎻', mirror: '🪞', sparkle: '✨', bandage: '🤕', ambulance: '🚑', island: '🏝️', castle: '🏰', shop: '🛒🛍️🏪', factory: '🏭', building: '🏢🏨🏬', tag: '🏷️', sign: '🪧🛣️', map: '🗺️', compass: '🧭', clown: '🤡🎪', ghost: '👻', bat: '🦇🧛', wand: '🔮🪄🧙', potion: '⚗️', crystal: '🔮', ufo: '🛸', knife: '🔪', bomb: '💣🧨', cigar: '🚬', money: '💵💸💶💷', receipt: '🧾', calendar: '🗓️📅📆', trash: '🗑️', up: '🔼⬆️', wheel: '🎡', flower: '🌹🌷🌸🌺', pray: '🙏', yoga: '🧘🤸', swim: '🏊', sleep: '😴💤', smile: '😊🙂😄😇', frown: '😢😞😒', angry: '😠😤🤬', halo: '😇', devil: '😈', skull2: ''
  };
  E.hint = {}; for (const g in HINT) for (const ch of (HINT[g].match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu) || [])) { const k = ch.replace(/\uFE0F/g, ''); if (!E.hint[k]) E.hint[k] = g; }
  // Words in a row's name mapped to glyphs, used when there is no icon hint.
  const WORDS = [
    [/contender|challenger|rookie/, 'trophy'], [/archaeolog/, 'shovel'], [/minister|abbot|bishop/, 'church'], [/pool/, 'swim'], [/opportunit/, 'sparkle'], [/first day/, 'calendar'], [/decision/, 'puzzle'], [/result/, 'paper'],
    [/psychiatr|psycholog|counsel/, 'brain'], [/physician/, 'stetho'], [/principal/, 'cap'], [/hitmaker/, 'note'], [/confess/, 'church'], [/chance|\?/, 'dice'], [/purser/, 'anchor'], [/vase|broken/, 'broken'], [/see me/, 'paper'],
    [/sergeant|captain|corporal|lieutenant|colonel|general\b|private\b|hero|ironside/, 'shield'], [/reporter|editor|columnist/, 'news'], [/ringmaster/, 'clown'], [/keeper|bone/, 'paw'], [/architect/, 'building'], [/embalm|mortic/, 'tomb'], [/sweepstake|raffle|prize/, 'gift'], [/halloween|ghost/, 'ghost'], [/server|waiter|waitress/, 'fork'], [/receptionist|call center|operator/, 'phone'], [/motorbike|motorcycle|scooter/, 'bike'], [/delivery/, 'truck'], [/healer/, 'medic'], [/famous|blue check|verified|star/, 'star'], [/worth|million|jackpot|rich/, 'coin'], [/century|gray|grey|old|elder/, 'hourglass'], [/hope|spring/, 'flower'], [/doll|toy/, 'baby'], [/whisper|rumor/, 'chat'], [/spots|ache|stomach|sick|ill\b|rash/, 'bandage'], [/wet floor|mop/, 'broom'], [/consul|ambassador|diplomat/, 'flag'], [/supervisor|lead\b|foreman|associate|staffer|chief|dean|specialist|director|manager|head\b/, 'briefcase'], [/luxury|gala|society/, 'gem'],
    [/kill|murder|hitman|hit\b/, 'knife'], [/prison|jail|inmate|parole|escape|warden/, 'bars'], [/arrest|crime|steal|rob\b|robbery|burglar|theft|shoplift|heist|fraud|embezzl|extort|pickpocket|vandal|arson/, 'mask'],
    [/mansion|cabin|bungalow|trailer|penthouse|farmhouse|townhouse|condo|asset|property|estate/, 'house'], [/extra\b|actor|actress|movie star/, 'clapper'], [/jewel|necklace|tiara|diamond|pearl|ring\b/, 'gem'], [/watch\b|clock/, 'watch'], [/piano/, 'piano'], [/violin/, 'violin'], [/guitar|ukulele/, 'guitar'], [/drum|saxophone|trumpet/, 'music2'], [/jet\b|helicopter/, 'plane'], [/submarine|kayak|speedboat|sailboat|yacht/, 'boat'], [/hatchback|sedan|suv\b|pickup|supercar|sports car|motorbike|electric car|classic car/, 'car'],
    [/doctor|surgeon|nurse|medic|paramedic|clinic|hospital|health|treat|therap|cure/, 'stetho'], [/dent/, 'tooth'], [/pharm|pill|drug|rehab|medicine/, 'pill'], [/vet\b|veterin|animal|pet|zoo|dog|cat\b/, 'paw'],
    [/law|lawyer|judge|court|trial|appeal|sue|paralegal/, 'gavel'], [/police|officer|guard|security|army|navy|marine|military|air force|soldier/, 'shield'], [/fire/, 'flame'],
    [/teach|professor|school|class|study|library|librar|book|read|homework|exam/, 'book'], [/univers|college|degree|major|graduat|phd/, 'cap'], [/writ|author|poem|journal|diary/, 'pen'],
    [/program|software|developer|data|it support|code|hack|computer|tech/, 'code'], [/stock|invest|analyst|broker|market|crypto|bond|fund/, 'chart'], [/bank|loan|mortgage|teller|account/, 'bank'], [/money|cash|pay|salary|bonus|raise|tax|rent|bill|wage|tip/, 'coin'],
    [/casino|blackjack|poker|card/, 'cards'], [/dice|craps|gamble|bet|lottery|keno|slot|roulette/, 'dice'], [/royal|king|queen|throne|crown|prince/, 'crown'],
    [/farm|garden|plant|harvest|lumber/, 'leaf'], [/fish/, 'fish'], [/camp|hike|trail|outdoor/, 'tent'], [/travel|trip|vacation|cruise|emigrat|country|abroad/, 'globe'], [/pilot|flight|plane|fly/, 'plane'],
    [/car|drive|driving|licen|uber|taxi|road/, 'car'], [/truck|delivery|bus|mail carrier|courier|warehouse/, 'truck'], [/boat|sail|yacht|ship/, 'boat'], [/astronaut|space|rocket/, 'rocket'],
    [/house|home|condo|apartment|landlord|tenant|property|real estate/, 'house'], [/date|dating|love|romance|flirt|kiss|partner|spouse|marri|wedding|propos/, 'heart'], [/break ?up|divorce|cheat/, 'broken'], [/baby|child|kid|pregnan|adopt|son\b|daughter/, 'baby'],
    [/friend|family|parent|sibling|cousin|people|crowd|clique|club|commune|follower/, 'people'], [/talk|chat|conversation|compliment|insult|argue|gossip|ask/, 'chat'], [/sing|music|band|concert|album|rapper|producer|song/, 'note'], [/guitar/, 'guitar'], [/act|audition|film|movie|role|director|premiere|show|theater|stage/, 'clapper'], [/photo|camera|model|shoot/, 'camera'],
    [/art|paint|draw|design/, 'palette'], [/award|win|champion|title|trophy|record/, 'trophy'], [/sport|team|game|match|season|league|ball|play/, 'ball'], [/gym|workout|train|lift|athlet|fit/, 'dumbbell'], [/run|walk|jog|race|racer/, 'run'], [/fight|box|martial|attack|assault|punch|brawl/, 'fist'],
    [/video game|gamer|esport/, 'gamepad'], [/coffee|barista|cafe/, 'cup'], [/bar\b|bartend|drink|party|club|nightlife|wine|beer|gala/, 'glass'], [/restaurant|cook|chef|food|meal|kitchen|baker|diet|eat/, 'chef'], [/hair|salon|barber|tailor|fashion|cloth|outfit/, 'scissors'],
    [/clean|janitor|housekeep|maid/, 'broom'], [/plumb|water/, 'drop'], [/electric|power/, 'bolt'], [/engine|mechanic|machine|construct|build|repair|fix/, 'wrench'], [/scien|research|lab|chemist/, 'flask'], [/astronom|star gaz/, 'scope'],
    [/church|pray|faith|religio|clergy|monk|god\b/, 'church'], [/meditat|yoga|relax|spa|massage/, 'yoga'], [/sleep|nap|rest/, 'sleep'], [/death|die|dead|funeral|grave|will\b|inherit/, 'tomb'], [/kill|murder|hitman|hit\b/, 'knife'], [/prison|jail|cell|inmate|parole|escape/, 'bars'], [/arrest|crime|steal|rob|burglar|theft|shoplift|heist|fraud|embezzl|extort/, 'mask'],
    [/spy|agent|secret|detective|rat\b|informant/, 'spy'], [/search|look|investigat|find/, 'mag'], [/politic|vote|elect|campaign|mayor|president|governor/, 'vote'], [/social|post|stream|viral|influenc|platform|online|app\b/, 'phone'], [/news|interview|press|journalist|tv|talk show/, 'mic'],
    [/shop|buy|store|retail|cashier|sales|sell|market/, 'shop'], [/business|startup|company|ceo|executive|boss|office|work|job|career|hr\b|manager|intern/, 'briefcase'], [/gift|present/, 'gift'], [/key|lock/, 'key'], [/auction|collect|antique|museum|heirloom|attic/, 'tag'],
    [/vampire|blood|bite|coven|council/, 'bat'], [/magic|witch|wizard|spell/, 'wand'], [/ghost|haunt/, 'ghost'], [/clown|circus|comed|joke|prank/, 'clown'], [/island/, 'island'], [/castle|palace/, 'castle'], [/time|year|age/, 'hourglass'], [/settings|setting|option/, 'gear'], [/delete|give up|remove|trash/, 'trash'],
    [/mood|happy|happiness/, 'smile'], [/smart|mind|brain|memory/, 'brain'], [/look|charm|beauty|surgery|mirror/, 'mirror'], [/karma|saint|good deed|charity|donat|volunteer/, 'halo'], [/evil|villain|crazy/, 'devil']
  ];
  for (let i = 0; i < WORDS.length; i++) WORDS[i][0] = new RegExp('\\b(?:' + WORDS[i][0].source + ')');
  E.words = WORDS;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const HUES = [8, 22, 38, 152, 172, 192, 208, 226, 248, 268, 288, 318, 340];
  const SHAPES = {
    circle: '<circle cx="18" cy="18" r="16"/>', square: '<rect x="2.5" y="2.5" width="31" height="31" rx="8"/>',
    shield: '<path d="M18 2l14 5v10c0 9-6 15-14 17C10 32 4 26 4 17V7z"/>', hex: '<path d="M18 2l14 8v16l-14 8-14-8V10z"/>',
    diamond: '<path d="M18 1.5L34.5 18 18 34.5 1.5 18z"/>', badge: '<path d="M18 2l4 3 5-1 2 5 4 3-2 5 2 5-4 3-2 5-5-1-4 3-4-3-5 1-2-5-4-3 2-5-2-5 4-3 2-5 5 1z"/>'
  };
  const SHAPE_NAMES = Object.keys(SHAPES);
  // Mods and data can name an emblem; looked up by the thing's name.
  E.byName = {};
  E.register = (name, spec) => { if (name && spec && typeof spec === 'object') E.byName[String(name).toLowerCase()] = spec; };
  const memo = new Map(), used = new Map();
  // Two different things never share an emblem: on a clash, the frame is varied until it is free.
  E.pick = (label, hint, spec) => {
    const mk = String(label) + '|' + (hint || '') + '|' + (spec ? JSON.stringify(spec) : ''); if (memo.has(mk)) return memo.get(mk);
    let res, salt = 0;
    do { res = E.pick1(label, hint, spec, salt++); } while (used.has(res.sig) && used.get(res.sig) !== String(label) && salt < 40);
    used.set(res.sig, String(label)); memo.set(mk, res); return res;
  };
  // Every symbol that fits a name, best first.
  E.cands = (key, hint, spec) => { const out = []; const add = g => { if (g && E.G[g] && !out.includes(g)) out.push(g); };
    if (spec) add(spec.glyph); add((E.names || {})[key]); add((E.names || {})[key.replace(/\s*\(.*\)\s*$/, '')]); for (const [re, g] of (E.strong || [])) if (re.test(key)) add(g); if (hint) add(E.hint[String(hint).replace(/\uFE0F/g, '')]); for (const [re, g] of WORDS) if (re.test(key)) add(g); return out; };
  E.pick1 = (label, hint, spec, salt) => {
    const key = String(label || '').toLowerCase(); spec = spec || E.byName[key] || null;
    const cands = E.cands(key, hint, spec);
    let glyph = cands[0] || null;
    const h = hash((String(label || '') || String(hint || '')) + (salt ? '#' + salt : ''));
    const color = spec && /^#[0-9a-f]{3,6}$/i.test(spec.color || '') ? spec.color : 'hsl(' + HUES[h % HUES.length] + ',' + (52 + (h >>> 4) % 18) + '%,' + (40 + (h >>> 9) % 10) + '%)';
    const shape = spec && SHAPES[spec.shape] ? spec.shape : SHAPE_NAMES[(h >>> 13) % SHAPE_NAMES.length];
    const ring = (h >>> 17) % 3;
    const letter = glyph ? '' : (String(label || '?').replace(/[^A-Za-z0-9]/g, '')[0] || '?').toUpperCase();
    return { glyph, cands, color, shape, ring, letter, sig: [glyph || letter, color, shape, ring].join('|') };
  };
  // A page passes { used: Map } so that two rows side by side never show the same symbol.
  E.svg = (label, hint, spec, size = 36, page) => {
    const e0 = E.pick(label, hint, spec); let glyph = e0.glyph, n = 0; const L = String(label);
    if (spec && spec.pips) { n = spec.pips; if (page) page.used.set(glyph + '#' + n, L); }
    let m = 0;
    if (!(spec && spec.pips) && page && glyph) { const used = page.used; const alt = e0.cands.find(g => !used.has(g) || used.get(g) === L);
      if (alt) { glyph = alt; used.set(glyph, L); }
      else { m = 2; while (used.has(glyph + '#m' + m) && used.get(glyph + '#m' + m) !== L) m++; used.set(glyph + '#m' + m, L); } }
    const e = Object.assign({}, e0, { glyph });
    const inner = e.glyph ? '<g transform="translate(7 ' + (n ? 5.5 : 7) + ') scale(.917)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + E.G[e.glyph] + '</g>'
      : '<text x="18" y="23.5" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Georgia,serif">' + e.letter + '</text>';
    let dots = m ? '<circle cx="29" cy="7" r="5.5" fill="#fff"/><text x="29" y="9.6" text-anchor="middle" font-size="7.5" font-weight="800" fill="' + e0.color + '" font-family="Inter,Arial,sans-serif">' + m + '</text>' : '';
    if (n > 5) dots += '<text x="18" y="33" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff" font-family="Inter,Arial,sans-serif">' + n + '</text>';
    else for (let k = 0; k < n; k++) dots += '<circle cx="' + (18 + (k - (n - 1) / 2) * 3.6) + '" cy="28.5" r="1.5" fill="#fff"/>';
    const id = 'e' + hash(String(label) + '|' + hint + '|' + e.shape);
    const deco = e.ring === 1 ? '<g transform="translate(18 18) scale(.82) translate(-18 -18)" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.4">' + SHAPES[e.shape] + '</g>' : e.ring === 2 ? '<defs><clipPath id="' + id + '">' + SHAPES[e.shape] + '</clipPath></defs><g clip-path="url(#' + id + ')" fill="rgba(0,0,0,.18)"><path d="M0 22h36v14H0z"/></g>' : '';
    return '<svg class="emb" viewBox="0 0 36 36" width="' + size + '" height="' + size + '" aria-hidden="true"><g fill="' + e.color + '">' + SHAPES[e.shape] + '</g>' + deco + inner + dots + '</svg>';
  };
;
  // Hook data definitions so that any item with an emblem field is found by its name.
  const def = Y.def; if (def && !def.emblems) { Y.def = function (kind, items) { const r = def.apply(this, arguments); try { for (const k in items) { const it = items[k]; if (it && it.emblem) E.register(it.name || k, it.emblem); } } catch (e) { } return r; }; Y.def.emblems = true; }
})(Y);
