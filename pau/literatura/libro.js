/* Libros de literatura de 2.º: una página del libro cada vez, con Anterior / Siguiente.
   Sin JavaScript, el libro se ve entero, como antes. El contenido de los <article> no se toca. */
(function(){
  var libro=document.querySelector('.libro'); if(!libro) return;
  /* Accesibilidad (lectores de pantalla, 20-12-2026). Se hace aquí, al cargar,
     para no tocar el contenido de los <article> que viene de Moodle. */
  (function(){
    var GR=/[\u0370-\u03FF\u1F00-\u1FFF]/;
    var RUN=/[\u0370-\u03FF\u1F00-\u1FFF][\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F]*(?:[\s,.;:·'’\u0387\-]+[\u0370-\u03FF\u1F00-\u1FFF][\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F]*)*/g;
    var EMO;try{EMO=new RegExp('(?:\\p{Extended_Pictographic}(?:\\uFE0F|\\u200D\\p{Extended_Pictographic})*\\uFE0F?|[\\u2190-\\u2193])\\s*','gu')}catch(e){EMO=null}
    function textos(){
      var out=[],w=document.createTreeWalker(libro,NodeFilter.SHOW_TEXT,null,false);
      while(w.nextNode()){var p=w.currentNode.parentNode;if(p&&!/^(SCRIPT|STYLE|AUDIO|TEXTAREA)$/.test(p.nodeName))out.push(w.currentNode)}
      return out;
    }
    function envolver(t,re,hacer){
      var s=t.data,m,ult=0,frag=null;re.lastIndex=0;
      while((m=re.exec(s))){
        if(!m[0]){re.lastIndex++;continue}
        frag=frag||document.createDocumentFragment();
        if(m.index>ult)frag.appendChild(document.createTextNode(s.slice(ult,m.index)));
        frag.appendChild(hacer(m[0]));ult=m.index+m[0].length;
      }
      if(!frag)return;
      if(ult<s.length)frag.appendChild(document.createTextNode(s.slice(ult)));
      t.parentNode.replaceChild(frag,t);
    }
    /* 1. El griego, marcado como griego: el lector lo pronuncia en griego y no como castellano */
    textos().forEach(function(t){
      if(!GR.test(t.data))return;
      var l=t.parentNode.closest('[lang]');if(l&&/^(grc|el)/i.test(l.getAttribute('lang')))return;
      envolver(t,RUN,function(x){var s=document.createElement('span');s.lang='grc';s.textContent=x;return s});
    });
    /* 2. Las palabras latinas del libro de etimología (cursiva marrón) */
    [].forEach.call(libro.querySelectorAll('span[style*="7a3e00"]'),function(s){if(!s.closest('[lang]')||s.closest('[lang]')===document.documentElement)s.lang='la'});
    /* 3. Iconos y flechas de adorno: que el lector no los lea */
    if(EMO)textos().forEach(function(t){
      EMO.lastIndex=0;if(!EMO.test(t.data))return;
      envolver(t,EMO,function(x){var s=document.createElement('span');s.setAttribute('aria-hidden','true');s.textContent=x;return s});
    });
    /* 4. Cada audio con su nombre: "Audio: 3. Las vocales..." */
    [].forEach.call(libro.querySelectorAll('audio'),function(au){
      if(au.hasAttribute('aria-label'))return;
      var art=au.closest('article'),h=art&&art.querySelector('h2');
      au.setAttribute('aria-label','Audio'+(h?': '+h.textContent.replace(/\s+/g,' ').trim():' de esta página'));
    });
    /* 5. Niveles de título sin saltos (h2 y después h4): solo para el lector, no cambia el aspecto */
    if(!libro.querySelector('article h3'))[].forEach.call(libro.querySelectorAll('article h4, article h5, article h6'),function(h){
      h.setAttribute('aria-level',String(+h.tagName.charAt(1)-1));
    });
    /* 6. Celdas de encabezado vacías: pasan a ser celdas normales */
    [].forEach.call(libro.querySelectorAll('th'),function(th){
      if(th.textContent.trim()||th.querySelector('img'))return;
      var td=document.createElement('td');
      for(var i=0;i<th.attributes.length;i++)td.setAttribute(th.attributes[i].name,th.attributes[i].value);
      th.parentNode.replaceChild(td,th);
    });
    /* 7. Grises y dorados demasiado claros, un poco más oscuros */
    var css=document.createElement('style'),reglas=[],C={'#888':'#666','#999':'#666','#777':'#666','#9a6a00':'#7a5300','#9a6512':'#7a4f0e','#a4570c':'#8a4708'};
    Object.keys(C).forEach(function(k){reglas.push('.libro [style*="color:'+k+'"],.libro [style*="color: '+k+'"]{color:'+C[k]+'!important}')});
    reglas.push('.libro h2[tabindex="-1"]:focus{outline:none}');
    css.textContent=reglas.join('');document.head.appendChild(css);
  })();
  /* 8. Tablas más anchas que la pantalla: se pueden desplazar también con el teclado */
  (function(){
    function mide(){
      [].forEach.call(libro.querySelectorAll('table'),function(t){
        if(t.scrollWidth>t.clientWidth+1&&getComputedStyle(t).overflowX==='auto')t.tabIndex=0;
        else t.removeAttribute('tabindex');
      });
    }
    if('ResizeObserver' in window)new ResizeObserver(mide).observe(libro);
    mide();
  })();
  var arts=[].slice.call(libro.querySelectorAll(':scope > article')); if(arts.length<2) return;
  var indice=document.getElementById('indice');
  var n=arts.length, actual=-1;
  var css=document.createElement('style');
  css.textContent=
    '.lib-pag .libro > article{display:none}.lib-pag .libro > article.lib-vista{display:block}'+
    '.lib-pag .libro > .lib-indice{display:none}.lib-pag .libro > .lib-indice.lib-abierto{display:block}'+
    '.lib-barra{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 18px;scroll-margin-top:200px}'+
    '.lib-barra.abajo{margin:4px 0 26px}'+
    '.lib-barra button{font:inherit;font-size:16px;font-weight:600;min-height:44px;padding:8px 18px;border:2px solid var(--rojo);background:var(--rojo);color:#FFF8EC;border-radius:999px;cursor:pointer}'+
    '.lib-barra button.sec{background:#fff;color:var(--rojo)}'+
    '.lib-barra button:hover{background:var(--rojo-osc);border-color:var(--rojo-osc);color:#fff}'+
    '.lib-barra button[disabled]{opacity:.35;cursor:default;background:#fff;color:var(--rojo)}'+
    '.lib-barra .lib-medio{flex:1;min-width:180px;text-align:center;font-size:15px;color:#5A4A35}'+
    '.lib-barra .lib-medio b{display:block;font-family:var(--serif);font-size:20px;font-weight:600;color:var(--rojo-osc);line-height:1.2}'+
    '.lib-prog{height:5px;background:#E9DCC6;border-radius:3px;overflow:hidden;margin:0 0 14px}'+
    '.lib-prog i{display:block;height:100%;background:var(--ocre);transition:width .25s}'+
    '.lib-vista.lib-entra-d{animation:libD .28s ease-out}.lib-vista.lib-entra-i{animation:libI .28s ease-out}'+
    '@keyframes libD{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}'+
    '@keyframes libI{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}'+
    '@media (prefers-reduced-motion:reduce){.lib-vista.lib-entra-d,.lib-vista.lib-entra-i{animation:none}.lib-prog i{transition:none}}'+
    '@media (max-width:640px){.lib-barra{gap:8px}.lib-barra button{padding:8px 13px;font-size:15px}.lib-barra .lib-medio{order:-1;flex-basis:100%}.lib-barra,.lib-barra.abajo{scroll-margin-top:150px}}';
  document.head.appendChild(css);
  document.documentElement.classList.add('lib-pag');

  function titulo(a){var h=a.querySelector('h2');return h?h.textContent.replace(/^\s*\d+\.\s*/,''):''}
  function barra(abajo){
    var d=document.createElement('div');d.className='lib-barra'+(abajo?' abajo':'');
    d.innerHTML='<button type="button" class="ant"><span aria-hidden="true">← </span>Anterior</button><span class="lib-medio" aria-live="polite"></span><button type="button" class="sig">Siguiente<span aria-hidden="true"> →</span></button>';
    d.querySelector('.ant').onclick=function(){ir(actual-1,true,-1)};
    d.querySelector('.sig').onclick=function(){ir(actual+1,true,1)};
    return d;
  }
  var prog=document.createElement('div');prog.className='lib-prog';prog.innerHTML='<i></i>';
  var arriba=barra(false), abajo=barra(true);
  var btnInd=document.createElement('button');btnInd.type='button';btnInd.className='sec lib-btn-ind';btnInd.textContent='Índice';
  btnInd.setAttribute('aria-expanded','false');
  btnInd.onclick=function(){abrirIndice(!indice.classList.contains('lib-abierto'))};
  arriba.insertBefore(btnInd,arriba.querySelector('.lib-medio'));
  libro.insertBefore(prog,arts[0]); libro.insertBefore(arriba,arts[0]);
  arts[n-1].parentNode.insertBefore(abajo,arts[n-1].nextSibling);

  function abrirIndice(si){
    if(!indice) return;
    indice.classList.toggle('lib-abierto',si); btnInd.setAttribute('aria-expanded',si?'true':'false');
    btnInd.textContent=si?'Cerrar índice':'Índice';
    if(si){indice.parentNode.insertBefore(indice,arriba.nextSibling)}
  }
  function parar(){
    [].forEach.call(document.querySelectorAll('.libro audio'),function(x){try{x.pause()}catch(e){}});
    try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}
  }
  function pintar(i,dir){
    if(i===actual) return;
    parar();
    arts.forEach(function(a,k){a.classList.toggle('lib-vista',k===i);a.classList.remove('lib-entra-d','lib-entra-i')});
    if(dir) arts[i].classList.add(dir>0?'lib-entra-d':'lib-entra-i');
    actual=i;
    var t='Página '+(i+1)+' de '+n;
    [arriba,abajo].forEach(function(b){
      b.querySelector('.lib-medio').innerHTML='<b></b>'+t; b.querySelector('.lib-medio b').textContent=titulo(arts[i]);
      b.querySelector('.ant').disabled=i===0; b.querySelector('.sig').disabled=i===n-1;
    });
    prog.firstChild.style.width=((i+1)/n*100)+'%';
  }
  function enfocar(i){ // el lector de pantalla sigue leyendo por el título de la página nueva
    var h=arts[i].querySelector('h2'); if(!h) return;
    h.setAttribute('tabindex','-1'); try{h.focus({preventScroll:true})}catch(e){h.focus()}
  }
  function ir(i,empujar,dir){
    if(i<0||i>=n) return;
    abrirIndice(false);
    pintar(i,dir);
    enfocar(i);
    var id=arts[i].id;
    if(empujar&&id){ if(location.hash!=='#'+id) history.pushState(null,'','#'+id); }
    arriba.scrollIntoView({block:'start'});
  }
  function desdeHash(primera){
    var h=decodeURIComponent(location.hash.slice(1));
    if(!h){ pintar(0,0); abrirIndice(true); return; }
    if(h==='indice'){ if(actual<0) pintar(0,0); abrirIndice(true); indice.scrollIntoView({block:'start'}); return; }
    var el=document.getElementById(h);
    var a=el&&(el.tagName==='ARTICLE'?el:el.closest('.libro > article'));
    var k=arts.indexOf(a);
    if(k<0){ if(actual<0) pintar(0,0); return; }
    abrirIndice(false);
    pintar(k,primera?0:(k>actual?1:-1));
    if(!primera) enfocar(k);
    if(el===a) arriba.scrollIntoView({block:'start'}); else el.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',function(){desdeHash(false)});
  window.addEventListener('popstate',function(){desdeHash(false)});
  document.addEventListener('keydown',function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey) return;
    var t=e.target, tag=t&&t.tagName;
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||tag==='AUDIO'||(t&&t.isContentEditable)) return;
    if(e.key==='ArrowRight'&&actual<n-1){ir(actual+1,true,1)}
    else if(e.key==='ArrowLeft'&&actual>0){ir(actual-1,true,-1)}
  });
  desdeHash(true);
})();
