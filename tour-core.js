/* LuckyDraft — турнирная таблица группового этапа (общий код для hud.html и panel.html)
   Игры идут сквозным списком по порядку (Игра 1, 2, 3...), каждая относится к группе А или Б.
   Правила (BO2):
   2:0 — победитель 3 очка, проигравший 0.
   1:1 — кто выиграл свою карту быстрее, получает 2 очка, соперник 1. */
(function () {
  var KEY = 'luckyhud:tour:v2';

  function G(g, a, b, date, w1, w2) {
    return { g: g, a: a, b: b, date: date || '', maps: [{ w: w1 || '', t: '', draft: '', lobby: '' }, { w: w2 || '', t: '', draft: '', lobby: '' }] };
  }
  // старые встроенные драфты (папка drafts/) больше не используются — драфты загружаются в панели
  function okDraft(d) { return d && !/^drafts\//.test(d) ? d : ''; }

  var DEFAULT = {
    v: 2,
    show: false,
    draft: null,        // открытая на экране картинка: { n: игра (с 0), k: 0/1 — драфт карты 1/2, 2/3 — лобби карты 1/2 } или { t: id команды } — состав
    title: 'LUCKY DOTA · 3-й сезон',
    subtitle: 'Групповой этап',
    groups: [
      { name: 'Группа А', color: '#d1352b',
        teams: ['5-procentov', 'vyklyuchili-dagger', 'smert-baibek', 'komanda'], status: ['', '', '', ''] },
      { name: 'Группа Б', color: '#2f9e44',
        teams: ['spirt-team', 'za-hudi-i-dvor', 'tern-protektor', 'blizkie-fiata'], status: ['', '', '', ''] }
    ],
    // сыгранные игры: команды и победители карт уже вписаны, время — вписать в панели
    games: [
      G(0, '5-procentov', 'smert-baibek', '26.10', 'b', 'b'),
      G(0, 'vyklyuchili-dagger', 'komanda', '27.10', 'b', 'b'),
      G(1, 'tern-protektor', 'spirt-team', '', 'b', 'a'),
      G(0, '5-procentov', 'vyklyuchili-dagger', '28.10', 'a', 'a'),
      G(1, 'za-hudi-i-dvor', 'blizkie-fiata', '29.10', 'a', 'a'),
      G(1, 'tern-protektor', 'za-hudi-i-dvor', '03.11', 'a', 'a'),
      G(1, 'spirt-team', 'blizkie-fiata', '05.11', 'a', 'a'),
      G(0, 'smert-baibek', 'komanda', '09.11', 'a', 'b')
    ]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // картинка для показа: k = 0/1 — драфт карты 1/2, k = 2/3 — лобби карты 1/2
  function imageOf(gm, k) {
    if (!gm) return '';
    if (k === 0 || k === 1) return gm.maps[k] ? gm.maps[k].draft || '' : '';
    if (k === 2 || k === 3) return gm.maps[k - 2] ? gm.maps[k - 2].lobby || '' : '';
    return '';
  }

  function cleanGame(x) {
    // draft — загруженная картинка драфта карты (файл программы или data:)
    var maps = (x && Array.isArray(x.maps) ? x.maps : []).slice(0, 2);
    while (maps.length < 2) maps.push({});
    return {
      g: x && x.g === 1 ? 1 : 0, a: (x && x.a) || '', b: (x && x.b) || '', date: (x && x.date) || '',
      off: !!(x && x.off),   // «не в зачёт»: игра остаётся в списке, но очки за неё в таблицу групп не идут
      maps: maps.map(function (m) { return { w: m && (m.w === 'a' || m.w === 'b') ? m.w : '', t: (m && m.t) || '', draft: okDraft(m && m.draft), lobby: (m && m.lobby) || '' }; })
    };
  }

  function merge(s) {
    var d = clone(DEFAULT);
    if (!s || typeof s !== 'object') return d;
    ['show', 'title', 'subtitle'].forEach(function (k) { if (k in s) d[k] = s[k]; });
    (s.groups || []).slice(0, 2).forEach(function (g, i) {
      var t = d.groups[i];
      if (g.name != null) t.name = g.name;
      if (g.color) t.color = g.color;
      if (Array.isArray(g.teams)) for (var k = 0; k < 4; k++) if (g.teams[k] != null) t.teams[k] = g.teams[k];
      if (Array.isArray(g.status)) for (var k2 = 0; k2 < 4; k2++) if (g.status[k2] != null) t.status[k2] = g.status[k2];
    });
    if (Array.isArray(s.games)) {
      d.games = s.games.map(function (x) {
        var gm = cleanGame(x);
        if (x && x.lobby && !gm.maps[0].lobby) gm.maps[0].lobby = x.lobby;   // старое общее лобби игры → лобби 1-й карты
        return gm;
      });
      // один раз: игры 9 и 10 — не в зачёт (по просьбе организатора)
      if (!s.offInit) { if (d.games[8]) d.games[8].off = true; if (d.games[9]) d.games[9].off = true; }
    }
    d.offInit = true;
    if (s.draft && typeof s.draft === 'object') {
      if (s.draft.t) { if (team(s.draft.t).roster) d.draft = { t: s.draft.t }; }
      else if (imageOf(d.games[s.draft.n], s.draft.k)) d.draft = { n: s.draft.n, k: s.draft.k };
    }
    return d;
  }

  function raw() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function load() { try { return merge(JSON.parse(raw())); } catch (e) { return clone(DEFAULT); } }

  var bc = null;
  try { bc = new BroadcastChannel('luckytour'); } catch (e) {}

  function save(st) {
    localStorage.setItem(KEY, JSON.stringify(st));
    if (bc) try { bc.postMessage('changed'); } catch (e) {}
  }

  function subscribe(cb) {
    var last = raw();
    function check() { var cur = raw(); if (cur !== last) { last = cur; cb(load()); } }
    window.addEventListener('storage', function (e) { if (e.key === KEY) check(); });
    if (bc) bc.onmessage = check;
    setInterval(check, 300);
  }

  function team(id) {
    var lib = window.LUCKY_TEAMS || [];
    for (var i = 0; i < lib.length; i++) if (lib[i].id === id) return lib[i];
    return { id: id || '', name: id || '—', logo: '', roster: '' };
  }

  // «40:12», «1:00:27», «40.12», «40 12» или просто «40» (минуты) → секунды
  // Время карты:
  //   «32:16»     — минуты:секунды (обычный случай)
  //   «1:00:27»   — часы:минуты:секунды (первое число до 5)
  //   «60:00:27»  — так тоже можно: 60 минут 00 сек и ещё 27 сек = час и 27 секунд
  // На экране время показывается ровно так, как вписано.
  function parts(t) {
    if (t == null) return null;
    var s = String(t).trim();
    if (!s) return null;
    var p = s.split(/\s*[:.,\s]\s*/);
    if (p.length < 2 || p.length > 3 || p.some(function (x) { return !/^\d{1,3}$/.test(x); })) return null;
    return p.map(Number);
  }
  function parseTime(t) {
    var p = parts(t);
    if (!p) return NaN;
    if (p.length === 2) return p[1] < 60 ? p[0] * 60 + p[1] : NaN;
    if (p[1] >= 60 || p[2] >= 60) return NaN;
    if (p[0] <= 5) return p[0] * 3600 + p[1] * 60 + p[2];      // 1:00:27
    return p[0] * 60 + p[1] + p[2];                             // 60:00:27
  }
  function fmtTime(t) {
    var p = parts(t);
    if (!p || isNaN(parseTime(t))) return '';
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    return p[0] + ':' + p.slice(1).map(two).join(':');
  }

  // итог игры: state = none | live | needtime | done
  function result(game) {
    var w1 = game.maps[0].w, w2 = game.maps[1].w;
    var mapsA = (w1 === 'a') + (w2 === 'a'), mapsB = (w1 === 'b') + (w2 === 'b');
    var r = { state: 'none', mapsA: mapsA, mapsB: mapsB, ptsA: 0, ptsB: 0, faster: '' };
    if (!w1 && !w2) return r;
    if (!w1 || !w2) { r.state = 'live'; return r; }
    if (mapsA === 2) { r.state = 'done'; r.ptsA = 3; return r; }
    if (mapsB === 2) { r.state = 'done'; r.ptsB = 3; return r; }
    var t1 = parseTime(game.maps[0].t), t2 = parseTime(game.maps[1].t);
    if (isNaN(t1) || isNaN(t2) || t1 === t2) { r.state = 'needtime'; return r; }
    r.faster = game.maps[t1 < t2 ? 0 : 1].w;
    r.ptsA = r.faster === 'a' ? 2 : 1;
    r.ptsB = r.faster === 'b' ? 2 : 1;
    r.state = 'done';
    return r;
  }

  function standings(st, gi) {
    var g = st.groups[gi], byId = {};
    var rows = g.teams.map(function (id, i) {
      var r = { idx: i, id: id, team: team(id), played: 0, mw: 0, ml: 0, pts: 0, status: g.status[i] || '' };
      byId[id] = r; return r;
    });
    st.games.forEach(function (gm) {
      if (gm.g !== gi || gm.off) return;
      var r = result(gm), A = byId[gm.a], B = byId[gm.b];
      if (r.state !== 'done' || !A || !B || A === B) return;
      A.played++; B.played++;
      A.mw += r.mapsA; A.ml += r.mapsB; B.mw += r.mapsB; B.ml += r.mapsA;
      A.pts += r.ptsA; B.pts += r.ptsB;
    });
    var rank = { go: 0, '': 1, home: 2 };
    var out = function (r) { return r.status === 'home' ? 1 : 0; };
    var sorted = rows.slice().sort(function (x, y) {
      // вылетевшие («Отлетели») всегда ниже тех, кто ещё в борьбе; дальше — очки, разница карт, выигранные карты
      return (out(x) - out(y)) || (y.pts - x.pts) || ((y.mw - y.ml) - (x.mw - x.ml)) || (y.mw - x.mw) ||
             (rank[x.status] - rank[y.status]) || (x.idx - y.idx);
    });
    sorted.forEach(function (r, i) { r.place = i + 1; });
    return sorted;
  }

  // пары внутри группы, для которых ещё нет игры в списке
  // onlyDone = true: считать пару закрытой, только если игра уже доиграна
  function remaining(st, gi, onlyDone) {
    var ids = st.groups[gi].teams, out = [];
    for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) {
      var a = ids[i], b = ids[j];
      var has = st.games.some(function (gm) { return gm.g === gi && ((gm.a === a && gm.b === b) || (gm.a === b && gm.b === a)) && !gm.off && (!onlyDone || result(gm).state === 'done'); });
      if (!has) out.push([a, b]);
    }
    return out;
  }

  function newGame(st) {
    var last = st.games[st.games.length - 1];
    var gi = last ? last.g : 0;
    var rem = remaining(st, gi);
    if (!rem.length) { gi = 1 - gi; rem = remaining(st, gi); }
    var pair = rem[0] || [st.groups[gi].teams[0], st.groups[gi].teams[1]];
    var gm = G(gi, pair[0], pair[1], '');
    return gm;
  }

  window.LuckyTour = { KEY: KEY, DEFAULT: DEFAULT, load: load, save: save, subscribe: subscribe, team: team,
    parseTime: parseTime, fmtTime: fmtTime, imageOf: imageOf, result: result, standings: standings, remaining: remaining, newGame: newGame, clone: clone };
})();
