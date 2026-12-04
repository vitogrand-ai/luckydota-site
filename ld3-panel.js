/* Вкладка «LuckyDraft 3» — текущий турнир в том же виде, что LuckyDraft 1 и 2. Только просмотр:
   группы, очки, команды и эмблемы — из «Group Stage», плей-офф — из «Play-Offs», составы и корзины — из «Игроков». */
(function () {
  var box = document.getElementById('ld3Box');
  if (!box || !window.LuckyArchive || !window.LuckyTour || !window.LuckyPO) return;
  var T = window.LuckyTour, AR = window.LuckyArchive, PO = window.LuckyPO, esc = AR.esc;
  var SEASON = '3-й сезон';

  function build() {
    var tour = T.load();
    var players = window.LuckyPlayers ? window.LuckyPlayers.load().players.filter(function (p) { return p.season === SEASON; }) : [];
    var name = function (id) { return T.team(id).name; };

    // группы: матрица результатов по картам + очки по нашей системе
    var seed = {}, status = {}, ids = [];
    var groups = tour.groups.map(function (g, gi) {
      var st = T.standings(tour, gi), byIdx = {};
      st.forEach(function (r) { byIdx[r.idx] = r; });
      var gname = String(g.name).replace(/Б\s*$/, 'B');   // на этой вкладке — латинская B
      var L = gname.replace(/^Группа\s*/, '');
      var rows = g.teams.map(function (id, i) {
        ids.push(id);
        var r = byIdx[i];
        seed[id] = L + r.place; status[id] = r.status;
        var res = g.teams.map(function (other, j) {
          if (i === j) return null;
          // игра «не в зачёт» тоже показывает счёт, но очков не даёт (очки считает standings); если есть зачётная — берём её
          // все сыгранные игры этой пары по порядку, через запятую: «2:0, 1:1» (вторая может быть «не в зачёт» — очков не даёт)
          var sc = tour.games.filter(function (x) { return x.g === gi && ((x.a === id && x.b === other) || (x.a === other && x.b === id)); })
            .map(function (gm) { var rr = T.result(gm); return rr.state !== 'done' ? '' : gm.a === id ? rr.mapsA + ':' + rr.mapsB : rr.mapsB + ':' + rr.mapsA; })
            .filter(Boolean);
          return sc.join(', ');
        });
        return { team: name(id), res: res, pts: r.pts, place: r.place + ' место', status: r.status };
      });
      return { name: gname, rows: rows };
    });

    // команды с эмблемами и составами из «Игроков»
    var teams = ids.map(function (id) {
      var t = T.team(id), nm = t.name.toLowerCase();
      var pl = players.filter(function (p) { return p.team === id || String(p.team).toLowerCase() === nm; })
        .map(function (p) { return { nick: p.nick, name: p.name, cap: p.cap, basket: p.basket }; });
      return { name: t.name, logo: t.logo, players: pl };
    });

    var baskets = [1, 2, 3, 4, 5].map(function (b) {
      return { title: 'Корзина ' + b, players: players.filter(function (p) { return +p.basket === b; })
        .sort(function (x, y) { return String(x.nick).toLowerCase() < String(y.nick).toLowerCase() ? -1 : 1; })
        .map(function (p) { return { nick: p.nick, name: p.name }; }) };
    });

    var stageBase = {};
    ids.forEach(function (id) { stageBase[name(id)] = status[id] === 'go' ? 'плей-офф' : status[id] === 'home' ? 'не вышли из группы' : 'группа'; });

    // плей-офф — из вкладки Play-Offs (только просмотр)
    var po = PO.resolve(PO.load()), champ = PO.champion(po);
    function emb(id) { var l = id && T.team(id).logo; return l ? '<img class="br-e" src="' + esc(l) + '" alt="">' : '<span class="br-e none"></span>'; }
    var INFO_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M15 10v10"/></svg>';
    function match(sr, si) {
      var sc = PO.score(sr), has = sr.maps.some(function (m) { return m.draft || m.lobby; });
      var infoBtn = '<button class="ld3i ' + (si === 2 ? 'fin' : 'sf') + (has ? '' : ' off') + '" data-si="' + si + '"' + (has ? '' : ' disabled') +
        ' title="' + (has ? 'Драфты и лобби серии' : 'Драфты и лобби ещё не загружены') + '">' + INFO_ICON + 'Инфо</button>';
      return '<div class="ar-m"><div class="ar-bo">BO' + sr.bo + '</div>' + infoBtn + ['a', 'b'].map(function (k) {
        var id = sr[k];
        return '<div class="ar-t' + (sc.win ? (sc.win === k ? ' w' : ' l') : '') + '"><span class="ar-seed">' + esc(seed[id] || '') + '</span>' + emb(id) +
          '<span class="ar-tn' + (id ? '' : ' wait') + '">' + (id ? esc(name(id)) : '—') + '</span>' +
          '<span class="po-n">' + (sc.played ? (k === 'a' ? sc.a : sc.b) : '') + '</span></div>';
      }).join('') + '</div>';
    }
    var bracket = AR.bracketLayout([{ t: '1/2 финала · BO3', items: [match(po.series[0], 0), match(po.series[1], 1)] }, { t: 'Финал · BO5', items: [match(po.series[2], 2)] }],
      '<div class="ar-win' + (champ ? '' : ' wait') + '">' + AR.CUP + (champ && T.team(champ).logo ? '<img class="ar-we" src="' + esc(T.team(champ).logo) + '" alt="">' : '') + '<b>' + (champ ? esc(name(champ)) : '?') + '</b></div>');
    var fin = [po.series[2].a, po.series[2].b];
    var nm = function (id) { return id ? name(id) : ''; };
    box.innerHTML = AR.render({
      oppLogos: true,
      label: 'LuckyDraft 3 · 3-й сезон · завершён 26 ноября 2026',
      // комментаторы трансляции и ссылка на запись — рядом с заголовком «Плей-офф»
      playoffCaption: '<span class="ld3c">🎙 Комментировали Владимир RodjER и Алексей Fiat · ' +
        '<a href="https://t.me/fiatlabpoker/1411" target="_blank" rel="noopener">запись трансляции ↗</a> · ' +
        '<a href="#ld3rules" class="ld3rl">правила ↓</a></span>',
      data: { teams: teams, groups: groups, baskets: baskets,
        playoff: { sf: po.series.slice(0, 2).map(function (m) { return { a: nm(m.a), b: nm(m.b), win: nm(PO.winnerId(m)) }; }), final: { a: nm(fin[0]), b: nm(fin[1]), win: nm(champ) } } },
      bracketHtml: bracket, stageBase: stageBase,
      champText: champ ? 'Победитель: <b>' + esc(name(champ)) + '</b>' : 'Плей-офф ещё впереди',
      groupCaption: '', teamsCaption: ''
    });
    // блок правил — сразу под шапкой; при перерисовке остаётся раскрытым, если зритель его открыл
    var hero = box.querySelector('.ar-hero');
    if (hero) hero.insertAdjacentHTML('afterend', RULES.replace('<details', '<details' + (rulesOpen ? ' open' : '')));
  }

  // ---------- правила 3-го сезона ----------
  var rulesOpen = false;
  function stage(title, sub, items) {
    return '<div class="ld3r-s"><h4>' + title + ' <small>' + sub + '</small></h4><ol>' +
      items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>';
  }
  var RULES = '<details class="ld3r" id="ld3rules"><summary>Правила турнира</summary><div class="ld3r-g">' +
    stage('Групповой этап', 'BO2', [
      'Две группы по 4 команды. Матч — две карты, драфт <b>Classic Lucky Draft</b>.',
      '<b>2:0</b> — победитель получает 3 очка, проигравший 0.',
      '<b>1:1</b> — команда, которая быстрее выиграла свою карту, получает 2 очка, соперник 1.',
      'Две лучшие команды группы выходят в плей-офф: A1 против B2, B1 против A2.'
    ]) +
    stage('Полуфинал', 'BO3', [
      '<b>All Random</b> — без банов, все герои случайные.',
      '<b>Зеркальный пик</b> — команды меняются героями из 1-й карты.',
      '<b>Only One Type Crazy Draft</b> — случайно выбирается 1 из 4 атрибутов, дальше Captains Mode в нашей версии.'
    ]) +
    stage('Финал', 'BO5', [
      '<b>All Random Deathmatch</b>',
      '<b>Only One Type Crazy Draft</b>',
      '<b>Classic Lucky Draft</b> — как в группах.',
      '<b>Only One Type Crazy Draft</b>',
      '<b>Captains Mode</b> + по одному антипику.'
    ]) + '</div></details>';

  // ---------- окно «Инфо» серии: драфты и лобби карт, кнопки всегда на одних местах ----------
  var css = document.createElement('style');
  css.textContent =
    '.ld3 .ld3c{text-transform:none;letter-spacing:0;font-weight:600;font-size:14px;margin-left:10px;color:#c9d0da}' +
    '.ld3 .ld3c a{color:#f2b33d;text-decoration:none;border-bottom:1px solid rgba(242,179,61,.4);transition:opacity .15s ease-out}' +
    '.ld3 .ld3c a:hover{border-bottom-color:#f2b33d}.ld3 .ld3c a:active{opacity:.7}' +
    '.ld3 .ld3c a:focus-visible{outline:2px solid #f2b33d;outline-offset:2px;border-radius:2px}' +
    '.ld3 .ld3r{margin:14px 0 4px;border-radius:12px;background:linear-gradient(180deg,#171c23,#12161b);' +
    'box-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 8px 24px rgba(242,179,61,.05),0 2px 6px rgba(0,0,0,.35)}' +
    '.ld3 .ld3r summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;padding:14px 18px;font-weight:800;font-size:15px;letter-spacing:.02em;color:#e6eaef;border-radius:12px}' +
    '.ld3 .ld3r summary::-webkit-details-marker{display:none}' +
    '.ld3 .ld3r summary::before{content:"▸";color:#f2b33d;display:inline-block;transition:transform .2s cubic-bezier(.2,.8,.2,1)}' +
    '.ld3 .ld3r[open] summary::before{transform:rotate(90deg)}' +
    '.ld3 .ld3r summary:hover{color:#fff}.ld3 .ld3r summary:active{opacity:.8}' +
    '.ld3 .ld3r summary:focus-visible{outline:2px solid #f2b33d;outline-offset:-2px}' +
    '.ld3 .ld3r-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:0 18px 18px}' +
    '.ld3 .ld3r-s{background:#1d242d;border-radius:10px;padding:14px 16px;border-top:3px solid #f2b33d}' +
    '.ld3 .ld3r-s h4{margin:0 0 8px;font-size:16px;font-weight:800;color:#fff}' +
    '.ld3 .ld3r-s h4 small{font-size:12px;color:#f2b33d;margin-left:6px;letter-spacing:.06em}' +
    '.ld3 .ld3r-s ol{margin:0;padding-left:20px;font-size:15px;line-height:1.7;color:#c9d0da}' +
    '.ld3 .ld3r-s li::marker{color:#6f7884;font-weight:700}' +
    '.ld3 .ld3r-s b{color:#fff}' +
    '@media (max-width:900px){.ld3 .ld3r-g{grid-template-columns:1fr}}' +
    '.ld3 .ar-m .ld3i{position:absolute;z-index:2;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;height:44px;padding:0 14px;border-radius:9px;' +
    'background:#222932;border:1px solid rgba(255,255,255,.14);color:#e6eaef;font:700 17px/1 Inter,"Fira Sans","Segoe UI",sans-serif;letter-spacing:.02em;white-space:nowrap;transition:background .15s,border-color .15s}' +
    '.ld3 .ar-m .ld3i svg{width:1.25em;height:1.25em;fill:none;stroke:currentColor;stroke-width:2;flex:none}' +
    '.ld3 .ar-m .ld3i:hover{background:#3a4350;border-color:#5a6573;color:#fff}' +
    '.ld3 .ar-m .ld3i.off{opacity:.28;cursor:default;pointer-events:none}' +
    '.ld3 .ar-m .ld3i.sf{right:100%;margin-right:12px;top:50%;transform:translateY(-50%)}' +
    '.ld3 .ar-m .ld3i.fin{top:100%;left:50%;transform:translateX(-50%);margin-top:16px}' +
    '.ld3pop{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;background:rgba(4,5,8,.84);backdrop-filter:blur(3px);padding:12px;box-sizing:border-box}' +
    '.ld3pop .pc{width:min(1760px,100%);max-height:100%;display:flex;flex-direction:column;box-sizing:border-box;background:linear-gradient(180deg,#16191e,#0f1114);border-radius:12px;border-top:6px solid #f2b33d;' +
    'box-shadow:0 30px 80px rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.06);padding:18px 22px 20px;color:#e6eaef;font-family:Inter,"Fira Sans","Segoe UI",sans-serif}' +
    '.ld3pop .ph{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:20px;height:88px;align-items:center;margin-bottom:14px}' +
    '.ld3pop .pt{font:800 28px/1 Inter,"Fira Sans",sans-serif;text-transform:uppercase;white-space:nowrap}' +
    '.ld3pop .pv{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:19px;min-width:0}' +
    '.ld3pop .pv b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.ld3pop .pv i{font-style:normal;color:#6f7884;font-size:15px}' +
    '.ld3pop .pv img,.ld3pop .pr img{width:34px;height:34px;border-radius:5px;object-fit:cover;flex:none}' +
    '.ld3pop .pm{display:flex;justify-content:center}' +
    '.ld3pop .pr{display:flex;align-items:center;gap:10px;padding:10px 14px;background:rgba(255,255,255,.04);border-radius:8px}' +
    '.ld3pop .pr img{width:40px;height:40px}' +
    '.ld3pop .pw{font:900 22px/1 Inter,"Fira Sans",sans-serif;letter-spacing:.08em;color:#3fb950}' +
    '.ld3pop .pq{font:800 26px/1 Inter,"Fira Sans",sans-serif;color:#fff;font-variant-numeric:tabular-nums}' +
    '.ld3pop .pr.big{gap:14px;padding:8px 22px 8px 10px;border-radius:12px;background:rgba(63,185,80,.12);box-shadow:inset 0 0 0 1px rgba(63,185,80,.35)}' +
    '.ld3pop .pb{justify-self:end;display:flex;gap:8px;flex-wrap:nowrap;justify-content:flex-end}' +
    '.ld3pop .pb button{height:42px;padding:0 14px;border-radius:7px;background:#222932;border:1px solid rgba(255,255,255,.14);color:#e6eaef;cursor:pointer;font:700 15px/1 Inter,"Fira Sans",sans-serif;white-space:nowrap}' +
    '.ld3pop .pb button:hover{background:#3a4350;color:#fff}' +
    '.ld3pop .pb button.lb{background:#2b2440;border-color:#6e56cf}.ld3pop .pb button.lb:hover{background:#6e56cf}' +
    '.ld3pop .pb button.on{background:#f2b33d;border-color:#f2b33d;color:#111}' +
    '.ld3pop .pb button.off{opacity:.28;cursor:default;pointer-events:none}' +
    '.ld3pop .pi{display:block;width:100%;height:min(780px,calc(100vh - 190px));object-fit:contain;background:#08090b;border-radius:8px}';
  document.head.appendChild(css);

  var pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function openPop(si, key) {
    var po = PO.resolve(PO.load()), sr = po.series[si]; if (!sr) return;
    var items = [];
    sr.maps.forEach(function (m, i) { items.push({ k: 'd' + i, i: i, lobby: false, src: m.draft }); });
    sr.maps.forEach(function (m, i) { items.push({ k: 'l' + i, i: i, lobby: true, src: m.lobby }); });
    var cur = items.filter(function (x) { return x.k === key && x.src; })[0] || items.filter(function (x) { return x.src; })[0];
    if (!cur) return;
    var A = T.team(sr.a), B = T.team(sr.b), m = sr.maps[cur.i];
    var emb = function (t) { return t.logo ? '<img src="' + esc(t.logo) + '" alt="">' : ''; };
    var res = '';
    if (m.w) {
      var W = m.w === 'a' ? A : B, tm = T.fmtTime(m.t);
      res = cur.lobby ? '<div class="pr big">' + emb(W) + '<span class="pw">WIN</span></div>'
        : '<div class="pr">' + emb(W) + '<span class="pw">WIN</span>' + (tm ? '<span class="pq">' + tm + '</span>' : '') + '</div>';
    }
    var btns = items.map(function (x) {
      return '<button class="' + (x.lobby ? 'lb' : '') + (x === cur ? ' on' : '') + (x.src ? '' : ' off') + '" data-k="' + x.k + '"' + (x.src ? '' : ' disabled title="Не загружено"') + '>' +
        (x.lobby ? 'Лобби ' : 'Драфт ') + (x.i + 1) + '</button>';
    }).join('');
    var title = (si === 2 ? 'Финал' : 'Игра ' + (si + 1)) + ' · ' + (cur.lobby ? 'Лобби, карта ' : 'Карта ') + (cur.i + 1);
    var html = '<div class="pc"><div class="ph"><div style="min-width:0"><div class="pt">' + title + '</div>' +
      '<div class="pv">' + emb(A) + '<b>' + esc(A.name || '—') + '</b><i>vs</i><b>' + esc(B.name || '—') + '</b>' + emb(B) + '</div></div>' +
      '<div class="pm">' + res + '</div><div class="pb">' + btns + '<button class="x">✕ Закрыть</button></div></div>' +
      '<img class="pi" src="' + esc(cur.src) + '" alt=""></div>';
    if (!pop) {
      pop = document.createElement('div'); pop.className = 'ld3pop';
      pop.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (e.target === pop || (b && b.classList.contains('x'))) { closePop(); return; }
        if (b && b.dataset.k) openPop(+pop.dataset.si, b.dataset.k);
      });
      document.body.appendChild(pop);
    }
    pop.dataset.si = si; pop.innerHTML = html;
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('.ld3i'); if (b && !b.disabled) openPop(+b.dataset.si);
    // ссылка «правила» у заголовка плей-офф: раскрыть блок и прокрутить к нему
    if (e.target.closest('.ld3rl')) {
      e.preventDefault();
      var r = document.getElementById('ld3rules');
      if (r) { r.open = true; rulesOpen = true; r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
  });
  // запоминаем, раскрыт ли блок правил (событие toggle не всплывает — ловим на погружении)
  box.addEventListener('toggle', function (e) { if (e.target.id === 'ld3rules') rulesOpen = e.target.open; }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });

  // перерисовка: при открытии вкладки и при изменениях в турнирной таблице
  var tabBtn = document.querySelector('#tabs button[data-tab="tabLD3"]');
  if (tabBtn) tabBtn.addEventListener('click', build);
  window.__ld3Build = build;
  T.subscribe(build);
  PO.subscribe(build);
  build();
})();
