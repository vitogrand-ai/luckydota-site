/* LuckyDraft — сайт для зрителей (только просмотр).
   Данные приходят из программы LuckyDraft HUD: программа держит этот сайт открытым у организатора
   и раз в несколько секунд передаёт ему свежие данные, а сайт сохраняет их в общую базу.
   Все, у кого есть ссылка, видят обновления онлайн. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var KEYS = { tour: 'luckyhud:tour:v2', po: 'luckyhud:po:v1', players: 'luckyhud:players:v1' };

  // ---------- вкладки ----------
  function fitPreview() {
    document.querySelectorAll('.preview').forEach(function (pv) {
      var f = pv.querySelector('iframe'); if (pv.clientWidth) f.style.transform = 'scale(' + (pv.clientWidth / 1920) + ')';
    });
  }
  window.addEventListener('resize', fitPreview);
  document.querySelectorAll('#tabs button').forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x === b); $(x.dataset.tab).hidden = x !== b; });
      try { localStorage.setItem('luckysite:tab', b.dataset.tab); } catch (e) {}
      document.body.classList.toggle('draft-on', b.dataset.tab === 'tabDraft');
      if (b.dataset.tab === 'tabDraft') openDraft();
      fitPreview();
      if (b.dataset.tab === 'tabPlayers') renderPlayers();
      if (b.dataset.tab === 'tabPO') renderPO();
    };
  });
  // ---------- LuckyDraft: драфт открывается во вкладке, загружается только по кнопке ----------
  function placeDraft() {
    var f = $('draftFrame'); if (!f || $('tabDraft').hidden) return;
    window.scrollTo(0, 0);
    var top = Math.round($('tabs').getBoundingClientRect().bottom);
    f.style.top = top + 'px'; f.style.height = (window.innerHeight - top) + 'px';
  }
  function openDraft() {
    var f = $('draftFrame');
    if (!f.getAttribute('src')) f.setAttribute('src', 'draft.html');
    placeDraft();
  }
  window.addEventListener('resize', placeDraft);
  try { var t = localStorage.getItem('luckysite:tab'); if (t === 'tabDraft') t = 'tabLD3'; if (t && $(t)) document.querySelector('#tabs button[data-tab="' + t + '"]').click(); } catch (e) {}
  fitPreview();

  // ---------- Play-Offs (только сетка) ----------
  function renderPO() {
    var PO = window.LuckyPO, T = window.LuckyTour, AR = window.LuckyArchive; if (!PO || !T || !AR) return;
    var st = PO.resolve(PO.load()), champ = PO.champion(st), tour = T.load(), seed = {};
    tour.groups.forEach(function (g, gi) {
      var L = String(g.name).replace(/Б\s*$/, 'B').replace(/^Группа\s*/, '');
      T.standings(tour, gi).forEach(function (r) { seed[r.id] = L + r.place; });
    });
    function emb(id) { var l = id && T.team(id).logo; return l ? '<img class="br-e" src="' + esc(l) + '" alt="">' : '<span class="br-e none"></span>'; }
    function match(sr) {
      var sc = PO.score(sr);
      var maps = sr.maps.filter(function (m) { return m.w; }).map(function (m, i) {
        var tt = T.fmtTime(m.t); return '<span>' + (i + 1) + ': ' + esc(T.team(sr[m.w]).name) + (tt ? ' · ' + tt : '') + '</span>'; }).join('');
      return '<div class="ar-m"><div class="ar-bo">BO' + sr.bo + '</div>' + ['a', 'b'].map(function (k) {
        var id = sr[k];
        return '<div class="ar-t' + (sc.win ? (sc.win === k ? ' w' : ' l') : '') + '"><span class="ar-seed">' + esc(seed[id] || '') + '</span>' + emb(id) +
          '<span class="ar-tn' + (id ? '' : ' wait') + '">' + (id ? esc(T.team(id).name) : '—') + '</span>' +
          '<span class="po-n">' + (sc.played ? (k === 'a' ? sc.a : sc.b) : '') + '</span></div>';
      }).join('') + (maps ? '<div class="site-maps">' + maps + '</div>' : '') + '</div>';
    }
    $('poBox').innerHTML = '<div class="ar-hero"><div><div class="ar-k">LuckyDraft 3 · плей-офф</div><div class="ar-big">1/2 финала BO3 · финал BO5</div></div>' +
      '<div class="ar-champ' + (champ ? '' : ' mut') + '">' + (champ ? 'Победитель: <b>' + esc(T.team(champ).name) + '</b>' : 'Плей-офф ещё впереди') + '</div></div>' +
      '<h2 class="ar-h">Сетка</h2>' +
      AR.bracketLayout([{ t: '1/2 финала · BO3', items: [match(st.series[0]), match(st.series[1])] }, { t: 'Финал · BO5', items: [match(st.series[2])] }],
        '<div class="ar-win' + (champ ? '' : ' wait') + '">' + AR.CUP + (champ && T.team(champ).logo ? '<img class="ar-we" src="' + esc(T.team(champ).logo) + '" alt="">' : '') + '<b>' + (champ ? esc(T.team(champ).name) : '?') + '</b></div>');
  }

  // ---------- Игроки (только просмотр) ----------
  var pv = { season: '', basket: 0, q: '', sort: '', dir: 1, teams: [] };
  // колонки, по которым можно сортировать: клик по заголовку — по возрастанию, ещё клик — по убыванию
  var SORTS = { nick: 'text', team: 'team', cap: 'bool', peak: 'rating', cur: 'rating', freq: 'freq', hours: 'num', fb: 'num', dk: 'num', ramp: 'num', season: 'season' };
  function renderPlayers() {
    var P = window.LuckyPlayers; if (!P) return;
    var st = P.load(), lib = window.LUCKY_TEAMS || [];
    function teamName(id) { for (var i = 0; i < lib.length; i++) if (lib[i].id === id) return lib[i].name; return id || ''; }
    var tours = {};
    st.players.forEach(function (p) { var k = P.key(p.nick), n = parseInt(p.season, 10); if (!k || isNaN(n)) return; (tours[k] = tours[k] || []); if (tours[k].indexOf(n) < 0) tours[k].push(n); });
    var cnt = {}; st.players.forEach(function (p) { cnt[p.season] = (cnt[p.season] || 0) + 1; });
    $('spSeasons').innerHTML = '<button data-s=""' + (pv.season ? '' : ' class="on"') + '>Все турниры</button>' + st.seasons.map(function (s) {
      return '<button data-s="' + esc(s) + '"' + (pv.season === s ? ' class="on"' : '') + '>' + esc(s) + ' <small>' + (cnt[s] || 0) + '</small></button>'; }).join('');
    $('spSeasons').querySelectorAll('button').forEach(function (b) { b.onclick = function () { pv.season = b.dataset.s; renderPlayers(); }; });
    document.querySelectorAll('#spBaskets button').forEach(function (b) {
      b.classList.toggle('on', +b.dataset.b === pv.basket);
      b.onclick = function () { pv.basket = +b.dataset.b; renderPlayers(); };
    });
    var tc = {}, order = [];
    st.players.forEach(function (p) {
      if (pv.season && p.season !== pv.season) return; if (pv.basket && +p.basket !== pv.basket) return;
      var k = p.team || ''; if (!(k in tc)) { tc[k] = 0; order.push(k); } tc[k]++; });
    pv.teams = pv.teams.filter(function (k) { return k in tc; });
    order.sort(function (x, y) { if (!x) return 1; if (!y) return -1; return teamName(x).toLowerCase() < teamName(y).toLowerCase() ? -1 : 1; });
    $('spTeamsSeg').innerHTML = '<button data-all="1"' + (pv.teams.length ? '' : ' class="on"') + '>Все команды</button>' +
      order.map(function (k) { return '<button data-t="' + esc(k) + '"' + (pv.teams.indexOf(k) >= 0 ? ' class="on"' : '') + '>' + esc(k ? teamName(k) : 'Без команды') + ' <small>' + tc[k] + '</small></button>'; }).join('');
    $('spTeamsSeg').querySelectorAll('button').forEach(function (b) { b.onclick = function () {
      if (b.hasAttribute('data-all')) pv.teams = []; else { var i = pv.teams.indexOf(b.dataset.t); if (i >= 0) pv.teams.splice(i, 1); else pv.teams.push(b.dataset.t); }
      renderPlayers(); }; });
    var q = pv.q.trim().toLowerCase();
    var list = st.players.filter(function (p) {
      return (!pv.season || p.season === pv.season) && (!pv.basket || +p.basket === pv.basket) && (!pv.teams.length || pv.teams.indexOf(p.team || '') >= 0) &&
        (!q || (p.nick + ' ' + teamName(p.team)).toLowerCase().indexOf(q) >= 0);
    });
    function val(p, k) {
      var t = SORTS[k], v = p[k];
      if (t === 'num') { var n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
      if (t === 'rating') { var r = P.RATINGS.indexOf(v); return r < 0 ? null : r; }
      if (t === 'freq') { var f = P.FREQ.indexOf(v); return f < 0 ? null : f; }
      if (t === 'bool') return v ? 1 : 0;
      if (t === 'season') return st.seasons.indexOf(v);
      if (t === 'team') return teamName(v).toLowerCase() || null;
      return String(v || '').toLowerCase() || null;
    }
    list.sort(function (a, b) {
      if (pv.sort) {
        var x = val(a, pv.sort), y = val(b, pv.sort);
        if (x === null && y !== null) return 1;          // пустые значения — всегда внизу
        if (y === null && x !== null) return -1;
        if (x !== null && y !== null) { if (x < y) return -pv.dir; if (x > y) return pv.dir; }
      }
      return (a.basket || 9) - (b.basket || 9) || st.seasons.indexOf(b.season) - st.seasons.indexOf(a.season) || (String(a.nick).toLowerCase() < String(b.nick).toLowerCase() ? -1 : 1);
    });
    var BC = P.BASKETS;
    var th = function (k, t) { return SORTS[k] ? '<th class="s' + (pv.sort === k ? (pv.dir > 0 ? ' up' : ' down') : '') + '" data-k="' + k + '">' + t + '</th>' : '<th>' + t + '</th>'; };
    $('spTable').innerHTML = '<tr><th>#</th>' + th('nick', 'Ник') + th('team', 'Команда') + th('cap', 'Кэп') + th('peak', 'Пик') + th('cur', 'Текущий') + th('freq', 'Частота') +
      th('hours', 'Часы') + th('fb', 'ФБ') + th('dk', 'ФБ ДК') + th('ramp', 'Рампага') + th('season', 'Сезон') + '<th>Турниры</th></tr>' +
      list.map(function (p, i) {
        return '<tr style="--bc:' + (BC[p.basket] || '#3a4350') + '"><td class="n">' + (i + 1) + '</td><td class="nk">' + esc(p.nick) + (window.LuckyChamps ? window.LuckyChamps.badge(p.nick) : '') + '</td><td>' + esc(teamName(p.team)) + '</td>' +
          '<td class="c">' + (p.cap ? '<em class="ar-cap">кэп</em>' : '') + '</td><td>' + esc(p.peak) + '</td><td>' + esc(p.cur) + '</td><td>' + esc(p.freq) + '</td>' +
          '<td class="c">' + esc(p.hours) + '</td><td class="c">' + esc(p.fb) + '</td><td class="c">' + esc(p.dk) + '</td><td class="c">' + esc(p.ramp) + '</td>' +
          '<td>' + esc(p.season) + '</td><td><span class="tours">' + (tours[P.key(p.nick)] || []).sort().map(function (n) {
            return '<i class="' + (n === parseInt(p.season, 10) ? 'me' : '') + '">' + n + '</i>'; }).join('') + '</span></td></tr>';
      }).join('');
    $('spCount').textContent = 'Игроков: ' + list.length;
  }
  $('spSearch').oninput = function (e) { pv.q = e.target.value; renderPlayers(); };
  $('spTable').addEventListener('click', function (e) {
    var h = e.target.closest('th[data-k]'); if (!h) return;
    var k = h.dataset.k;
    if (pv.sort === k) pv.dir = -pv.dir; else { pv.sort = k; pv.dir = SORTS[k] === 'bool' ? -1 : 1; }   // «Кэп» — сначала капитаны
    renderPlayers();
  });

  function rerenderAll() {
    if (window.__ld3Build) try { window.__ld3Build(); } catch (e) {}
    renderPO(); renderPlayers();
  }
  rerenderAll();

  // ---------- онлайн-данные ----------
  function stamp(ms) {
    if (!ms) return;
    var d = new Date(ms);
    $('siteStatus').textContent = 'данные обновлены ' + d.toLocaleDateString('ru-RU') + ' в ' + d.toLocaleTimeString('ru-RU');
  }
  // убираем ссылки на локальные картинки драфтов/лобби — на сайте их не открыть
  function stripLocal(json) {
    return json.replace(/"(draft|lobby)":"(file:[^"]*|data:[^"]*)"/g, '"$1":""');
  }

  (async function () {
    var db = window.claude && (await window.claude.use('db'));
    if (!db) { $('siteStatus').textContent = 'онлайн-обновления недоступны'; return; }
    var last = {}, latest = 0;
    var isHost = false;   // эта страница открыта в программе и сама пишет данные — ей опрос не нужен
    // окно «Инфо» (драфт/лобби/состав) у каждого зрителя своё: что открыл ведущий, зрителю не показываем
    function withViewerDraft(json) {
      try {
        var remote = JSON.parse(json), cur = null;
        try { cur = JSON.parse(localStorage.getItem(KEYS.tour) || 'null'); } catch (e) {}
        remote.draft = cur && cur.draft || null;
        json = JSON.stringify(remote);
      } catch (e) {}
      return json;
    }
    function apply(name, snap) {
      if (!snap || !snap.exists) return;
      var d = snap.data() || {};
      if (typeof d.json !== 'string' || d.json === last[name]) { if (d.at) { latest = Math.max(latest, d.at); stamp(latest); } return; }
      last[name] = d.json;
      try { localStorage.setItem(KEYS[name], name === 'tour' && !isHost ? withViewerDraft(d.json) : d.json); } catch (e) {}
      if (d.at) { latest = Math.max(latest, d.at); stamp(latest); }
      rerenderAll();
    }
    Object.keys(KEYS).forEach(function (name) {
      var ref = db.doc('sync/' + name);
      var timer = setTimeout(function () { if (!latest) $('siteStatus').textContent = 'жду данные…'; }, 10000);
      ref.onSnapshot(function (snap) { clearTimeout(timer); apply(name, snap); },
        function () { $('siteStatus').textContent = 'нет связи с базой данных'; });
    });
    // страховка от задержек живой подписки: зритель сам проверяет таблицу каждую секунду, плей-офф и игроков — каждые 3 с
    (function () {
      var tick = 0, every = 1000, busyPoll = false;
      async function poll() {
        if (isHost) return;
        if (!busyPoll && !document.hidden) {
          busyPoll = true;
          var names = tick % 3 === 0 ? ['tour', 'po', 'players'] : ['tour'];
          tick++;
          try {
            for (var i = 0; i < names.length; i++) apply(names[i], await db.doc('sync/' + names[i]).get());
            every = 1000;
          } catch (e) {
            if (e && e.code === 'resource_exhausted') every = Math.min(every * 2, 8000);
            if (e && (e.code === 'revoked' || e.code === 'not_granted')) { busyPoll = false; return; }
          }
          busyPoll = false;
        }
        setTimeout(poll, every);
      }
      setTimeout(poll, 1000);
    })();

    // приём данных от программы LuckyDraft HUD (она открывает этот сайт у организатора и передаёт данные сюда)
    var busy = false, queued = null;
    async function push(data) {
      if (busy) { queued = data; return; }
      busy = true;
      try {
        for (var name in KEYS) {
          if (typeof data[name] !== 'string') continue;
          var json = name === 'tour' || name === 'po' ? stripLocal(data[name]) : data[name];
          if (json === last[name]) continue;
          await db.doc('sync/' + name).set({ json: json, at: Date.now() });
          last[name] = json;
        }
        window.__luckySyncOk = Date.now();
      } catch (e) { window.__luckySyncErr = String(e && (e.code || e.message) || e); }
      busy = false;
      if (queued) { var q = queued; queued = null; push(q); }
    }
    // программа загружает сюда картинки драфтов и лобби (их видят зрители по кнопке «Инфо»)
    window.__luckyUpload = async function (b64, mime) {
      var assets = await window.claude.use('assets');
      if (!assets) throw new Error('no assets');
      var bin = atob(b64), u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      var r = await assets.upload(new Blob([u8], { type: mime }));
      return '/_blob/' + r.id;
    };
    window.__luckySite = true;
    window.addEventListener('message', function (e) {
      if (e.source !== window || !e.data || !e.data.luckySync) return;
      isHost = true;
      push(e.data.luckySync);
    });
  })();
})();
