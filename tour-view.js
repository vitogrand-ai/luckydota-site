/* Отрисовка полноэкранной турнирной таблицы. Нужны teams.js и tour-core.js. */
(function () {
  // молния у команды, которая выиграла свою карту быстрее (при 1:1)
  var BOLT = '<svg class="bolt" viewBox="0 0 24 24" aria-label="быстрее"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function emb(t, cls) {
    if (t.logo) return '<img class="' + cls + '" src="' + esc(t.logo) + '" alt="">';
    return '<div class="' + cls + ' ini">' + esc((t.name || '?').trim().charAt(0).toUpperCase()) + '</div>';
  }
  function letter(name) { var m = String(name || '').match(/([А-ЯA-Z])\s*$/i); return m ? m[1].toUpperCase() : ''; }

  function groupHtml(st, gi) {
    var T = LuckyTour, g = st.groups[gi];
    var rows = T.standings(st, gi).map(function (r) {
      var badge = '';   // без надписей «Прошли»/«Отлетели» — строка подсвечивается зелёным или красным
      return '<div class="tv-row' + (r.status ? ' st-' + r.status : '') + '" data-id="' + esc(r.id) + '">' +
        emb(r.team, 'em') +
        '<span class="nm"><span>' + esc(r.team.name) + '</span>' + tBtn(st, r.team) + badge + '</span>' +
        '<span class="c">' + r.played + '</span>' +
        '<span class="c">' + r.mw + '–' + r.ml + '</span>' +
        '<span class="pts">' + r.pts + '</span></div>';
    }).join('');
    return '<section style="--gc:' + esc(g.color) + '">' +
      '<div class="tv-gname">' + esc(g.name) + '</div>' +
      '<div class="tv-card tv-table"><div class="tv-th"><span>Команда</span><span>М</span><span>Карты</span><span>Очки</span></div>' + rows + '</div>' +
      '</section>';
  }

  function gameHtml(st, gm, n) {
    var T = LuckyTour, g = st.groups[gm.g] || st.groups[0];
    var A = T.team(gm.a), B = T.team(gm.b), r = T.result(gm);
    var ca = '', cb = '';
    if (r.state === 'done') { ca = r.ptsA > r.ptsB ? 'w' : 'l'; cb = r.ptsB > r.ptsA ? 'w' : 'l'; }
    var open = st.draft && st.draft.n === n - 1 ? st.draft.k : -1;
    var maps = gm.maps.map(function (mp, k) {
      var info;
      if (!mp.w) info = '<div class="map empty">—</div>';
      else {
        var W = mp.w === 'a' ? A : B, t = T.fmtTime(mp.t);
        info = '<div class="map">' + emb(W, 'mi') + '<div style="min-width:0"><div class="mw">' + esc(W.name) + '</div>' +
          '<div class="mt' + (t ? '' : ' no') + '">' + (t || '—:—') + '</div></div></div>';
      }
      return '<div class="mapcell">' + info + '</div>';
    }).join('');
    var sc, note = '', pt;
    if (r.state === 'none') { sc = '—'; pt = '—'; }
    else {
      sc = r.mapsA + ' : ' + r.mapsB;
      pt = r.state === 'done' ? r.ptsA + ' : ' + r.ptsB : '—';
      if (gm.off) pt = '<span class="offtxt">не в зачёт</span>';
      if (r.state === 'needtime') note = '<div class="note warn">нужно время карт</div>';
      else if (r.state === 'live') note = '<div class="note">идёт</div>';
    }
    // одна кнопка «Инфо» на игру: открывает драфт 1-й карты (или первое, что загружено), дальше — переключение внутри окна
    var icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M15 10v10"/></svg>';
    var first = [0, 1, 2, 3].filter(function (k) { return T.imageOf(gm, k); })[0];
    var info = first != null
      ? '<button class="dbtn' + (open >= 0 ? ' on' : '') + '" data-n="' + (n - 1) + '" data-k="' + first + '" title="Драфты и лобби игры">' + icon + 'Инфо</button>'
      : '<button class="dbtn off" disabled title="Драфты и лобби этой игры ещё не загружены">' + icon + 'Инфо</button>';
    var sub = 'Группа ' + (letter(g.name) || (gm.g + 1)) + (gm.date ? ' · ' + esc(gm.date) : '');
    if (gm.off && r.state === 'none') pt = '<span class="offtxt">не в зачёт</span>';
    return '<div class="tv-g ' + r.state + (gm.off ? ' off' : '') + '" style="--gc:' + esc(g.color) + '">' +
      '<div class="gm"><b>Игра ' + n + '</b><span>' + sub + '</span></div>' +
      '<div class="vs">' + (r.faster === 'a' ? BOLT : '') + '<span class="' + ca + '">' + esc(A.name) + '</span>' + emb(A, 'mi') + '<i>vs</i>' + emb(B, 'mi') +
        (r.faster === 'b' ? BOLT : '') + '<span class="' + cb + '">' + esc(B.name) + '</span></div>' +
      maps + '<div class="sc">' + sc + note + '</div><div class="pt">' + pt + '</div><div class="inf">' + info + '</div></div>';
  }

  // подбираем высоту строк игр, чтобы всё влезло в экран
  // место всегда рассчитано минимум на 10 игр, чтобы 9-я и 10-я влезли без прокрутки
  function fitRows(el) {
    var list = el.querySelector('.tv-glist');
    if (!list || !list.children.length) return;
    var tv = el.querySelector('.tv');
    // положение списка считаем от верха таблицы с учётом масштаба экрана (картинка всегда 1080 по высоте)
    var k = tv.getBoundingClientRect().height / tv.offsetHeight || 1;
    var top = (list.getBoundingClientRect().top - el.getBoundingClientRect().top) / k;
    if (!(top > 200 && top < 900)) return;           // окно ещё не разложено — пересчитаем позже
    var n = Math.max(list.children.length, 10);
    var avail = 1080 - top - 20;
    var rh = Math.max(30, Math.min(72, Math.floor(avail / n)));
    for (var i = 0; i < list.children.length; i++) list.children[i].style.setProperty('--rh', rh + 'px');
  }

  // кнопка T у команды — состав команды во всплывающем окне
  function tBtn(st, t) {
    if (!t.roster) return '';
    var on = st.draft && st.draft.t === t.id;
    return '<button class="tbtn' + (on ? ' on' : '') + '" data-t="' + esc(t.id) + '" title="Состав команды">T</button>';
  }

  // всплывающее окно поверх таблицы:
  //   { n, k: 0/1 } — драфт карты, { n, k: 2/3 } — лобби карты, { t } — состав команды
  function draftHtml(st) {
    if (!st.draft) return '';
    var T = LuckyTour;
    if (st.draft.t) return rosterHtml(st, T.team(st.draft.t));
    var n = st.draft.n, gm = st.games[n], k = st.draft.k;
    var src = T.imageOf(gm, k); if (!src) return '';
    var g = st.groups[gm.g] || st.groups[0], A = T.team(gm.a), B = T.team(gm.b);
    var mapK = k % 2, isLobby = k >= 2;
    var res = '';
    if (gm.maps[mapK].w) {
      var W = gm.maps[mapK].w === 'a' ? A : B, t = T.fmtTime(gm.maps[mapK].t);
      // в лобби время уже есть на картинке — только крупная эмблема победителя и WIN, по центру над картинкой
      res = isLobby
        ? '<div class="dm-res big">' + emb(W, 'mi') + '<span class="dm-win">WIN</span></div>'
        : '<div class="dm-res">' + emb(W, 'mi') + '<span class="dm-win">WIN</span>' + (t ? '<span class="dm-time">' + t + '</span>' : '') + '</div>';
    }
    // переключение: драфты карт 1/2 и лобби L1/L2 этой игры
    var tools = '', labels = { 0: 'Драфт 1', 1: 'Драфт 2', 2: 'Лобби 1', 3: 'Лобби 2' };
    [0, 1, 2, 3].forEach(function (kk) {
      var has = !!T.imageOf(gm, kk);
      tools += '<button class="dbtn dswitch' + (kk >= 2 ? ' dlobby' : '') + (kk === k ? ' on' : '') + (has ? '' : ' off') + '"' +
        (has ? '' : ' disabled title="Не загружено"') + ' data-n="' + n + '" data-k="' + kk + '">' + labels[kk] + '</button>';
    });
    var title = 'Игра ' + (n + 1) + ' · ' + (isLobby ? 'Лобби, карта ' : 'Карта ') + (mapK + 1);
    return '<div class="dmodal" style="--gc:' + esc(g.color) + '"><div class="dm-card' + (isLobby ? ' lobby' : '') + '">' +
      '<div class="dm-head"><div><div class="dm-t">' + title + '</div>' +
        '<div class="dm-vs">' + emb(A, 'mi') + '<b>' + esc(A.name) + '</b><i>vs</i><b>' + esc(B.name) + '</b>' + emb(B, 'mi') + '</div></div>' +
        '<div class="dm-mid">' + res + '</div>' + '<div class="dm-tools">' + tools + '<button class="dbtn dclose">✕ Закрыть</button></div></div>' +
      '<img class="dm-img" src="' + esc(src) + '" alt=""></div></div>';
  }

  // состав команды — небольшое окошко рядом с кнопкой T; клик мимо или Esc закрывает
  function rosterHtml(st, t) {
    if (!t.roster) return '';
    var gi = st.groups[0].teams.indexOf(t.id) >= 0 ? 0 : 1;
    return '<div class="rpop-back"></div>' +
      '<div class="rpop" data-t="' + esc(t.id) + '" style="--gc:' + esc(st.groups[gi].color) + '">' +
      '<img src="' + esc(t.roster) + '" alt=""></div>';
  }

  // ставим окошко состава справа от нажатой кнопки T (или слева, если справа не влезает)
  function placePop(el) {
    var pop = el.querySelector('.rpop'); if (!pop) return;
    var btn = el.querySelector('.tbtn[data-t="' + pop.dataset.t + '"]'); if (!btn) return;
    function pos(node) { var x = 0, y = 0; while (node && node !== el) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent; } return { x: x, y: y }; }
    // размеры окошка известны заранее (картинка 300 px + поля), чтобы место не «прыгало», пока она грузится
    var p = pos(btn), W = el.clientWidth, w = 326, h = pop.offsetHeight || 340;
    var left = p.x + btn.offsetWidth + 14;
    pop.classList.remove('left');
    if (left + w > W - 16) { left = p.x - w - 14; pop.classList.add('left'); }
    var top = Math.max(16, Math.min(1080 - h - 16, p.y + btn.offsetHeight / 2 - 40));
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
    pop.style.setProperty('--ay', (p.y + btn.offsetHeight / 2 - top) + 'px');
  }

  window.LuckyTourView = {
    fit: function (el) { fitRows(el); },
    render: function (el, st) {
      // лёгкая анимация: если команды поменялись местами в группе, строки плавно переезжают на новые места
      var before = {};
      el.querySelectorAll('.tv-row[data-id]').forEach(function (r) { before[r.dataset.id] = r.getBoundingClientRect().top; });
      var games = st.games.map(function (gm, i) { return gameHtml(st, gm, i + 1); }).join('');
      el.innerHTML = '<div class="tv">' +
        '<header class="tv-head"><img class="tv-logo" src="logos/win.png" alt="">' +
          '<div><div class="tv-title">' + esc(st.title) + '</div><div class="tv-sub">' + esc(st.subtitle) + '</div></div>' +
          '<img class="tv-fl" src="logos/fl.png" alt="" style="margin-left:auto">' +
        '</header>' +
        '<div class="tv-groups">' + groupHtml(st, 0) + groupHtml(st, 1) + '</div>' +
        '<div class="tv-maps-h">Все карты</div>' +
        '<div class="tv-card"><div class="tv-mh"><span>Игра</span><span>Матч</span><span>Карта 1</span><span>Карта 2</span><span>Карты</span><span>Очки</span><span></span></div>' +
        '<div class="tv-glist">' + (games || '<div class="tv-g none" style="--gc:#444"><div class="gm"><span>игр пока нет</span></div></div>') + '</div></div>' +
        '</div>' + draftHtml(st);
      fitRows(el);
      el.querySelectorAll('.tv-row[data-id]').forEach(function (r) {
        var old = before[r.dataset.id]; if (old == null || !r.animate) return;
        var rect = r.getBoundingClientRect(), k = r.offsetHeight ? rect.height / r.offsetHeight : 1;
        var d = (old - rect.top) / (k || 1); if (Math.abs(d) < 2) return;
        var up = d > 0;
        r.style.zIndex = up ? 3 : 2;
        var a = r.animate([
          { transform: 'translateY(' + d + 'px)', boxShadow: '0 0 0 rgba(0,0,0,0)' },
          { transform: 'translateY(' + (d / 2) + 'px)' + (up ? ' scale(1.02)' : ''), boxShadow: up ? '0 10px 30px rgba(0,0,0,.55)' : '0 0 0 rgba(0,0,0,0)', offset: .5 },
          { transform: 'none', boxShadow: '0 0 0 rgba(0,0,0,0)' }
        ], { duration: 900, easing: 'cubic-bezier(.25,.8,.25,1)' });
        a.onfinish = function () { r.style.zIndex = ''; };
      });
      setTimeout(function () { fitRows(el); }, 300);
      placePop(el);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitRows(el); });
    }
  };
})();
