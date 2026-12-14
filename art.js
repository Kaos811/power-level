/* Power Level - inline SVG art (hero, rivals, aura). Pure strings, no assets. */
(function (root) {
  'use strict';
  var OUT = '#0a0720';

  function limb(pts, w, color, outline) {
    // pts: [[x,y],...] drawn as a smooth thick stroke with dark outline
    var d = 'M' + pts[0][0] + ',' + pts[0][1];
    if (pts.length === 3) d += ' Q' + pts[1][0] + ',' + pts[1][1] + ' ' + pts[2][0] + ',' + pts[2][1];
    else for (var i = 1; i < pts.length; i++) d += ' L' + pts[i][0] + ',' + pts[i][1];
    return '<path d="' + d + '" fill="none" stroke="' + OUT + '" stroke-width="' + (w + (outline || 6)) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
           '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function wrap(x, y, r) { // bandaged fist
    return '<g transform="translate(' + x + ' ' + y + ')"><circle r="' + r + '" fill="#f6efe2" stroke="' + OUT + '" stroke-width="3"/>' +
      '<path d="M' + (-r * 0.8) + ',' + (-r * 0.2) + ' L' + (r * 0.8) + ',' + (-r * 0.6) + ' M' + (-r * 0.8) + ',' + (r * 0.25) + ' L' + (r * 0.8) + ',' + (-r * 0.15) + ' M' + (-r * 0.6) + ',' + (r * 0.65) + ' L' + (r * 0.7) + ',' + (r * 0.3) + '" stroke="#b9ad99" stroke-width="1.8" stroke-linecap="round"/></g>';
  }

  /* ---------------- HERO ---------------- */
  function hero(uid, opts) {
    opts = opts || {};
    var u = uid || 'h';
    var hairStyle = opts.hair || '#1e1747';
    return '' +
    '<svg class="hero-svg" viewBox="-40 -50 380 440" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="' + u + 'skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6ae"/><stop offset="1" stop-color="#e29d6c"/></linearGradient>' +
      '<linearGradient id="' + u + 'hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a66ff"/><stop offset=".5" stop-color="#3d2f9a"/><stop offset="1" stop-color="#1a1250"/></linearGradient>' +
      '<linearGradient id="' + u + 'jersey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa13a"/><stop offset="1" stop-color="#e2501b"/></linearGradient>' +
      '<linearGradient id="' + u + 'pants" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4a96"/><stop offset="1" stop-color="#1a2150"/></linearGradient>' +
      '<radialGradient id="' + u + 'iris" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#d9ffff"/><stop offset=".35" stop-color="#2ff3ff"/><stop offset="1" stop-color="#1263d6"/></radialGradient>' +
    '</defs>' +
    '<g class="hero-bob">' +
      /* back arm (cocked) */
      '<g class="arm-b">' + limb([[126, 160], [92, 190], [88, 226]], 20, 'url(#' + u + 'skin)') + wrap(88, 232, 15) + '</g>' +
      /* back leg */
      limb([[132, 246], [96, 294], [64, 332]], 28, 'url(#' + u + 'pants)', 6) +
      '<path d="M44,334 L84,324 L92,338 L84,350 L46,350 Q38,344 44,334Z" fill="#f5f5fb" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M46,346 L88,346" stroke="#ff3bd4" stroke-width="4" stroke-linecap="round"/>' +
      /* front leg */
      limb([[168, 248], [212, 292], [214, 336]], 28, 'url(#' + u + 'pants)', 6) +
      '<path d="M196,336 L236,336 Q256,338 254,350 L196,350 Q190,346 196,336Z" fill="#f5f5fb" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M200,346 L250,346" stroke="#ff3bd4" stroke-width="4" stroke-linecap="round"/>' +
      /* shorts */
      '<path d="M124,232 Q152,246 182,236 L200,282 Q182,296 164,284 L150,262 L134,292 Q112,292 104,278 Z" fill="url(#' + u + 'pants)" stroke="' + OUT + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M128,246 Q154,258 180,248" stroke="#ff3bd4" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      /* torso / jersey */
      '<path d="M124,148 Q154,138 186,148 L190,196 L178,242 L132,240 L122,192 Z" fill="url(#' + u + 'jersey)" stroke="' + OUT + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M132,148 L146,166 L162,146" fill="#e2501b" opacity=".6"/>' +
      '<path d="M132,240 L138,250 L146,240 L154,252 L162,240 L170,250 L178,242" fill="url(#' + u + 'jersey)" stroke="' + OUT + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<text x="156" y="214" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="34" fill="#fff3d6" stroke="#8a2a0c" stroke-width="1.2" transform="rotate(4 156 214)">7</text>' +
      '<path d="M126,170 L140,196 M184,170 L174,200" stroke="#a63610" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>' +
      /* neck */
      '<path d="M146,122 L170,122 L172,150 L144,150 Z" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>' +
      /* head group */
      '<g class="head" transform="translate(160 84) rotate(9) scale(1.12)">' + head(u) + '</g>' +
      /* front arm (punch) */
      '<g class="arm-f">' + limb([[180, 158], [222, 176], [260, 150]], 22, 'url(#' + u + 'skin)') + wrap(268, 146, 17) + '</g>' +
    '</g>' +
    '</svg>';
  }

  function head(u) {
    return '' +
      /* hair back mass + spikes (swept back / up) */
      '<path d="M-38,6 L-64,-6 L-46,-20 L-92,-30 L-52,-46 L-82,-72 L-34,-62 L-44,-100 L-8,-72 L6,-112 L22,-72 L50,-98 L44,-60 L82,-70 L54,-34 L42,-8 L40,18 L-38,18 Z" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M-10,-70 L-2,-96 M24,-70 L40,-90 M-40,-58 L-70,-70 M-50,-34 L-80,-30" stroke="#9a8cff" stroke-width="2.5" stroke-linecap="round" opacity=".75" fill="none"/>' +
      /* ears */
      '<ellipse cx="-36" cy="4" rx="6" ry="9" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="2.5"/>' +
      '<ellipse cx="37" cy="6" rx="6" ry="9" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="2.5"/>' +
      /* face */
      '<path d="M-35,-12 Q-36,-44 0,-46 Q36,-44 36,-10 Q36,14 22,30 Q8,46 -4,42 Q-16,44 -26,28 Q-36,12 -35,-12Z" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M-30,18 Q-14,34 4,36" stroke="#c98558" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>' +
      /* eyes: sharp, large, determined */
      eye(-15, 0, u, 1) + eye(16, 1, u, -1) +
      /* eyebrows */
      '<path d="M-33,-15 L-6,-6" stroke="' + OUT + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M34,-14 L8,-5" stroke="' + OUT + '" stroke-width="5" stroke-linecap="round"/>' +
      /* nose + mouth (shouting grin) */
      '<path d="M2,14 L7,17" stroke="#b9764b" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M-10,26 Q2,24 14,24 Q10,38 0,38 Q-8,36 -10,26Z" fill="#7a1230" stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M-8,27 Q2,26 12,25 L11,29 Q1,30 -7,30Z" fill="#fff"/>' +
      '<path d="M-3,35 Q2,32 8,34" stroke="#ff7a8a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M24,-24 q4,8 0,12" stroke="#bff7ff" stroke-width="2" fill="none" opacity=".9"/>' +
      '<path d="M-26,8 l7,1 M25,10 l7,-1" stroke="#e46a62" stroke-width="2" stroke-linecap="round" opacity=".6"/>' +
      /* bangs over forehead */
      '<path d="M-36,-14 L-30,-42 L-20,-24 L-12,-52 L-2,-26 L8,-56 L16,-28 L28,-54 L34,-22 L38,-14 Q36,-38 0,-48 Q-36,-40 -36,-14Z" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-12,-46 L-8,-34 M8,-50 L12,-38 M-28,-36 L-24,-28" stroke="#b6a8ff" stroke-width="2" stroke-linecap="round" opacity=".85"/>' +
      /* headband */
      '<path class="tail t1" d="M-34,-30 Q-62,-28 -84,-44 Q-70,-24 -92,-14 Q-60,-14 -34,-22Z" fill="#ff3bd4" stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path class="tail t2" d="M-34,-26 Q-58,-12 -80,-12 Q-60,0 -84,16 Q-52,6 -34,-16Z" fill="#c21fa8" stroke="' + OUT + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M-37,-32 Q0,-44 38,-34 L38,-20 Q0,-30 -37,-20 Z" fill="#ff3bd4" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-30,-30 Q0,-38 30,-31" stroke="#ff9be8" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(2 -30)"><path d="M0,-9 L9,0 L0,9 L-9,0Z" fill="#ffe45c" stroke="' + OUT + '" stroke-width="2.4" stroke-linejoin="round"/><circle r="2.4" fill="#fff6c9"/></g>';
  }
  function eye(cx, cy, u, dir) {
    // dir=1 left eye, -1 right eye (outer-corner flick direction)
    var o = dir === 1 ? -1 : 1;
    return '' +
      '<g transform="translate(' + cx + ' ' + cy + ')">' +
        '<path d="M-11,-1 Q0,-11 12,-2 L12,8 Q0,14 -11,7 Z" fill="#fff" stroke="' + OUT + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<ellipse cx="2" cy="3" rx="7.4" ry="9" fill="url(#' + u + 'iris)"/>' +
        '<ellipse cx="2.6" cy="4" rx="3.4" ry="5.2" fill="#06143a"/>' +
        '<ellipse cx="-0.6" cy="-1" rx="2.8" ry="3.2" fill="#fff"/><circle cx="5.2" cy="8" r="1.4" fill="#d9ffff"/>' +
        '<path d="M-12,-1 Q0,-13 13,-3" stroke="' + OUT + '" stroke-width="4.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (dir === 1 ? '-12,-1 L-18,-6' : '13,-3 L19,-8') + '" stroke="' + OUT + '" stroke-width="3.6" stroke-linecap="round"/>' +
      '</g>';
  }

  /* ---------------- AURA ---------------- */
  function aura(uid) {
    var u = uid || 'a';
    return '' +
    '<svg class="aura-svg" viewBox="-40 -50 380 440" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="' + u + 'glow" cx="50%" cy="58%" r="52%"><stop offset="0" stop-color="var(--aura-a)" stop-opacity=".62"/><stop offset=".55" stop-color="var(--aura-b)" stop-opacity=".32"/><stop offset="1" stop-color="var(--aura-c)" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="' + u + 'fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--aura-a)" stop-opacity=".95"/><stop offset=".6" stop-color="var(--aura-b)" stop-opacity=".6"/><stop offset="1" stop-color="var(--aura-c)" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<ellipse class="aura-glow" cx="150" cy="215" rx="150" ry="170" fill="url(#' + u + 'glow)"/>' +
      '<g class="flames">' +
        '<path class="fl f1" d="M60,360 Q22,290 56,238 Q34,196 68,150 Q64,108 100,76 Q112,28 134,60 Q154,2 174,52 Q206,24 214,72 Q250,96 240,142 Q274,184 246,238 Q276,290 240,360 Z" fill="url(#' + u + 'fl)"/>' +
        '<path class="fl f2" d="M92,360 Q70,296 94,254 Q80,212 102,176 Q106,134 128,110 Q146,70 158,110 Q184,84 194,128 Q214,160 206,198 Q226,238 210,278 Q218,324 206,360Z" fill="#fff" opacity=".28"/>' +
        '<path class="fl f3 hi" d="M118,360 Q98,310 112,276 Q104,240 122,214 Q130,178 150,166 Q172,196 178,230 Q196,262 186,300 Q190,332 182,360Z" fill="#fff" opacity=".22"/>' +
      '</g>' +
      '<g class="bolts" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M46,150 L62,176 L50,180 L68,210"/><path d="M256,120 L240,150 L254,154 L236,190"/><path d="M96,40 L112,66 L100,70 L118,98"/>' +
      '</g>' +
      '<g class="sparks" fill="#ffe45c"><circle cx="40" cy="250" r="3"/><circle cx="262" cy="230" r="2.6"/><circle cx="230" cy="52" r="3"/><circle cx="72" cy="90" r="2.4"/><circle cx="150" cy="22" r="2.6"/></g>' +
    '</svg>';
  }

  /* ---------------- RIVALS ---------------- */
  function rival(cfg, uid) {
    var u = uid || 'r', c = cfg, big = c.build === 'big', slim = c.build === 'slim';
    var sw = big ? 1.18 : slim ? 0.9 : 1;
    var skin = c.skin, suit = c.suit, trim = c.trim, hairC = c.hair;
    var out = '<svg class="rival-svg" viewBox="-40 -50 380 440" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' +
      '<linearGradient id="' + u + 'suit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + suit + '"/><stop offset="1" stop-color="' + shade(suit, -0.35) + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(skin, 0.06) + '"/><stop offset="1" stop-color="' + shade(skin, -0.12) + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + shade(hairC, 0.18) + '"/><stop offset="1" stop-color="' + shade(hairC, -0.3) + '"/></linearGradient>' +
    '</defs><g class="hero-bob" transform="translate(150 0) scale(' + sw + ' 1) translate(-150 0)">';
    /* cape behind */
    if (c.acc === 'cape') out += '<path d="M126,150 Q70,200 62,330 Q110,300 150,310 Q190,300 236,330 Q226,210 178,150Z" fill="#8fa8ff" opacity=".9" stroke="' + OUT + '" stroke-width="3"/>';
    /* back arm guard */
    out += limb([[128, 160], [96, 200], [124, 226]], big ? 26 : 20, 'url(#' + u + 'suit)') + '<circle cx="128" cy="230" r="' + (big ? 17 : 14) + '" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="3"/>';
    /* legs */
    out += limb([[136, 246], [112, 300], [100, 340]], big ? 30 : 26, '#232a52', 6) + limb([[170, 246], [196, 300], [210, 340]], big ? 30 : 26, '#232a52', 6) +
      '<path d="M78,338 L118,338 Q126,350 114,352 L80,352 Q70,346 78,338Z" fill="#1a1a2e" stroke="' + OUT + '" stroke-width="3"/>' +
      '<path d="M186,338 L228,338 Q236,350 226,352 L190,352 Q180,346 186,338Z" fill="#1a1a2e" stroke="' + OUT + '" stroke-width="3"/>';
    /* torso */
    out += '<path d="M120,148 Q154,136 190,148 L194,198 L180,246 L132,246 L118,198 Z" fill="url(#' + u + 'suit)" stroke="' + OUT + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M142,150 L156,190 L172,150" fill="none" stroke="' + trim + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M132,240 Q156,252 180,240" stroke="' + trim + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if (c.acc === 'belt') out += '<rect x="130" y="226" width="52" height="14" rx="3" fill="#ffe45c" stroke="' + OUT + '" stroke-width="2.5"/><circle cx="156" cy="233" r="5" fill="#b3321f"/>';
    /* neck */
    out += '<path d="M146,122 L168,122 L170,150 L144,150 Z" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="3"/>';
    /* head */
    out += '<g transform="translate(158 88) rotate(-4)">' + rivalHead(u, c) + '</g>';
    /* front arm guard (raised fist) */
    out += limb([[184, 160], [222, 190], [206, 140]], big ? 28 : 21, 'url(#' + u + 'suit)') + '<circle cx="204" cy="132" r="' + (big ? 19 : 15) + '" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="3"/>' +
      '<path d="M192,136 L216,128 M192,142 L216,134" stroke="' + trim + '" stroke-width="3" stroke-linecap="round"/>';
    out += '</g></svg>';
    return out;
  }
  function rivalHead(u, c) {
    var h = '';
    var hairBack = {
      mohawk: '<path d="M-22,-6 L-30,-56 L-14,-46 L-18,-92 L0,-62 L8,-106 L18,-60 L36,-86 L32,-40 L26,-4 Z" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>',
      twin: '<path d="M-36,-20 Q-70,-50 -60,-92 Q-48,-58 -30,-50Z M36,-20 Q70,-50 60,-92 Q48,-58 30,-50Z" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/><path d="M-38,-6 Q-40,-56 0,-58 Q40,-56 38,-6 L30,-24 L0,-36 L-30,-24Z" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>',
      slick: '<path d="M-38,4 Q-48,-52 0,-62 Q52,-58 40,2 L38,-26 Q16,-44 -10,-34 L-28,-18Z" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/><path d="M-20,-52 Q10,-60 30,-42" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/><path d="M-34,-2 Q-52,8 -48,28" stroke="url(#' + u + 'hair)" stroke-width="8" fill="none" stroke-linecap="round"/>',
      topknot: '<path d="M-38,2 Q-46,-48 0,-54 Q46,-48 38,2 L30,-20 L0,-30 L-30,-20Z" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/><ellipse cx="2" cy="-68" rx="14" ry="16" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3"/><rect x="-6" y="-56" width="16" height="6" fill="' + c.trim + '" stroke="' + OUT + '" stroke-width="2"/>'
    }[c.hairStyle] || '';
    h += hairBack;
    h += '<ellipse cx="-36" cy="4" rx="6" ry="9" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="2.5"/><ellipse cx="37" cy="6" rx="6" ry="9" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="2.5"/>';
    h += '<path d="M-35,-12 Q-36,-42 0,-44 Q36,-42 36,-10 Q36,14 22,30 Q8,44 -4,41 Q-16,43 -26,28 Q-36,12 -35,-12Z" fill="url(#' + u + 'skin)" stroke="' + OUT + '" stroke-width="3.5" stroke-linejoin="round"/>';
    if (c.hairStyle !== 'mohawk') h += '<path d="M-36,-14 L-28,-34 L-18,-20 L-8,-38 L2,-22 L12,-36 L22,-20 L32,-32 L37,-14 Q36,-40 0,-46 Q-36,-40 -36,-14Z" fill="url(#' + u + 'hair)" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>';
    /* sharp eyes (smug) */
    h += rEye(-15, 2, c.eye, 1) + rEye(16, 3, c.eye, -1);
    h += '<path d="M-33,-12 L-6,-4" stroke="' + OUT + '" stroke-width="4.6" stroke-linecap="round"/><path d="M34,-12 L8,-4" stroke="' + OUT + '" stroke-width="4.6" stroke-linecap="round"/>';
    h += '<path d="M2,16 L6,19" stroke="#b9764b" stroke-width="2.2" stroke-linecap="round"/><path d="M-9,28 Q4,36 16,24" stroke="' + OUT + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M12,24 l4,-3" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/>';
    if (c.acc === 'scar') h += '<path d="M-24,-14 L-12,18" stroke="#8a2a2a" stroke-width="3" stroke-linecap="round"/><path d="M-27,-2 l6,-2 M-23,6 l6,-2" stroke="#8a2a2a" stroke-width="2" stroke-linecap="round"/>';
    if (c.acc === 'goggles') h += '<path d="M-38,-30 Q0,-44 38,-30 L38,-20 Q0,-34 -38,-20Z" fill="#2a2a44" stroke="' + OUT + '" stroke-width="2.6"/><circle cx="-14" cy="-36" r="9" fill="' + c.trim + '" stroke="' + OUT + '" stroke-width="2.6" opacity=".95"/><circle cx="14" cy="-36" r="9" fill="' + c.trim + '" stroke="' + OUT + '" stroke-width="2.6" opacity=".95"/><circle cx="-17" cy="-39" r="2.6" fill="#fff"/><circle cx="11" cy="-39" r="2.6" fill="#fff"/>';
    if (c.acc === 'blindfold') h += '<path d="M-38,-12 L38,-12 L38,2 L-38,2Z" fill="#12182c" stroke="' + OUT + '" stroke-width="2.8"/><path d="M-6,-5 L6,-5" stroke="' + c.trim + '" stroke-width="3" stroke-linecap="round"/>';
    return h;
  }
  function rEye(cx, cy, iris, dir) {
    return '<g transform="translate(' + cx + ' ' + cy + ')">' +
      '<path d="M-11,0 Q0,-9 12,-1 L12,7 Q0,11 -11,6Z" fill="#fff" stroke="' + OUT + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<ellipse cx="0" cy="3" rx="6" ry="6.6" fill="' + iris + '"/><ellipse cx="0.6" cy="3.6" rx="2.6" ry="4.2" fill="#10102a"/><circle cx="-2" cy="1" r="2" fill="#fff"/>' +
      '<path d="M-12,0 Q0,-11 13,-2" stroke="' + OUT + '" stroke-width="4.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + (dir === 1 ? '-12,0 L-17,-4' : '13,-2 L18,-6') + '" stroke="' + OUT + '" stroke-width="3.4" stroke-linecap="round"/></g>';
  }
  function shade(hex, amt) {
    var h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function f(c) { return Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt))); }
    return '#' + [f(r), f(g), f(b)].map(function (c) { return ('0' + c.toString(16)).slice(-2); }).join('');
  }

  var api = { hero: hero, aura: aura, rival: rival };
  root.PLArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
