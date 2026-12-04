/* Замена window.claude из claude.ai: тот же интерфейс (db, user, assets), но данные хранятся на вашем сервере. */
(function () {
  if (window.claude && window.claude.use) return;
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  // ключ ведущего передаётся один раз в адресе (?key=...) и запоминается; из адреса сразу убирается
  try {
    var m = location.search.match(/[?&]key=([^&]+)/) || location.hash.match(/[#&]key=([^&]+)/);
    if (m) { LS.set('ld_owner', decodeURIComponent(m[1])); history.replaceState(null, '', location.pathname); }
  } catch (e) {}
  function headers(extra) {
    var h = Object.assign({}, extra || {}), k = LS.get('ld_owner'), c = LS.get('luckydraft-capcode');
    if (k) h['x-owner'] = k; if (c) h['x-code'] = c; return h;
  }
  function err(code, message) { var e = new Error(message || code); e.code = code; return e; }
  async function api(url, opt) {
    var r;
    try { r = await fetch(url, opt); } catch (e) { throw err('unavailable', 'нет связи с сервером'); }
    if (r.status === 403) throw err('permission-denied', 'нет прав');
    if (r.status === 429) throw err('resource_exhausted', 'слишком часто');
    if (!r.ok) throw err('unavailable', 'ошибка сервера ' + r.status);
    return r.json();
  }
  function snap(id, b) { return { id: id, exists: !!b.exists, data: function () { return b.exists ? b.data : undefined; } }; }
  // подписка: опрашиваем сервер (PHP-хостинг не держит «длинные запросы»).
  // Вкладка открыта — раз в 1,5 с, вкладка скрыта — раз в 6 с.
  function pause() { return new Promise(function (r) { setTimeout(r, document.hidden ? 6000 : 1500); }); }
  function watch(kind, p, onData, onErr) {
    var alive = true, after = -1, fails = 0;
    (async function loop() {
      while (alive) {
        try {
          var b = await api('/api/' + kind + '?p=' + encodeURIComponent(p) + '&after=' + after, { headers: headers() });
          fails = 0;
          if (b.v !== after) { after = b.v; try { onData(b); } catch (e) {} }
          else if (after < 0) { after = 0; }
          await pause();
        } catch (e) {
          if (++fails === 3 && onErr) { try { onErr(e); } catch (x) {} }
          await new Promise(function (r) { setTimeout(r, Math.min(1000 * fails, 8000)); });
        }
      }
    })();
    return function () { alive = false; };
  }
  function docRef(p) {
    var id = p.split('/').pop();
    function write(op, data) { return api('/api/doc?p=' + encodeURIComponent(p), { method: 'POST', headers: headers({ 'content-type': 'application/json' }), body: JSON.stringify({ op: op, data: data }) }); }
    return {
      id: id, path: p,
      get: async function () { return snap(id, await api('/api/doc?p=' + encodeURIComponent(p), { headers: headers() })); },
      set: function (d) { return write('set', d); },
      update: function (d) { return write('update', d); },
      delete: function () { return write('delete', {}); },
      onSnapshot: function (cb, ecb) { return watch('doc', p, function (b) { cb(snap(id, b)); }, ecb); }
    };
  }
  function colRef(p) {
    function mk(b) { return { docs: (b.docs || []).map(function (d) { return snap(d.id, { exists: true, data: d.data }); }) }; }
    return {
      doc: function (id) { return docRef(p + '/' + id); },
      get: async function () { return mk(await api('/api/col?p=' + encodeURIComponent(p), { headers: headers() })); },
      onSnapshot: function (cb, ecb) { return watch('col', p, function (b) { cb(mk(b)); }, ecb); }
    };
  }
  var db = {
    doc: docRef, collection: colRef,
    login: async function (code) { try { var r = await api('/api/login?code=' + encodeURIComponent(code)); return r.team || 0; } catch (e) { return 0; } }
  };
  var me = null;
  function whoami() { return me || (me = api('/api/me', { headers: headers() }).then(function (r) { return !!r.owner; }, function () { return false; })); }
  var uid = LS.get('ld_uid'); if (!uid) { uid = Math.random().toString(36).slice(2); LS.set('ld_uid', uid); }
  var user = {
    isOwner: whoami, canEdit: whoami, can: function () { return whoami().then(function (o) { return o ? true : null; }); },
    id: async function () { return uid; }, me: async function () { return { id: uid, name: '', guest: !(await whoami()) }; }
  };
  var assets = {
    upload: async function (blob) {
      var r = await api('/api/asset', { method: 'POST', headers: headers({ 'content-type': blob.type }), body: blob });
      return { id: r.id, url: r.url, sizeBytes: blob.size, contentType: blob.type };
    }
  };
  window.claude = { use: async function (name) { return name === 'db' ? db : name === 'user' ? user : name === 'assets' ? assets : null; } };
})();
