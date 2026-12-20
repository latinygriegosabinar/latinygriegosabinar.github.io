/* Libros de literatura de 2.º: una página del libro cada vez, con Anterior / Siguiente.
   Sin JavaScript, el libro se ve entero, como antes. El contenido de los <article> no se toca. */
(function(){
  var libro=document.querySelector('.libro'); if(!libro) return;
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
    d.innerHTML='<button type="button" class="ant">← Anterior</button><span class="lib-medio" aria-live="polite"></span><button type="button" class="sig">Siguiente →</button>';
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
  function ir(i,empujar,dir){
    if(i<0||i>=n) return;
    abrirIndice(false);
    pintar(i,dir);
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
