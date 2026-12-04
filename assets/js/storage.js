/* Storage layer used by both sites.
   window.storage:  list / get / set / delete of replies, wishes and guest photos.
   window.siteData: getSettings(name) for the dates, venues and photos edited in the admin panel,
                    getInvite(token, site) for a personal invitation link (?i=...).
   1. Inside a Claude artifact, the built-in window.storage is used as is.
   2. With Supabase configured in config.js, data goes to the database (see supabase/schema.sql).
   3. Otherwise, demo mode: data stays in this browser (localStorage). Serve the whole delma-2026
      folder from one address (python3 -m http.server) to try the admin panel with both sites. */
(function(){
  var cfg = window.SITE_CONFIG || {}, table = cfg.table || 'kv', NS = 'delma:', ADMIN_NS = 'delma-admin:';
  var useSupabase = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  var readJSON = function(k){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }catch(e){ return null; } };

  var client = null;
  function db(){
    if (!client) client = new Promise(function(resolve, reject){
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
      s.onload = function(){ resolve(window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: false } })); };
      s.onerror = reject; document.head.appendChild(s);
    });
    return client;
  }

  function local(){
    return {
      list: async function(prefix){ prefix = prefix || ''; var keys = [];
        for (var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if (k.indexOf(NS + prefix) === 0) keys.push(k.slice(NS.length)); }
        return { keys: keys }; },
      get: async function(key){ var v = localStorage.getItem(NS + key); return v === null ? null : { key: key, value: v }; },
      set: async function(key, value){ try { localStorage.setItem(NS + key, value); return { key: key, value: value }; } catch(e){ return null; } },
      delete: async function(key){ localStorage.removeItem(NS + key); return { key: key, deleted: true }; }
    };
  }

  function supa(){
    var GUEST = /^(rsvp|dot|gb|wish|photo|dphoto):/;   /* guests may only add new rows with these prefixes */
    var esc = function(p){ return p.replace(/[%_\\]/g, function(c){ return '\\' + c; }); };
    return {
      list: async function(prefix){ var c = await db();
        var r = await c.from(table).select('key').like('key', esc(prefix || '') + '%'); if (r.error) throw r.error;
        return { keys: r.data.map(function(x){ return x.key; }) }; },
      get: async function(key){ var c = await db();
        var r = await c.from(table).select('key,value').eq('key', key).maybeSingle(); if (r.error) throw r.error;
        return r.data ? { key: r.data.key, value: r.data.value } : null; },
      set: async function(key, value){ var c = await db();
        var r = GUEST.test(key) ? await c.from(table).insert({ key: key, value: value }) : await c.from(table).upsert({ key: key, value: value });
        return r.error ? null : { key: key, value: value }; },
      delete: async function(key){ var c = await db(); var r = await c.from(table).delete().eq('key', key); return r.error ? null : { key: key, deleted: true }; }
    };
  }

  if (!window.storage) {
    window.storage = useSupabase ? supa() : local();
    window.storageMode = useSupabase ? 'supabase' : 'demo';
    if (!useSupabase && window.console) console.info('DELMA 2026: demo mode, replies are saved in this browser only. Configure assets/js/config.js to collect them.');
  } else {
    window.storageMode = 'claude';
  }

  /* Personal links carry a 10 to 40 character letters-and-digits token. */
  var TOKEN = /^[A-Za-z0-9]{10,40}$/;
  window.siteData = {
    getSettings: async function(name){
      try{ var r = await window.storage.get('settings:' + name, true); return r ? JSON.parse(r.value) : null; }catch(e){ return null; }
    },
    getInvite: async function(token, site){
      if (!token || !TOKEN.test(token)) return null;
      try{
        if (useSupabase){ var c = await db(); var r = await c.rpc('get_invite', { p_token: token, p_site: site }); return r.error ? null : r.data; }
        /* demo mode: the guest list kept by the admin panel in this browser */
        var guests = readJSON(ADMIN_NS + 'guests') || [], g = guests.filter(function(x){ return x.token === token; })[0];
        if (!g) return null;
        var now = new Date().toISOString();
        if (site === 'dot' && !g.opened_dot_at) g.opened_dot_at = now;
        if (site === 'dec' && !g.opened_dec_at) g.opened_dec_at = now;
        g.open_count = (g.open_count || 0) + 1;
        try{ localStorage.setItem(ADMIN_NS + 'guests', JSON.stringify(guests)); }catch(e){}
        var s = readJSON(NS + 'settings:' + (site === 'dot' ? 'dot' : 'mariage')) || {}, tableName = null;
        if (s.showTable){ var tid = site === 'dot' ? g.table_dot : g.table_reception;
          var t = (readJSON(ADMIN_NS + 'tables') || []).filter(function(x){ return x.id === tid; })[0]; tableName = t ? t.name : null; }
        return { name: g.name, events: g.events || [], seats: g.seats || 1, side: g.side || null, lang: g.lang || 'fr', table: tableName };
      }catch(e){ return null; }
    }
  };
})();
