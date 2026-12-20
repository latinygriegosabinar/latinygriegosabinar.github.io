/* Practicador de la tabla de cultura (C.2) · Latín II PAU · Dpto. de Latín y Griego, IES Sabinar */
(function () {
  var D = window.C2; if (!D) return;
  var CATS = D.cats, T = D.t, NOMBRES = Object.keys(T);
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mezcla(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function badge(ci, corto) { var c = CATS[ci]; return '<span class="c2-b c2-' + c[1] + '"><b aria-hidden="true">' + c[3] + '</b>' + esc(corto ? c[2] : c[0]) + '</span>'; }
  function catBtn(ci, extra) { var c = CATS[ci]; return '<button type="button" class="c2-cb c2-' + c[1] + '" data-c="' + ci + '" aria-pressed="false"' + (extra || '') + '><b aria-hidden="true">' + c[3] + '</b>' + esc(c[0]) + '</button>'; }
  function porCat(ci) { return NOMBRES.filter(function (n) { return T[n][0] === ci; }); }

  /* ---------- Modo 1: ¿qué categoría es? ---------- */
  var m1 = $('#m1'), cola = [], pos = 0, aciertos = 0, fallos = [];
  function rondaNueva(lista) {
    if (lista) cola = mezcla(lista);
    else { cola = []; for (var ci = 0; ci < 5; ci++) cola = cola.concat(mezcla(porCat(ci)).slice(0, 2)); cola = mezcla(cola); }
    pos = 0; aciertos = 0; fallos = []; pinta1();
  }
  function pinta1() {
    if (pos >= cola.length) return fin1();
    var n = cola[pos], h = '<p class="c2-prog">Término ' + (pos + 1) + ' de ' + cola.length + ' · aciertos: ' + aciertos + '</p>';
    h += '<p class="c2-term">' + esc(n) + '</p><p class="c2-desc-q">' + esc(T[n][1]) + '</p>';
    h += '<p class="c2-et" style="font-weight:600;margin:0 0 6px">¿De qué categoría es?</p><div class="c2-opc">';
    for (var ci = 0; ci < 5; ci++) h += catBtn(ci);
    h += '</div><div id="m1-fb"></div>';
    m1.innerHTML = h;
    m1.querySelectorAll('.c2-cb').forEach(function (b) { b.addEventListener('click', function () { responde1(+b.dataset.c, b); }); });
  }
  function responde1(ci, btn) {
    var n = cola[pos], ok = T[n][0] === ci;
    m1.querySelectorAll('.c2-cb').forEach(function (b) {
      b.disabled = true;
      if (+b.dataset.c === T[n][0]) b.classList.add('c2-ok');
    });
    btn.setAttribute('aria-pressed', 'true'); if (!ok) btn.classList.add('c2-ko');
    if (ok) aciertos++; else fallos.push(n);
    var fb = '<p class="c2-fb ' + (ok ? 'bien' : 'mal') + '"><b>' + (ok ? '¡Bien!' : 'No. Es ' + badge(T[n][0]) + '.') + '</b> ' + esc(T[n][2]) + '</p>';
    fb += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m1-sig">' + (pos + 1 < cola.length ? 'Siguiente →' : 'Ver el resultado') + '</button></div>';
    $('#m1-fb').innerHTML = fb;
    var s = $('#m1-sig'); s.focus(); s.addEventListener('click', function () { pos++; pinta1(); });
  }
  function fin1() {
    var h = '<p class="c2-nota-f">' + aciertos + ' de ' + cola.length + '</p>';
    h += '<p>' + (aciertos === cola.length ? '¡Perfecto! Ya reconoces las categorías.' : aciertos >= cola.length * 0.7 ? 'Muy bien. Repasa las que fallaste:' : 'Sigue practicando. Repasa las que fallaste:') + '</p>';
    if (fallos.length) { h += '<ul>'; fallos.forEach(function (n) { h += '<li><b>' + esc(n) + '</b>: ' + badge(T[n][0], true) + '. ' + esc(T[n][2]) + '</li>'; }); h += '</ul>'; }
    h += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m1-otra">Otra ronda de 10</button>';
    if (fallos.length) h += '<button type="button" class="btn c2-btn2" id="m1-rep">Repetir solo las que fallé</button>';
    h += '</div>';
    m1.innerHTML = h;
    var f = fallos.slice();
    $('#m1-otra').addEventListener('click', function () { rondaNueva(); m1.scrollIntoView({ block: 'nearest' }); });
    if (f.length) $('#m1-rep').addEventListener('click', function () { rondaNueva(f); });
    $('#m1-otra').focus();
  }

  /* ---------- Modo 2: la tabla del examen ---------- */
  var m2 = $('#m2'), sel = $('#m2-sel'), filas, ordC, ordD, resp, corregida;
  var o = '';
  for (var i = 0; i < D.tab.length; i++) o += '<option value="' + i + '">Tabla ' + (i + 1) + ' de la coordinación</option>';
  sel.innerHTML = o + '<option value="nueva">Tabla nueva (mezcla al azar)</option>';
  function deranja(base) {
    for (var k = 0; k < 50; k++) { var m = mezcla(base); if (m.every(function (x, i) { return x !== base[i]; })) return m; }
    return mezcla(base);
  }
  function empieza(terms) {
    filas = mezcla(terms);
    ordC = deranja(filas).map(function (n) { return T[n][0]; });
    ordD = deranja(filas);
    resp = filas.map(function () { return { c: null, d: null, ab: false }; }); corregida = false;
    pinta2();
  }
  function nueva() { var t = []; for (var ci = 0; ci < 5; ci++) t.push(mezcla(porCat(ci))[0]); return t; }
  function pinta2() {
    var L = 'ABCDE', h = '<h3 style="margin:0 0 6px">Así te la dan</h3><div class="c2-dada">';
    h += '<div><h4>Personaje o concepto</h4><ul>' + filas.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>';
    h += '<div><h4>Categoría</h4><ul>' + ordC.map(function (ci) { return '<li>' + esc(CATS[ci][0]) + '</li>'; }).join('') + '</ul></div>';
    h += '<div><h4>Descripción</h4><ol>' + ordD.map(function (n) { return '<li>' + esc(T[n][1]) + '</li>'; }).join('') + '</ol></div></div>';
    h += '<h3 style="margin:0 0 6px">Tu tabla</h3><p style="font-size:16px;margin:0 0 10px">Para cada término, elige su categoría y su descripción.</p>';
    filas.forEach(function (n, fi) {
      var r = resp[fi], est = corregida ? (r.c === T[n][0] && r.d === n ? 'bien' : 'mal') : '';
      h += '<div class="c2-fila ' + est + '" data-f="' + fi + '"><h4>' + esc(n) + (est ? '<span class="c2-sello ' + est + '">' + (est === 'bien' ? '✓ Bien: 0,1' : '✗ Mal: 0') + '</span>' : '') + '</h4>';
      h += '<p class="c2-et">Categoría</p><div class="c2-opc">';
      for (var ci = 0; ci < 5; ci++) h += catBtn(ci, corregida ? ' disabled' : '').replace('aria-pressed="false"', 'aria-pressed="' + (r.c === ci) + '"');
      h += '</div><p class="c2-et">Descripción</p><div class="c2-ds">';
      if (r.d !== null && !r.ab) {
        h += '<div class="c2-db c2-elegida" aria-pressed="true"><b>' + L[ordD.indexOf(r.d)] + '</b><span>' + esc(T[r.d][1]) + '</span></div>';
        if (!corregida) h += '<button type="button" class="c2-camb" data-camb="1">Cambiar la descripción</button>';
      } else if (corregida) { h += '<p class="c2-sinresp">No elegiste descripción.</p>'; }
      else ordD.forEach(function (dn, di) {
        var usada = -1; resp.forEach(function (x, k) { if (k !== fi && x.d === dn) usada = k; });
        h += '<button type="button" class="c2-db" data-d="' + di + '" aria-pressed="' + (r.d === dn) + '"><b>' + L[di] + '</b><span>' + esc(T[dn][1]) + (usada >= 0 ? ' <span class="c2-usada">(ya la elegiste para ' + esc(filas[usada]) + ')</span>' : '') + '</span></button>';
      });
      h += '</div>';
      if (est === 'mal') h += '<p class="c2-fb mal">Lo correcto: ' + badge(T[n][0]) + ' ' + esc(T[n][1]) + '<br><b>Pista:</b> ' + esc(T[n][2]) + '</p>';
      h += '</div>';
    });
    if (!corregida) {
      h += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m2-corr">Corregir</button></div><p id="m2-av" aria-live="polite" style="font-size:16px"></p>';
    } else {
      var b = filas.filter(function (n, fi) { return resp[fi].c === T[n][0] && resp[fi].d === n; }).length;
      h += '<div aria-live="polite"><p class="c2-nota-f">Nota: ' + (b / 10).toFixed(1).replace('.', ',') + ' de 0,5</p><p>' + b + ' de 5 filas bien. ' + (b === 5 ? '¡Tabla perfecta!' : 'Recuerda: la fila solo vale si las tres casillas están bien juntas.') + '</p></div>';
      h += '<h3>Así se copia en el examen</h3><div class="c2-tab-caja"><table class="c2-tab"><thead><tr><th scope="col">Personaje o concepto</th><th scope="col">Categoría</th><th scope="col">Descripción</th></tr></thead><tbody>';
      filas.slice().sort(function (a, c) { return T[a][0] - T[c][0]; }).forEach(function (n) { h += '<tr><td><b>' + esc(n) + '</b></td><td>' + badge(T[n][0]) + '</td><td>' + esc(T[n][1]) + '</td></tr>'; });
      h += '</tbody></table></div><div class="c2-acc"><button type="button" class="btn btn-ocre" id="m2-otra">Otra tabla</button><button type="button" class="btn c2-btn2" id="m2-rep">Repetir esta tabla</button></div>';
    }
    m2.innerHTML = h;
    if (!corregida) {
      m2.querySelectorAll('.c2-fila').forEach(function (f) {
        var fi = +f.dataset.f;
        f.querySelectorAll('.c2-cb').forEach(function (b) { b.addEventListener('click', function () { resp[fi].c = +b.dataset.c; refresca(f, '.c2-cb', b); }); });
        function repinta(selFoco) { var y = window.scrollY; pinta2(); window.scrollTo(0, y); var nb = m2.querySelector('.c2-fila[data-f="' + fi + '"] ' + selFoco); if (nb) nb.focus({ preventScroll: true }); }
        f.querySelectorAll('button.c2-db').forEach(function (b) { b.addEventListener('click', function () { resp[fi].d = ordD[+b.dataset.d]; resp[fi].ab = false; repinta('.c2-camb'); }); });
        var cb = f.querySelector('.c2-camb'); if (cb) cb.addEventListener('click', function () { resp[fi].ab = true; repinta('button.c2-db'); });
      });
      $('#m2-corr').addEventListener('click', function () {
        var falta = resp.filter(function (r) { return r.c === null || r.d === null; }).length;
        if (falta && !$('#m2-av').dataset.v) { $('#m2-av').dataset.v = 1; $('#m2-av').textContent = 'Te faltan casillas en ' + falta + (falta === 1 ? ' fila' : ' filas') + '. Si corriges así, esas filas valen 0. Pulsa otra vez «Corregir» para corregir igualmente.'; return; }
        corregida = true; resp.forEach(function (r) { r.ab = false; }); pinta2(); m2.querySelector('.c2-nota-f').scrollIntoView({ block: 'center' });
      });
    } else {
      $('#m2-otra').addEventListener('click', function () { siguiente(); m2.scrollIntoView(); });
      $('#m2-rep').addEventListener('click', function () { empieza(filas); m2.scrollIntoView(); });
    }
  }
  function refresca(f, s, b) { f.querySelectorAll(s).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }
  function carga() { empieza(sel.value === 'nueva' ? nueva() : D.tab[+sel.value]); }
  function siguiente() {
    if (sel.value === 'nueva') { carga(); return; }
    sel.value = String((+sel.value + 1) % D.tab.length); carga();
  }
  sel.addEventListener('change', carga);
  $('#m2-azar').addEventListener('click', function () { sel.value = String(Math.floor(Math.random() * D.tab.length)); carga(); });
  $('#m2-nueva').addEventListener('click', function () { sel.value = 'nueva'; carga(); });

  /* ---------- Buscador del repaso ---------- */
  var bus = $('#rep-busca');
  if (bus) bus.addEventListener('input', function () {
    var q = bus.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    document.querySelectorAll('.c2-rep details').forEach(function (d) {
      var n = d.dataset.n.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      var si = !q || n.indexOf(q) >= 0; d.hidden = !si; if (q && si && n === q) d.open = true;
    });
  });

  rondaNueva(); sel.value = '0'; carga();
})();
