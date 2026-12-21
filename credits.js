/* Credits and licences screen shared by all Kelbra games.
   Call KCredits.open('orbit' | 'alikeberry' | 'tileberry' | 'hauntfall' | 'huezel' | 'quiltjig'). Licence texts live in licenses/. */
(function () {
  var COMMONS = 'public-domain or CC0 recordings from Wikimedia Commons: Satie Gymnopedie 1 and 3 (Teknopazzo, CC0), Satie Gnossiennes 2 and 3 (La Pianista), Debussy Clair de Lune (1905 piano recording), ocean waves (Jarrod Stanley, CC0), rain on a window (cori), fire (ezwa).';
  var G = {
    orbit: { name: 'Orbit Hold', art: 'All art was made with AI image tools (Z-Image-Turbo, Apache-2.0) and edited by us.', sound: 'Sound effects are made by the game itself.', fonts: [['Rajdhani', 'Indian Type Foundry', 'OFL-rajdhani.txt']] },
    alikeberry: { name: 'Alikeberry', art: 'The pictures were made with AI image tools (Z-Image-Turbo, Apache-2.0). US state outlines are US Census data (public domain).', sound: 'Music and ambience: ' + COMMONS, fonts: [['Nunito', 'The Nunito Project Authors', 'OFL-nunito.txt']] },
    tileberry: { name: 'Tileberry', art: 'Tiles and artwork are drawn by us in code.', sound: 'Music and ambience: ' + COMMONS, fonts: [] },
    hauntfall: { name: 'Hauntfall', art: 'All art was created with AI image tools (Z-Image-Turbo, Apache-2.0). Characters were turned into 3D models with TRELLIS and animated with Adobe Mixamo animations, then drawn as flat pictures.', sound: 'The music is made by the game itself.', fonts: [['Cinzel', 'The Cinzel Project Authors', 'OFL-cinzel.txt'], ['Inter', 'The Inter Project Authors', 'OFL-inter.txt']] },
    huezel: { name: 'Huezel', art: 'The artwork, icon and code of this game were made with AI (Claude, by Anthropic) and edited by us.', sound: 'Sounds are made by the game itself.', fonts: [] },
    quiltjig: { name: 'Quiltjig', art: 'Every picture was made with AI image tools (Z-Image-Turbo, Apache-2.0; enlarged with Real-ESRGAN, BSD-3-Clause).', sound: 'Music and ambience: ' + COMMONS, fonts: [] }
  };
  var cur = null;
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function box() {
    var o = document.getElementById('kcred');
    if (o) return o;
    o = document.createElement('div'); o.id = 'kcred';
    o.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:rgba(10,10,16,.96);color:#eee;font:15px/1.5 system-ui,sans-serif;overflow:auto;padding:20px 18px 40px;-webkit-overflow-scrolling:touch';
    document.body.appendChild(o); return o;
  }
  function close() { var o = document.getElementById('kcred'); if (o) o.parentNode.removeChild(o); }
  function showText(file, title) {
    var o = box();
    fetch('licenses/' + file).then(function (r) { return r.text(); }).catch(function () { return 'The licence text is in the app files: licenses/' + file; }).then(function (t) {
      o.innerHTML = '<button id="kcb" style="padding:10px 16px;font:inherit;border-radius:10px;border:0;margin-bottom:12px">Back</button><h2 style="margin:6px 0">' + esc(title) + '</h2><pre style="white-space:pre-wrap;font:12px/1.5 ui-monospace,monospace">' + esc(t) + '</pre>';
      document.getElementById('kcb').onclick = function () { open(cur); };
    });
  }
  function open(id) {
    var g = G[id]; if (!g) return; cur = id;
    var o = box();
    var h = '<button id="kcx" style="padding:10px 16px;font:inherit;border-radius:10px;border:0;margin-bottom:12px">Close</button>' +
      '<h2 style="margin:6px 0">' + esc(g.name) + ': credits and licences</h2>' +
      '<p>Made by Kelbra Business Solutions LLC. Questions: support@kelbrasolutions.net</p>' +
      '<h3>Artwork</h3><p>' + esc(g.art) + '</p><h3>Sound</h3><p>' + esc(g.sound) + '</p>';
    if (g.fonts.length) {
      h += '<h3>Fonts (SIL Open Font License 1.1)</h3>';
      g.fonts.forEach(function (f, i) { h += '<p>' + esc(f[0]) + ', by ' + esc(f[1]) + ' <button data-f="' + i + '" style="font:inherit;padding:4px 10px;border-radius:8px;border:0">Read licence</button></p>'; });
    }
    h += '<h3>Code libraries</h3><p>Capacitor and the plugins for ads, purchases, haptics and saving (MIT licence; Huezel’s purchase plugin is MPL-2.0). <button data-n="1" style="font:inherit;padding:4px 10px;border-radius:8px;border:0">Read notices</button></p>';
    o.innerHTML = h;
    document.getElementById('kcx').onclick = close;
    Array.prototype.forEach.call(o.querySelectorAll('button[data-f]'), function (b) { b.onclick = function () { var f = g.fonts[+b.getAttribute('data-f')]; showText(f[2], f[0] + ' licence'); }; });
    var n = o.querySelector('button[data-n]'); if (n) n.onclick = function () { showText('MIT-and-notices.txt', 'Library notices'); };
  }
  window.KCredits = { open: open, close: close };
})();
