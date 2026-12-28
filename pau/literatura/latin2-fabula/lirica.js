/* Libros de literatura: épica y lírica. Sin JavaScript el libro se lee entero. Con él: un capítulo cada vez, tres recorridos,
   corrección de las preguntas y memoria local (solo en este dispositivo, sin enviar nada). */
(function () {
  var libro = document.getElementById('libro'); if (!libro) return;
  var H = document.documentElement, caps = [].slice.call(libro.querySelectorAll('.dr-cap'));
  var indice = document.getElementById('indice'), K = 'sabinar-' + (libro.getAttribute('data-clave') || 'lit') + '-';
  function lee(k, d) { try { var v = localStorage.getItem(K + k); return v === null ? d : v; } catch (e) { return d; } }
  function guarda(k, v) { try { localStorage.setItem(K + k, v); } catch (e) {} }
  H.classList.add('dr-js');

  /* ---- audio: solo suena uno, y solo si se ve; al pausar se conserva la posición ---- */
  var audios = [].slice.call(document.querySelectorAll('audio'));
  audios.forEach(function (a) { a.addEventListener('play', function () { audios.forEach(function (o) { if (o !== a) o.pause(); }); }); });
  function callaOcultos() { audios.forEach(function (a) { if (!a.paused && !a.getClientRects().length) a.pause(); }); }

  /* ---- recorridos ---- */
  var NOTAS = { 1: 'Ves solo lo imprescindible. Los capítulos son más cortos.', 2: 'Ves lo imprescindible y el recorrido completo del curso.', 3: 'Lo ves todo, también los apartados de ampliación.' };
  var botR = [].slice.call(document.querySelectorAll('[data-ruta]')), notaR = document.getElementById('dr-ruta-nota');
  var rutaN = 2;
  function ruta(n, foco) {
    rutaN = n;
    H.classList.remove('ruta-1', 'ruta-2', 'ruta-3'); H.classList.add('ruta-' + n); guarda('ruta', n);
    botR.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-ruta') == n ? 'true' : 'false'); });
    if (notaR) notaR.textContent = NOTAS[n];
    [].forEach.call(document.querySelectorAll('.min'), function (m) { var t = (m.getAttribute('data-min') || '').split(','); if (t[n - 1]) m.textContent = t[n - 1] + ' min'; });
    callaOcultos();
  }
  botR.forEach(function (b) { b.addEventListener('click', function () { ruta(+b.getAttribute('data-ruta')); }); });
  ruta(+lee('ruta', 2));

  /* ---- tamaño de letra e interlineado ---- */
  var esc = +lee('esc', 1), il = lee('il', '0') === '1';
  function aplica() { libro.style.setProperty('--dr-esc', esc); libro.style.setProperty('--dr-il', il ? 1.95 : 1.65); var b = document.getElementById('dr-il'); if (b) b.setAttribute('aria-pressed', il ? 'true' : 'false'); }
  [].forEach.call(document.querySelectorAll('[data-letra]'), function (b) {
    b.addEventListener('click', function () { esc = Math.min(1.5, Math.max(0.9, Math.round((esc + (+b.getAttribute('data-letra'))) * 100) / 100)); guarda('esc', esc); aplica(); });
  });
  var bil = document.getElementById('dr-il'); if (bil) bil.addEventListener('click', function () { il = !il; guarda('il', il ? '1' : '0'); aplica(); });
  aplica();

  /* ---- un capítulo cada vez ---- */
  var actual = -1, vistos = (lee('vistos', '') || '').split(',').filter(Boolean);
  function marca() {
    if (!indice) return;
    [].forEach.call(indice.querySelectorAll('a[href^="#c"]'), function (a) {
      var id = a.getAttribute('href').slice(1);
      a.classList.toggle('visto', vistos.indexOf(id) >= 0);
      if (caps[actual] && caps[actual].id === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function muestra(i, destino, sinFoco) {
    if (i < 0 || i >= caps.length) return;
    caps.forEach(function (c, j) { c.classList.toggle('dr-vista', j === i); });
    actual = i; var id = caps[i].id;
    if (vistos.indexOf(id) < 0) { vistos.push(id); guarda('vistos', vistos.join(',')); }
    guarda('ultimo', id); marca(); callaOcultos();
    var el = destino || caps[i].querySelector('h2');
    if (destino) { var niv = destino.closest('.n3') ? 3 : destino.closest('.n2') ? 2 : 1; if (niv > rutaN) ruta(niv); var d = destino.closest('details'); while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); } }
    if (!sinFoco && el) { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'start' }); }
  }
  function porHash(sinFoco) {
    var h = decodeURIComponent(location.hash.slice(1)); if (!h) return false;
    if (h === 'indice') { if (indice) indice.scrollIntoView(); return true; }
    var el = document.getElementById(h); if (!el || !libro.contains(el)) return false;
    var c = el.closest('.dr-cap'); if (!c) return false;
    muestra(caps.indexOf(c), el === c ? null : el, sinFoco); return true;
  }
  window.addEventListener('hashchange', function () { porHash(false); });
  if (!porHash(true)) {
    var u = lee('ultimo', ''), iu = u ? caps.map(function (c) { return c.id; }).indexOf(u) : -1;
    muestra(iu > 0 ? iu : 0, null, true);
    if (iu > 0) { var av = document.getElementById('dr-sigue'); if (av) { av.hidden = false; av.querySelector('a').setAttribute('href', '#c1'); } }
  }
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY|AUDIO|VIDEO)$/.test(t.nodeName)) return;
    if (e.key === 'ArrowRight' && actual < caps.length - 1) location.hash = caps[actual + 1].id;
    if (e.key === 'ArrowLeft' && actual > 0) location.hash = caps[actual - 1].id;
  });

  /* ---- preguntas con corrección inmediata ---- */
  [].forEach.call(libro.querySelectorAll('.dr-test'), function (t) {
    var items = [].slice.call(t.querySelectorAll('.dr-item')), nota = t.querySelector('.dr-nota'), otra = t.querySelector('.dr-otra');
    t.querySelector('.dr-comp').addEventListener('click', function () {
      var bien = 0, sin = 0;
      items.forEach(function (it) {
        var ok = it.getAttribute('data-ok'), m = it.querySelector('input:checked');
        it.classList.remove('bien', 'mal'); [].forEach.call(it.querySelectorAll('label'), function (l) { l.classList.remove('elegida'); });
        var pista = it.querySelector('.dr-pista'), expl = it.querySelector('.dr-expl');
        if (!m) { sin++; pista.hidden = true; expl.hidden = true; return; }
        m.parentNode.classList.add('elegida');
        if (m.value === ok) { bien++; it.classList.add('bien'); expl.hidden = false; pista.hidden = true; }
        else { it.classList.add('mal'); pista.hidden = false; expl.hidden = true; }
      });
      nota.textContent = bien + ' de ' + items.length + ' correctas' + (sin ? '. Te quedan ' + sin + ' sin contestar.' : bien === items.length ? '. Todo bien.' : '. Lee las pistas y vuelve a intentarlo.');
      otra.hidden = false; guarda('t-' + t.getAttribute('data-test'), bien + '/' + items.length);
    });
    otra.addEventListener('click', function () {
      items.forEach(function (it) {
        it.classList.remove('bien', 'mal');
        [].forEach.call(it.querySelectorAll('input'), function (i) { i.checked = false; });
        [].forEach.call(it.querySelectorAll('label'), function (l) { l.classList.remove('elegida'); });
        it.querySelector('.dr-pista').hidden = true; it.querySelector('.dr-expl').hidden = true;
      });
      nota.textContent = ''; otra.hidden = true; var p = items[0].querySelector('input'); if (p) p.focus();
    });
  });

  /* ---- lo que se escribe se guarda en este dispositivo ---- */
  [].forEach.call(libro.querySelectorAll('textarea[data-guarda]'), function (ta) {
    var k = 'e-' + ta.getAttribute('data-guarda'); ta.value = lee(k, '');
    ta.addEventListener('input', function () { guarda(k, ta.value); });
  });
  var borra = document.getElementById('dr-borra');
  if (borra) borra.addEventListener('click', function () {
    if (borra.getAttribute('data-seguro') !== '1') { borra.setAttribute('data-seguro', '1'); borra.textContent = 'Pulsa otra vez para confirmar el borrado'; return; }
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(K) === 0) localStorage.removeItem(k); }); } catch (e) {}
    [].forEach.call(libro.querySelectorAll('textarea[data-guarda]'), function (ta) { ta.value = ''; });
    vistos = []; marca(); borra.removeAttribute('data-seguro'); borra.textContent = 'Datos borrados';
  });
})();
