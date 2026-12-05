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
