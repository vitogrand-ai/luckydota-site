/* LuckyDraft 3 — плей-офф: общее хранилище (вкладки Play-Offs и LuckyDraft 3).
   Формат: два полуфинала BO3 и финал BO5. Победитель серии определяется по выигранным картам,
   победители полуфиналов сами проходят в финал. */
(function () {
  var KEY = 'luckyhud:po:v1';
  function blankMap() { return { w: '', t: '', draft: '', lobby: '' }; }
  function series(id, title, bo) {
    var maps = []; for (var i = 0; i < bo; i++) maps.push(blankMap());
    return { id: id, title: title, bo: bo, a: '', b: '', maps: maps };
  }
  function blank() {
    return { v: 1, series: [series('sf1', '1/2 финала · матч 1', 3), series('sf2', '1/2 финала · матч 2', 3), series('final', 'Финал', 5)] };
  }
  function clean(s) {
    var d = blank();
    if (!s || !Array.isArray(s.series)) return d;
    d.series.forEach(function (sr) {
      var o = s.series.filter(function (x) { return x && x.id === sr.id; })[0]; if (!o) return;
      sr.a = o.a || ''; sr.b = o.b || '';
      sr.maps = sr.maps.map(function (m, i) {
        var x = (o.maps || [])[i] || {};
        return { w: x.w === 'a' || x.w === 'b' ? x.w : '', t: x.t || '', draft: x.draft || '', lobby: x.lobby || '' };
      });
    });
    return d;
  }
  function raw() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function load() {
    var s = null; try { s = JSON.parse(raw()); } catch (e) {}
    if (s) return clean(s);
    // перенос старого шаблона из вкладки LuckyDraft 3 (если там уже были выбраны команды)
    var d = blank();
    try {
      var old = JSON.parse(localStorage.getItem('luckyhud:ld3:v1'));
      if (old && old.sf) [0, 1].forEach(function (i) { if (old.sf[i]) { d.series[i].a = old.sf[i].a || ''; d.series[i].b = old.sf[i].b || ''; } });
    } catch (e) {}
    return d;
  }
  var bc = null; try { bc = new BroadcastChannel('luckypo'); } catch (e) {}
  function save(st) { localStorage.setItem(KEY, JSON.stringify(st)); if (bc) try { bc.postMessage(1); } catch (e) {} }
  function subscribe(cb) {
    var last = raw();
    function check() { var c = raw(); if (c !== last) { last = c; cb(load()); } }
    window.addEventListener('storage', function (e) { if (e.key === KEY) check(); });
    if (bc) bc.onmessage = check;
    setInterval(check, 400);
  }

  // счёт серии и победитель
  function score(sr) {
    var a = 0, b = 0, need = Math.ceil(sr.bo / 2);
    sr.maps.forEach(function (m) { if (m.w === 'a') a++; else if (m.w === 'b') b++; });
    var win = a >= need ? 'a' : b >= need ? 'b' : '';
    return { a: a, b: b, need: need, win: win, played: a + b, done: !!win };
  }
  function winnerId(sr) { var s = score(sr); return s.win ? sr[s.win] : ''; }

  // команды финала — победители полуфиналов
  function resolve(st) {
    var f = st.series[2];
    var fa = winnerId(st.series[0]), fb = winnerId(st.series[1]);
    // если победитель полуфинала поменялся — карты финала относятся к другим командам, сбрасываем их победителей
    if ((f.a && f.a !== fa) || (f.b && f.b !== fb)) f.maps.forEach(function (m) { m.w = ''; });
    f.a = fa; f.b = fb;
    return st;
  }
  function champion(st) { return winnerId(st.series[2]); }

  window.LuckyPO = { KEY: KEY, load: load, save: save, subscribe: subscribe, score: score, winnerId: winnerId, resolve: resolve, champion: champion, blank: blank };
})();
