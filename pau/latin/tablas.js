/* Practicador de la tabla de cultura (C.2) · Latín II PAU · Dpto. de Latín y Griego, IES Sabinar */
(function () {
  var D = window.C2; if (!D) return;
  var CATS = D.cats, T = D.t, NOMBRES = Object.keys(T);
  var TRAMPAS = (D.trampas || []).filter(function (n) { return T[n]; });
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mezcla(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function badge(ci, corto) { var c = CATS[ci]; return '<span class="c2-b c2-' + c[1] + '"><b aria-hidden="true">' + c[3] + '</b>' + esc(corto ? c[2] : c[0]) + '</span>'; }
  function catBtn(ci) { var c = CATS[ci]; return '<button type="button" class="c2-cb c2-' + c[1] + '" data-c="' + ci + '" aria-pressed="false"><b aria-hidden="true">' + c[3] + '</b>' + esc(c[0]) + '</button>'; }
  function porCat(ci) { return NOMBRES.filter(function (n) { return T[n][0] === ci; }); }

  /* ---------- Progreso: se guarda solo en este dispositivo ---------- */
  var CLAVE = 'c2-progreso-v1', P = { t: {}, racha: 0, mejor: 0, perfectas: 0 };
  try { var g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g && g.t) P = g; } catch (e) { }
  function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(P)); } catch (e) { } }
  function apunta(n, ok) {
    var x = P.t[n] || (P.t[n] = [0, 0]); /* [aciertos seguidos, fallos] */
    if (ok) { x[0]++; P.racha++; if (P.racha > P.mejor) P.mejor = P.racha; } else { x[0] = 0; x[1]++; P.racha = 0; }
    guarda(); pintaProg();
  }
  function dominado(n) { return P.t[n] && P.t[n][0] >= 2; }
  function flojos() { return NOMBRES.filter(function (n) { return P.t[n] && P.t[n][1] > 0 && !dominado(n); }).sort(function (a, b) { return P.t[b][1] - P.t[a][1]; }); }
  function pintaProg() {
    var caja = $('#c2-prog'); if (!caja) return;
    var tot = NOMBRES.filter(dominado).length, h = '<div class="c2-pg-n"><div><b>' + tot + '</b><small>de 121 dominados</small></div><div><b>' + P.racha + '</b><small>racha de aciertos</small></div><div><b>' + P.mejor + '</b><small>mejor racha</small></div><div><b>' + P.perfectas + '</b><small>tablas perfectas</small></div></div><div class="c2-pg-b">';
    for (var ci = 0; ci < 5; ci++) {
      var l = porCat(ci), d = l.filter(dominado).length, c = CATS[ci];
      h += '<div class="c2-' + c[1] + '"><span>' + esc(c[2]) + ' <i>' + d + '/' + l.length + '</i></span><div class="c2-barra" role="img" aria-label="' + esc(c[2]) + ': ' + d + ' de ' + l.length + '"><div style="width:' + Math.round(100 * d / l.length) + '%"></div></div></div>';
    }
    caja.innerHTML = h + '</div>';
    document.querySelectorAll('.c2-rep details').forEach(function (dt) { dt.classList.toggle('c2-dom', !!dominado(dt.dataset.k)); });
    var bf = $('#m1-flojos'); if (bf) { var nf = flojos().length; bf.disabled = !nf; bf.textContent = 'Repasar lo que más fallo' + (nf ? ' (' + nf + ')' : ''); }
  }
  var borra = $('#c2-borra');
  if (borra) borra.addEventListener('click', function () {
    if (borra.dataset.v) { P = { t: {}, racha: 0, mejor: 0, perfectas: 0 }; guarda(); pintaProg(); borra.textContent = 'Progreso borrado'; delete borra.dataset.v; }
    else { borra.dataset.v = 1; borra.textContent = '¿Seguro? Pulsa otra vez para borrarlo'; }
  });

  /* ---------- Modo 1: ¿qué categoría es? ---------- */
  var m1 = $('#m1'), cola = [], pos = 0, aciertos = 0, fallos = [], tipo = 'normal';
  function rondaNueva(t, lista) {
    tipo = t || 'normal';
    if (lista) cola = mezcla(lista);
    else if (tipo === 'trampas') cola = mezcla(TRAMPAS).slice(0, 10);
    else if (tipo === 'flojos') { cola = flojos().slice(0, 10); if (!cola.length) return rondaNueva('normal'); cola = mezcla(cola); }
    else { cola = []; for (var ci = 0; ci < 5; ci++) cola = cola.concat(mezcla(porCat(ci)).slice(0, 2)); cola = mezcla(cola); }
    pos = 0; aciertos = 0; fallos = []; pinta1();
    document.querySelectorAll('.c2-modos button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === tipo ? 'true' : 'false'); });
  }
  function pinta1() {
    if (pos >= cola.length) return fin1();
    var n = cola[pos], h = '<p class="c2-prog">' + (tipo === 'trampas' ? 'Solo trampas · ' : tipo === 'flojos' ? 'Lo que más fallas · ' : '') + 'Término ' + (pos + 1) + ' de ' + cola.length + ' · aciertos: ' + aciertos + '</p>';
    h += '<div class="c2-pasos-b" aria-hidden="true">' + cola.map(function (x, i) { return '<i class="' + (i < pos ? (fallos.indexOf(x) >= 0 ? 'ko' : 'ok') : i === pos ? 'ya' : '') + '"></i>'; }).join('') + '</div>';
    h += '<p class="c2-term">' + esc(n) + '</p><p class="c2-desc-q">' + esc(T[n][1]) + '</p>';
    h += '<p class="c2-preg">¿De qué categoría es?</p><div class="c2-opc">';
    for (var ci = 0; ci < 5; ci++) h += catBtn(ci);
    h += '</div><div id="m1-fb"></div>';
    m1.innerHTML = h;
    m1.querySelectorAll('.c2-cb').forEach(function (b) { b.addEventListener('click', function () { responde1(+b.dataset.c, b); }); });
  }
  function responde1(ci, btn) {
    var n = cola[pos], ok = T[n][0] === ci;
    m1.querySelectorAll('.c2-cb').forEach(function (b) { b.disabled = true; if (+b.dataset.c === T[n][0]) b.classList.add('c2-ok'); });
    btn.setAttribute('aria-pressed', 'true'); if (!ok) btn.classList.add('c2-ko');
    if (ok) aciertos++; else fallos.push(n);
    apunta(n, ok);
    var fb = '<p class="c2-fb ' + (ok ? 'bien' : 'mal') + '"><b>' + (ok ? '¡Bien!' : 'No. Es ' + badge(T[n][0]) + '.') + '</b> ' + esc(T[n][2]) + '</p>';
    fb += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m1-sig">' + (pos + 1 < cola.length ? 'Siguiente →' : 'Ver el resultado') + '</button></div>';
    $('#m1-fb').innerHTML = fb;
    var s = $('#m1-sig'); s.focus({ preventScroll: true }); s.addEventListener('click', function () { pos++; pinta1(); });
  }
  function fin1() {
    var h = '<p class="c2-nota-f">' + aciertos + ' de ' + cola.length + '</p>';
    h += '<p>' + (aciertos === cola.length ? '¡Perfecto! Ya reconoces las categorías.' : aciertos >= cola.length * 0.7 ? 'Muy bien. Repasa las que fallaste:' : 'Sigue practicando. Repasa las que fallaste:') + '</p>';
    if (fallos.length) { h += '<ul>'; fallos.forEach(function (n) { h += '<li><b>' + esc(n) + '</b>: ' + badge(T[n][0], true) + '. ' + esc(T[n][2]) + '</li>'; }); h += '</ul>'; }
    h += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m1-otra">Otra ronda</button>';
    if (fallos.length) h += '<button type="button" class="btn c2-btn2" id="m1-rep">Repetir solo las que fallé</button>';
    h += '</div>';
    m1.innerHTML = h;
    var f = fallos.slice(), tp = tipo;
    $('#m1-otra').addEventListener('click', function () { rondaNueva(tp); });
    if (f.length) $('#m1-rep').addEventListener('click', function () { rondaNueva(tp, f); });
  }
  document.querySelectorAll('.c2-modos button').forEach(function (b) { b.addEventListener('click', function () { rondaNueva(b.dataset.m); }); });

  /* ---------- Modo 2: montar la tabla tocando ---------- */
  var m2 = $('#m2'), sel = $('#m2-sel'), filas, piezas, resp, mano, corregida, L = 'ABCDE';
  var o = '';
  for (var i = 0; i < D.tab.length; i++) o += '<option value="' + i + '">Tabla ' + (i + 1) + ' de la coordinación</option>';
  sel.innerHTML = o + '<option value="nueva">Tabla nueva (mezcla al azar)</option>';
  function empieza(terms) {
    filas = mezcla(terms);
    /* piezas: primero las cinco descripciones, luego las cinco categorías */
    piezas = mezcla(terms).map(function (n, k) { return { tipo: 'd', v: n, l: L[k] }; }).concat(mezcla(terms).map(function (n) { return { tipo: 'c', v: T[n][0] }; }));
    resp = filas.map(function () { return { c: null, d: null }; }); mano = piezas[0]; corregida = false;
    pinta2();
  }
  function nueva() { var t = []; for (var ci = 0; ci < 5; ci++) t.push(mezcla(porCat(ci))[0]); return t; }
  function libre(p) { return !resp.some(function (r) { return r[p.tipo] === p; }); }
  function sigMano() { var l = piezas.filter(libre); mano = l.length ? l[0] : null; }
  function textoPieza(p) { return p.tipo === 'd' ? '<b class="c2-letra">' + p.l + '</b><span>' + esc(T[p.v][1]) + '</span>' : badge(p.v); }
  function pinta2(foco) {
    var h = '', quedan = piezas.filter(libre);
    if (!corregida) {
      h += '<div class="c2-mano" aria-live="polite">';
      if (mano) {
        h += '<p class="c2-prog">Pieza ' + (10 - quedan.length + 1) + ' de 10 · ' + (mano.tipo === 'd' ? '¿De quién es esta descripción?' : '¿A quién le corresponde esta categoría?') + '</p>';
        h += '<div class="c2-pieza c2-pieza-' + mano.tipo + '">' + textoPieza(mano) + '</div>';
        h += '<p class="c2-ayuda">Toca abajo el término al que pertenece.' + (quedan.length > 1 ? ' <button type="button" class="c2-camb" id="m2-salta">Dejarla para después</button>' : '') + '</p>';
      } else h += '<p class="c2-prog">Tabla completa.</p><p class="c2-ayuda">Si quieres cambiar algo, toca una casilla para quitarla. Cuando estés conforme, corrige.</p>';
      h += '</div>';
    }
    h += '<div class="c2-rows">';
    filas.forEach(function (n, fi) {
      var r = resp[fi], bien = r.c && r.d && r.c.v === T[n][0] && r.d.v === n, est = corregida ? (bien ? 'bien' : 'mal') : '';
      h += '<div class="c2-row ' + est + '">';
      h += (corregida || !mano ? '<div class="c2-row-t">' : '<button type="button" class="c2-row-t c2-row-btn" data-f="' + fi + '">') + '<span class="c2-row-n">' + esc(n) + '</span>' + (est ? '<span class="c2-sello ' + est + '">' + (bien ? '✓ Bien: 0,1' : '✗ Mal: 0') + '</span>' : (mano ? '<span class="c2-aqui">Colocar aquí</span>' : '')) + (corregida || !mano ? '</div>' : '</button>');
      h += '<div class="c2-row-c">';
      ['c', 'd'].forEach(function (tp) {
        var p = r[tp];
        if (p) h += corregida ? '<div class="c2-slot c2-slot-' + tp + ' lleno">' + textoPieza(p) + '</div>' : '<button type="button" class="c2-slot c2-slot-' + tp + ' lleno" data-q="' + fi + tp + '" title="Quitar">' + textoPieza(p) + '<span class="c2-x" aria-hidden="true">×</span><span class="vh"> (quitar)</span></button>';
        else h += '<div class="c2-slot c2-slot-' + tp + '">' + (tp === 'c' ? 'Categoría' : 'Descripción') + '</div>';
      });
      h += '</div>';
      if (est === 'mal') h += '<p class="c2-fb mal">Lo correcto: ' + badge(T[n][0]) + ' ' + esc(T[n][1]) + '<br><b>Pista:</b> ' + esc(T[n][2]) + '</p>';
      h += '</div>';
    });
    h += '</div>';
    if (!corregida) {
      h += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m2-corr"' + (quedan.length ? ' disabled' : '') + '>Corregir</button>' + (quedan.length ? '<span class="c2-faltan">Faltan ' + quedan.length + (quedan.length === 1 ? ' pieza' : ' piezas') + '</span>' : '') + '</div>';
    } else {
      var b = filas.filter(function (n, fi) { return resp[fi].c.v === T[n][0] && resp[fi].d.v === n; }).length;
      h += '<div aria-live="polite"><p class="c2-nota-f">Nota: ' + (b / 10).toFixed(1).replace('.', ',') + ' de 0,5</p><p>' + b + ' de 5 filas bien. ' + (b === 5 ? '¡Tabla perfecta!' : 'Recuerda: la fila solo vale si las tres casillas están bien juntas.') + '</p></div>';
      h += '<h3>Así se copia en el examen</h3><div class="c2-tab-caja"><table class="c2-tab"><thead><tr><th scope="col">Personaje o concepto</th><th scope="col">Categoría</th><th scope="col">Descripción</th></tr></thead><tbody>';
      filas.slice().sort(function (a, c) { return T[a][0] - T[c][0]; }).forEach(function (n) { h += '<tr><td><b>' + esc(n) + '</b></td><td>' + badge(T[n][0]) + '</td><td>' + esc(T[n][1]) + '</td></tr>'; });
      h += '</tbody></table></div><div class="c2-acc"><button type="button" class="btn btn-ocre" id="m2-otra">Otra tabla</button><button type="button" class="btn c2-btn2" id="m2-rep">Repetir esta tabla</button></div>';
    }
    var y = window.scrollY; m2.innerHTML = h; window.scrollTo(0, y);
    if (!corregida) {
      m2.querySelectorAll('.c2-row-btn').forEach(function (bt) { bt.addEventListener('click', function () {
        var fi = +bt.dataset.f, tp = mano.tipo; resp[fi][tp] = mano; sigMano(); pinta2('.c2-row-btn[data-f="' + fi + '"]');
        var s = m2.querySelector('[data-q="' + fi + tp + '"]'); if (s) { s.classList.add('c2-pop'); }
      }); });
      m2.querySelectorAll('[data-q]').forEach(function (bt) { bt.addEventListener('click', function () {
        var fi = parseInt(bt.dataset.q, 10), tp = bt.dataset.q.slice(-1), p = resp[fi][tp]; resp[fi][tp] = null; mano = p; pinta2('.c2-row-btn[data-f="' + fi + '"]');
      }); });
      var sa = $('#m2-salta'); if (sa) sa.addEventListener('click', function () { var l = piezas.filter(libre), k = l.indexOf(mano); mano = l[(k + 1) % l.length]; pinta2('#m2-salta'); });
      $('#m2-corr').addEventListener('click', function () {
        corregida = true; var todas = true;
        filas.forEach(function (n, fi) { var ok = resp[fi].c.v === T[n][0] && resp[fi].d.v === n; if (!ok) todas = false; apunta(n, ok); });
        if (todas) { P.perfectas++; guarda(); pintaProg(); }
        pinta2(); m2.querySelector('.c2-nota-f').scrollIntoView({ block: 'center' });
      });
      if (foco) { var f = m2.querySelector(foco) || m2.querySelector('#m2-corr'); if (f) f.focus({ preventScroll: true }); }
    } else {
      $('#m2-otra').addEventListener('click', function () { siguiente(); $('#modo2').scrollIntoView(); });
      $('#m2-rep').addEventListener('click', function () { empieza(filas); $('#modo2').scrollIntoView(); });
    }
  }
  function carga() { empieza(sel.value === 'nueva' ? nueva() : D.tab[+sel.value]); }
  function siguiente() { if (sel.value !== 'nueva') sel.value = String((+sel.value + 1) % D.tab.length); carga(); }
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

  function tope() { var hd = document.querySelector('header.top'), p = hd ? getComputedStyle(hd).position : ''; m2.style.setProperty('--c2-top', ((p === 'sticky' || p === 'fixed') ? hd.offsetHeight : 0) + 'px'); }
  tope(); window.addEventListener('resize', tope);
  pintaProg(); rondaNueva('normal'); sel.value = '0'; carga();
})();
