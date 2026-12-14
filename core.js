/* Power Level - core game logic (no DOM). Works in browser (window.PL) and Node (module.exports). */
(function (root) {
  'use strict';

  var SAVE_KEY = 'powerlevel.save.v1';
  var DEFAULT_NAME = 'Ren';
  var NAME_MAX = 14;
  var OFFLINE_CAP_SEC = 8 * 3600;
  var OFFLINE_RATE = 0.5;
  var OFFLINE_MIN_SEC = 60;
  var CRIT_CHANCE = 0.08;
  var CRIT_MULT = 5;
  var FIGHT_COOLDOWN_SEC = 5;
  var WIN_FAME = 0.15; // +15% income per rival beaten this arc

  /* ---------- Upgrades ---------- */
  // kind: 'idle' adds power/sec, 'tap' adds power per tap, 'mentor' multiplies idle
  var UPGRADES = [
    { id: 'pushups', name: 'Push-ups on rubble', icon: '\u{1FAA8}', stat: 'str', kind: 'idle', cost: 15,   growth: 1.15, base: 0.7,  unit: 'STR/sec' },
    { id: 'boxing',  name: 'Punch the brick wall', icon: '\u{1F44A}', stat: 'str', kind: 'tap',  cost: 60,   growth: 1.17, base: 1.5,  unit: 'per tap' },
    { id: 'sprints', name: 'Rooftop sprints',     icon: '\u{1F3C3}', stat: 'spd', kind: 'idle', cost: 140,  growth: 1.15, base: 6,    unit: 'SPD/sec' },
    { id: 'breath',  name: 'Breath of the gutter', icon: '\u{1F9D8}', stat: 'spi', kind: 'idle', cost: 1300, growth: 1.15, base: 50,   unit: 'SPI/sec' },
    { id: 'jiro',    name: 'Old Master Jiro',      icon: '\u{1F474}', stat: 'spi', kind: 'mentor', cost: 6000, growth: 1.9, base: 0.25, unit: 'x idle' }
  ];
  var MILESTONES = [10, 25, 50, 100, 150, 200, 300];
  var TAP_FROM_IDLE = 0.03;

  /* ---------- Story + rivals ---------- */
  // Text may use {name}. Art config is consumed by art.js.
  var ARCS = {
    1: {
      title: 'The Alley Kid', cup: 'East Block Cup', gate: 5e7,
      chapter: {
        kicker: 'Arc 1 \u00B7 Chapter 1',
        text: '{name} had nothing. No sponsors, no trainer, just a cracked rooftop and a dream the whole East Block laughed at. Then the poster went up: the East Block Cup, open to anyone brave enough to enter.'
      },
      rivals: [
        { id: 'brick', round: 'Round of 16', name: 'Brick', title: 'The Block Bully', power: 1400,
          quote: 'You? In my cup? Cute. I\u2019ll turn you into a speed bump.',
          beat: { kicker: 'Round of 16 \u00B7 Won', text: 'Brick hit the pavement and the whole alley went silent. {name} stood there shaking, knuckles split. "Did I... just win?" Somewhere above, a rooftop door creaked: an old man was watching.' },
          art: { skin: '#e9b48a', hair: '#7a1d12', hairStyle: 'mohawk', suit: '#b3321f', trim: '#ffd27a', build: 'big', acc: 'scar', eye: '#ff7a3b' } },
        { id: 'mika', round: 'Quarterfinal', name: 'Mika', title: 'Lightning Mika', power: 100000,
          quote: 'Blink and you\u2019ll miss me. Actually, you already did.',
          beat: { kicker: 'Quarterfinal \u00B7 Won', text: 'Mika was fast, but {name} had been dodging landlords and stray dogs for years. A clean hook ended it. "Not bad, Alley Kid," she grinned, helping {name} up. "Kaito\u2019s going to eat you alive, though."' },
          art: { skin: '#f6cfae', hair: '#14c7a5', hairStyle: 'twin', suit: '#1b6f8a', trim: '#7ef9ff', build: 'slim', acc: 'goggles', eye: '#2ff3ff' } },
        { id: 'kaito', round: 'Semifinal', name: 'Kaito Ren', title: 'The Silver Heir', power: 4000000,
          quote: 'Kids from the gutter don\u2019t belong on my stage. Go home.',
          beat: { kicker: 'Semifinal \u00B7 Won', text: 'The crowd gasped as Kaito, the Silver Heir, hit one knee. "Impossible," he whispered, "I train with the best in the city." {name} wiped blood from a lip. "I trained with the roof."' },
          art: { skin: '#f3d2b3', hair: '#e8eeff', hairStyle: 'slick', suit: '#f4f6ff', trim: '#8fa8ff', build: 'normal', acc: 'cape', eye: '#8fb4ff' } },
        { id: 'daichi', round: 'FINAL', name: 'Daichi', title: 'The Iron Champion', power: 40000000,
          quote: 'Three years undefeated. You\u2019re just the next name on my wall.',
          beat: { kicker: 'Final \u00B7 CHAMPION', text: 'Daichi, the undefeated Iron Champion, fell. The stadium exploded. {name} raised a trembling fist toward the rooftops where it all began. East Block Cup champion: a name no one in the slums ever expected.' },
          art: { skin: '#d9a07a', hair: '#1a1a24', hairStyle: 'topknot', suit: '#2a2a3d', trim: '#ffe45c', build: 'big', acc: 'belt', eye: '#ffe45c' } }
      ]
    },
    2: {
      title: 'The Rising Flame', cup: 'City Qualifiers', gate: 6e8,
      chapter: {
        kicker: 'Arc 2 \u00B7 Chapter 1',
        text: 'Rain hissed on the tin roofs. For the first time, the rich kids in the stands were chanting {name}\u2019s name. Then a letter arrived: the City Qualifiers, with the Elite Academy waiting at the end. {name} clenched bandaged fists. This was only the start of a new arc.'
      },
      rivals: [
        { id: 'sora', round: 'Round of 16', name: 'Sora', title: 'The Wind Dancer', power: 6e6,
          quote: 'East Block champion? I\u2019ve danced around bigger names.',
          beat: { kicker: 'Qualifiers \u00B7 Round of 16', text: 'Sora\u2019s every step was a ribbon of wind, but {name}\u2019s Spirit burned brighter. The Wind Dancer hit the mat. "Okay," he laughed. "You\u2019re the real thing."' },
          art: { skin: '#f1c39a', hair: '#7a5cff', hairStyle: 'twin', suit: '#4d2fb3', trim: '#d58bff', build: 'slim', acc: 'goggles', eye: '#d58bff' } },
        { id: 'vex', round: 'Quarterfinal', name: 'Vex', title: 'The Iron Fang', power: 8e7,
          quote: 'Pain is just a number. I\u2019ll make yours bigger.',
          beat: { kicker: 'Qualifiers \u00B7 Quarterfinal', text: 'Vex swung like a wrecking ball, and {name} took it, and kept standing. "Why won\u2019t you fall?" "Because I have nowhere else to fall to," {name} said. The Iron Fang had no answer.' },
          art: { skin: '#c98a62', hair: '#2b2b2b', hairStyle: 'mohawk', suit: '#444b5e', trim: '#ff5a5a', build: 'big', acc: 'scar', eye: '#ff5a5a' } },
        { id: 'kaito2', round: 'Semifinal', name: 'Kaito Ren', title: 'The Silver Heir (Rematch)', power: 1.6e8,
          quote: 'I\u2019ve been training every night since you embarrassed me. Not again.',
          beat: { kicker: 'Qualifiers \u00B7 Semifinal', text: 'Kaito smiled for the first time. "You made me bleed once. Now you\u2019ve made me better." He offered his hand. {name} took it. Rivals, not enemies. But the Academy\u2019s doors were still closed.' },
          art: { skin: '#f3d2b3', hair: '#e8eeff', hairStyle: 'slick', suit: '#dfe6ff', trim: '#ffe45c', build: 'normal', acc: 'cape', eye: '#8fb4ff' } },
        { id: 'oracle', round: 'FINAL', name: 'The Oracle', title: 'Academy Gatekeeper', power: 3.5e8,
          quote: 'I have seen every move you will ever make. Begin.',
          beat: { kicker: 'Qualifiers \u00B7 CHAMPION', text: 'The Oracle\u2019s blindfold slipped. "I... did not see that." {name} stood alone in the roaring arena as the Elite Academy\u2019s gates ground open. To be continued in Arc 3.' },
          art: { skin: '#e3c4a8', hair: '#c9f0ff', hairStyle: 'topknot', suit: '#1a2b4a', trim: '#7ef9ff', build: 'normal', acc: 'blindfold', eye: '#7ef9ff' } }
      ]
    }
  };
  var BEYOND_SCALE = 4; // per extra arc beyond 2

  function arcInfo(arc) {
    if (ARCS[arc]) return { n: arc, title: ARCS[arc].title, cup: ARCS[arc].cup, gate: ARCS[arc].gate, chapter: ARCS[arc].chapter, rivals: ARCS[arc].rivals };
    var k = arc - 2, s = Math.pow(BEYOND_SCALE, k), base = ARCS[2];
    return {
      n: arc, title: 'Beyond the Flame ' + arc, cup: 'Academy Gauntlet ' + (arc - 2), gate: base.gate * s,
      chapter: { kicker: 'Arc ' + arc, text: 'The Academy\u2019s gates open wider each time. Stronger rivals wait inside, and {name} wouldn\u2019t have it any other way. (Prototype: the story ends here, but the fights keep scaling.)' },
      rivals: base.rivals.map(function (r) { return Object.assign({}, r, { power: r.power * s, id: r.id + '_' + arc }); })
    };
  }

  /* ---------- Formatting ---------- */
  function sig3(x) { // 3 significant digits string
    if (x >= 100) return String(Math.round(x));
    if (x >= 10) return (Math.round(x * 10) / 10).toString();
    return (Math.round(x * 100) / 100).toString();
  }
  function fmt(n) {
    if (!isFinite(n)) return '\u221E';
    if (n < 0) return '-' + fmt(-n);
    if (n < 1000) return n < 10 ? (Math.floor(n * 10) / 10).toString() : String(Math.floor(n));
    var units = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
    if (n >= 1e12) {
      var e = Math.floor(Math.log10(n)), m = n / Math.pow(10, e);
      if (m >= 9.995) { m = 1; e += 1; }
      return (Math.round(m * 100) / 100).toString() + 'e' + e;
    }
    for (var i = 0; i < units.length; i++) {
      if (n >= units[i][0]) {
        var v = n / units[i][0];
        if (v >= 999.5) return fmt(i > 0 ? units[i - 1][0] : 1e12); // rollover
        return sig3(v).replace(/\.0+$/, '') + units[i][1];
      }
    }
    return String(n);
  }
  function fmtMult(m) { return '\u00D7' + (Math.round(m * 100) / 100).toString(); }
  function fmtDuration(sec) {
    sec = Math.floor(sec);
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h > 0) return h + 'h ' + m + 'm';
    if (m > 0) return m + 'm ' + s + 's';
    return s + 's';
  }

  /* ---------- Name ---------- */
  function cleanName(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim();
    var chars = Array.from(s);
    if (chars.length > NAME_MAX) s = chars.slice(0, NAME_MAX).join('').trim();
    return s.length ? s : DEFAULT_NAME;
  }
  function fillName(text, name) { return String(text).split('{name}').join(name); }

  /* ---------- State ---------- */
  function newState(name, now) {
    return {
      v: 1, name: cleanName(name), introDone: false, arc: 1, rebirths: 0, mult: 1,
      power: 0, tp: 0, stats: { str: 0, spd: 0, spi: 0 },
      up: { pushups: 0, boxing: 0, sprints: 0, breath: 0, jiro: 0 },
      rivalIdx: 0, loseStreak: 0, story: ['intro'], taps: 0, bestPower: 0,
      buyMode: '1', pending: null, created: now || Date.now(), lastSeen: now || Date.now(), playSec: 0
    };
  }
  function upDef(id) { for (var i = 0; i < UPGRADES.length; i++) if (UPGRADES[i].id === id) return UPGRADES[i]; return null; }
  function milestoneMult(level) { var m = 1; for (var i = 0; i < MILESTONES.length; i++) if (level >= MILESTONES[i]) m *= 2; return m; }

  function fameMult(s) { return 1 + WIN_FAME * s.rivalIdx; }
  function globalMult(s) { return s.mult * fameMult(s); }
  function mentorMult(s) { var d = upDef('jiro'); return 1 + d.base * s.up.jiro; }
  function upProdBase(s, id) { // per-second (before global mult), for idle ups
    var d = upDef(id); if (d.kind !== 'idle') return 0;
    var L = s.up[id]; return d.base * L * milestoneMult(L);
  }
  function idleBase(s) { return (upProdBase(s, 'pushups') + upProdBase(s, 'sprints') + upProdBase(s, 'breath')) * mentorMult(s); }
  function prodPerSec(s) { return idleBase(s) * globalMult(s); }
  function tapValue(s) {
    var L = s.up.boxing, d = upDef('boxing');
    var base = 1 + d.base * L * milestoneMult(L) + TAP_FROM_IDLE * idleBase(s);
    return base * globalMult(s);
  }
  function upgradeUnitCost(s, id) { var d = upDef(id); return d.cost * Math.pow(d.growth, s.up[id]); }
  function costForN(s, id, n) { var d = upDef(id), g = d.growth; return upgradeUnitCost(s, id) * (Math.pow(g, n) - 1) / (g - 1); }
  function maxAffordable(s, id) {
    var d = upDef(id), g = d.growth, unit = upgradeUnitCost(s, id);
    if (s.tp < unit) return 0;
    var n = Math.floor(Math.log(s.tp * (g - 1) / unit + 1) / Math.log(g));
    while (n > 0 && costForN(s, id, n) > s.tp) n--;
    return Math.max(0, n);
  }
  function buy(s, id, mode) {
    mode = mode || s.buyMode || '1';
    var n = mode === 'max' ? maxAffordable(s, id) : parseInt(mode, 10);
    if (mode !== 'max' && costForN(s, id, n) > s.tp) n = 0;
    if (mode === '10' && n === 0) { n = 0; }
    if (n <= 0) return 0;
    s.tp -= costForN(s, id, n); s.up[id] += n; return n;
  }
  function buyPlan(s, id, mode) { // what a purchase would be, for button labels
    mode = mode || s.buyMode || '1';
    var n = mode === 'max' ? Math.max(1, maxAffordable(s, id)) : parseInt(mode, 10);
    return { n: n, cost: costForN(s, id, n), affordable: s.tp >= costForN(s, id, n) };
  }

  function addPower(s, amt) { s.power += amt; s.tp += amt; if (s.power > s.bestPower) s.bestPower = s.power; }
  function tick(s, dt) {
    if (dt <= 0) return 0;
    var g = globalMult(s), men = mentorMult(s), total = 0, parts = { str: 0, spd: 0, spi: 0 };
    ['pushups', 'sprints', 'breath'].forEach(function (id) {
      var v = upProdBase(s, id) * men * g * dt; parts[upDef(id).stat] += v; total += v;
    });
    if (total > 0) { addPower(s, total); s.stats.str += parts.str; s.stats.spd += parts.spd; s.stats.spi += parts.spi; }
    s.playSec += dt;
    return total;
  }
  function tap(s, rnd) {
    var v = tapValue(s), crit = (rnd == null ? Math.random() : rnd) < CRIT_CHANCE;
    if (crit) v *= CRIT_MULT;
    addPower(s, v); s.stats.str += v * 0.5; s.stats.spd += v * 0.5; s.taps++;
    return { gain: v, crit: crit };
  }

  /* ---------- Offline ---------- */
  function offlineGain(s, awaySec) {
    var sec = Math.min(Math.max(0, awaySec), OFFLINE_CAP_SEC);
    return { sec: sec, capped: awaySec > OFFLINE_CAP_SEC, gain: prodPerSec(s) * sec * OFFLINE_RATE };
  }
  function applyOffline(s, gain) {
    if (gain <= 0) return;
    var base = idleBase(s) || 1, parts = { str: upProdBase(s, 'pushups'), spd: upProdBase(s, 'sprints'), spi: upProdBase(s, 'breath') };
    var sum = parts.str + parts.spd + parts.spi || 1;
    addPower(s, gain);
    s.stats.str += gain * parts.str / sum; s.stats.spd += gain * parts.spd / sum; s.stats.spi += gain * parts.spi / sum;
  }

  /* ---------- Rivals / fights ---------- */
  function currentArc(s) { return arcInfo(s.arc); }
  function currentRival(s) { var a = currentArc(s); return a.rivals[s.rivalIdx] || null; }
  function cupDone(s) { return s.rivalIdx >= currentArc(s).rivals.length; }
  function winChance(s, rival) {
    if (!rival) return 0;
    var r = s.power / rival.power, k = 2.2;
    var base = Math.pow(r, k) / (1 + Math.pow(r, k));
    var pity = Math.min(0.24, 0.08 * s.loseStreak);
    return Math.max(0.02, Math.min(0.97, base + pity));
  }
  function fight(s, rnd) { // returns {win, chance, rival}
    var rival = currentRival(s); if (!rival) return null;
    var chance = winChance(s, rival), win = (rnd == null ? Math.random() : rnd) < chance;
    if (win) {
      s.rivalIdx++; s.loseStreak = 0;
      var id = 'beat:' + rival.id; if (s.story.indexOf(id) < 0) s.story.push(id);
    } else { s.loseStreak++; }
    return { win: win, chance: chance, rival: rival };
  }

  /* ---------- Rebirth ---------- */
  function canRebirth(s) { return cupDone(s) || s.power >= currentArc(s).gate; }
  function rebirthPreview(s) {
    var lp = Math.log10(Math.max(s.power, 10));
    var gain = Math.round((0.15 * lp + (cupDone(s) ? 0.5 : 0)) * 20) / 20;
    var next = arcInfo(s.arc + 1);
    return { gain: gain, newMult: Math.round((s.mult + gain) * 100) / 100, headStart: Math.round(25 * (s.mult + gain) * Math.pow(10, Math.max(0, lp - 3) * 0.5)), next: next };
  }
  function rebirth(s) {
    var p = rebirthPreview(s);
    s.mult = p.newMult; s.arc++; s.rebirths++; s.rivalIdx = 0; s.loseStreak = 0;
    s.power = 0; s.tp = p.headStart; s.stats = { str: 0, spd: 0, spi: 0 };
    s.up = { pushups: 0, boxing: 0, sprints: 0, breath: 0, jiro: 0 };
    var cid = 'arc:' + s.arc; if (s.story.indexOf(cid) < 0) s.story.push(cid);
    return p;
  }

  /* ---------- Story lookup ---------- */
  var INTRO_PAGES = [
    '{name} was born in the East Block, where the streetlights stay broken and dreams get repossessed.',
    'But every night, from a cracked rooftop, {name} watched the city\u2019s stadium glow on the horizon, and trained until the sun came up.',
    'This year, the East Block Cup is open to anyone. {name} has no power, no money, and nothing to lose. Time to train.'
  ];
  function storyEntry(id) {
    if (id === 'intro') return { kicker: 'Prologue', title: 'The Alley Kid', text: INTRO_PAGES.join(' ') };
    if (id.indexOf('beat:') === 0) {
      var rid = id.slice(5);
      for (var a = 1; a <= 2; a++) { var rs = ARCS[a].rivals; for (var i = 0; i < rs.length; i++) if (rs[i].id === rid) return { kicker: rs[i].beat.kicker, title: 'vs ' + rs[i].name, text: rs[i].beat.text }; }
      return null;
    }
    if (id.indexOf('arc:') === 0) {
      var n = parseInt(id.slice(4), 10), info = arcInfo(n);
      return { kicker: info.chapter.kicker, title: 'Arc ' + n + ': ' + info.title, text: info.chapter.text };
    }
    return null;
  }

  /* ---------- Save / load ---------- */
  function serialize(s) { return JSON.stringify(s); }
  function deserialize(str) {
    try {
      var o = JSON.parse(str); if (!o || o.v !== 1 || typeof o.power !== 'number') return null;
      var d = newState(o.name, o.created);
      Object.keys(d).forEach(function (k) { if (o[k] !== undefined) d[k] = o[k]; });
      d.name = cleanName(d.name);
      d.stats = Object.assign({ str: 0, spd: 0, spi: 0 }, o.stats || {});
      d.up = Object.assign({ pushups: 0, boxing: 0, sprints: 0, breath: 0, jiro: 0 }, o.up || {});
      ['power', 'tp', 'mult', 'arc'].forEach(function (k) { if (!isFinite(d[k])) d[k] = k === 'mult' || k === 'arc' ? 1 : 0; });
      if (!Array.isArray(d.story)) d.story = ['intro'];
      return d;
    } catch (e) { return null; }
  }

  var api = {
    SAVE_KEY: SAVE_KEY, DEFAULT_NAME: DEFAULT_NAME, NAME_MAX: NAME_MAX, OFFLINE_CAP_SEC: OFFLINE_CAP_SEC, OFFLINE_RATE: OFFLINE_RATE,
    OFFLINE_MIN_SEC: OFFLINE_MIN_SEC, CRIT_CHANCE: CRIT_CHANCE, CRIT_MULT: CRIT_MULT, FIGHT_COOLDOWN_SEC: FIGHT_COOLDOWN_SEC, WIN_FAME: WIN_FAME,
    UPGRADES: UPGRADES, MILESTONES: MILESTONES, ARCS: ARCS, INTRO_PAGES: INTRO_PAGES,
    arcInfo: arcInfo, fmt: fmt, fmtMult: fmtMult, fmtDuration: fmtDuration, cleanName: cleanName, fillName: fillName,
    newState: newState, upDef: upDef, milestoneMult: milestoneMult, globalMult: globalMult, prodPerSec: prodPerSec, tapValue: tapValue,
    upgradeUnitCost: upgradeUnitCost, costForN: costForN, maxAffordable: maxAffordable, buy: buy, buyPlan: buyPlan, tick: tick, tap: tap,
    offlineGain: offlineGain, applyOffline: applyOffline, currentArc: currentArc, currentRival: currentRival, cupDone: cupDone,
    winChance: winChance, fight: fight, canRebirth: canRebirth, rebirthPreview: rebirthPreview, rebirth: rebirth,
    upProdBase: upProdBase, idleBase: idleBase, storyEntry: storyEntry, serialize: serialize, deserialize: deserialize, mentorMult: mentorMult, fameMult: fameMult
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PL = api;
})(typeof window !== 'undefined' ? window : globalThis);
