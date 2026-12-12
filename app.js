/* Qitaa — Semester 1 study app. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var D = window.QITAA;
  if (!D) { document.getElementById('view').innerHTML = '<p class="empty">Content failed to load.</p>'; return; }
  var LECS = D.lectures;
  var QUIZ = D.quiz || {};
  var STORE = 'qitaa.v1';

  /* ---------------- state ---------------- */
  var S = { known: {}, ar: {}, notes: {}, quiz: {}, pomo: null, noteLec: 'L1' };
  try {
    var raw = localStorage.getItem(STORE);
    if (raw) { var p = JSON.parse(raw); for (var k in p) if (p[k] !== undefined) S[k] = p[k]; }
  } catch (e) {}
  var saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {}
    }, 60);
  }
  function saveNow() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }

  /* ---------------- index ---------------- */
  var ALL = [];
  LECS.forEach(function (lec) {
    lec.sections.forEach(function (sec, si) {
      sec.cards.forEach(function (c, ci) {
        ALL.push({ id: lec.id + '-' + si + '-' + ci, lec: lec.id, si: si, ci: ci, c: c, sec: sec, lecObj: lec });
      });
    });
  });
  var BY_ID = {};
  ALL.forEach(function (x) { BY_ID[x.id] = x; });
  function lecCards(lid) { return ALL.filter(function (x) { return x.lec === lid; }); }
  function lecPct(lid) {
    var cs = lecCards(lid); if (!cs.length) return 0;
    var n = cs.filter(function (x) { return S.known[x.id]; }).length;
    return Math.round((n / cs.length) * 100);
  }
  function overallPct() {
    if (!ALL.length) return 0;
    var n = ALL.filter(function (x) { return S.known[x.id]; }).length;
    return Math.round((n / ALL.length) * 100);
  }
  function lecById(id) { for (var i = 0; i < LECS.length; i++) if (LECS[i].id === id) return LECS[i]; return null; }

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
  var route = { name: 'study' };   // study | lecture
  var curLec = null;
  var searchQ = '';
  var recall = null;
  var quiz = null;

  function setTab(t) {
    tab = t;
    if (t === 'study') route = { name: 'study' };
    document.querySelectorAll('#tabbar button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === t);
    });
    render();
  }

  function render() {
    var v = el('view');
    if (tab === 'study') v.innerHTML = route.name === 'lecture' ? viewLecture() : viewStudy();
    else if (tab === 'recall') v.innerHTML = viewRecall();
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
        return (c.k + ' ' + c.v + ' ' + (c.kAr || '') + ' ' + (c.vAr || '')).toLowerCase().indexOf(q) >= 0;
      }).slice(0, 40);
      h += '<div class="h"><h2>' + hits.length + ' result' + (hits.length === 1 ? '' : 's') + '</h2><div class="rule"></div></div>';
      if (!hits.length) h += '<p class="empty">Nothing matches that. Try a shorter word.</p>';
      hits.forEach(function (x) {
        h += '<button class="hit" data-goto="' + x.id + '"><div class="k">' + esc(x.c.k) + '</div>' +
          '<div class="v">' + esc(x.c.v) + '</div>' +
          '<div class="where">' + esc(x.lecObj.id) + ' · ' + esc(x.sec.title) + '</div></button>';
      });
      return h;
    }
    h += '<div class="card" style="display:flex;gap:14px;align-items:center">' +
      '<div style="flex:1"><div class="tiny muted" style="letter-spacing:.16em;text-transform:uppercase">Semester 1 · Radiography</div>' +
      '<div style="font-size:19px;font-weight:750;margin:3px 0 2px">' + esc(D.subject.name) + '</div>' +
      '<div class="small muted">' + LECS.length + ' lectures · ' + ALL.length + ' cards</div>' +
      '<div class="small" style="direction:rtl;text-align:start;color:var(--dim2);margin-top:2px">' + esc(D.subject.nameAr) + '</div></div>' +
      ring(overallPct()) + '</div>';
    h += '<div class="h"><h2>Lectures</h2><div class="rule"></div></div>';
    LECS.forEach(function (lec) {
      var pct = lecPct(lec.id);
      h += '<button class="lec' + (pct >= 100 ? ' done' : '') + '" data-lec="' + lec.id + '">' +
        '<div class="num">' + String(lec.n).padStart(2, '0') + '</div>' +
        '<div class="body"><div class="t">' + esc(lec.title) + '</div>' +
        '<div class="m">' + esc(lec.doctor) + ' · ' + lec.sections.reduce(function (a, s) { return a + s.cards.length; }, 0) + ' cards</div></div>' +
        ring(pct) + '</button>';
    });
    h += '<div class="h"><h2>This app</h2><div class="rule"></div></div>' +
      '<div class="card small muted">Content is built from the Semester 1 study tables in your Drive. ' +
      'Everything works offline after the first load. Your progress, notes and language choices stay on this phone.</div>';
    return h;
  }

  function viewLecture() {
    var lec = lecById(curLec);
    if (!lec) return '<p class="empty">Lecture not found.</p>';
    var cs = lecCards(lec.id);
    var pct = lecPct(lec.id);
    var h = '<div class="lecbar"><button class="back" data-back="1">&#8592; <b>Lecture ' + lec.n + '</b></button>' +
      '<div class="progline"><i style="width:' + pct + '%"></i></div></div>';
    h += '<div class="card"><div style="font-size:19px;font-weight:750;line-height:1.35">' + esc(lec.title) + '</div>' +
      '<div class="small muted" style="direction:rtl;text-align:start;margin-top:4px">' + esc(lec.titleAr) + '</div>' +
      '<div class="tiny muted" style="margin-top:8px;letter-spacing:.05em">' + esc(lec.doctor) + ' · ' + lec.pages + ' slides · ' + cs.length + ' cards · ' + pct + '% known</div></div>';
    if (lec.goals && lec.goals.length) {
      h += '<div class="card"><div class="tiny muted" style="letter-spacing:.16em;text-transform:uppercase;margin-bottom:8px">By the end you can</div><ol style="margin:0;padding-inline-start:20px;font-size:14.5px;line-height:1.6">';
      lec.goals.forEach(function (g) { h += '<li>' + esc(g) + '</li>'; });
      h += '</ol>';
      if (lec.goalsAr) {
        h += '<div class="ar" style="margin-top:10px;padding-top:9px;border-top:1px dashed var(--line2);direction:rtl;text-align:start;color:var(--ar);font-size:13.5px;line-height:1.8">';
        lec.goalsAr.forEach(function (g) { h += '<div>' + esc(g) + '</div>'; });
        h += '</div>';
      }
      h += '</div>';
    }
    lec.sections.forEach(function (sec, si) {
      h += '<div class="sec"><h3>' + esc(sec.title) + '</h3><div class="ar">' + esc(sec.titleAr || '') + '</div></div>';
      sec.cards.forEach(function (c, ci) {
        var id = lec.id + '-' + si + '-' + ci;
        var showAr = !!S.ar[id];
        var known = !!S.known[id];
        h += '<div class="kcard' + (known ? ' known' : '') + '" id="card-' + id + '" data-card="' + id + '">' +
          '<div class="row"><div class="k">' + esc(c.k) + '</div>' +
          '<div class="pill"><button data-lang="en" data-id="' + id + '" class="' + (showAr ? '' : 'on') + '">EN</button>' +
          '<button data-lang="ar" data-id="' + id + '" class="' + (showAr ? 'on' : '') + '">ع</button></div></div>' +
          '<div class="v">' + esc(c.v) + '</div>' +
          '<div class="ar" ' + (showAr ? '' : 'hidden') + '><span class="ark">' + esc(c.kAr || '') + '</span>' + esc(c.vAr || '') + '</div>' +
          '<div class="row" style="margin-top:9px;justify-content:flex-end">' +
          '<button class="kbtn" data-known="' + id + '" aria-label="Mark known">' + (known ? '&#10003;' : '&#9675;') + '</button></div>' +
          '</div>';
      });
    });
    h += '<div class="btnrow"><button class="btn primary" data-quizlec="' + lec.id + '">Quiz this lecture</button></div>';
    h += '<div style="height:8px"></div>';
    return h;
  }

  /* ---------------- recall ---------------- */
  function buildRecall(lecSel) {
    var pool = (lecSel === 'all' ? ALL.slice() : lecCards(lecSel));
    var unseen = pool.filter(function (x) { return !S.known[x.id]; });
    var q = (unseen.length ? unseen : pool).slice();
    for (var i = q.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = q[i]; q[i] = q[j]; q[j] = t; }
    recall = { lec: lecSel, queue: q.map(function (x) { return x.id; }), i: 0, shown: false, done: 0 };
    render();
  }
  function viewRecall() {
    if (!recall) {
      var h = '<div class="h"><h2>Recall</h2><div class="rule"></div></div>' +
        '<div class="card small muted">See a term, say the answer out loud, then reveal. Cards you get right are marked known.</div>' +
        '<div class="btnrow" style="flex-direction:column;gap:8px">' +
        '<button class="btn primary" data-recall="all">All lectures (' + ALL.length + ')</button>';
      LECS.forEach(function (l) {
        h += '<button class="btn" data-recall="' + l.id + '">' + l.n + ' · ' + esc(l.title.slice(0, 44)) + '</button>';
      });
      h += '</div>';
      return h;
    }
    if (recall.i >= recall.queue.length) {
      return '<div class="card"><div class="score">&#10003;</div><p class="empty">Round finished. ' + recall.done + ' card' + (recall.done === 1 ? '' : 's') + ' marked known.</p></div>' +
        '<div class="btnrow"><button class="btn primary" data-recall-again="1">Another round</button></div>' +
        '<div class="btnrow"><button class="btn ghost" data-recall-exit="1">Back</button></div>';
    }
    var x = BY_ID[recall.queue[recall.i]];
    if (!x) { recall.i++; return viewRecall(); }
    var h2 = '<div class="tiny muted" style="letter-spacing:.16em;text-transform:uppercase;margin-bottom:8px">' +
      esc(x.lecObj.id) + ' · ' + esc(x.sec.title) + ' · ' + (recall.i + 1) + '/' + recall.queue.length + '</div>' +
      '<div class="card big"><div class="q">' + esc(x.c.k) + '</div>';
    if (recall.shown) {
      h2 += '<div class="a">' + esc(x.c.v) + '<div class="aar">' + esc(x.c.vAr || '') + '</div></div>';
    }
    h2 += '</div>';
    if (!recall.shown) {
      h2 += '<div class="btnrow"><button class="btn primary" data-reveal="1">Show answer</button></div>';
    } else {
      h2 += '<div class="btnrow"><button class="btn" data-again="1">Again</button><button class="btn primary" data-got="1">Got it</button></div>';
    }
    h2 += '<div class="btnrow"><button class="btn ghost small" data-recall-exit="1">End round</button></div>';
    return h2;
  }

  /* ---------------- quiz ---------------- */
  function startQuiz(lid) {
    var qs = QUIZ[lid];
    if (!qs || !qs.length) { quiz = null; return; }
    quiz = { lec: lid, qs: qs, i: 0, picked: null, score: 0, done: false };
    tab = 'quiz';
    document.querySelectorAll('#tabbar button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === 'quiz'); });
    render();
  }
  function viewQuiz() {
    if (!quiz) {
      var h = '<div class="h"><h2>Quiz</h2><div class="rule"></div></div>' +
        '<div class="card small muted">Ten questions per lecture. Your best score is kept on this phone.</div>';
      LECS.forEach(function (l) {
        var best = S.quiz[l.id];
        var n = (QUIZ[l.id] || []).length;
        h += '<button class="lec" data-quizlec="' + l.id + '"><div class="num">' + l.n + '</div>' +
          '<div class="body"><div class="t">' + esc(l.title) + '</div>' +
          '<div class="m">' + n + ' questions' + (best != null ? ' · best ' + best + '/' + n : ' · not tried yet') + '</div></div></button>';
      });
      return h;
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
    h2 += '<div class="btnrow"><button class="btn ghost small" data-quiz-exit="1">Leave quiz</button></div>';
    return h2;
  }

  /* ---------------- notes ---------------- */
  function viewNotes() {
    var h = '<div class="h"><h2>Notes</h2><div class="rule"></div></div><div class="seg">';
    LECS.forEach(function (l) {
      h += '<button data-notelec="' + l.id + '" class="' + (S.noteLec === l.id ? 'on' : '') + '">Lecture ' + l.n + '</button>';
    });
    h += '</div>';
    var txt = S.notes[S.noteLec] || '';
    h += '<textarea class="note" id="note" placeholder="Write what you need to remember from this lecture…">' + esc(txt) + '</textarea>';
    h += '<p class="tiny muted" id="saved" style="text-align:end;margin:6px 2px 14px">Saved on this phone</p>';
    h += '<div class="h"><h2>Progress</h2><div class="rule"></div></div>';
    h += '<div class="card"><div style="display:flex;align-items:center;gap:14px">' + ring(overallPct()) +
      '<div class="small muted" style="flex:1">' + ALL.filter(function (x) { return S.known[x.id]; }).length + ' of ' + ALL.length +
      ' cards marked known across ' + LECS.length + ' lectures.</div></div></div>';
    h += '<button class="btn ghost" data-reset="1" style="margin-top:10px">Reset all progress</button>';
    h += '<div style="height:10px"></div>';
    return h;
  }

  /* ---------------- pomodoro ---------------- */
  var P = S.pomo || null;
  var pomoTimer = null;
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
    if (chip) {
      chip.textContent = pomoLabel();
      chip.classList.toggle('on', !!(P && P.running));
    }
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
      P.running = false;
      P.endAt = 0;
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
      g.gain.value = 0.0001;
      o.connect(g); g.connect(ac.destination);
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
  function pomoReset() {
    P = { mode: 'work', left: 25 * 60, running: false, endAt: 0 };
    S.pomo = P; saveNow(); drawPomo();
  }
  function openPomo(open) {
    el('pomo').classList.toggle('open', open);
    el('scrim').classList.toggle('on', open);
    drawPomo();
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-lec],[data-back],[data-goto],[data-lang],[data-known],[data-recall],[data-reveal],[data-again],[data-got],[data-recall-again],[data-recall-exit],[data-quizlec],[data-opt],[data-next],[data-quiz-exit],[data-notelec],[data-reset],[data-tab]') : null;
    if (!t) return;

    if (t.hasAttribute('data-tab')) { setTab(t.getAttribute('data-tab')); return; }
    if (t.hasAttribute('data-lec')) {
      curLec = t.getAttribute('data-lec'); route = { name: 'lecture' };
      tab = 'study';
      document.querySelectorAll('#tabbar button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === 'study'); });
      render(); return;
    }
    if (t.hasAttribute('data-back')) { route = { name: 'study' }; render(); return; }
    if (t.hasAttribute('data-goto')) {
      var gid = t.getAttribute('data-goto'), gx = BY_ID[gid];
      if (!gx) return;
      curLec = gx.lec; route = { name: 'lecture' }; searchQ = '';
      render();
      setTimeout(function () {
        var card = el('card-' + gid);
        if (card) {
          card.scrollIntoView({ block: 'center', behavior: 'smooth' });
          card.style.borderColor = 'rgba(198,255,94,.8)';
          setTimeout(function () { card.style.borderColor = ''; }, 1800);
        }
      }, 60);
      return;
    }
    if (t.hasAttribute('data-lang')) {
      var id = t.getAttribute('data-id'), lang = t.getAttribute('data-lang');
      if (lang === 'ar') S.ar[id] = !S.ar[id];
      else delete S.ar[id];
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
      if (kc) {
        kc.classList.toggle('known', !!S.known[kid]);
        t.innerHTML = S.known[kid] ? '&#10003;' : '&#9675;';
      }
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
    if (t.hasAttribute('data-recall-again')) { buildRecall(recall.lec); return; }
    if (t.hasAttribute('data-recall-exit')) { recall = null; render(); return; }
    if (t.hasAttribute('data-quizlec')) { startQuiz(t.getAttribute('data-quizlec')); return; }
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
        el('view').innerHTML = '<div class="card"><div class="score">' + quiz.score + '/' + quiz.qs.length + '</div>' +
          '<p class="empty">' + (quiz.score === quiz.qs.length ? 'Every one right.' : quiz.score >= quiz.qs.length * 0.7 ? 'Solid. Review the misses.' : 'Worth another pass through the cards.') + '</p></div>' +
          '<div class="btnrow"><button class="btn primary" data-quizlec="' + quiz.lec + '">Try again</button></div>' +
          '<div class="btnrow"><button class="btn ghost" data-quiz-exit="1">Back to lectures</button></div>';
        quiz = null;
        return;
      }
      return;
    }
    if (t.hasAttribute('data-quiz-exit')) { quiz = null; render(); return; }
    if (t.hasAttribute('data-notelec')) { S.noteLec = t.getAttribute('data-notelec'); saveNow(); render(); return; }
    if (t.hasAttribute('data-reset')) {
      if (confirm('Clear all progress, notes and language choices on this phone?')) {
        S = { known: {}, ar: {}, notes: {}, quiz: {}, pomo: null, noteLec: 'L1' };
        saveNow(); render();
      }
      return;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') { searchQ = e.target.value; var v = el('view'); v.innerHTML = viewStudy(); var inp = el('q'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
    if (e.target.id === 'note') {
      S.notes[S.noteLec] = e.target.value; save();
      var sv = el('saved'); if (sv) { sv.textContent = 'Saving…'; clearTimeout(sv._t); sv._t = setTimeout(function () { sv.textContent = 'Saved on this phone'; }, 700); }
    }
  });

  /* header + pomo wiring */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('#tabbar button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === 'study');
    });
    var m = (location.search || '').match(/[?&]lec=(L\d)/);
    if (m && lecById(m[1])) { curLec = m[1]; route = { name: 'lecture' }; }
    el('pomo-chip').addEventListener('click', function () { openPomo(true); });
    el('scrim').addEventListener('click', function () { openPomo(false); });
    el('pomo-close').addEventListener('click', function () { openPomo(false); });
    el('pomo-start').addEventListener('click', pomoStart);
    el('pomo-reset').addEventListener('click', pomoReset);
    render();
    drawPomo();
    pomoTimer = setInterval(pomoTick, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { pomoTick(); } });
    updateNet();
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  });

  function updateNet() {
    var d = el('netdot'), l = el('nettxt');
    if (!d) return;
    var on = navigator.onLine;
    d.className = 'dot' + (on ? '' : ' off');
    l.textContent = on ? '' : 'offline';
  }
})();
