/* Botón "Menú" del móvil: despliega todas las secciones. Sin JavaScript, el menú sigue deslizándose de lado. */
(function(){
  var cab=document.querySelector('header.top'); if(!cab) return;
  var nav=cab.querySelector('nav'); if(!nav) return;
  if(!nav.id) nav.id='menu-principal';
  var b=document.createElement('button');
  b.type='button'; b.className='nv-btn';
  b.setAttribute('aria-expanded','false'); b.setAttribute('aria-controls',nav.id);
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Menú</span>';
  nav.parentNode.insertBefore(b,nav);
  cab.classList.add('js-menu');
  function poner(abierto){
    cab.classList.toggle('abierto',abierto);
    b.setAttribute('aria-expanded',abierto?'true':'false');
    b.lastChild.textContent=abierto?'Cerrar':'Menú';
  }
  b.addEventListener('click',function(){ poner(!cab.classList.contains('abierto')); });
  nav.addEventListener('click',function(e){ if(e.target.closest('a')) poner(false); });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape' && cab.classList.contains('abierto')){ poner(false); b.focus(); }
  });
  /* Teclado: al salir del menú, se cierra (abierto tapaba la página), y lo enfocado nunca queda bajo la cabecera */
  function despeja(){
    var e=document.activeElement, r, tope;
    if(!e || e===document.body || cab.contains(e) || getComputedStyle(cab).position!=='sticky') return;
    if(cab.classList.contains('abierto')) poner(false);
    r=e.getBoundingClientRect(); tope=cab.getBoundingClientRect().bottom+12;
    if(r.top<tope && r.height<innerHeight-tope) window.scrollBy({top:r.top-tope,behavior:'instant'});
  }
  document.addEventListener('keydown',function(e){ if(e.key==='Tab') setTimeout(despeja,0); });
})();

/* Acceso al buscador en la cabecera de todas las páginas. En el móvil, con el menú cerrado, queda solo la lupa. */
(function(){
  var g=document.currentScript, nav=document.querySelector('header.top nav'); if(!g||!nav) return;
  var a=document.createElement('a');
  a.href=new URL('buscar/',g.src).href; a.className='nv-pill nv-bus';
  if(a.pathname===location.pathname) a.setAttribute('aria-current','page');
  a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3a7 7 0 1 0 4.2 12.6l5.1 5.1 1.4-1.4-5.1-5.1A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/></svg><span>Buscar</span>';
  nav.insertBefore(a,nav.querySelector('.nv-sep'));
  var css=document.createElement('style'), c='header.top.js-menu:not(.abierto) nav>a.nv-bus';
  css.textContent='@media (max-width:860px){'+
    c+'{display:inline-flex;flex:none;align-self:center;width:44px;height:44px;padding:0;margin:0;border-radius:50%}'+
    c+' svg{width:20px;height:20px}'+
    c+' span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}'+
    '@media (max-width:389px){header.top.js-menu:not(.abierto) nav>a.nv-fam svg{display:none}header.top.js-menu:not(.abierto) nav>a.nv-fam,header.top.js-menu:not(.abierto) nav>a.nv-alu{padding:7px 6px}}';
  document.head.appendChild(css);
})();

/* "Literatura" y su desplegable "Biblioteca clásica". La portada los lleva escritos en el HTML.
   En las demás páginas los pone este guion si EN_TODA_LA_WEB es true, sin tocar cada documento.
   Para añadir un apartado: una línea en LISTA y otra en el menú de index.html. */
(function(){
  var EN_TODA_LA_WEB=true;
  var LISTA=[['pau/literatura/#griego','Literatura griega'],['pau/literatura/#latin','Literatura latina'],['pau/literatura/bestiario-de-esopo/','El monetario de Esopo'],['homero/','El mundo de Homero']];
  var g=document.currentScript, cab=document.querySelector('header.top'), nav=cab&&cab.querySelector('nav'); if(!nav) return;
  var bib=nav.querySelector('.nv-bib');
  if(!bib){
    if(!EN_TODA_LA_WEB||!g) return;
    var antes=nav.querySelector('a[href$="galeria/"],a[href$="galeria/index.html"]')||[].filter.call(nav.children,function(x){return x.textContent.trim()==='Arte antiguo';})[0];
    if(!antes) return;
    var url=function(r){ return new URL(r,g.src).href; };
    bib=document.createElement('div'); bib.className='nv-bib';
    bib.innerHTML='<a class="nv-lit" href="'+url('pau/literatura/')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20"/></svg>Literatura</a>'+
      '<button type="button" class="nv-flecha" aria-expanded="false" aria-controls="biblioteca-clasica" aria-label="Biblioteca clásica"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8l8 8 8-8"/></svg></button>'+
      '<div class="nv-lista" id="biblioteca-clasica" hidden><p class="nv-lista-t">Biblioteca clásica</p><ul>'+
      LISTA.map(function(x){ return '<li><a href="'+url(x[0])+'">'+x[1]+'</a></li>'; }).join('')+'</ul></div>';
    nav.insertBefore(bib,antes); cab.classList.add('con-bib');
    [].forEach.call(bib.querySelectorAll('a'),function(a){ if(!a.hash&&a.pathname===location.pathname) a.setAttribute('aria-current','page'); });
  }
  var b=bib.querySelector('.nv-flecha'), l=bib.querySelector('.nv-lista');
  function poner(si){ l.hidden=!si; b.setAttribute('aria-expanded',si?'true':'false'); cab.classList.toggle('bib-abierta',si); }
  function escape(e){ if(e.key==='Escape'&&!l.hidden){ var dentro=bib.contains(document.activeElement); poner(false); if(dentro) b.focus(); return true; } }
  b.addEventListener('click',function(){ poner(l.hidden); });
  /* Escape cierra primero este desplegable y, si se repite, el menú del móvil */
  bib.addEventListener('keydown',function(e){ if(escape(e)) e.stopPropagation(); });
  document.addEventListener('keydown',escape);
  document.addEventListener('click',function(e){ if(!bib.contains(e.target)||e.target.closest('.nv-lista a')) poner(false); });
  bib.addEventListener('focusout',function(e){ if(e.relatedTarget&&!bib.contains(e.relatedTarget)) poner(false); });
  function baja(){ cab.classList.toggle('baja',window.scrollY>160); }
  window.addEventListener('scroll',baja,{passive:true}); baja();
})();

/* "Profesorado" en el menú de todas las páginas, detrás de "Programaciones". Cabe en la misma fila y no cambia la altura de la cabecera.
   En el móvil solo aparece con el menú abierto. */
(function(){
  var g=document.currentScript, nav=document.querySelector('header.top nav'); if(!g||!nav||nav.querySelector('.nv-prof')) return;
  var prog=[].filter.call(nav.children,function(x){ return x.tagName==='A'&&x.textContent.trim()==='Programaciones'; })[0]; if(!prog) return;
  var a=document.createElement('a');
  a.href=new URL('profesorado/',g.src).href; a.className='nv-prof'; a.textContent='Profesorado';
  if(a.pathname===location.pathname) a.setAttribute('aria-current','page');
  nav.insertBefore(a,prog.nextSibling);
  var css=document.createElement('style');
  css.textContent='@media (min-width:861px) and (max-width:1207px){header.top.con-bib nav{column-gap:2px}}'+
    '@media (min-width:1041px) and (max-width:1100px){header.top.con-bib nav>a:not(.nv-pill){letter-spacing:0}}';
  document.head.appendChild(css);
})();

/* Aparición suave al bajar por la página. Se desactiva si el usuario prefiere reducir el movimiento. */
(function(){
  if(!('IntersectionObserver' in window)) return;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel='.area,.paso,.testimonio figure,.recurso,.recurso2,.noticia,.undia .linea li,.g-item,.pas,.profe,.faq details';
  var els=document.querySelectorAll(sel);
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('visto'); io.unobserve(e.target); } });
  },{rootMargin:'0px 0px -8% 0px',threshold:0.08});
  els.forEach(function(el){
    var r=el.getBoundingClientRect();
    if(r.top<window.innerHeight){ return; }
    el.classList.add('rv'); io.observe(el);
  });
})();

/* Estadísticas de clics (GoatCounter, anónimas y sin cookies): descargas, correo, teléfono, Biblioteca del centro y calculadora. */
(function(){
  function contar(ruta,titulo){
    if(window.goatcounter && window.goatcounter.count){
      window.goatcounter.count({path:ruta,title:titulo,event:true});
    }
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest && e.target.closest('a[href]'); if(!a) return;
    var h=a.getAttribute('href')||'', ruta='';
    var nombre=h.split('#')[0].split('?')[0].split('/').pop();
    if(/^mailto:/i.test(h)) ruta='clic-correo';
    else if(/^tel:/i.test(h)) ruta='clic-telefono';
    else if(/\.pdf$/i.test(nombre)) ruta='clic-pdf/'+nombre;
    else if(/\.docx?$/i.test(nombre)) ruta='clic-word/'+nombre;
    else if(/ies-sabinar\.com\/(recursos|carpetas|uploads)/i.test(h)) ruta='clic-biblioteca';
    if(ruta) contar(ruta,(a.textContent||'').replace(/\s+/g,' ').trim().slice(0,80));
  },true);
  var calc=document.getElementById('calculadora');
  if(calc){
    var usada=false;
    calc.addEventListener('input',function(){ if(!usada){ usada=true; contar('uso-calculadora','Calculadora de nota de admisión'); } });
  }
})();

/* Ampliar imágenes: al pulsar una imagen de la página se ve en grande, con su pie, y se puede pasar a la siguiente.
   No actúa en el logotipo, en imágenes pequeñas ni en las que ya abren su propio visor (galería de arte). */
(function(){
  if(!window.HTMLDialogElement) return;
  var raiz=document.querySelector('main')||document.body;
  function ampliable(img){
    if(img.closest('header,footer,button,dialog,.marca-logo,[data-no-ampliar]')) return false;
    var a=img.closest('a[href]'), h=a?a.getAttribute('href'):'';
    /* Las fichas de Wikimedia (/wiki/File:…jpg) acaban como una imagen, pero son páginas: el enlace debe abrirse. */
    if(a && (/\/wiki\//i.test(h) || !/\.(jpe?g|png|webp|gif)(\?|#|$)/i.test(h))) return false;
    return true;
  }
  function grande(img){
    var a=img.closest('a[href]'); if(a) return a.href;
    var ss=img.getAttribute('srcset'), mejor=img.currentSrc||img.src, max=0;
    if(ss) ss.split(',').forEach(function(p){ var t=p.trim().split(/\s+/), w=parseInt(t[1])||0; if(w>max){ max=w; mejor=new URL(t[0],location.href).href; } });
    return mejor;
  }
  function pie(img){
    var f=img.closest('figure'), c=f&&f.querySelector('figcaption');
    if(c) return c.innerHTML;
    var g=img.closest('.g-item'), s=g&&g.querySelector('span');
    if(s) return s.innerHTML;
    return (img.getAttribute('alt')||'').replace(/</g,'&lt;');
  }
  var css=document.createElement('style');
  css.textContent='.amp-ok{cursor:zoom-in}'+
  'dialog.amp{padding:0;border:0;background:transparent;max-width:100vw;max-height:100vh;width:100vw;height:100vh;color:#F4EBDC;overflow:hidden}'+
  'dialog.amp::backdrop{background:rgba(15,12,10,.9)}'+
  '.amp-c{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:56px 64px 18px;box-sizing:border-box;gap:12px}'+
  '.amp-c img{max-width:100%;max-height:calc(100vh - 150px);width:auto;height:auto;object-fit:contain;box-shadow:0 10px 40px rgba(0,0,0,.6);cursor:zoom-out;background:#fff}'+
  '.amp-p{max-width:900px;text-align:center;font-size:15.5px;line-height:1.45;margin:0;color:#EADCC4}.amp-p a{color:#E0AE57}'+
  '.amp-p .od-cr,.amp-p .cred,.amp-p .not-cred{color:#BFAF98}.amp-p .od-cr a,.amp-p .cred a{color:#BFAF98}'+
  '.amp b.amp-n{display:block;font-size:13px;color:#C9923A;font-weight:600;margin-top:4px}'+
  '.amp button{position:absolute;background:rgba(27,23,20,.75);color:#FFF8EC;border:1px solid #C9923A;border-radius:999px;width:46px;height:46px;font-size:24px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}'+
  '.amp button[hidden]{display:none}.amp button:hover{background:#8E2A22}.amp button:focus-visible{outline:3px solid #FFF8EC;outline-offset:2px}'+
  '.amp-x{top:12px;right:14px}.amp-a{left:12px;top:50%;transform:translateY(-50%)}.amp-s{right:12px;top:50%;transform:translateY(-50%)}'+
  '.amp-c img{flex:0 999 auto;min-height:90px}.amp-p{flex:0 1 auto;overflow-y:auto;min-height:60px}'+
  '.amp-p .amp-t{font-size:13.5px}.amp-p .amp-t a{display:inline-block;padding:4px 12px}.amp b.amp-n{display:inline-block;margin:0}'+
  '.amp-b{position:absolute;width:1px;height:1px;margin:0;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;background:none;color:#FFF8EC;font:600 15px/1.2 inherit;cursor:zoom-in}'+
  '.amp-b:focus{clip-path:none;overflow:visible;outline:3px solid #8E2A22;outline-offset:3px;box-shadow:0 0 0 3px #FFF8EC}'+
  '.amp-b:focus span{position:absolute;right:8px;bottom:8px;background:#1B1714;border:1px solid #C9923A;border-radius:999px;padding:10px 16px;white-space:nowrap}'+
  '@media print{.amp-b{display:none}}'+
  '@media (max-width:620px){.amp-p .amp-t a{padding:12px 14px}.amp .amp-c{padding-bottom:66px}.amp-c{padding:56px 8px 14px}.amp-a,.amp-s{top:auto;bottom:12px;transform:none}.amp-c img{max-height:calc(100vh - 190px)}}';
  document.head.appendChild(css);
  var lista=[], i=0, dlg, im, pp;
  function crear(){
    dlg=document.createElement('dialog'); dlg.className='amp'; dlg.setAttribute('aria-label','Imagen ampliada');
    dlg.innerHTML='<div class="amp-c"><img alt=""><p class="amp-p" aria-live="polite"></p></div>'+
      '<button type="button" class="amp-x" aria-label="Cerrar" autofocus>✕</button>'+
      '<button type="button" class="amp-a" aria-label="Imagen anterior">‹</button>'+
      '<button type="button" class="amp-s" aria-label="Imagen siguiente">›</button>';
    document.body.appendChild(dlg);
    im=dlg.querySelector('img'); pp=dlg.querySelector('.amp-p');
    dlg.querySelector('.amp-x').onclick=function(){ dlg.close(); };
    dlg.querySelector('.amp-a').onclick=function(){ ver(i-1); };
    dlg.querySelector('.amp-s').onclick=function(){ ver(i+1); };
    im.onclick=function(){ dlg.close(); };
    dlg.addEventListener('click',function(e){ if(e.target===dlg||e.target.classList.contains('amp-c')) dlg.close(); });
    dlg.addEventListener('keydown',function(e){ if(e.key==='ArrowLeft') ver(i-1); if(e.key==='ArrowRight') ver(i+1);
      if(/^Arrow/.test(e.key)) e.stopPropagation(); /* en los libros, las flechas cambiarían además de capítulo */
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){ pp.scrollTop+=e.key==='ArrowDown'?40:-40; e.preventDefault(); } });
    var x0=null;
    dlg.addEventListener('touchstart',function(e){ x0=e.touches.length===1?e.touches[0].clientX:null; },{passive:true});
    dlg.addEventListener('touchend',function(e){ if(x0===null) return; var d=e.changedTouches[0].clientX-x0; if(Math.abs(d)>50) ver(d<0?i+1:i-1); x0=null; });
  }
  function ver(n){
    if(!lista.length) return;
    i=(n+lista.length)%lista.length;
    var img=lista[i], foco=pp.contains(document.activeElement);
    im.src=grande(img); im.alt=img.getAttribute('alt')||'';
    pp.innerHTML=pie(img)+(lista.length>1?'<b class="amp-n">'+(i+1)+' de '+lista.length+'</b>':'')+
      '<span class="amp-t"><a href="'+im.src.replace(/"/g,'%22')+'" target="_blank" rel="noopener">Ver a tamaño completo<span class="vh"> (se abre en una pestaña nueva)</span></a></span>';
    pp.scrollTop=0;
    if(foco) pp.querySelector('.amp-t a').focus(); /* el pie se rehace: si el foco estaba en un enlace suyo, no se pierde */
    var varias=lista.length>1;
    dlg.querySelector('.amp-a').hidden=!varias; dlg.querySelector('.amp-s').hidden=!varias;
  }
  function grandeVisible(img){ var w=img.getBoundingClientRect().width; return w===0||w>=90; }
  function preparar(){
    lista=[].filter.call(raiz.querySelectorAll('img'),function(img){ return ampliable(img)&&grandeVisible(img); });
    lista.forEach(function(img){ img.classList.add('amp-ok'); });
  }
  /* Teclado y lectores de pantalla en las fotos sueltas. Solo llevan botón las que de verdad se ven mayores en el visor.
     Las demás se alcanzan desde él con las flechas. No se ve hasta que recibe el foco.
     data-ampliar="si" o "no" en la imagen cambia la decisión. */
  function ancho(img){
    var m=img.naturalWidth||0;
    (img.getAttribute('srcset')||'').split(',').forEach(function(p){ m=Math.max(m,parseInt(p.trim().split(/\s+/)[1])||0); });
    return Math.max(m,img.getAttribute('srcset')?0:parseInt(img.getAttribute('width'))||0);
  }
  function propio(f){ return !!f&&[].some.call(f.querySelectorAll('a[href]'),function(a){ return /^\s*ampliar/i.test(a.textContent); }); }
  function necesita(img){
    var d=img.getAttribute('data-ampliar'); if(d) return d==='si';
    if(!(img.getAttribute('alt')||'').trim()||img.closest('a[href],[aria-hidden="true"]')) return false;
    var f=img.closest('figure'); if(!f||!f.querySelector('figcaption')||f.classList.contains('banda')) return false;
    if(propio(f)) return false;
    var r=img.getBoundingClientRect(); if(!r.width){ if(ojo) ojo.observe(img); return false; } /* lo que está plegado u oculto se decide al mostrarse */
    if(r.width<90) return false;
    var w=innerWidth>620?innerWidth-128:innerWidth-16, h=innerHeight-(innerWidth>620?150:190);
    return Math.min(ancho(img),w,h*r.width/r.height)/r.width>=1.3;
  }
  var ojo=window.IntersectionObserver&&new IntersectionObserver(function(es){
    var hay=false;
    es.forEach(function(x){ if(x.isIntersecting&&x.boundingClientRect.width){ ojo.unobserve(x.target); hay=true; } });
    if(hay){ preparar(); controles(); }
  },{rootMargin:'200% 0px'});
  function colocar(img){ img.ampB.style.cssText='left:'+img.offsetLeft+'px;top:'+img.offsetTop+'px;width:'+img.offsetWidth+'px;height:'+img.offsetHeight+'px'; }
  function boton(img){
    if(img.ampB) return;
    var b=document.createElement('button'), s=document.createElement('span'), tras=img.parentNode.tagName==='PICTURE'?img.parentNode:img;
    b.type='button'; b.className='amp-b'; b.setAttribute('aria-haspopup','dialog');
    b.setAttribute('aria-label','Ampliar imagen: '+img.getAttribute('alt')); s.textContent='Ampliar'; b.appendChild(s);
    b.addEventListener('focus',function(){ colocar(img); });
    b.addEventListener('blur',function(){ b.style.cssText=''; });
    b.addEventListener('click',function(e){ e.stopPropagation(); img.click(); });
    tras.parentNode.insertBefore(b,tras.nextSibling); img.ampB=b;
  }
  function controles(){
    var sueltas=lista.filter(function(img){ return !img.closest('a[href]'); }), con=sueltas.filter(necesita);
    con.forEach(boton);
    /* Cada parte a la vista (la página, o el capítulo abierto de un libro) tiene al menos una entrada al visor o un enlace propio. */
    var zonas=[], tiene=[], primera=[];
    lista.forEach(function(img){
      if(img.getBoundingClientRect().width<90) return;
      var z=img.closest('.dr-cap')||raiz, k=zonas.indexOf(z), f=img.closest('figure');
      if(k<0){ k=zonas.push(z)-1; tiene[k]=false; primera[k]=null; }
      if(img.ampB||img.closest('a[href]')||propio(f)) tiene[k]=true;
      else if(!primera[k]&&(img.getAttribute('alt')||'').trim()) primera[k]=img;
    });
    primera.forEach(function(img,k){ if(img&&!tiene[k]) boton(img); });
  }
  preparar();
  window.addEventListener('load',function(){ preparar(); controles(); });
  /* Se repasa al girar el dispositivo, al cambiar la ventana o el zoom, y al cargarse una foto diferida, cuyo tamaño no se conocía. Los botones nunca se repiten. */
  var espera;
  function repasar(){
    clearTimeout(espera);
    espera=setTimeout(function(){
      preparar(); controles();
      [].forEach.call(raiz.querySelectorAll('img'),function(img){
        var b=img.ampB, w=img.offsetWidth; if(!b) return;
        b.hidden=w>0&&w<90; /* reducida a miniatura, el visor no la abre */
        if(b===document.activeElement) colocar(img);
      });
    },150);
  }
  window.addEventListener('resize',repasar);
  raiz.addEventListener('load',function(e){ if(e.target.tagName==='IMG') repasar(); },true);
  raiz.addEventListener('click',function(e){
    if(e.defaultPrevented||!e.target.closest) return;
    var img=e.target.closest('img.amp-ok'), a=e.target.closest('a[href]');
    /* Con el teclado (Intro) o al pulsar el pie, el clic llega al enlace y no a la foto: se busca la foto que contiene. */
    if(!img&&a) img=a.querySelector('img.amp-ok');
    if(!img) return;
    if(a&&(e.ctrlKey||e.metaKey||e.shiftKey)) return; /* abrir en otra pestaña o ventana sigue funcionando */
    preparar(); lista=lista.filter(function(x){ return x.getBoundingClientRect().width>=90; });
    var n=lista.indexOf(img); if(n<0) return;
    e.preventDefault();
    if(!dlg) crear();
    ver(n); dlg.showModal();
  });
})();
