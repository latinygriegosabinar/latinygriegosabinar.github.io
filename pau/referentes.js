/* Practicador de la tabla de referentes (C.2) · Griego II PAU · Dpto. de Latín y Griego, IES Sabinar */
(function () {
  var D = window.C2; if (!D) return;
  var CATS = D.cats, T = D.t, NOMBRES = Object.keys(T), TOTAL = NOMBRES.length;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mezcla(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
  function badge(ci, corto) { var c = CATS[ci]; return '<span class="c2-b c2-' + c[1] + '"><b aria-hidden="true">' + c[3] + '</b>' + esc(corto ? c[2] : c[0]) + '</span>'; }
  function catBtn(ci) { var c = CATS[ci]; return '<button type="button" class="c2-cb c2-' + c[1] + '" data-c="' + ci + '" aria-pressed="false"><b aria-hidden="true">' + c[3] + '</b>' + esc(c[0]) + '</button>'; }
  function porCat(ci) { return NOMBRES.filter(function (n) { return T[n][0] === ci; }); }
  /* En el examen, confundir personaje mitológico (0) con literario (1) se da por bueno si la característica es correcta */
  function catVale(n, ci) { return ci === T[n][0]; }

  /* ---------- Progreso: se guarda solo en este dispositivo ---------- */
  var CLAVE = 'c2g-progreso-v1', P = { t: {}, racha: 0, mejor: 0, perfectas: 0 };
  try { var g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g && g.t) P = g; } catch (e) { }
  function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(P)); } catch (e) { } }
  function apunta(n, ok) {
    var x = P.t[n] || (P.t[n] = [0, 0]);
    if (ok) { x[0]++; P.racha++; if (P.racha > P.mejor) P.mejor = P.racha; } else { x[0] = 0; x[1]++; P.racha = 0; }
    guarda(); pintaProg();
  }
  function dominado(n) { return P.t[n] && P.t[n][0] >= 3; }
  function flojos() { return NOMBRES.filter(function (n) { return P.t[n] && P.t[n][1] > 0 && !dominado(n); }).sort(function (a, b) { return P.t[b][1] - P.t[a][1]; }); }
  function pintaProg() {
    var caja = $('#c2-prog'); if (!caja) return;
    var tot = NOMBRES.filter(dominado).length, h = '<div class="c2-pg-n"><div><b>' + tot + '</b><small>de ' + TOTAL + ' dominados</small></div><div><b>' + P.racha + '</b><small>racha de aciertos</small></div><div><b>' + P.mejor + '</b><small>mejor racha</small></div><div><b>' + P.perfectas + '</b><small>tablas perfectas</small></div></div><div class="c2-pg-b">';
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

  /* ---------- Modo 1: ¿quién es? / ¿qué categoría es? ---------- */
  var m1 = $('#m1'), cola = [], pos = 0, aciertos = 0, fallos = [], tipo = 'quien', act;
  function rondaNueva(t, lista) {
    tipo = t || 'quien';
    if (lista) cola = mezcla(lista);
    else if (tipo === 'flojos') { cola = flojos().slice(0, 10); if (!cola.length) return rondaNueva('quien'); cola = mezcla(cola); }
    else cola = mezcla(NOMBRES).slice(0, 10);
    pos = 0; aciertos = 0; fallos = []; pinta1();
    document.querySelectorAll('.c2-modos button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === tipo ? 'true' : 'false'); });
  }
  function pinta1() {
    if (pos >= cola.length) return fin1();
    var n = cola[pos], frase = azar(T[n][1]), esCat = tipo === 'cat';
    var h = '<p class="c2-prog">' + (tipo === 'flojos' ? 'Lo que más fallas · ' : '') + 'Pregunta ' + (pos + 1) + ' de ' + cola.length + ' · aciertos: ' + aciertos + '</p>';
    h += '<div class="c2-pasos-b" aria-hidden="true">' + cola.map(function (x, i) { return '<i class="' + (i < pos ? (fallos.indexOf(x) >= 0 ? 'ko' : 'ok') : i === pos ? 'ya' : '') + '"></i>'; }).join('') + '</div>';
    if (esCat) {
      h += '<p class="c2-term">' + esc(n) + '</p><p class="c2-desc-q">' + esc(frase) + '</p><p class="c2-preg">¿De qué categoría es?</p><div class="c2-opc">';
      for (var ci = 0; ci < 5; ci++) h += catBtn(ci);
      act = { n: n };
    } else {
      var mismos = mezcla(porCat(T[n][0]).filter(function (x) { return x !== n; })), otros = mezcla(NOMBRES.filter(function (x) { return x !== n && T[x][0] !== T[n][0]; }));
      var ops = mezcla([n].concat(mismos.concat(otros).slice(0, 3)));
      h += '<p class="c2-preg">¿De quién se habla?</p><p class="c2-frase">' + esc(frase) + '</p><div class="c2-opc c2-opc-q">';
      ops.forEach(function (x) { h += '<button type="button" class="c2-qb" data-n="' + esc(x) + '" aria-pressed="false">' + esc(x) + '</button>'; });
      act = { n: n };
    }
    h += '</div><div id="m1-fb"></div>';
    m1.innerHTML = h;
    m1.querySelectorAll('.c2-cb').forEach(function (b) { b.addEventListener('click', function () { responde1(+b.dataset.c === T[n][0], b, '.c2-cb', function (x) { return +x.dataset.c === T[n][0]; }); }); });
    m1.querySelectorAll('.c2-qb').forEach(function (b) { b.addEventListener('click', function () { responde1(b.dataset.n === n, b, '.c2-qb', function (x) { return x.dataset.n === n; }); }); });
  }
  function responde1(ok, btn, selb, esBuena) {
    var n = act.n;
    m1.querySelectorAll(selb).forEach(function (b) { b.disabled = true; if (esBuena(b)) b.classList.add('c2-ok'); });
    btn.setAttribute('aria-pressed', 'true'); if (!ok) btn.classList.add('c2-ko');
    if (ok) aciertos++; else fallos.push(n);
    apunta(n, ok);
    var perdona = '';
    var fb = '<p class="c2-fb ' + (ok ? 'bien' : 'mal') + '"><b>' + (ok ? '¡Bien!' : 'No.') + '</b> ' + esc(n) + ': ' + badge(T[n][0]) + ' ' + esc(T[n][2]) + perdona + '</p>';
    fb += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m1-sig">' + (pos + 1 < cola.length ? 'Siguiente →' : 'Ver el resultado') + '</button></div>';
    $('#m1-fb').innerHTML = fb;
    var s = $('#m1-sig'); s.focus({ preventScroll: true }); s.addEventListener('click', function () { pos++; pinta1(); });
  }
  function fin1() {
    var h = '<p class="c2-nota-f">' + aciertos + ' de ' + cola.length + '</p>';
    h += '<p>' + (aciertos === cola.length ? '¡Perfecto! Εὖγε!' : aciertos >= cola.length * 0.7 ? 'Muy bien. Repasa los que fallaste:' : 'Sigue practicando. Repasa los que fallaste:') + '</p>';
    if (fallos.length) { h += '<ul>'; fallos.forEach(function (n) { h += '<li><b>' + esc(n) + '</b>: ' + badge(T[n][0], true) + ' ' + esc(T[n][1][0]) + '</li>'; }); h += '</ul>'; }
    h += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m1-otra">Otra ronda</button>';
    if (fallos.length) h += '<button type="button" class="btn c2-btn2" id="m1-rep">Repetir solo los que fallé</button>';
    h += '</div>';
    m1.innerHTML = h;
    var f = fallos.slice(), tp = tipo;
    $('#m1-otra').addEventListener('click', function () { rondaNueva(tp); });
    if (f.length) $('#m1-rep').addEventListener('click', function () { rondaNueva(tp, f); });
  }
  document.querySelectorAll('.c2-modos button').forEach(function (b) { b.addEventListener('click', function () { rondaNueva(b.dataset.m); }); });

  /* ---------- Modo 2: montar la tabla tocando ---------- */
  var m2 = $('#m2'), filas, piezas, resp, mano, corregida, ultima, L = 'ABCD', NP;
  function empieza(tabla) {
    /* tabla: [[nombre, característica], …] */
    ultima = tabla; filas = mezcla(tabla.map(function (x) { return x[0]; }));
    var fr = {}; tabla.forEach(function (x) { fr[x[0]] = x[1]; });
    piezas = mezcla(filas).map(function (n, k) { return { tipo: 'd', v: n, txt: fr[n], l: L[k] }; }).concat(mezcla(filas).map(function (n) { return { tipo: 'c', v: T[n][0] }; }));
    NP = piezas.length; resp = filas.map(function () { return { c: null, d: null }; }); mano = piezas[0]; corregida = false;
    pinta2();
  }
  function nueva() {
    var t = [];
    if (Math.random() < 0.6) mezcla([0, 1, 2, 3, 4]).slice(0, 4).forEach(function (ci) { t.push(azar(porCat(ci))); });
    else t = mezcla(NOMBRES).slice(0, 4);
    return t.map(function (n) { return [n, azar(T[n][1])]; });
  }
  function libre(p) { return !resp.some(function (r) { return r[p.tipo] === p; }); }
  function sigMano() { var l = piezas.filter(libre); mano = l.length ? l[0] : null; }
  function textoPieza(p) { return p.tipo === 'd' ? '<b class="c2-letra">' + p.l + '</b><span>' + esc(p.txt) + '</span>' : badge(p.v); }
  function filaBien(n, r) { return r.c && r.d && r.d.v === n && catVale(n, r.c.v); }
  function pinta2(foco) {
    var h = '', quedan = piezas.filter(libre);
    if (!corregida) {
      h += '<div class="c2-mano" aria-live="polite">';
      if (mano) {
        h += '<p class="c2-prog">Pieza ' + (NP - quedan.length + 1) + ' de ' + NP + ' · ' + (mano.tipo === 'd' ? '¿De quién es esta característica?' : '¿A quién le corresponde esta categoría?') + '</p>';
        h += '<div class="c2-pieza c2-pieza-' + mano.tipo + '">' + textoPieza(mano) + '</div>';
        h += '<p class="c2-ayuda">Toca abajo el nombre al que pertenece.' + (quedan.length > 1 ? ' <button type="button" class="c2-camb" id="m2-salta">Dejarla para después</button>' : '') + '</p>';
      } else h += '<p class="c2-prog">Tabla completa.</p><p class="c2-ayuda">Si quieres cambiar algo, toca una casilla para quitarla. Cuando estés conforme, corrige.</p>';
      h += '</div>';
    }
    h += '<div class="c2-rows">';
    filas.forEach(function (n, fi) {
      var r = resp[fi], bien = filaBien(n, r), est = corregida ? (bien ? 'bien' : 'mal') : '', perd = corregida && bien && r.c.v !== T[n][0];
      h += '<div class="c2-row ' + est + '">';
      h += (corregida || !mano ? '<div class="c2-row-t">' : '<button type="button" class="c2-row-t c2-row-btn" data-f="' + fi + '">') + '<span class="c2-row-n">' + esc(n) + '</span>' + (est ? '<span class="c2-sello ' + est + '">' + (bien ? '✓ Bien: 0,25' : '✗ Mal: 0') + '</span>' : (mano ? '<span class="c2-aqui">Colocar aquí</span>' : '')) + (corregida || !mano ? '</div>' : '</button>');
      h += '<div class="c2-row-c">';
      ['c', 'd'].forEach(function (tp) {
        var p = r[tp];
        if (p) h += corregida ? '<div class="c2-slot c2-slot-' + tp + ' lleno">' + textoPieza(p) + '</div>' : '<button type="button" class="c2-slot c2-slot-' + tp + ' lleno" data-q="' + fi + tp + '" title="Quitar">' + textoPieza(p) + '<span class="c2-x" aria-hidden="true">×</span><span class="vh"> (quitar)</span></button>';
        else h += '<div class="c2-slot c2-slot-' + tp + '">' + (tp === 'c' ? 'Categoría' : 'Característica') + '</div>';
      });
      h += '</div>';
      if (est === 'mal') h += '<p class="c2-fb mal">Lo correcto: ' + badge(T[n][0]) + ' ' + esc(ultima.filter(function (x) { return x[0] === n; })[0][1]) + '<br><b>Pista:</b> ' + esc(T[n][2]) + '</p>';
      h += '</div>';
    });
    h += '</div>';
    if (!corregida) {
      h += '<div class="c2-acc"><button type="button" class="btn btn-ocre" id="m2-corr"' + (quedan.length ? ' disabled' : '') + '>Corregir</button>' + (quedan.length ? '<span class="c2-faltan">Faltan ' + quedan.length + (quedan.length === 1 ? ' pieza' : ' piezas') + '</span>' : '') + '</div>';
    } else {
      var b = filas.filter(function (n, fi) { return filaBien(n, resp[fi]); }).length;
      h += '<div aria-live="polite"><p class="c2-nota-f">Nota: ' + String(b * 0.25).replace('.', ',') + ' de 1</p><p>' + b + ' de 4 filas bien. ' + (b === 4 ? '¡Tabla perfecta! Εὖγε!' : 'Recuerda: la fila solo vale si las tres casillas están bien juntas.') + '</p></div>';
      h += '<h3>Así se copia en el examen</h3><div class="c2-tab-caja"><table class="c2-tab"><thead><tr><th scope="col">Nombre</th><th scope="col">Categoría</th><th scope="col">Característica</th></tr></thead><tbody>';
      ultima.forEach(function (x) { h += '<tr><td><b>' + esc(x[0]) + '</b></td><td>' + badge(T[x[0]][0]) + '</td><td>' + esc(x[1]) + '</td></tr>'; });
      h += '</tbody></table></div><div class="c2-acc"><button type="button" class="btn btn-ocre" id="m2-otra">Otra tabla</button><button type="button" class="btn c2-btn2" id="m2-rep">Repetir esta tabla</button></div>';
    }
    var y = window.scrollY; m2.innerHTML = h; window.scrollTo(0, y);
    if (!corregida) {
      m2.querySelectorAll('.c2-row-btn').forEach(function (bt) { bt.addEventListener('click', function () {
        var fi = +bt.dataset.f, tp = mano.tipo; resp[fi][tp] = mano; sigMano(); pinta2('.c2-row-btn[data-f="' + fi + '"]');
        var s = m2.querySelector('[data-q="' + fi + tp + '"]'); if (s) s.classList.add('c2-pop');
      }); });
      m2.querySelectorAll('[data-q]').forEach(function (bt) { bt.addEventListener('click', function () {
        var fi = parseInt(bt.dataset.q, 10), tp = bt.dataset.q.slice(-1), p = resp[fi][tp]; resp[fi][tp] = null; mano = p; pinta2('.c2-row-btn[data-f="' + fi + '"]');
      }); });
      var sa = $('#m2-salta'); if (sa) sa.addEventListener('click', function () { var l = piezas.filter(libre), k = l.indexOf(mano); mano = l[(k + 1) % l.length]; pinta2('#m2-salta'); });
      $('#m2-corr').addEventListener('click', function () {
        corregida = true; var todas = true;
        filas.forEach(function (n, fi) { var ok = filaBien(n, resp[fi]); if (!ok) todas = false; apunta(n, ok); });
        if (todas) { P.perfectas++; guarda(); pintaProg(); }
        pinta2(); m2.querySelector('.c2-nota-f').scrollIntoView({ block: 'center' });
      });
      if (foco) { var f = m2.querySelector(foco) || m2.querySelector('#m2-corr'); if (f) f.focus({ preventScroll: true }); }
    } else {
      $('#m2-otra').addEventListener('click', function () { empieza(nueva()); $('#modo2').scrollIntoView(); });
      $('#m2-rep').addEventListener('click', function () { empieza(ultima); $('#modo2').scrollIntoView(); });
    }
  }
  $('#m2-azar').addEventListener('click', function () { empieza(nueva()); });
  $('#m2-modelo').addEventListener('click', function () { empieza(D.modelo); });

  /* ---------- Buscador del repaso ---------- */
  var bus = $('#rep-busca');
  if (bus) bus.addEventListener('input', function () {
    var q = bus.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    document.querySelectorAll('.c2-rep details').forEach(function (d) {
      var n = d.dataset.n.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      d.hidden = !(!q || n.indexOf(q) >= 0);
    });
  });

  function tope() { var hd = document.querySelector('header.top'), p = hd ? getComputedStyle(hd).position : ''; m2.style.setProperty('--c2-top', ((p === 'sticky' || p === 'fixed') ? hd.offsetHeight : 0) + 'px'); }
  tope(); window.addEventListener('resize', tope);
  pintaProg(); rondaNueva('quien'); empieza(nueva());
})();
