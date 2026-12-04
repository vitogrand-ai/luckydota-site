/* Вкладки «LuckyDraft 1/2/3» — общий вид турнира (шапка, плей-офф, группы, команды, корзины).
   LuckyDraft 1 и 2 — архив (только просмотр), LuckyDraft 3 — из живых данных программы (ld3-panel.js). */
(function () {
  var A = window.LUCKY_ARCHIVE || {};
  var BC = (window.LuckyPlayers && window.LuckyPlayers.BASKETS) || { 1: '#b6d7a8', 2: '#a4c2f4', 3: '#ffe599', 4: '#f9cb9c', 5: '#f4cccc' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-zа-яё0-9]/g, ''); }
  function split(s) { var m = /^(.*?)\s*\((.*?)\)\s*$/.exec(String(s || '').trim()); return m ? { nick: m[1], name: m[2] } : { nick: String(s || '').trim(), name: '' }; }
  var ATTR = { Agility: 'Ловкость', Strength: 'Сила', Intellegence: 'Интеллект', Universal: 'Универсал' };
  var ATTRC = { Agility: '#3fb950', Strength: '#e5484d', Intellegence: '#4c8dff', Universal: '#c58af9' };
  // вместо кубка — серое худи (как на эмблеме «За худи и двор»): жёлтая птица с черепом и лавры, в центре — герб (logos/fl-hood.png)
  var CUP = '<svg class="ar-cup" viewBox="0 0 72 64" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M24 10 13 13 3.5 20 1 38.5 10.5 40.5 14 27 16 28.5 16 58 56 58 56 28.5 58 27 61.5 40.5 71 38.5 68.5 20 59 13 48 10Z" fill="#646b75" stroke="#1c2026" stroke-width="1.6"/>' +
    '<path d="M14 27 16 28.5V58M58 27 56 28.5V58" fill="none" stroke="#4d535c" stroke-width="1.3"/>' +
    '<path d="M1.6 35 10.9 37.2 10.5 40.5 1 38.5ZM70.4 35 61.1 37.2 61.5 40.5 71 38.5ZM16 54.5H56V58H16Z" fill="#50565f" stroke="#1c2026" stroke-width="1"/>' +
    '<path d="M24 10C25 3.5 47 3.5 48 10 46 14.5 26 14.5 24 10Z" fill="#565d66" stroke="#1c2026" stroke-width="1.4"/>' +
    '<path d="M28.5 10.2C30 7.6 42 7.6 43.5 10.2 42 12.2 30 12.2 28.5 10.2Z" fill="#1c2026"/>' +
    '<path d="M31 12.3 30.2 19M41 12.3 41.8 19" fill="none" stroke="#e4e7ea" stroke-width="1"/>' +
    '<path d="M33.6 17C30 14.6 26.5 14.4 22.5 15.8 26 17.4 29.6 18 33.6 18.2ZM38.4 17C42 14.6 45.5 14.4 49.5 15.8 46 17.4 42.4 18 38.4 18.2Z" fill="#f0c43a"/>' +
    '<circle cx="36" cy="16.4" r="2.4" fill="#f0c43a"/><path d="M35 16.2h.1M37 16.2h.1" stroke="#646b75" stroke-width="1"/>' +
    '<path d="M26.6 22.5C24.4 27.5 24.8 34.5 28.8 40M45.4 22.5C47.6 27.5 47.2 34.5 43.2 40" fill="none" stroke="#f0c43a" stroke-width="1.1"/>' +
    '<path d="M25.4 25.5l-1.6-1M25 29.3l-1.8-.6M25.3 33l-1.8-.1M26.5 36.4l-1.6.5M46.6 25.5l1.6-1M47 29.3l1.8-.6M46.7 33l1.8-.1M45.5 36.4l1.6.5" fill="none" stroke="#f0c43a" stroke-width="1"/>' +
    '<image href="logos/fl-hood.png" x="28.3" y="19" width="15.4" height="21.4" preserveAspectRatio="xMidYMid meet"/></svg>';

  var CHMAX = 0;   // на вкладке сезона N — только победы до сезона N (в 1-м сезоне ещё не было победителей 2-го)
  function CH(n) { return window.LuckyChamps ? window.LuckyChamps.badge(n, CHMAX) : ''; }
  function letterOf(name) { return String(name || '').replace(/^Группа\s*/, ''); }
  // цвет плашки стадии: победитель — золото, финал — фиолетовый, плей-офф — зелёный, все проигравшие — красный
  var ST_CLASS = { 'победитель': 'win', 'финал': 'fin', 'плей-офф': 'po', 'не вышли из группы': 'out', 'отлетели в 1/4 финала': 'out',
    'отлетели в полуфинале': 'out', 'чуууууть-чуть не хватило': 'out' };
  function stClass(s) { return 'st-' + (ST_CLASS[s] || 'grp'); }

  /* o.data: { teams:[{name, logo?, players:[{nick,name,cap,sub,basket?}]}], groups:[{name, rows:[{team,res,pts,place,tb}]}],
               playoff:{qf?,sf,final}, baskets:[{title, players}] }
     o.label, o.bracketHtml (своя сетка вместо готовой), o.stageBase (команда → стадия до плей-офф),
     o.groupCaption, o.champText, o.extra */
  function render(o) {
    var d = o.data, po = d.playoff || { sf: [], final: {} }; CHMAX = o.champMax || 0;
    var baskets = d.baskets.map(function (b) {
      return { title: b.title, players: b.players.map(function (p) { return typeof p === 'string' ? split(p) : p; }) };
    });
    var basketOf = {};
    baskets.forEach(function (b, i) { b.players.forEach(function (p) { basketOf[norm(p.nick)] = i + 1; }); });
    var groupOf = {}, seedOf = {};
    d.groups.forEach(function (g) { var L = letterOf(g.name); g.rows.forEach(function (r) { groupOf[r.team] = L; seedOf[r.team] = L + parseInt(r.place, 10); }); });
    var logoOf = {};
    d.teams.forEach(function (t) { if (t.logo) logoOf[t.name] = t.logo; });

    var stage = {};
    // стадия команды: не вышли из группы → отлетели в 1/4 → отлетели в полуфинале → чуууууть-чуть не хватило (проиграли финал) → победитель
    // (в архиве все, кого нет в плей-офф, не вышли из группы; в текущем турнире без отметки — ещё «группа»)
    d.teams.forEach(function (t) { stage[t.name] = (o.stageBase && o.stageBase[t.name]) || (o.stageBase ? 'группа' : 'не вышли из группы'); });
    function round(list, playing, lost) {
      (list || []).forEach(function (m) {
        ['a', 'b'].forEach(function (k) { if (m[k]) stage[m[k]] = m.win ? (m.win === m[k] ? playing : lost) : playing; });
      });
    }
    round(po.qf, '1/4 финала', 'отлетели в 1/4 финала');
    round(po.sf, '1/2 финала', 'отлетели в полуфинале');
    round([po.final], 'финал', 'чуууууть-чуть не хватило');
    if (po.final.win) stage[po.final.win] = 'победитель';

    function team(m, k) {
      var w = m.win && m.win === m[k];
      return '<div class="ar-t' + (w ? ' w' : ' l') + '"><span class="ar-seed">' + esc(seedOf[m[k]] || '') + '</span>' +
        '<span class="ar-tn">' + esc(m[k]) + '</span>' + (w ? '<span class="ar-ok">✓</span>' : '') + '</div>';
    }
    function match(m, bo) {
      var maps = m.maps ? '<div class="ar-maps">' + m.maps.map(function (x, i) {
        return '<span style="--ac:' + (ATTRC[x] || '#888') + '">' + (i + 1) + '. ' + esc(ATTR[x] || x) + '</span>'; }).join('') + '</div>' : '';
      return '<div class="ar-m"><div class="ar-bo">' + bo + '</div>' + team(m, 'a') + team(m, 'b') + maps + '</div>';
    }
    var bracket = o.bracketHtml;
    if (!bracket) {
      var rounds = [];
      if (po.qf) rounds.push({ t: '1/4 финала · BO3', m: po.qf, bo: 'BO3' });
      rounds.push({ t: '1/2 финала · BO3', m: po.sf, bo: 'BO3' });
      rounds.push({ t: 'Финал · BO5', m: [po.final], bo: 'BO5' });
      bracket = bracketLayout(rounds.map(function (r) { return { t: r.t, items: r.m.map(function (m) { return match(m, r.bo); }) }; }),
        '<div class="ar-win">' + CUP + '<b>' + esc(po.final.win) + '</b></div>');
    }
    // в архиве «не вышли» — все, кто остался в группе; в текущем турнире — только отмеченные «Отлетели»
    var outStage = 'не вышли из группы';
    var out = d.teams.filter(function (t) { return stage[t.name] === outStage; }).map(function (t) {
      return '<span>' + esc(t.name) + ' <i>' + esc(seedOf[t.name] || '') + '</i></span>'; });
    if (out.length) bracket += '<div class="ar-out"><b>Не вышли из группы:</b>' + out.join('') + '</div>';

    var groups = '<div class="ar-groups">' + d.groups.map(function (g) {
      var hasTb = g.rows.some(function (r) { return r.tb; });
      // в шапке — эмблемы соперников (o.oppLogos), иначе номера команд
      var head = '<tr><th>Команда</th>' + g.rows.map(function (r, i) {
          return '<th class="opp" title="' + esc(r.team) + '">' + (o.oppLogos && logoOf[r.team] ? '<img class="ar-oe" src="' + esc(logoOf[r.team]) + '" alt="' + esc(r.team) + '">' :
            o.oppNames ? '<span class="ar-on">' + esc(r.team) + '</span>' : (i + 1)) + '</th>'; }).join('') +
        '<th>Очки</th>' + (hasTb ? '<th title="Тай-брейк 1х1">Тай-брейк</th>' : '') + '<th>Место</th></tr>';
      var rows = g.rows.slice().sort(function (a, b) { return parseInt(a.place, 10) - parseInt(b.place, 10); }).map(function (r) {
        var idx = g.rows.indexOf(r);
        return '<tr class="p' + parseInt(r.place, 10) + (r.status ? ' s-' + r.status : '') + '"><td class="tn"><div class="ar-tcell">' + (o.oppLogos || o.oppNames ? '' : '<i>' + (idx + 1) + '</i>') +
          (logoOf[r.team] ? '<img class="ar-ge" src="' + esc(logoOf[r.team]) + '" alt="">' : '') + '<span class="ar-tname">' + esc(r.team) + '</span></div></td>' +
          r.res.map(function (x) {
            if (x === null) return '<td class="rs self"></td>';
            if (!x) return '<td class="rs np">—</td>';
            var cls = function (v) { var p = String(v).split(':'), a = parseInt(p[0], 10), b = parseInt(p[1], 10); return a > b ? 'win' : a < b ? 'lose' : 'draw'; };
            var parts = String(x).split(/\s*,\s*/);
            if (parts.length > 1)   // две игры одной пары: каждый счёт своим цветом
              return '<td class="rs multi">' + parts.map(function (v) { return '<span class="' + cls(v) + '">' + esc(v) + '</span>'; }).join('<i>, </i>') + '</td>';
            return '<td class="rs ' + cls(x) + '">' + esc(x) + '</td>';
          }).join('') +
          '<td class="pt">' + r.pts + '</td>' + (hasTb ? '<td class="rs">' + esc(r.tb || '') + '</td>' : '') +
          '<td class="pl">' + esc(r.place) + (r.status === 'home' ? ' <em class="ar-home">отлетели</em>' : '')   /* «прошли» не пишем — место и так зелёное */ + '</td></tr>';
      }).join('');
      return '<div class="card ar-g"><h3>' + esc(g.name) + '</h3><table>' + head + rows + '</table></div>';
    }).join('') + '</div>';

    var teams = '<div class="ar-teams">' + d.teams.map(function (t) {
      var stg = stage[t.name];
      return '<div class="card ar-team' + (stg === 'победитель' ? ' champ' : '') + '"><div class="ar-th">' +
        '<div class="ar-tt">' + (t.logo ? '<img class="ar-te" src="' + esc(t.logo) + '" alt="">' : '') + '<b>' + esc(t.name) + '</b></div>' +
        '<span class="ar-gr">группа ' + esc(groupOf[t.name] || '?') + '</span><span class="ar-st ' + stClass(stg) + '">' + esc(stg) + '</span></div>' +
        t.players.slice().sort(function (x, y) { return (x.basket || basketOf[norm(x.nick)] || 9) - (y.basket || basketOf[norm(y.nick)] || 9); }).map(function (p) {
          var b = p.basket || basketOf[norm(p.nick)];
          return '<div class="ar-p" style="--bc:' + (BC[b] || '#555') + '"><span class="ar-b">' + (b || '') + '</span>' +
            '<b>' + esc(p.nick) + '</b>' + CH(p.nick) + (p.cap ? '<em class="ar-cap">кэп</em>' : '') + (p.sub ? '<em class="ar-sub">замена</em>' : '') +
            '<span>' + esc(p.name) + '</span></div>'; }).join('') +
        (t.players.length ? '' : '<div class="ar-p"><span style="margin:0">состав не заполнен</span></div>') + '</div>';
    }).join('') + '</div>';

    var bask = '<div class="ar-baskets">' + baskets.map(function (b, i) {
      return '<div class="card ar-bk" style="--bc:' + BC[i + 1] + '"><h3>' + esc(b.title) + '</h3>' +
        b.players.map(function (p) { return '<div class="ar-bp"><b>' + esc(p.nick) + CH(p.nick) + '</b><span>' + esc(p.name) + '</span></div>'; }).join('') + '</div>';
    }).join('') + '</div>';

    var nPl = 0; d.teams.forEach(function (t) { nPl += t.players.length; });
    var champ = o.champText != null ? o.champText : 'Победитель: <b>' + esc(po.final.win) + '</b>';
    return '<div class="ar-hero"><div><div class="ar-k">' + esc(o.label) + '</div><div class="ar-big">' + d.teams.length + ' команд · ' + nPl + ' игроков</div></div>' +
      '<div class="ar-champ' + (po.final.win ? '' : ' mut') + '">' + champ + '</div></div>' +
      '<h2 class="ar-h">Плей-офф' + (o.playoffCaption ? ' <small>' + o.playoffCaption + '</small>' : '') + '</h2>' + bracket +
      '<h2 class="ar-h">Групповой этап' + (o.groupCaption ? ' <small>' + o.groupCaption + '</small>' : '') + '</h2>' + groups +
      '<h2 class="ar-h">Команды</h2>' + teams +
      '<h2 class="ar-h">Корзины</h2>' + bask + (o.extra || '');
  }

  // сетка с линиями: rounds = [{ t: заголовок, items: [html матча, ...] }], winnerHtml — блок победителя
  function bracketLayout(rounds, winnerHtml) {
    var maxN = rounds[0].items.length;
    return '<div class="br" style="--h:' + Math.max(240, maxN * 120) + 'px">' + rounds.map(function (r, ri) {
      var body = '';
      if (r.items.length > 1) {
        for (var i = 0; i < r.items.length; i += 2)
          body += '<div class="br-pair">' + r.items.slice(i, i + 2).map(function (h) { return '<div class="br-slot' + (ri ? ' in' : '') + '">' + h + '</div>'; }).join('') + '</div>';
      } else body = '<div class="br-slot fin' + (ri ? ' in' : '') + '">' + r.items[0] + '</div>';
      return '<div class="br-round"><h3>' + r.t + '</h3><div class="br-body">' + body + '</div></div>';
    }).join('') +
      '<div class="br-round"><h3>Победитель</h3><div class="br-body"><div class="br-slot in last">' + winnerHtml + '</div></div></div></div>';
  }

  window.LuckyArchive = { render: render, bracketLayout: bracketLayout, CUP: CUP, esc: esc };

  var e1 = document.getElementById('ld1Box'), e2 = document.getElementById('ld2Box');
  if (e1 && A.ld1) e1.innerHTML = render({ label: 'LuckyDraft 1 · 1-й сезон', data: A.ld1, champMax: 1 });
  if (e2 && A.ld2 && A.ld2.playoff) e2.innerHTML = render({ label: 'LuckyDraft 2 · 2-й сезон', data: A.ld2, oppNames: true });   // в шапке групп — названия соперников
})();
