/* Kelbra Games: in-game "Report a bug" + crash offer, shared by every phone game.
   Add to a game:   <script src="bugreport.js"></script>   (before the game's own script)
   Then once at start:  KBug.init({ game: 'Quiltjig', version: '1.0 (4)', where: () => 'home', state: () => localStorage-like object or null });
   And a Settings button:  KBug.open();
   What it does: keeps the last error, offers to send it on the next start, lets the player send a note, never sends anything on its own.
   Reports go to David's inbox (Google Sheet) with a plain POST; players can only add, never read. See phone-feedback\README.md. */
(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycby-JcRhy8-6lqKEnNZTjBMYbLbPCxdMRLLZYhXktmldcmg8MUaz9fcwfILHKo-OPboj/exec';
  var cfg = { game: 'Game', version: '', where: null, state: null };
  var LS = (function () { try { var t = '__kb'; localStorage.setItem(t, '1'); localStorage.removeItem(t); return localStorage; } catch (e) { return null; } })();
  function get(k, d) { try { var v = LS && LS.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { if (LS) LS.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var recent = [];                                    // the last few errors seen this session (kept short)
  function note(kind, msg, stack) {
    var e = { t: new Date().toISOString(), kind: kind, msg: String(msg || '').slice(0, 400), stack: String(stack || '').slice(0, 900) };
    recent.push(e); if (recent.length > 12) recent.shift();
    set('kb_last_err', { game: cfg.game, e: e, recent: recent.slice(-6), offered: false });
  }
  window.addEventListener('error', function (ev) { note('error', ev.message + (ev.filename ? ' @' + String(ev.filename).split('/').pop() + ':' + ev.lineno : ''), ev.error && ev.error.stack); });
  window.addEventListener('unhandledrejection', function (ev) { var r = ev.reason; note('rejection', r && r.message || r, r && r.stack); });
  var ce = console.error; console.error = function () { try { note('console', Array.prototype.slice.call(arguments).join(' ')); } catch (e) { } return ce.apply(console, arguments); };

  function device() {
    var C = window.Capacitor, p = '';
    try { p = C && C.getPlatform ? C.getPlatform() : 'web'; } catch (e) { }
    return [p, (navigator.userAgent || '').slice(0, 160), screen.width + 'x' + screen.height + '@' + (window.devicePixelRatio || 1), navigator.language, navigator.onLine ? 'online' : 'offline'].join(' | ');
  }
  function b64(s) { try { return btoa(unescape(encodeURIComponent(s))); } catch (e) { return ''; } }

  function post(payload) {
    try {
      return fetch(URL_, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(payload) }).then(function () { return true; }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  function build(kind, text, withState, extra) {
    var details = { recentErrors: extra || recent.slice(-6), time: new Date().toISOString() };
    var files = [{ name: 'details.json', data: b64(JSON.stringify(details, null, 1)) }];
    if (withState && typeof cfg.state === 'function') {
      try { var s = JSON.stringify(cfg.state()); if (s && s.length < 600000) files.push({ name: 'progress.json', data: b64(s) }); } catch (e) { }
    }
    var where = ''; try { where = typeof cfg.where === 'function' ? cfg.where() : ''; } catch (e) { }
    return { game: cfg.game, kind: kind, version: cfg.version, note: text, where: where, pc: device(), files: files };
  }
  function send(kind, text, withState, extra) {
    var last = get('kb_last_sent', 0);
    if (Date.now() - last < 60000) return Promise.resolve('wait');   // one report a minute at most
    var payload = build(kind, text, withState, extra);
    set('kb_local_copy', { when: new Date().toISOString(), payload: Object.assign({}, payload, { files: payload.files.map(function (f) { return f.name; }) }) });
    return post(payload).then(function (ok) { if (ok) set('kb_last_sent', Date.now()); return ok ? 'sent' : 'failed'; });
  }

  var css = '.kb-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(10,8,18,.62);display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.kb-box{width:100%;max-width:520px;background:#fff;color:#2a2233;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.35)}' +
    '.kb-box h3{margin:0 0 6px;font-size:19px}.kb-box p{margin:0 0 10px;font-size:14px;line-height:1.4;color:#5b4f66}' +
    '.kb-box textarea{width:100%;min-height:110px;box-sizing:border-box;border:1.5px solid #cdbfd9;border-radius:12px;padding:10px;font:inherit;font-size:15px;resize:vertical}' +
    '.kb-box label{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;margin:10px 0;color:#3b3147}' +
    '.kb-row{display:flex;gap:10px;margin-top:6px}.kb-row button{flex:1;min-height:46px;border-radius:12px;border:0;font:inherit;font-weight:800;font-size:15px}' +
    '.kb-go{background:#6b3f7a;color:#fff}.kb-no{background:#ece6f1;color:#3b3147}.kb-msg{font-size:14px;margin:8px 0 0;font-weight:700}';
  function sheet(html, onReady) {
    close();
    if (!document.getElementById('kb-css')) { var st = document.createElement('style'); st.id = 'kb-css'; st.textContent = css; document.head.appendChild(st); }
    var ov = document.createElement('div'); ov.className = 'kb-ov'; ov.id = 'kb-ov'; ov.innerHTML = '<div class="kb-box">' + html + '</div>';
    document.body.appendChild(ov); if (onReady) onReady(ov);
  }
  function close() { var o = document.getElementById('kb-ov'); if (o) o.remove(); }

  function open() {
    sheet('<h3>Report a problem</h3><p>Tell us what went wrong or what felt off. Short is fine.</p><textarea id="kb-t" maxlength="1500" placeholder="What happened?"></textarea>' +
      '<label><input type="checkbox" id="kb-s" checked> Include my game progress and device info so it can be fixed (no name, no email, nothing else).</label>' +
      '<div class="kb-msg" id="kb-m"></div><div class="kb-row"><button class="kb-no" id="kb-c">Cancel</button><button class="kb-go" id="kb-g">Send</button></div>', function (ov) {
      ov.querySelector('#kb-c').onclick = close;
      ov.querySelector('#kb-g').onclick = function () {
        var t = ov.querySelector('#kb-t').value.trim(), m = ov.querySelector('#kb-m');
        if (!t) { m.textContent = 'Please write a few words first.'; return; }
        m.textContent = 'Sending...';
        send('bug', t, ov.querySelector('#kb-s').checked).then(function (r) {
          m.textContent = r === 'sent' ? 'Thank you! It was sent.' : r === 'wait' ? 'Please wait a minute before sending another.' : 'Could not send. Check your internet and try again.';
          if (r === 'sent') setTimeout(close, 1400);
        });
      };
    });
  }
  function offerCrash() {
    var c = get('kb_last_err', null);
    if (!c || c.offered || c.game !== cfg.game) return;
    c.offered = true; set('kb_last_err', c);
    sheet('<h3>Something went wrong last time</h3><p>Send the error report so we can fix it? It holds the error text and device info, nothing personal.</p><div class="kb-msg" id="kb-m"></div>' +
      '<div class="kb-row"><button class="kb-no" id="kb-c">No thanks</button><button class="kb-go" id="kb-g">Send report</button></div>', function (ov) {
      ov.querySelector('#kb-c').onclick = close;
      ov.querySelector('#kb-g').onclick = function () {
        send('crash', c.e.kind + ': ' + c.e.msg, true, c.recent).then(function (r) { ov.querySelector('#kb-m').textContent = r === 'sent' ? 'Thank you!' : 'Could not send.'; setTimeout(close, 1200); });
      };
    });
  }
  window.KBug = {
    init: function (o) { for (var k in o) cfg[k] = o[k]; setTimeout(offerCrash, 2500); },
    open: open,
    _send: send
  };
})();
