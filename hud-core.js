/* LuckyDraft HUD — общее хранилище состояния для hud.html и panel.html */
(function () {
  var KEY = 'luckyhud:state:v2';
  var DEFAULT = {
    v: 3,
    format: 3,          // 1,2,3,5,7 или 0 = без лимита
    swap: false,        // поменять команды местами (Свет/Тьма)
    visible: true,
    showName: false,    // название под эмблемой
    scale: 1,
    winSize: 30,        // размер значка победы, px
    gap: 450,           // отступ плашки от центра экрана (в пикселях при высоте 1080)
    y: 6,               // отступ сверху
    colors: { left: '#3fb950', right: '#e5484d' },
    teams: [
      { id: '', name: 'Команда 1', logo: '', wins: 0 },
      { id: '', name: 'Команда 2', logo: '', wins: 0 }
    ]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function merge(s) {
    var d = clone(DEFAULT);
    if (!s || typeof s !== 'object') return d;
    for (var k in s) if (k !== 'teams' && k !== 'colors') d[k] = s[k];
    if ((+s.v || 0) < 3) { if (+s.gap === 426) d.gap = 450; d.v = 3; } // эмблемы чуть шире
    d.colors = Object.assign({}, DEFAULT.colors, s.colors || {});
    d.teams = [0, 1].map(function (i) {
      return Object.assign({}, DEFAULT.teams[i], (s.teams || [])[i] || {});
    });
    return d;
  }

  function raw() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function load() { try { return merge(JSON.parse(raw())); } catch (e) { return clone(DEFAULT); } }

  var bc = null;
  try { bc = new BroadcastChannel('luckyhud'); } catch (e) {}

  function save(st) {
    var str = JSON.stringify(st);
    localStorage.setItem(KEY, str); // может бросить QuotaExceededError
    if (bc) try { bc.postMessage('changed'); } catch (e) {}
    return str;
  }

  function subscribe(cb) {
    var last = raw();
    function check() {
      var cur = raw();
      if (cur !== last) { last = cur; cb(load()); }
    }
    window.addEventListener('storage', function (e) { if (e.key === KEY) check(); });
    if (bc) bc.onmessage = check;
    setInterval(check, 300); // запасной вариант, если события не дошли
  }

  // Параметры серии: need — побед до выигрыша серии, dots — точек у команды, max — максимум игр
  function series(fmt) {
    fmt = +fmt || 0;
    if (!fmt) return { fmt: 0, need: 0, dots: 0, max: 0 };
    if (fmt === 2) return { fmt: 2, need: 2, dots: 2, max: 2 };
    var need = Math.ceil(fmt / 2);
    return { fmt: fmt, need: need, dots: need, max: fmt };
  }

  function status(st) {
    var S = series(st.format);
    var w = [st.teams[0].wins, st.teams[1].wins];
    var total = w[0] + w[1];
    var winner = -1;
    if (S.need) {
      if (w[0] >= S.need) winner = 0;
      else if (w[1] >= S.need) winner = 1;
    }
    var done = winner >= 0 || (S.max && total >= S.max);
    return { S: S, total: total, winner: winner, done: !!done, game: done ? 0 : total + 1 };
  }

  window.LuckyHUD = { KEY: KEY, DEFAULT: DEFAULT, load: load, save: save, subscribe: subscribe, series: series, status: status, clone: clone };
})();
