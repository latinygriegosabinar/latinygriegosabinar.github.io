/* Buscador por construcción gramatical.
   Un banco: {lang, autor, materia, nex, nsint,
              grupos: [{t, c: [{id, n, p, ex, si, frs: [[fragmento, dónde]], nota}]}],
              textos: [{ancla, titulo, pasaje, nivel, nuevo (sin ejercicios), c: {id: [fragmentos]}}]}
   ex: en cuántos textos de examen ha salido. si: en cuántos entraba en la pregunta de sintaxis. */
function montaBuscador(caja, banco, tabla) {
  var NIVELES = [[0, 'Todos'], [1, 'Básico'], [2, 'Intermedio'], [3, 'Alto']];
  var cons = {};
  banco.grupos.forEach(function (g) { g.c.forEach(function (c) { cons[c.id] = c; }); });
  var estado = {c: banco.grupos[0].c[0].id, n: 0};
  var q = function (s) { return caja.querySelector(s); };
  function hay(c, n) {
    return banco.textos.filter(function (t) { return t.c[c] && (!n || t.nivel === n); });
  }
  function nodo(tipo, texto, clase, lang) {
    var e = document.createElement(tipo);
    if (texto) e.textContent = texto;
    if (clase) e.className = clase;
    if (lang) e.lang = lang;
    return e;
  }
  // En las explicaciones, lo que va entre asteriscos es latín o griego.
  function conMarcas(e, texto) {
    e.textContent = '';
    texto.split('*').forEach(function (trozo, i) {
      if (!(i % 2)) e.appendChild(document.createTextNode(trozo));
      else if (banco.lang === 'la') e.appendChild(nodo('i', trozo, '', 'la'));
      else e.appendChild(nodo('span', trozo, 'eti-gr', 'grc'));
    });
  }
  function fraseExamen(c) {
    var textos = banco.nex + ' textos de ' + banco.autor + ' de los exámenes de 2025 y 2026';
    if (!c.ex) return 'No ha salido en ninguno de los ' + textos + '.';
    var s = 'Ha salido en ' + c.ex + ' de los ' + textos + '. ';
    s += c.si ? 'En ' + c.si + ' de ellos entraba en la pregunta de sintaxis' : 'En ninguno entraba en la pregunta de sintaxis';
    return s + (banco.nsint < banco.nex ? ', que solo tienen los ' + banco.nsint + ' exámenes de 2026.' : '.');
  }
  function pinta() {
    q('.bc-niv').childNodes.forEach(function (b, i) {
      b.setAttribute('aria-pressed', String(estado.n === i));
      b.lastChild.textContent = '(' + hay(estado.c, i).length + ')';
    });
    var c = cons[estado.c], r = hay(estado.c, estado.n), lista = q('.bc-res');
    conMarcas(q('.bc-pista'), c.p);
    var exa = q('.bc-exa');
    exa.textContent = fraseExamen(c);
    exa.className = 'bc-exa' + (c.ex ? ' bc-si' : '');
    var nota = q('.bc-nota');
    nota.hidden = !c.nota;
    if (c.nota) conMarcas(nota, c.nota);
    var vex = q('.bc-vex'), ul = vex.querySelector('ul');
    vex.hidden = !c.frs.length;
    vex.open = false;
    ul.textContent = '';
    c.frs.forEach(function (f) {
      var li = nodo('li');
      li.appendChild(nodo('span', f[0], 'bc-frag', banco.lang));
      li.appendChild(nodo('small', f[1]));
      ul.appendChild(li);
    });
    q('.bc-num').textContent = r.length
      ? r.length + (r.length === 1 ? ' texto para practicarla' : ' textos para practicarla')
      : 'No hay textos de este nivel con esa construcción. Prueba con otro nivel.';
    lista.textContent = '';
    r.forEach(function (t) {
      var li = nodo('li'), a = nodo('a', t.titulo);
      a.href = '#' + t.ancla;
      li.appendChild(a);
      var datos = nodo('small', t.pasaje + ' · nivel ' + NIVELES[t.nivel][1].toLowerCase());
      if (t.nuevo) { datos.appendChild(document.createTextNode(' ')); datos.appendChild(nodo('span', 'Sin ejercicios', 'bn-eti')); }
      li.appendChild(datos);
      t.c[estado.c].forEach(function (f) { li.appendChild(nodo('span', f, 'bc-frag', banco.lang)); });
      lista.appendChild(li);
    });
  }
  var sel = q('select');
  sel.textContent = '';
  banco.grupos.forEach(function (g) {
    var og = nodo('optgroup');
    og.label = g.t;
    g.c.forEach(function (c) {
      var o = nodo('option', c.n + ' (' + hay(c.id, 0).length + ')');
      o.value = c.id;
      og.appendChild(o);
    });
    sel.appendChild(og);
  });
  sel.value = estado.c;
  sel.onchange = function () { estado.c = sel.value; pinta(); };
  q('.bc-niv').textContent = '';
  NIVELES.forEach(function (n) {
    var b = nodo('button', n[1]);
    b.type = 'button';
    b.appendChild(nodo('span'));
    b.onclick = function () { estado.n = n[0]; pinta(); };
    q('.bc-niv').appendChild(b);
  });
  // La tabla de resumen: cada construcción lleva al buscador.
  if (tabla) {
    tabla.textContent = '';
    var cap = nodo('caption', 'Construcciones de ' + banco.autor + ': en cuántos textos de examen han salido y cuántos textos hay para practicarlas');
    tabla.appendChild(cap);
    var cab = nodo('thead'), tr = nodo('tr');
    ['Construcción', 'Exámenes', 'Textos'].forEach(function (t) { var th = nodo('th', t); th.scope = 'col'; tr.appendChild(th); });
    cab.appendChild(tr);
    tabla.appendChild(cab);
    banco.grupos.forEach(function (g) {
      var tb = nodo('tbody'), f = nodo('tr'), th = nodo('th', g.t, 'bc-grupo');
      th.colSpan = 3; th.scope = 'rowgroup';
      f.appendChild(th); tb.appendChild(f);
      g.c.forEach(function (c) {
        var fila = nodo('tr'), td = nodo('th'), b = nodo('button', c.n);
        td.scope = 'row';
        b.type = 'button';
        b.onclick = function () {
          estado.c = c.id; estado.n = 0; sel.value = c.id; pinta();
          tabla.closest('details').open = false;
          caja.scrollIntoView({block: 'start'});
          sel.focus({preventScroll: true});
        };
        td.appendChild(b); fila.appendChild(td);
        fila.appendChild(nodo('td', c.ex + ' de ' + banco.nex, c.ex ? '' : 'bc-cero'));
        fila.appendChild(nodo('td', String(hay(c.id, 0).length)));
        tb.appendChild(fila);
      });
      tabla.appendChild(tb);
    });
  }
  q('.bc-fuente').textContent = 'Se cuentan los ' + banco.nex + ' exámenes de ' + banco.materia + ' de 2025 y 2026 que publica el Distrito Único Andaluz, titulares y suplentes. Es un recuento del departamento, no un dato oficial.';
  // Un resultado abre su texto, también si se pulsa dos veces y la dirección no cambia.
  q('.bc-res').addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var d = document.getElementById(a.getAttribute('href').slice(1));
    if (!d) return;
    setTimeout(function () {
      d.open = true;
      d.querySelector('summary').focus({preventScroll: true});
      d.scrollIntoView({block: 'start'});
    }, 80);
  });
  caja.hidden = false;
  pinta();
}
(function () {
  var datos = document.getElementById('bc-datos');
  if (datos) montaBuscador(document.getElementById('buscador'), JSON.parse(datos.textContent), document.getElementById('bc-tabla'));
})();
