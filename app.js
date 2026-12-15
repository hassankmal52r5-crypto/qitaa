/* Qitaa — Semester 1 study app. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var D = window.QITAA;
  if (!D) { document.getElementById('view').innerHTML = '<p class="empty">Content failed to load.</p>'; return; }
  var SUBJECTS = D.subjects || [];
  var QUIZ = D.quiz || {};
  SUBJECTS.forEach(function (s) { if (s && s.quiz) for (var k in s.quiz) QUIZ[k] = s.quiz[k]; });
  var STORE = 'qitaa.v1';

  /* ---------------- state ---------------- */
  var S = { known: {}, ar: {}, notes: {}, quiz: {}, pomo: null, noteLec: null };
  try {
    var raw = localStorage.getItem(STORE);
    if (raw) { var p = JSON.parse(raw); for (var k in p) if (p[k] !== undefined) S[k] = p[k]; }
  } catch (e) {}
  var saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }, 60);
  }
  function saveNow() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }

  /* ---------------- index ---------------- */
  var ALL = [];
  var LECS = [];
  SUBJECTS.forEach(function (sub) {
    sub.lectures.forEach(function (lec) {
      lec.sub = sub;
      LECS.push(lec);
      lec.cards.forEach(function (c, ci) {
        ALL.push({ id: lec.id + '-' + c.n, lec: lec.id, ci: ci, c: c, lecObj: lec });
      });
    });
  });
  /* one-time migration: old per-term cards (L1-2-3) -> slide cards (L1-7) */
  var OLDMAP = {"L1-0-0":"L1-1","L1-0-1":"L1-5","L1-0-2":"L1-5","L1-0-4":"L1-6","L1-1-0":"L1-7","L1-1-1":"L1-7","L1-1-2":"L1-7","L1-2-2":"L1-10","L1-3-0":"L1-11","L1-3-1":"L1-11","L1-3-2":"L1-11","L1-3-3":"L1-11","L1-4-1":"L1-10","L1-4-2":"L1-9","L1-4-3":"L1-5","L1-4-4":"L1-11","L1-4-5":"L1-9","L1-4-6":"L1-13","L1-4-7":"L1-6","L1-4-8":"L1-14","L1-4-9":"L1-9","L1-4-10":"L1-15","L1-4-12":"L1-4","L1-5-0":"L1-12","L1-5-1":"L1-12","L1-6-0":"L1-13","L1-6-1":"L1-13","L1-6-2":"L1-5","L1-6-3":"L1-13","L1-7-0":"L1-14","L1-7-1":"L1-14","L1-8-0":"L1-18","L1-8-1":"L1-18","L1-8-2":"L1-18","L1-8-3":"L1-18","L1-8-4":"L1-18","L1-8-5":"L1-18","L1-9-0":"L1-19","L1-9-1":"L1-20","L1-10-1":"L1-23","L1-12-0":"L1-31","L1-12-2":"L1-31","L1-16-2":"L1-1","L2-0-0":"L2-1","L2-0-1":"L2-2","L2-0-2":"L2-2","L2-0-3":"L2-2","L2-1-3":"L2-6","L2-1-4":"L2-6","L2-2-0":"L2-7","L2-2-2":"L2-2","L2-2-3":"L2-2","L2-3-0":"L2-7","L2-3-1":"L2-7","L2-3-3":"L2-11","L2-3-4":"L2-11","L2-3-5":"L2-11","L2-3-6":"L2-12","L2-5-4":"L2-11","L2-6-2":"L2-18","L2-6-3":"L2-18","L2-6-4":"L2-18","L2-6-5":"L2-18","L2-6-6":"L2-18","L2-6-7":"L2-18","L2-6-8":"L2-18","L2-6-9":"L2-18","L2-6-10":"L2-18","L2-7-0":"L2-19","L2-7-1":"L2-19","L2-7-3":"L2-20","L2-7-4":"L2-20","L2-7-5":"L2-22","L2-7-6":"L2-22","L2-7-7":"L2-23","L2-7-8":"L2-23","L2-8-0":"L2-24","L2-8-2":"L2-26","L2-8-3":"L2-26","L2-8-4":"L2-26","L2-8-5":"L2-26","L2-9-0":"L2-28","L2-9-2":"L2-30","L2-10-0":"L2-37","L2-10-1":"L2-37","L2-10-2":"L2-37","L2-10-3":"L2-37","L2-10-6":"L2-33","L2-11-0":"L2-46","L3-0-0":"L3-3","L3-0-1":"L3-3","L3-0-2":"L3-3","L3-0-3":"L3-4","L3-0-5":"L3-5","L3-1-0":"L3-6","L3-1-1":"L3-6","L3-1-2":"L3-6","L3-1-3":"L3-2","L3-1-6":"L3-8","L3-2-0":"L3-4","L3-2-4":"L3-12","L3-3-1":"L3-13","L3-3-2":"L3-14","L3-3-3":"L3-14","L3-3-4":"L3-14","L3-3-7":"L3-15","L3-3-9":"L3-17","L3-4-0":"L3-19","L3-4-1":"L3-19","L3-4-2":"L3-19","L3-4-3":"L3-20","L3-4-4":"L3-20","L3-5-0":"L3-22","L3-5-1":"L3-24","L3-5-2":"L3-25","L3-6-0":"L3-28","L3-6-1":"L3-28","L3-6-2":"L3-29","L3-6-3":"L3-29","L3-6-4":"L3-30","L3-6-5":"L3-30","L3-6-6":"L3-25","L3-6-7":"L3-32","L3-6-8":"L3-32","L3-7-0":"L3-37","L3-8-0":"L3-1","L3-8-1":"L3-9","L3-8-2":"L3-1","RB1-1-1":"RB1-5","RB1-1-2":"RB1-6","RB1-1-3":"RB1-9","RB1-3-1":"RB1-6","RB1-3-2":"RB1-6","RB1-3-3":"RB1-6","RB1-3-4":"RB1-6","RB1-3-5":"RB1-6","RB1-4-0":"RB1-9","RB1-4-1":"RB1-9","RB1-5-1":"RB1-12","RB1-5-2":"RB1-12","RB1-5-3":"RB1-12","RB1-6-1":"RB1-12","RB1-6-2":"RB1-12","RB1-6-3":"RB1-14","RB1-6-4":"RB1-14","RB1-6-5":"RB1-12","RB1-6-6":"RB1-14","RB1-7-0":"RB1-13","RB1-7-1":"RB1-16","RB1-7-2":"RB1-14","RB1-7-4":"RB1-19","RB1-9-0":"RB1-13","RB1-9-1":"RB1-22","RB1-9-2":"RB1-22","RB1-9-3":"RB1-22","RB1-9-4":"RB1-22","RB1-9-5":"RB1-22","RB1-10-2":"RB1-26","RB1-10-4":"RB1-26","RB1-11-1":"RB1-27","RB1-12-0":"RB1-28","RB1-12-3":"RB1-28","RB1-12-4":"RB1-28","RB2-0-0":"RB2-4","RB2-0-1":"RB2-4","RB2-0-3":"RB2-5","RB2-1-3":"RB2-16","RB2-2-0":"RB2-8","RB2-2-1":"RB2-8","RB2-2-2":"RB2-7","RB2-2-3":"RB2-8","RB2-2-5":"RB2-9","RB2-3-0":"RB2-6","RB2-3-1":"RB2-10","RB2-3-3":"RB2-10","RB2-3-4":"RB2-10","RB2-4-0":"RB2-24","RB2-4-1":"RB2-15","RB2-4-4":"RB2-16","RB2-4-7":"RB2-18","RB2-4-8":"RB2-19","RB2-4-9":"RB2-18","RB2-5-1":"RB2-17","RB2-5-3":"RB2-21","RB2-6-0":"RB2-22","RB2-6-2":"RB2-17","RB2-6-4":"RB2-24","RB2-7-7":"RB2-29","RB2-7-8":"RB2-31","RB3-0-0":"RB3-4","RB3-0-1":"RB3-4","RB3-1-0":"RB3-4","RB3-1-1":"RB3-5","RB3-1-2":"RB3-27","RB3-1-3":"RB3-5","RB3-2-0":"RB3-7","RB3-2-1":"RB3-9","RB3-2-2":"RB3-9","RB3-2-3":"RB3-15","RB3-3-0":"RB3-11","RB3-3-1":"RB3-13","RB3-4-2":"RB3-12","RB3-4-3":"RB3-12","RB3-5-2":"RB3-17","RB3-6-0":"RB3-3","RB3-6-3":"RB3-21","RB3-6-7":"RB3-24","RB3-7-0":"RB3-25","RB3-8-1":"RB3-28","RB4-1-2":"RB4-6","RB4-1-3":"RB4-6","RB4-1-4":"RB4-6","RB4-2-3":"RB4-11","RB4-2-4":"RB4-11","RB4-3-0":"RB4-12","RB4-3-1":"RB4-9","RB4-4-2":"RB4-5","RB4-4-4":"RB4-8","RB4-5-1":"RB4-5","RB4-5-2":"RB4-22","RB4-5-3":"RB4-4","RB4-5-5":"RB4-25","RB4-6-0":"RB4-27"};
  function migrate() {
    var changed = false;
    ['known', 'ar'].forEach(function (b) {
      var box = S[b] || {};
      Object.keys(box).forEach(function (k) {
        if (!/^[A-Z]+\d*-\d+-\d+$/.test(k)) return;
        var to = OLDMAP[k];
        if (to && BY_ID[to] && !box[to]) { box[to] = box[k]; }
        delete box[k];
        changed = true;
      });
      S[b] = box;
    });
    if (changed) saveNow();
  }

  var BY_ID = {}, LEC_BY_ID = {};
  ALL.forEach(function (x) { BY_ID[x.id] = x; });
  LECS.forEach(function (l) { LEC_BY_ID[l.id] = l; });
  if (!S.noteLec) S.noteLec = LECS.length ? LECS[0].id : null;

  function lecCards(lid) { return ALL.filter(function (x) { return x.lec === lid; }); }  function pctOf(list) {
    if (!list.length) return 0;
    var n = list.filter(function (x) { return S.known[x.id]; }).length;
    return Math.round((n / list.length) * 100);
  }
  function lecPct(lid) { return pctOf(lecCards(lid)); }
  function subjCards(sid) { return ALL.filter(function (x) { return x.lecObj.sub.id === sid; }); }
  function subjPct(sid) { return pctOf(subjCards(sid)); }
  function overallPct() { return pctOf(ALL); }
  function lecById(id) { return LEC_BY_ID[id] || null; }

  var figPacksLoaded = {}, figFail = {}, figCbs = {};
  function flushFigs(sid) {
    var list = figCbs[sid] || [];
    figCbs[sid] = [];
    list.forEach(function (f) { try { f(); } catch (e) {} });
  }
  function ensureFigs(sid, cb) {
    var packs = (D.figs && D.figs[sid]) || [];
    if (!packs.length) { if (cb) cb(); return; }
    if (!figCbs[sid]) figCbs[sid] = [];
    if (cb) figCbs[sid].push(cb);
    if (figPacksLoaded[sid] === 'done') { flushFigs(sid); return; }
    if (figPacksLoaded[sid] === 'loading') return;
    figPacksLoaded[sid] = 'loading';
    var left = packs.length;
    function done() { left--; if (left <= 0) { figPacksLoaded[sid] = 'done'; flushFigs(sid); } }
    function add(p, retry) {
      var s = document.createElement('script');
      s.src = p + (retry ? '?r=' + Date.now() : '');
      var fired = false;
      s.onload = function () { if (!fired) { fired = true; done(); } };
      s.onerror = function () { if (!fired) { fired = true; done(); } };
      document.head.appendChild(s);
      if (!retry) setTimeout(function () { if (!fired) { fired = true; done(); add(p, true); } }, 2500);
    }
    packs.forEach(function (p) { add(p, false); });
  }
  function subjById(id) { for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].id === id) return SUBJECTS[i]; return null; }

  /* ---------------- utils ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function el(id) { return document.getElementById(id); }
  function ring(pct) {
    var r = 18, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<div class="ring' + (pct >= 100 ? ' full' : '') + '">' +
      '<svg width="44" height="44" viewBox="0 0 44 44">' +
      '<circle cx="22" cy="22" r="' + r + '" fill="none" stroke="#232C38" stroke-width="3"/>' +
      '<circle cx="22" cy="22" r="' + r + '" fill="none" stroke="' + (pct >= 100 ? '#C6FF5E' : '#37D6C0') + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg><b>' + pct + '</b></div>';
  }

  /* ---------------- views ---------------- */
  var tab = 'study';
  var route = { name: 'home' };
  var curLec = null;
  var searchQ = '';
  var recall = null;
  var quiz = null;

  function setTab(t) {
    var inLec = route.name === 'lecture' && curLec;
    tab = t;
    if (t === 'recall' && inLec) {
      if (!recall || recall.sel !== curLec) buildRecall(curLec);
    }
    if (t === 'quiz' && inLec) {
      if (!quiz || quiz.lec !== curLec) startQuiz(curLec);
    }
    if (t === 'notes' && inLec) S.noteLec = curLec;
    document.querySelectorAll('#tabbar button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === t);
    });
    render();
  }

  function render() {
    var v = el('view');
    if (tab === 'study') {
      if (route.name === 'lecture') v.innerHTML = viewLecture();
      else if (route.name === 'subject') v.innerHTML = viewSubject();
      else v.innerHTML = viewStudy();
    } else if (tab === 'recall') v.innerHTML = viewRecall();
    else if (tab === 'quiz') v.innerHTML = viewQuiz();
    else v.innerHTML = viewNotes();
    el('ov').textContent = overallPct() + '%';
    window.scrollTo(0, 0);
  }

  function viewStudy() {
    var h = '';
    h += '<div class="searchwrap"><span class="mag">&#9906;</span>' +
      '<input id="q" type="search" placeholder="Search terms, definitions, Arabic…" value="' + esc(searchQ) + '" autocomplete="off"></div>';
    if (searchQ.trim()) {
      var q = searchQ.trim().toLowerCase();
      var hits = ALL.filter(function (x) {
        var c = x.c;
        return (c.t + ' ' + c.b.join(' ') + ' ' + (c.tAr || '') + ' ' + (c.bAr || []).join(' ')).toLowerCase().indexOf(q) >= 0;
      }).slice(0, 40);
      h += '<div class="h"><h2>' + hits.length + ' result' + (hits.length === 1 ? '' : 's') + '</h2><div class="rule"></div></div>';
      if (!hits.length) h += '<p class="empty">Nothing matches that. Try a shorter word.</p>';
      hits.forEach(function (x) {
        h += '<button class="hit" data-goto="' + x.id + '"><div class="k">' + esc(x.c.t) + '</div>' +
          '<div class="v">' + esc(x.c.b.join(' · ')) + '</div>' +
          '<div class="where">' + esc(x.lecObj.sub.name) + ' · slide ' + x.c.n + '</div></button>';
      });
      return h;
    }
    h += '<div class="card" style="display:flex;gap:14px;align-items:center">' +
      '<div style="flex:1"><div class="tiny muted" style="letter-spacing:.16em;text-transform:uppercase">Semester 1 · Radiography</div>' +
      '<div style="font-size:19px;font-weight:750;margin:3px 0 2px">' + SUBJECTS.length + ' subjects · ' + LECS.length + ' lectures</div>' +
      '<div class="small muted">' + ALL.length + ' cards, every one with Arabic</div>' +
      '<div class="small" style="direction:rtl;text-align:start;color:var(--dim2);margin-top:2px">سمستر ون — أشعة</div></div>' +
      ring(overallPct()) + '</div>';
    h += '<div class="h"><h2>Subjects</h2><div class="rule"></div></div>';
    SUBJECTS.forEach(function (sub) {
      var pct = subjPct(sub.id);
      var n = subjCards(sub.id).length;
      h += '<button class="lec' + (pct >= 100 ? ' done' : '') + '" data-sub="' + sub.id + '">' +
        '<div class="num">' + (pct >= 100 ? '&#10003;' : sub.code) + '</div>' +
        '<div class="body"><div class="t">' + esc(sub.name) + '</div>' +
        '<div class="small" style="direction:rtl;text-align:start;color:var(--dim2)">' + esc(sub.nameAr) + '</div>' +
        '<div class="m">' + sub.lectures.length + ' lectures · ' + n + ' cards</div></div>' +
        ring(pct) + '</button>';
    });
    h += '<div class="h"><h2>This app</h2><div class="rule"></div></div>' +
      '<div class="card small muted">Content is built from the Semester 1 study tables in your Drive. ' +
      'Everything works offline after the first load. Your progress, notes and language choices stay on this phone.</div>';
    return h;
  }

  function viewSubject() {
    var sub = subjById(route.sid);
    if (!sub) return '<p class="empty">Subject not found.</p>';
    var pct = subjPct(sub.id);
    var h = '<div class="lecbar"><button class="back" data-home="1">&#8592; <b>' + esc(sub.name) + '</b></button>' +
      '<div class="progline"><i style="width:' + pct + '%"></i></div></div>';
    h += '<div class="card"><div style="font-size:18px;font-weight:750">' + esc(sub.name) + '</div>' +
      '<div class="small" style="direction:rtl;text-align:start;color:var(--dim2);margin-top:2px">' + esc(sub.nameAr) + '</div>' +
      '<div class="tiny muted" style="margin-top:8px">' + sub.lectures.length + ' lectures · ' + subjCards(sub.id).length + ' cards · ' + pct + '% known</div></div>';
    sub.lectures.forEach(function (lec) {
      var lp = lecPct(lec.id);
      h += '<button class="lec' + (lp >= 100 ? ' done' : '') + '" data-lec="' + lec.id + '">' +
        '<div class="num">' + String(lec.n).padStart(2, '0') + '</div>' +
        '<div class="body"><div class="t">' + esc(lec.title) + '</div>' +
        '<div class="m">' + lec.cards.length + ' cards</div></div>' +
        ring(lp) + '</button>';
    });
    return h;
  }

  function viewLecture() {
    var lec = lecById(curLec);
    if (!lec) return '<p class="empty">Lecture not found.</p>';
    var cs = lecCards(lec.id);
    var pct = lecPct(lec.id);
    var h = '<div class="lecbar"><button class="back" data-sub="' + lec.sub.id + '">&#8592; <b>Lecture ' + lec.n + '</b></button>' +
      '<div class="progline"><i style="width:' + pct + '%"></i></div></div>';
    h += '<div class="card"><div style="font-size:19px;font-weight:750;line-height:1.35">' + esc(lec.title) + '</div>' +
      '<div class="small muted" style="direction:rtl;text-align:start;margin-top:4px">' + esc(lec.titleAr) + '</div>' +
      '<div class="tiny muted" style="margin-top:8px;letter-spacing:.05em">' + (lec.doctor ? esc(lec.doctor) + ' · ' : '') + lec.pages + ' slides · ' + cs.length + ' cards · ' + pct + '% known</div></div>';
    if (lec.goals && lec.goals.length) {
      h += '<div class="card"><div class="tiny muted" style="letter-spacing:.16em;text-transform:uppercase;margin-bottom:8px">By the end you can</div><ol style="margin:0;padding-inline-start:20px;font-size:14.5px;line-height:1.6">';
      lec.goals.forEach(function (g) { h += '<li>' + esc(g) + '</li>'; });
      h += '</ol>';
      if (lec.goalsAr) {
        h += '<div style="margin-top:10px;padding-top:9px;border-top:1px dashed var(--line2);direction:rtl;text-align:start;color:var(--ar);font-size:13.5px;line-height:1.8">';
        lec.goalsAr.forEach(function (g) { h += '<div>' + esc(g) + '</div>'; });
        h += '</div>';
      }
      h += '</div>';
    }
    lec.cards.forEach(function (c) {
      var id = lec.id + '-' + c.n;
      var showAr = !!S.ar[id];
      var known = !!S.known[id];
      var figHtml = '';
      var figKeys = figFail[lec.sub.id] ? [] : (c.f || []);
      if (figKeys.length) {
        figHtml = figKeys.map(function (k) {
          var src = (window.FIGS || {})[k];
          return src
            ? '<figure class="fig"><img src="' + src + '" alt="slide ' + c.n + ' figure" loading="lazy"></figure>'
            : '<figure class="fig pending"><div class="ph">figure loading…</div></figure>';
        }).join('');
      }
      h += '<div class="kcard' + (known ? ' known' : '') + '" id="card-' + id + '" data-card="' + id + '">' +
        '<div class="row"><div class="sn">Slide ' + c.n + '</div>' +
        '<div class="pill"><button data-lang="en" data-id="' + id + '" class="' + (showAr ? '' : 'on') + '">EN</button>' +
        '<button data-lang="ar" data-id="' + id + '" class="' + (showAr ? 'on' : '') + '">ع</button></div></div>' +
        '<div class="k">' + esc(c.t) + '</div>' +
        (c.b.length ? '<ul class="bul">' + c.b.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
        (c.a.length ? '<div class="abbr">' + c.a.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
        figHtml +
        '<div class="ar" ' + (showAr ? '' : 'hidden') + '><div class="ark">' + esc(c.tAr) + '</div>' +
        (c.bAr.length ? '<ul class="bul">' + c.bAr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
        (c.aAr.length ? '<div class="abbr">' + c.aAr.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
        '</div>' +
        '<div class="row" style="margin-top:9px;justify-content:flex-end">' +
        '<button class="kbtn" data-known="' + id + '" aria-label="Mark known">' + (known ? '&#10003;' : '&#9675;') + '</button></div>' +
        '</div>';
    });
    h += '<div class="btnrow"><button class="btn primary" data-quizlec="' + lec.id + '">Quiz this lecture</button></div>';
    h += '<div style="height:8px"></div>';
    return h;
  }

  /* ---------------- recall ---------------- */
  function buildRecall(sel) {
    var pool;
    if (sel === 'all') pool = ALL.slice();
    else if (sel.indexOf('sub:') === 0) pool = subjCards(sel.slice(4));
    else pool = lecCards(sel);
    var unseen = pool.filter(function (x) { return !S.known[x.id]; });
    var q = (unseen.length ? unseen : pool).slice();
    for (var i = q.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = q[i]; q[i] = q[j]; q[j] = t; }
    recall = { sel: sel, queue: q.map(function (x) { return x.id; }), i: 0, shown: false, done: 0 };
    render();
  }
  function pickerHTML(attr, mode) {
    var h = '<button class="btn primary" data-' + attr + '="all" style="margin-bottom:14px">Everything (' + ALL.length + ' cards)</button>';
    SUBJECTS.forEach(function (sub) {
      h += '<div class="h"><h2>' + esc(sub.name) + '</h2><div class="rule"></div></div>';
      h += '<div class="seg">';
      sub.lectures.forEach(function (lec) {
        var label = 'Lec ' + lec.n;
        var extra = '';
        if (mode === 'quiz') {
          var best = S.quiz[lec.id];
          var n = (QUIZ[lec.id] || []).length;
          extra = best != null ? ' · ' + best + '/' + n : '';
        } else {
          extra = ' · ' + lecPct(lec.id) + '%';
        }
        h += '<button data-' + attr + '="' + lec.id + '">' + label + extra + '</button>';
      });
      h += '<button data-' + attr + '="sub:' + sub.id + '">All ' + sub.code + '</button>';
      h += '</div>';
    });
    return h;
  }
  function viewRecall() {
    if (!recall) {
      return '<div class="h"><h2>Recall</h2><div class="rule"></div></div>' +
        '<div class="card small muted">See a term, say the answer out loud, then reveal. Cards you get right are marked known.</div>' +
        pickerHTML('recall', 'recall');
    }
    if (recall.i >= recall.queue.length) {
      return '<div class="card"><div class="score">&#10003;</div><p class="empty">Round finished. ' + recall.done + ' card' + (recall.done === 1 ? '' : 's') + ' marked known.</p></div>' +
        '<div class="btnrow"><button class="btn primary" data-recall-again="1">Another round</button></div>' +
        '<div class="btnrow"><button class="btn ghost" data-recall-exit="1">Back</button></div>';
    }
    var x = BY_ID[recall.queue[recall.i]];
    if (!x) { recall.i++; return viewRecall(); }
    var h2 = '<div class="tiny muted" style="letter-spacing:.16em;text-transform:uppercase;margin-bottom:8px">' +
      esc(x.lecObj.sub.code) + ' ' + esc(x.lecObj.id) + ' · slide ' + x.c.n + ' · ' + (recall.i + 1) + '/' + recall.queue.length + '</div>' +
      '<div class="card big"><div class="q">' + esc(x.c.t) + '</div>';
    if (recall.shown) {
      h2 += '<div class="a"><ul class="bul">' + x.c.b.map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul>' +
        '<div class="aar"><ul class="bul">' + (x.c.bAr || []).map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul></div></div>';
    }
    h2 += '</div>';
    if (!recall.shown) {
      h2 += '<div class="btnrow"><button class="btn primary" data-reveal="1">Show answer</button></div>';
    } else {
      h2 += '<div class="btnrow"><button class="btn" data-again="1">Again</button><button class="btn primary" data-got="1">Got it</button></div>';
    }
    h2 += '<div class="btnrow"><button class="btn ghost small" data-recall-exit="1">End round</button>' +
      '<button class="btn ghost small" data-recall-pick="1">Other lectures</button></div>';
    return h2;
  }

  /* ---------------- quiz ---------------- */
  function startQuiz(lid) {
    var qs = QUIZ[lid];
    if (!qs || !qs.length) return;
    quiz = { lec: lid, qs: qs, i: 0, picked: null, score: 0 };
    tab = 'quiz';
    document.querySelectorAll('#tabbar button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === 'quiz'); });
    render();
  }
  function viewQuiz() {
    if (!quiz) {
      return '<div class="h"><h2>Quiz</h2><div class="rule"></div></div>' +
        '<div class="card small muted">Ten questions per lecture, with the explanation after each answer. Your best score stays on this phone.</div>' +
        pickerHTML('quizlec', 'quiz');
    }
    var q = quiz.qs[quiz.i];
    if (!q) return '<p class="empty">No questions.</p>';
    var h2 = '<div class="tiny muted" style="letter-spacing:.16em;text-transform:uppercase;margin-bottom:8px">' +
      esc(lecById(quiz.lec).title.slice(0, 40)) + ' · ' + (quiz.i + 1) + '/' + quiz.qs.length + '</div>' +
      '<div class="card" style="font-size:17px;font-weight:650;line-height:1.45">' + esc(q.q) + '</div>';
    q.o.forEach(function (o, oi) {
      var cls = 'opt';
      if (quiz.picked !== null) {
        if (oi === q.a) cls += ' right';
        else if (oi === quiz.picked) cls += ' wrong';
      }
      h2 += '<button class="' + cls + '" data-opt="' + oi + '"><span class="tag">' + 'ABCD'[oi] + '</span><span>' + esc(o) + '</span></button>';
    });
    if (quiz.picked !== null) {
      h2 += '<p class="expl">' + esc(q.e) + '</p>' +
        '<div class="btnrow"><button class="btn primary" data-next="1">' + (quiz.i + 1 < quiz.qs.length ? 'Next question' : 'See score') + '</button></div>';
    }
    h2 += '<div class="btnrow"><button class="btn ghost small" data-quiz-exit="1">Leave quiz</button>' +
      '<button class="btn ghost small" data-quiz-pick="1">Other lectures</button></div>';
    return h2;
  }

  /* ---------------- notes ---------------- */
  function slideRefs(s) {
    return esc(s).replace(/\[\[(\d+)\]\]/g, '<sup class="sn">$1</sup>');
  }
  function viewNotes() {
    var h = '<div class="h"><h2>Notes</h2><div class="rule"></div></div>';
    h += '<div class="card" style="padding:12px 14px">' +
      '<div class="tiny muted" style="letter-spacing:.14em;text-transform:uppercase;margin-bottom:6px">Lecture</div>' +
      '<select id="notepick" style="width:100%;background:var(--surface2);border:1px solid var(--line2);border-radius:10px;padding:11px;font-size:15px;color:var(--ink)">';
    SUBJECTS.forEach(function (sub) {
      h += '<optgroup label="' + esc(sub.name) + '">';
      sub.lectures.forEach(function (lec) {
        h += '<option value="' + lec.id + '"' + (S.noteLec === lec.id ? ' selected' : '') + '>Lecture ' + lec.n + ' — ' + esc(lec.title.slice(0, 40)) + '</option>';
      });
      h += '</optgroup>';
    });
    h += '</select></div>';
    var nlec = lecById(S.noteLec);
    if (nlec && nlec.prose && nlec.prose.length) {
      h += '<div class="h"><h2>Lecture notes</h2><div class="rule"></div></div>';
      h += '<div class="card prose">';
      nlec.prose.forEach(function (bl) {
        if (bl.h) h += '<h3 class="ph">' + esc(bl.h) + '</h3>';
        if (bl.p) h += '<p class="pp">' + slideRefs(bl.p) + '</p>';
        if (bl.ar) h += '<p class="par" dir="rtl" lang="ar">' + slideRefs(bl.ar) + '</p>';
      });
      h += '</div>';
      h += '<details class="kpwrap"><summary>Slide-by-slide key points <span class="tiny muted">' + nlec.cards.length + ' slides</span></summary>';
      h += '<div class="card" style="padding:6px 14px">';
      nlec.cards.forEach(function (c) {
        var k = (c.b && c.b[0]) || '';
        var kAr = (c.bAr && c.bAr[0]) || '';
        h += '<div class="kp"><span class="kpn">' + c.n + '</span><div class="kpc"><div class="kpt">' + esc(c.t) + '</div>' +
          (k ? '<div class="kpb">' + esc(k) + '</div>' : '') +
          (c.tAr ? '<div class="kpa" dir="rtl">' + esc(c.tAr) + '</div>' : '') +
          (kAr ? '<div class="kpa" dir="rtl">' + esc(kAr) + '</div>' : '') +
          '</div></div>';
      });
      h += '</div></details>';
      h += '<div class="h"><h2>Your own notes</h2><div class="rule"></div></div>';
    } else if (nlec) {
      h += '<div class="h"><h2>Key points</h2><div class="rule"></div></div>';
      h += '<div class="card" style="padding:6px 14px">';
      nlec.cards.forEach(function (c) {
        var k = (c.b && c.b[0]) || '';
        var kAr = (c.bAr && c.bAr[0]) || '';
        h += '<div class="kp"><span class="kpn">' + c.n + '</span><div class="kpc"><div class="kpt">' + esc(c.t) + '</div>' +
          (k ? '<div class="kpb">' + esc(k) + '</div>' : '') +
          (c.tAr ? '<div class="kpa" dir="rtl">' + esc(c.tAr) + '</div>' : '') +
          (kAr ? '<div class="kpa" dir="rtl">' + esc(kAr) + '</div>' : '') +
          '</div></div>';
      });
      h += '</div>';
      h += '<div class="h"><h2>Your own notes</h2><div class="rule"></div></div>';
    }
    var txt = S.notes[S.noteLec] || '';
    h += '<textarea class="note" id="note" placeholder="Add what you want to remember in your own words…">' + esc(txt) + '</textarea>';
    h += '<p class="tiny muted" id="saved" style="text-align:end;margin:6px 2px 14px">Saved on this phone</p>';
    h += '<div class="h"><h2>Progress</h2><div class="rule"></div></div>';
    h += '<div class="card">';
    SUBJECTS.forEach(function (sub) {
      h += '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">' + ring(subjPct(sub.id)) +
        '<div class="small" style="flex:1"><div style="font-weight:600">' + esc(sub.name) + '</div>' +
        '<div class="tiny muted">' + subjCards(sub.id).filter(function (x) { return S.known[x.id]; }).length + ' of ' + subjCards(sub.id).length + ' cards known</div></div></div>';
    });
    h += '<div class="tiny muted">' + ALL.filter(function (x) { return S.known[x.id]; }).length + ' of ' + ALL.length + ' cards overall.</div>';
    h += '</div>';
    h += '<button class="btn ghost" data-reset="1" style="margin-top:10px">Reset all progress</button>';
    h += '<div style="height:10px"></div>';
    return h;
  }

  /* ---------------- pomodoro ---------------- */
  var P = S.pomo || null;
  function pomoRemain() {
    if (!P) return 0;
    if (P.running) return Math.max(0, Math.round((P.endAt - Date.now()) / 1000));
    return P.left;
  }
  function pomoLabel() {
    if (!P) return 'Focus';
    var s = pomoRemain();
    return (P.mode === 'break' ? 'Break ' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function drawPomo() {
    var chip = el('pomo-chip');
    if (chip) { chip.textContent = pomoLabel(); chip.classList.toggle('on', !!(P && P.running)); }
    var t = el('pomo-time');
    if (t) t.textContent = Math.floor(pomoRemain() / 60) + ':' + String(pomoRemain() % 60).padStart(2, '0');
    var m = el('pomo-mode');
    if (m) m.textContent = P ? (P.mode === 'work' ? 'Focus 25' : 'Break 5') : 'Focus 25';
    var sb = el('pomo-start');
    if (sb) sb.textContent = (P && P.running) ? 'Pause' : 'Start';
  }
  function pomoTick() {
    if (!P) { drawPomo(); return; }
    if (P.running && pomoRemain() <= 0) {
      var finished = P.mode;
      P.mode = finished === 'work' ? 'break' : 'work';
      P.left = (P.mode === 'work' ? 25 : 5) * 60;
      P.running = false; P.endAt = 0;
      S.pomo = P; saveNow();
      chime();
      if (window.Notification && Notification.permission === 'granted') {
        try { new Notification(finished === 'work' ? 'Focus session done' : 'Break over', { body: finished === 'work' ? 'Take 5 minutes.' : 'Back to it.' }); } catch (e) {}
      }
    }
    drawPomo();
  }
  function chime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = new AC(), o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = 660;
      g.gain.value = 0.0001; o.connect(g); g.connect(ac.destination);
      var t = ac.currentTime;
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.start(t); o.stop(t + 0.75);
      setTimeout(function () { try { ac.close(); } catch (e) {} }, 1200);
    } catch (e) {}
  }
  function pomoStart() {
    if (!P) P = { mode: 'work', left: 25 * 60, running: false, endAt: 0 };
    if (P.running) { P.left = pomoRemain(); P.running = false; P.endAt = 0; }
    else {
      if (P.left <= 0) P.left = (P.mode === 'work' ? 25 : 5) * 60;
      P.running = true; P.endAt = Date.now() + P.left * 1000;
      if (window.Notification && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (e) {} }
    }
    S.pomo = P; saveNow(); drawPomo();
  }
  function pomoReset() { P = { mode: 'work', left: 25 * 60, running: false, endAt: 0 }; S.pomo = P; saveNow(); drawPomo(); }
  function openPomo(open) {
    el('pomo').classList.toggle('open', open);
    el('scrim').classList.toggle('on', open);
    drawPomo();
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-sub],[data-home],[data-lec],[data-lang],[data-known],[data-recall],[data-reveal],[data-again],[data-got],[data-recall-again],[data-recall-exit],[data-recall-pick],[data-quizlec],[data-quiz-pick],[data-opt],[data-next],[data-quiz-exit],[data-reset],[data-tab]') : null;
    if (!t) return;

    if (t.hasAttribute('data-tab')) { setTab(t.getAttribute('data-tab')); return; }
    if (t.hasAttribute('data-sub')) { var sid0 = t.getAttribute('data-sub'); route = { name: 'subject', sid: sid0 }; tab = 'study'; markTab('study'); render(); ensureFigs(sid0, function () { if (route.name === 'subject' && route.sid === sid0) render(); }); return; }
    if (t.hasAttribute('data-home')) { route = { name: 'home' }; render(); return; }
    if (t.hasAttribute('data-lec')) {
      var lid = t.getAttribute('data-lec');
      curLec = lid; route = { name: 'lecture' }; tab = 'study'; markTab('study'); render();
      ensureFigs(lecById(lid).sub.id, function () {
        if (route.name !== 'lecture' || curLec !== lid) return;
        var y = window.scrollY; render(); window.scrollTo(0, y);
      });
      return;
    }
    if (t.hasAttribute('data-lang')) {
      var id = t.getAttribute('data-id'), lang = t.getAttribute('data-lang');
      if (lang === 'ar') S.ar[id] = !S.ar[id]; else delete S.ar[id];
      saveNow();
      var card = el('card-' + id);
      if (card) {
        var showAr = !!S.ar[id];
        var arBox = card.querySelector('.ar');
        if (arBox) arBox.hidden = !showAr;
        card.querySelectorAll('[data-lang]').forEach(function (b) {
          b.classList.toggle('on', b.getAttribute('data-lang') === (showAr ? 'ar' : 'en'));
        });
      }
      return;
    }
    if (t.hasAttribute('data-known')) {
      var kid = t.getAttribute('data-known');
      if (S.known[kid]) delete S.known[kid]; else S.known[kid] = 1;
      saveNow();
      var kc = el('card-' + kid);
      if (kc) { kc.classList.toggle('known', !!S.known[kid]); t.innerHTML = S.known[kid] ? '&#10003;' : '&#9675;'; }
      el('ov').textContent = overallPct() + '%';
      return;
    }
    if (t.hasAttribute('data-recall')) { buildRecall(t.getAttribute('data-recall')); return; }
    if (t.hasAttribute('data-reveal')) { recall.shown = true; render(); return; }
    if (t.hasAttribute('data-got')) {
      var gid2 = recall.queue[recall.i];
      S.known[gid2] = 1; saveNow(); recall.done++;
      recall.i++; recall.shown = false; render(); return;
    }
    if (t.hasAttribute('data-again')) {
      var aid = recall.queue.splice(recall.i, 1)[0];
      recall.queue.push(aid); recall.shown = false; render(); return;
    }
    if (t.hasAttribute('data-recall-again')) { buildRecall(recall.sel); return; }
    if (t.hasAttribute('data-recall-exit')) { recall = null; render(); return; }
    if (t.hasAttribute('data-recall-pick')) { recall = null; route = { name: 'home' }; render(); return; }
    if (t.hasAttribute('data-quiz-pick')) { quiz = null; route = { name: 'home' }; render(); return; }
    if (t.hasAttribute('data-quizlec')) { var qsel = t.getAttribute('data-quizlec'); if (qsel.indexOf('sub:') === 0) { var first = subjById(qsel.slice(4)).lectures[0]; startQuiz(first.id); } else startQuiz(qsel); return; }
    if (t.hasAttribute('data-opt')) {
      if (quiz.picked !== null) return;
      var oi = parseInt(t.getAttribute('data-opt'), 10);
      quiz.picked = oi;
      if (oi === quiz.qs[quiz.i].a) quiz.score++;
      render(); return;
    }
    if (t.hasAttribute('data-next')) {
      if (quiz.i + 1 < quiz.qs.length) { quiz.i++; quiz.picked = null; render(); }
      else {
        var best = S.quiz[quiz.lec];
        if (best == null || quiz.score > best) S.quiz[quiz.lec] = quiz.score;
        saveNow();
        var total = quiz.qs.length, score = quiz.score, lid = quiz.lec;
        el('view').innerHTML = '<div class="card"><div class="score">' + score + '/' + total + '</div>' +
          '<p class="empty">' + (score === total ? 'Every one right.' : score >= total * 0.7 ? 'Solid. Review the misses.' : 'Worth another pass through the cards.') + '</p></div>' +
          '<div class="btnrow"><button class="btn primary" data-quizlec="' + lid + '">Try again</button></div>' +
          '<div class="btnrow"><button class="btn ghost" data-quiz-exit="1">Back</button></div>';
        quiz = null;
        return;
      }
      return;
    }
    if (t.hasAttribute('data-quiz-exit')) { quiz = null; render(); return; }
    if (t.hasAttribute('data-reset')) {
      if (confirm('Clear all progress, notes and language choices on this phone?')) {
        S = { known: {}, ar: {}, notes: {}, quiz: {}, pomo: null, noteLec: S.noteLec };
        saveNow(); render();
      }
      return;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') {
      searchQ = e.target.value;
      el('view').innerHTML = viewStudy();
      var inp = el('q');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
    if (e.target.id === 'note') {
      S.notes[S.noteLec] = e.target.value; save();
      var sv = el('saved');
      if (sv) { sv.textContent = 'Saving…'; clearTimeout(sv._t); sv._t = setTimeout(function () { sv.textContent = 'Saved on this phone'; }, 700); }
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'notepick') { S.noteLec = e.target.value; saveNow(); render(); }
  });

  function markTab(t) {
    document.querySelectorAll('#tabbar button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === t); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    markTab('study');
    migrate();
    var m = (location.search || '').match(/[?&]lec=([A-Z0-9]+)/);
    if (m && lecById(m[1])) { curLec = m[1]; route = { name: 'lecture' }; }
    el('pomo-chip').addEventListener('click', function () { openPomo(true); });
    el('scrim').addEventListener('click', function () { openPomo(false); });
    el('pomo-close').addEventListener('click', function () { openPomo(false); });
    el('pomo-start').addEventListener('click', pomoStart);
    el('pomo-reset').addEventListener('click', pomoReset);
    render();
    if (route.name === 'lecture' && curLec) {
      var lid0 = curLec;
      ensureFigs(lecById(lid0).sub.id, function () {
        if (route.name !== 'lecture' || curLec !== lid0) return;
        var sy = window.scrollY; render(); window.scrollTo(0, sy);
      });
    }
    drawPomo();
    setInterval(pomoTick, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pomoTick(); });
    updateNet();
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  });

  function updateNet() {
    var d = el('netdot'), l = el('nettxt');
    if (!d) return;
    var on = navigator.onLine;
    d.className = 'dot' + (on ? '' : ' off');
    l.textContent = on ? '' : 'offline';
  }
})();
