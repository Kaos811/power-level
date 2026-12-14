/* Power Level - UI + game loop */
(function () {
  'use strict';
  var PL = window.PL, Art = window.PLArt;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = PL.fmt;

  var S = null, tab = 'train', disp = 0, lastWall = Date.now(), lastSave = 0, lastSlow = 0;
  var fightCdUntil = 0, fighting = false, wired = false, uidc = 0, punchSide = 0, saveBroken = false, tapsShown = 0;
  var uid = function () { return 'u' + (++uidc); };
  var nameU = function () { return S.name.toUpperCase(); };
  var txt = function (t) { return esc(PL.fillName(t, S.name)); };

  /* ---------- persistence ---------- */
  function load() {
    try { var raw = localStorage.getItem(PL.SAVE_KEY); if (raw) { var st = PL.deserialize(raw); if (st) return st; } } catch (e) {}
    return null;
  }
  function save() {
    if (!S || !S.introDone || window.__plNoSave) return;
    S.lastSeen = Date.now(); lastSave = performance.now();
    try { localStorage.setItem(PL.SAVE_KEY, PL.serialize(S)); }
    catch (e) { if (!saveBroken) { saveBroken = true; toast('Saving is unavailable in this browser mode'); } }
  }

  /* ---------- small helpers ---------- */
  var toastT = 0;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function modal(html, cls) {
    var root = $('#modal-root');
    root.innerHTML = '<div class="modal"><div class="panel ' + (cls || '') + '">' + html + '</div></div>';
    return root.firstChild;
  }
  function closeModal() { $('#modal-root').innerHTML = ''; }
  function tierOf(p) { var l = Math.log10(Math.max(p, 1)); return l < 3 ? 0 : l < 5.5 ? 1 : l < 7.5 ? 2 : l < 9.5 ? 3 : 4; }
  function auraScale(p) { return (0.72 + Math.min(0.7, Math.log10(Math.max(p, 1)) / 15)).toFixed(3); }
  function heroHTML() { var a = uid(), h = uid(); return { aura: Art.aura(a), hero: Art.hero(h) }; }

  /* ---------- intro scenes ---------- */
  function sceneHero(size) {
    var h = heroHTML();
    return '<div class="sh" style="' + (size ? 'width:' + size : '') + ';--aura-a:#2ff3ff;--aura-b:#8a4bff;--aura-c:#ff3bd4;--as:1"><div class="aura-wrap">' + h.aura + '</div><div class="hero-wrap">' + h.hero + '</div></div>';
  }
  function runIntro() {
    var root = $('#scene-root');
    root.innerHTML = '<div class="scene" id="sc1">' +
      '<div class="k">THE EAST BLOCK CUP</div><div class="big display">POWER<br>LEVEL</div>' + sceneHero() +
      '<div class="tag2">Train. Fight. Rise from the slums.</div><div class="grow"></div>' +
      '<button class="bigbtn gold" id="go1" style="width:100%;max-width:340px;flex:none">TAP TO START</button></div>';
    $('#go1').addEventListener('click', sceneName);
  }
  function sceneName() {
    var root = $('#scene-root');
    root.innerHTML = '<div class="scene" id="sc2">' +
      '<div class="k">WHO ARE YOU?</div><div class="big display" style="font-size:clamp(36px,6.5dvh,46px)">NAME YOUR<br>FIGHTER</div>' + sceneHero('min(46%,170px)') +
      '<label class="field"><span>Hero name</span><input id="nm" value="' + PL.DEFAULT_NAME + '" maxlength="40" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done"></label>' +
      '<div class="note" id="nm-prev"></div><div class="note">Ren is the default hero. Type any name you like. You can change it later in settings.</div>' +
      '<div class="grow"></div><button class="bigbtn gold" id="go2" style="width:100%;max-width:340px;flex:none;margin-top:14px">THAT\u2019S ME!</button></div>';
    var inp = $('#nm');
    bindPreview(inp, $('#nm-prev'));
    inp.addEventListener('focus', function () { setTimeout(function () { try { inp.select(); } catch (e) {} }, 30); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); $('#go2').click(); } });
    $('#go2').addEventListener('click', function () { S.name = PL.cleanName(inp.value); scenePages(0); });
  }
  function bindPreview(inp, el) {
    function upd() {
      var raw = inp.value.replace(/\s+/g, ' ').trim(), clean = PL.cleanName(inp.value);
      el.innerHTML = 'You\u2019ll be called <b style="color:#ffe45c">' + esc(clean) + '</b>' + (Array.from(raw).length > PL.NAME_MAX ? ' <span style="color:#ff8ae0">(max ' + PL.NAME_MAX + ' characters)</span>' : '');
    }
    inp.addEventListener('input', upd); upd();
  }
  function scenePages(i) {
    var root = $('#scene-root'), pages = PL.INTRO_PAGES, last = i === pages.length - 1;
    root.innerHTML = '<div class="scene" id="sc3">' +
      '<div class="k">PROLOGUE \u00B7 THE ALLEY KID</div><div class="big display" style="font-size:clamp(34px,6dvh,44px)">' + esc(S.name.toUpperCase()) + '</div>' + sceneHero('min(52%,200px)') +
      '<div class="pagetext" id="pg">' + txt(pages[i]) + '</div>' +
      '<div class="dots">' + pages.map(function (_, k) { return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="grow"></div>' +
      '<button class="bigbtn ' + (last ? 'gold' : '') + '" id="go3" style="width:100%;max-width:340px;flex:none;margin-top:14px">' + (last ? 'START TRAINING' : 'NEXT \u25B6') + '</button></div>';
    $('#go3').addEventListener('click', function () {
      if (!last) return scenePages(i + 1);
      S.introDone = true; save(); $('#scene-root').innerHTML = ''; startGame(false);
    });
  }

  /* ---------- main game UI ---------- */
  function buildStatic() {
    var h = heroHTML();
    $('#aura-wrap').innerHTML = h.aura; $('#hero-wrap').innerHTML = h.hero;
    $('#ups').innerHTML = PL.UPGRADES.map(function (u) {
      return '<div class="up" data-id="' + u.id + '"><div class="ico">' + u.icon + '</div><div class="t"><b>' + u.name + '<span class="lv"></span></b><small></small></div>' +
        '<button class="buy"><small>COST</small><b></b></button></div>';
    }).join('');
    if (wired) return; wired = true;
    var stage = $('#stage');
    stage.addEventListener('pointerdown', function (e) { e.preventDefault(); doTap(e.clientX, e.clientY); });
    $('#ups').addEventListener('click', function (e) {
      var b = e.target.closest('.buy'); if (!b) return;
      var id = b.parentNode.getAttribute('data-id'), n = PL.buy(S, id);
      if (n > 0) { b.animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], 140); save(); updateUps(); updateHud(); }
      else toast('Not enough training points \u2B50');
    });
    $('#modes').addEventListener('click', function (e) { var m = e.target.closest('button'); if (!m) return; S.buyMode = m.getAttribute('data-m'); save(); updateUps(); });
    $('#nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setTab(b.getAttribute('data-tab')); });
    $('#btn-settings').addEventListener('click', openSettings);
    $('#chip-mult').addEventListener('click', function () { toast('Rebirth ' + PL.fmtMult(S.mult) + ' \u00D7 Fame ' + PL.fmtMult(PL.fameMult(S)) + ' on all training'); });
    $('#away-claim').addEventListener('click', function () { claimAway(1); });
    $('#away-2x').addEventListener('click', function () { claimAway(2); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
    window.addEventListener('pagehide', save);
  }

  function startGame(fromLoad) {
    buildStatic();
    disp = S.power; lastWall = Date.now();
    if (fromLoad) checkOffline();
    if (S.pending) showAway();
    setTab('train'); updateHud(); updateUps();
    requestAnimationFrame(loop);
  }

  function setTab(t) {
    tab = t;
    ['train', 'rivals', 'story', 'arc'].forEach(function (k) { $('#v-' + k).classList.toggle('hidden', k !== t); });
    $$('#nav button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === t); });
    if (t === 'rivals') renderRivals(); else if (t === 'story') renderStory(); else if (t === 'arc') renderArc();
    var sc = $('#v-' + t); if (sc && t !== 'train') sc.scrollTop = 0;
  }

  /* ---------- tapping ---------- */
  function doTap(cx, cy) {
    var r = PL.tap(S), stage = $('#stage'), box = stage.getBoundingClientRect();
    var f = document.createElement('div');
    f.className = 'float' + (r.crit ? ' crit' : '');
    f.textContent = (r.crit ? 'CRIT! ' : '+') + fmt(r.gain);
    var x = (cx - box.left) + (Math.random() * 36 - 18), y = (cy - box.top) - 10;
    f.style.left = Math.max(30, Math.min(box.width - 30, x)) + 'px'; f.style.top = Math.max(24, y) + 'px';
    var fl = $('#floats'); if (fl.children.length > 14) fl.removeChild(fl.firstChild);
    fl.appendChild(f); f.addEventListener('animationend', function () { f.remove(); });
    var hw = $('#hero-wrap'); punchSide ^= 1;
    hw.classList.remove('pa', 'pb'); void hw.offsetWidth; hw.classList.add(punchSide ? 'pa' : 'pb');
    stage.classList.add('surge'); clearTimeout(doTap.t); doTap.t = setTimeout(function () { stage.classList.remove('surge'); }, 350);
    if (++tapsShown === 6) $('#taphint').classList.add('gone');
    var n = $('#pnum'); n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump');
  }

  /* ---------- HUD ---------- */
  function updateHud() {
    $('#mult-val').textContent = PL.fmtMult(Math.round(PL.globalMult(S) * 100) / 100);
    var a = PL.currentArc(S);
    $('#arclabel').textContent = 'Arc ' + a.n + ' \u00B7 ' + a.title;
    $('#r-sec').textContent = '\u26A1 ' + fmt(PL.prodPerSec(S)) + ' / sec';
    $('#r-tap').textContent = '\uD83D\uDC46 +' + fmt(PL.tapValue(S)) + ' / tap';
    $('#r-tp').textContent = '\u2B50 ' + fmt(S.tp) + ' TP';
    var st = S.stats, sum = st.str + st.spd + st.spi || 1;
    ['str', 'spd', 'spi'].forEach(function (k) { $('#st-' + k).textContent = fmt(st[k]); $('#sb-' + k).style.width = Math.round(st[k] / sum * 100) + '%'; });
    var stage = $('#stage'); stage.setAttribute('data-tier', tierOf(S.power)); stage.style.setProperty('--as', auraScale(S.power));
    $('#arc-dot').classList.toggle('hidden', !PL.canRebirth(S));
    $$('#modes button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === S.buyMode); });
  }
  function describe(u) {
    var L = S.up[u.id], gm = PL.globalMult(S), men = PL.mentorMult(S), ms = '';
    for (var i = 0; i < PL.MILESTONES.length; i++) if (PL.MILESTONES[i] > L) { ms = ' \u00B7 \u00D72 at Lv ' + PL.MILESTONES[i]; break; }
    if (u.kind === 'idle') return (L ? '+' + fmt(PL.upProdBase(S, u.id) * men * gm) + ' ' + u.unit : '+' + fmt(u.base * men * gm) + ' ' + u.unit + ' per level') + ms;
    if (u.kind === 'tap') return (L ? '+' + fmt(u.base * L * PL.milestoneMult(L) * gm) : '+' + fmt(u.base * gm)) + ' per tap' + (L ? '' : ' per level') + ms;
    return (L ? '\u00D7' + (1 + u.base * L).toFixed(2) + ' all idle training' : '+' + Math.round(u.base * 100) + '% idle training per level');
  }
  function updateUps() {
    $$('#ups .up').forEach(function (row) {
      var id = row.getAttribute('data-id'), u = PL.upDef(id), plan = PL.buyPlan(S, id);
      $('.lv', row).textContent = 'Lv ' + S.up[id];
      $('small', row.querySelector('.t')).textContent = describe(u);
      var b = $('.buy', row); b.classList.toggle('no', !plan.affordable);
      $('small', b).textContent = plan.n > 1 ? 'BUY \u00D7' + plan.n : 'COST';
      $('b', b).textContent = fmt(plan.cost);
    });
  }

  /* ---------- main loop ---------- */
  function loop(now) {
    var wall = Date.now(), dt = (wall - lastWall) / 1000; lastWall = wall;
    if (dt >= PL.OFFLINE_MIN_SEC) { addPending(dt); }
    else if (dt > 0) PL.tick(S, Math.min(dt, 60));
    var diff = S.power - disp;
    disp = Math.abs(diff) < Math.max(0.5, S.power * 0.002) ? S.power : disp + diff * Math.min(1, 0.25);
    var s = fmt(disp), pn = $('#pnum'); if (pn.textContent !== s) pn.textContent = s;
    if (now - lastSlow > 250) { lastSlow = now; slowUpdate(); }
    if (now - lastSave > 5000) save();
    requestAnimationFrame(loop);
  }
  function slowUpdate() {
    updateHud(); if (tab === 'train') updateUps();
    if (tab === 'rivals') updateRivalLive(); if (tab === 'arc') updateArcLive();
  }

  /* ---------- offline ---------- */
  function addPending(sec) {
    var og = PL.offlineGain(S, sec); if (og.gain <= 0) return;
    var p = S.pending || { gain: 0, sec: 0, capped: false };
    p.gain += og.gain; p.sec += og.sec; p.capped = p.capped || og.capped; S.pending = p;
    showAway(); save();
  }
  function checkOffline() {
    var away = (Date.now() - S.lastSeen) / 1000;
    if (away >= PL.OFFLINE_MIN_SEC) addPending(away);
  }
  function showAway() {
    var p = S.pending; if (!p) return;
    $('#away-text').innerHTML = PL.fmtDuration(p.sec) + (p.capped ? ' (8h cap)' : '') + ' away \u00B7 <em>+' + fmt(p.gain) + '</em> power';
    $('#away').classList.remove('hidden');
  }
  function claimAway(mult) {
    var p = S.pending; if (!p) return;
    PL.applyOffline(S, p.gain * mult); S.pending = null;
    $('#away').classList.add('hidden'); save(); updateHud(); updateUps();
    toast(mult === 2 ? 'Demo ad watched: doubled! +' + fmt(p.gain * 2) : 'Claimed +' + fmt(p.gain) + ' power');
  }

  /* ---------- rivals view ---------- */
  function shortRound(r) { return r.replace('Round of 16', 'R16').replace('Quarterfinal', 'QF').replace('Semifinal', 'SF'); }
  function renderRivals() {
    var a = PL.currentArc(S), rv = PL.currentRival(S), v = $('#v-rivals'), h = '';
    h += '<div class="cup"><div class="sub">Arc ' + a.n + ' \u00B7 ' + esc(a.title) + '</div><h1 class="h1 display">TOURNAMENT BRACKET</h1></div>';
    h += '<div class="bracket"><div class="bh"><span>' + esc(a.cup) + '</span><b>' + Math.min(S.rivalIdx, a.rivals.length) + ' / ' + a.rivals.length + ' wins</b></div><div class="ladder">';
    a.rivals.forEach(function (r, i) {
      var st = i < S.rivalIdx ? 'done' : i === S.rivalIdx ? 'next' : 'locked';
      if (i) h += '<div class="ln ' + (i <= S.rivalIdx ? 'on' : '') + '"></div>';
      h += '<div class="bn ' + st + '"><div class="c">' + esc(r.name.charAt(0)) + '</div><small>' + shortRound(r.round) + '</small></div>';
    });
    h += '</div></div>';
    if (rv) {
      h += '<div class="rival"><span class="tag">NEXT RIVAL \u00B7 ' + esc(rv.round.toUpperCase()) + '</span><div class="rname display">' + esc(rv.name.toUpperCase()) + '</div><div class="rtitle">\u201C' + esc(rv.title) + '\u201D</div>' +
        '<div class="rart">' + Art.rival(rv.art, uid()) + '</div><div class="quote">\u201C' + txt(rv.quote) + '\u201D</div>' +
        '<div class="vs"><div class="prow"><span class="who" style="color:#ffb36b">' + esc(nameU()) + '</span><div class="bar"><i id="rv-you" style="background:linear-gradient(90deg,#ff8a2b,#ffe45c)"></i><span id="rv-youn"></span></div></div>' +
        '<div class="prow"><span class="who" style="color:#ff8ae0">' + esc(rv.name.split(' ')[0].toUpperCase()) + '</span><div class="bar"><i id="rv-foe" style="background:linear-gradient(90deg,#8a4bff,#ff3bd4)"></i><span id="rv-foen"></span></div></div></div>' +
        '<div class="odds"><span id="rv-odds"></span><span class="w" id="rv-chance"></span></div>' +
        '<button class="fight" id="fight-btn">FIGHT!<small id="fight-sub"></small></button>' +
        '<div class="reward"><div class="rw"><small>Win reward</small><b>\uD83D\uDCD6 Story beat</b></div><div class="rw"><small>Bonus</small><b>\uD83D\uDD25 +' + Math.round(PL.WIN_FAME * 100) + '% income</b></div></div></div>';
    } else {
      h += '<div class="champ"><div style="font-size:46px">\uD83C\uDFC6</div><div class="h1 display" style="color:#ffe45c;text-shadow:0 0 14px #ff9d00">' + esc(a.cup.toUpperCase()) + ' CHAMPION!</div>' +
        '<p style="margin-top:6px;font-size:16px;color:#f6e9b8">' + esc(S.name) + ' beat every rival in the cup. Rebirth to start the next arc with a permanent multiplier.</p>' +
        '<button class="bigbtn gold" id="go-arc" style="width:100%;margin-top:12px">GO TO REBIRTH</button></div>';
    }
    v.innerHTML = h;
    var fb = $('#fight-btn'); if (fb) fb.addEventListener('click', startFight);
    var ga = $('#go-arc'); if (ga) ga.addEventListener('click', function () { setTab('arc'); });
    updateRivalLive();
  }
  function updateRivalLive() {
    var rv = PL.currentRival(S); if (!rv || !$('#rv-you')) return;
    var you = S.power, foe = rv.power, mx = Math.max(you, foe) * 1.08;
    $('#rv-you').style.width = Math.max(3, you / mx * 100) + '%'; $('#rv-foe').style.width = Math.max(3, foe / mx * 100) + '%';
    $('#rv-youn').textContent = fmt(you); $('#rv-foen').textContent = fmt(foe);
    var ratio = you / foe, rn = esc(rv.name.split(' ')[0]);
    $('#rv-odds').innerHTML = ratio >= 1 ? 'You\u2019re <b style="color:#7ef9ff">' + (ratio >= 3 ? fmt(ratio) + '\u00D7' : Math.round((ratio - 1) * 100) + '%') + ' stronger</b> than ' + rn
      : (1 / ratio >= 3 ? rn + ' is <b style="color:#ff8ae0">' + fmt(1 / ratio) + '\u00D7 yours</b>' : rn + '\u2019s power is <b style="color:#ff8ae0">' + Math.round((1 / ratio - 1) * 100) + '% higher</b>');
    var ch = PL.winChance(S, rv); $('#rv-chance').textContent = 'Win chance: ' + Math.round(ch * 100) + '%';
    var fb = $('#fight-btn'), left = Math.ceil((fightCdUntil - Date.now()) / 1000);
    fb.disabled = left > 0 || fighting;
    $('#fight-sub').textContent = left > 0 ? 'Catching your breath... ' + left + 's' : (ch < 0.4 ? 'Odds are rough. Train more to raise them' : ch < 0.65 ? 'Even match. Feeling lucky?' : 'Good odds. Go get \u2019em!');
  }

  /* ---------- fight overlay ---------- */
  function startFight() {
    if (fighting || Date.now() < fightCdUntil) return;
    var rv = PL.currentRival(S); if (!rv) return;
    fighting = true;
    var res = PL.fight(S); save();
    var h = uid(), a = uid(), ids = { r: uid() };
    var root = $('#modal-root');
    root.innerHTML = '<div class="fightov" id="fov">' +
      '<div class="f-top"><div class="hp"><span style="color:#ffb36b">' + esc(nameU()) + '</span><div class="bar2"><i id="hpl"></i></div></div><div class="f-vs">VS</div><div class="hp r"><span style="color:#ff8ae0">' + esc(rv.name.toUpperCase()) + '</span><div class="bar2"><i id="hpr"></i></div></div></div>' +
      '<div class="f-arena" id="farena"><div class="fc l" id="fcl" style="--aura-a:#2ff3ff;--aura-b:#8a4bff;--aura-c:#ff3bd4;--as:1"><div class="aura-wrap">' + Art.aura(a) + '</div>' + Art.hero(h) + '</div>' +
      '<div class="fc r" id="fcr">' + Art.rival(rv.art, ids.r) + '</div><div class="clash" id="clash">POW!</div></div>' +
      '<div class="f-result hidden" id="fres"></div><div class="f-flash" id="fflash"></div></div>';
    var T = function (ms, fn) { setTimeout(fn, ms); }, hpl = $('#hpl'), hpr = $('#hpr'), cl = $('#clash'), fcl = $('#fcl'), fcr = $('#fcr');
    var foeHp = res.win ? [100, 66, 32, 0] : [100, 90, 76, 62], myHp = res.win ? [100, 88, 76, 60 + Math.round(Math.random() * 12)] : [100, 62, 30, 0];
    var words = ['POW!', 'BAM!', res.win ? 'K.O.!' : 'OUCH!'];
    function clash(i) {
      cl.textContent = words[i]; cl.classList.remove('pop'); void cl.offsetWidth; cl.classList.add('pop');
      fcr.classList.remove('hit'); fcl.classList.remove('hit'); void fcr.offsetWidth; (i % 2 === 0 ? fcr : fcl).classList.add('hit');
      hpl.style.width = myHp[i + 1] + '%'; hpr.style.width = foeHp[i + 1] + '%';
      var fl = $('#fflash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
      $('#farena').classList.remove('shake'); void $('#farena').offsetWidth; $('#farena').classList.add('shake');
    }
    T(500, function () { fcl.classList.add('rush'); fcr.classList.add('rush'); });
    T(900, function () { clash(0); }); T(1450, function () { clash(1); }); T(2000, function () { clash(2); });
    T(2150, function () { (res.win ? fcr : fcl).classList.add('ko'); fcl.classList.remove('rush'); fcr.classList.remove('rush'); });
    T(2700, function () {
      var r = $('#fres'); if (!r) return;
      var pct = Math.round(res.chance * 100);
      r.className = 'f-result ' + (res.win ? 'win' : 'lose');
      r.innerHTML = '<h2 class="display">' + (res.win ? 'VICTORY!' : 'DEFEAT') + '</h2><p>' + (res.win ? esc(S.name) + ' beat ' + esc(rv.name) + '! (' + pct + '% chance)' : 'Odds were ' + pct + '%. Train more and try again. Each loss gives a small luck bonus.') + '</p>' +
        '<div class="row"><button class="bigbtn ' + (res.win ? 'gold' : '') + '" id="fres-ok">' + (res.win ? 'CONTINUE' : 'BACK TO TRAINING') + '</button></div>';
      $('#fres-ok').addEventListener('click', function () { endFight(res); });
    });
  }
  function endFight(res) {
    fighting = false; closeModal();
    if (!res.win) { fightCdUntil = Date.now() + PL.FIGHT_COOLDOWN_SEC * 1000; renderRivals(); return; }
    var e = PL.storyEntry('beat:' + res.rival.id);
    showStory(e, S.rivalIdx >= PL.currentArc(S).rivals.length ? 'CHAMPION! \u25B6' : 'CONTINUE \u25B6', function () {
      renderRivals(); updateHud(); updateUps();
      if (PL.cupDone(S)) toast('\uD83C\uDFC6 Cup cleared! Rebirth is ready on the Arc tab');
    });
  }
  function showStory(e, btn, cb) {
    modal('<div class="sub" style="text-align:center">' + esc('Story') + '</div><div class="story"><span class="kick">' + esc(e.kicker) + '</span><h4>' + esc(e.title || '') + '</h4><p>' + txt(e.text) + '</p><div class="sig">\u2014 to be continued \u2014</div></div>' +
      '<div class="row"><button class="bigbtn gold" id="story-ok">' + btn + '</button></div>');
    $('#story-ok').addEventListener('click', function () { closeModal(); if (cb) cb(); });
  }

  /* ---------- story tab ---------- */
  function renderStory() {
    var h = '<div class="cup"><div class="sub">' + esc(S.name) + '\u2019s journey</div><h1 class="h1 display">STORY LOG</h1></div><div class="slist">';
    S.story.slice().reverse().forEach(function (id) {
      var e = PL.storyEntry(id); if (!e) return;
      h += '<div class="story"><span class="kick">' + esc(e.kicker) + '</span><h4>' + esc(e.title || '') + '</h4><p>' + txt(e.text) + '</p></div>';
    });
    $('#v-story').innerHTML = h + '</div>';
  }

  /* ---------- arc / rebirth ---------- */
  function renderArc() {
    var a = PL.currentArc(S), p = PL.rebirthPreview(S), nx = p.next, hh = heroHTML(), v = $('#v-arc');
    v.innerHTML = '<div class="chap"><div class="k">REBIRTH \u00B7 BEGIN A NEW ARC</div><h1 class="display">ARC ' + nx.n + '<br>' + esc(nx.title.toUpperCase()) + '</h1></div>' +
      '<div class="arc-hero" style="--aura-a:#ffd23f;--aura-b:#ff3bd4;--aura-c:#7a2bff;--as:1"><div class="aura-wrap">' + hh.aura + '</div><div class="hero-wrap">' + hh.hero + '</div></div>' +
      '<div class="mult"><div class="gainpill" id="arc-gain"></div>' +
        '<div class="mc"><small>Current</small><b>' + PL.fmtMult(S.mult) + '</b></div><div class="ar">\u25B6</div>' +
        '<div class="mc new"><small>New total</small><b id="arc-new"></b></div><div class="ar">\u25B6</div>' +
        '<div class="mc hs"><small>Head start</small><b id="arc-head"></b></div></div>' +
      '<div class="story"><span class="kick">' + esc(nx.chapter.kicker) + '</span><p>' + txt(nx.chapter.text) + '</p></div>' +
      '<div class="gate" id="arc-gate"></div>' +
      '<button class="reb" id="reb-btn">\uD83C\uDF00 REBIRTH &amp; START ARC ' + nx.n + '<small>Keeps multiplier &amp; story \u00B7 resets power, training &amp; bracket</small></button>';
    $('#reb-btn').addEventListener('click', confirmRebirth);
    updateArcLive();
  }
  function updateArcLive() {
    if (!$('#arc-new')) return;
    var a = PL.currentArc(S), p = PL.rebirthPreview(S), can = PL.canRebirth(S);
    $('#arc-gain').textContent = 'REBIRTH BONUS +' + (Math.round(p.gain * 100) / 100);
    $('#arc-new').textContent = PL.fmtMult(p.newMult);
    $('#arc-head').textContent = '+' + fmt(p.headStart) + ' TP';
    var prog = Math.max(S.rivalIdx / a.rivals.length, Math.min(1, S.power / a.gate));
    $('#arc-gate').innerHTML = can ? '\u2705 <b>Rebirth unlocked!</b> ' + (PL.cupDone(S) ? 'You won the ' + esc(a.cup) + '.' : 'You reached ' + fmt(a.gate) + ' power.') + ' Rebirthing now: higher power means a bigger bonus.'
      : '\uD83D\uDD12 Win the <b>' + esc(a.cup) + '</b> (' + S.rivalIdx + '/' + a.rivals.length + ') or reach <b>' + fmt(a.gate) + '</b> power (' + fmt(S.power) + ')<div class="pb"><i style="width:' + Math.round(prog * 100) + '%"></i></div>';
    $('#reb-btn').disabled = !can;
  }
  function confirmRebirth() {
    if (!PL.canRebirth(S)) return;
    var p = PL.rebirthPreview(S);
    modal('<h2 class="display">REBIRTH?</h2><p>This resets your power, training upgrades and the bracket. You keep your story and gain <b style="color:#ffe45c">+' + (Math.round(p.gain * 100) / 100) + '</b> permanent multiplier (' + PL.fmtMult(S.mult) + ' \u2192 ' + PL.fmtMult(p.newMult) + ').</p>' +
      '<div class="row"><button class="bigbtn ghost" id="rb-no">NOT YET</button><button class="bigbtn gold" id="rb-yes">REBIRTH</button></div>');
    $('#rb-no').addEventListener('click', closeModal);
    $('#rb-yes').addEventListener('click', function () {
      closeModal(); PL.rebirth(S); fightCdUntil = 0; disp = 0; save();
      setTab('train'); updateHud(); updateUps();
      showStory(PL.storyEntry('arc:' + S.arc), 'BEGIN ARC ' + S.arc + ' \u25B6', function () { toast('Arc ' + S.arc + ' begins. ' + PL.fmtMult(S.mult) + ' multiplier active!'); });
    });
  }

  /* ---------- settings ---------- */
  function openSettings() {
    modal('<h2 class="display">SETTINGS</h2>' +
      '<label class="field"><span>Hero name</span><input id="set-name" value="' + esc(S.name) + '" maxlength="40" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done"></label><div class="note" id="set-prev" style="text-align:center;margin-top:6px"></div>' +
      '<div class="row"><button class="bigbtn" id="set-save">SAVE NAME</button></div>' +
      '<p style="font-size:13.5px;margin-top:12px">Autosaves every 5 seconds to this browser. Playing ' + PL.fmtDuration(S.playSec) + ' \u00B7 ' + S.taps + ' taps \u00B7 Arc ' + S.arc + '</p>' +
      '<div class="row"><button class="bigbtn red" id="set-reset">RESET ALL PROGRESS</button></div>' +
      '<div class="row"><button class="bigbtn ghost" id="set-close">CLOSE</button></div>');
    var inp = $('#set-name'); bindPreview(inp, $('#set-prev'));
    $('#set-save').addEventListener('click', function () {
      S.name = PL.cleanName(inp.value); inp.value = S.name; inp.dispatchEvent(new Event('input')); save(); toast('Name saved: ' + S.name);
      if (tab === 'rivals') renderRivals(); else if (tab === 'story') renderStory(); else if (tab === 'arc') renderArc();
    });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#set-save').click(); inp.blur(); } });
    $('#set-close').addEventListener('click', closeModal);
    var rs = $('#set-reset'), armed = 0;
    rs.addEventListener('click', function () {
      if (!armed) { armed = 1; rs.textContent = 'TAP AGAIN TO ERASE EVERYTHING'; setTimeout(function () { armed = 0; rs.textContent = 'RESET ALL PROGRESS'; }, 4000); return; }
      try { localStorage.removeItem(PL.SAVE_KEY); } catch (e) {}
      window.__plNoSave = true; location.reload();
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    S = load();
    if (!S) { S = PL.newState(PL.DEFAULT_NAME); runIntro(); }
    else if (!S.introDone) { runIntro(); }
    else startGame(true);
    window.PLGame = { get state() { return S; }, save: save, setTab: setTab, refresh: function () { updateHud(); updateUps(); } };
  }
  window.addEventListener('beforeunload', function () { if (!window.__plNoSave) save(); });
  boot();
})();
