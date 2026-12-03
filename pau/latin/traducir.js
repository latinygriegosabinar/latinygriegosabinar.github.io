/* Herramientas DUA para las páginas de traducción (Eutropio y antología):
   elige tu camino, escuchar el latín, concordancias en color, verso y prosa,
   pistas antes de la solución, tu traducción guardada y autoevaluación. */
(function(){
  function lee(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function guarda(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  var pag=location.pathname;

  /* Elige tu camino */
  var cam=document.querySelectorAll('[data-camino]');
  function camino(c){
    document.body.setAttribute('data-camino',c);
    cam.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-camino')===c?'true':'false')});
    document.querySelectorAll('.j-conc:not(.j-ordo)').forEach(function(x){x.classList.toggle('conc-on',c==='guiado')});
    document.querySelectorAll('.j-conc-btn').forEach(function(b){b.setAttribute('aria-pressed',c==='guiado'?'true':'false')});
    document.querySelectorAll('details.nivel-g').forEach(function(d){d.open=(c==='guiado')});
    var t=document.getElementById('camino-txt');
    if(t)t.textContent={guiado:'Paso a paso: verás todas las ayudas abiertas y las concordancias en color.',ayudas:'Con ayudas: las ayudas están cerradas; ábrelas solo si las necesitas.',solo:'Por mi cuenta: solo el texto, tu traducción y la solución. Las ayudas se ocultan.'}[c];
  }
  if(cam.length){
    cam.forEach(function(b){b.addEventListener('click',function(){var c=b.getAttribute('data-camino');guarda('camino',c);camino(c)})});
    camino(lee('camino')||'ayudas');
  }

  /* Escuchar el latín (voz del navegador; la italiana se parece a la pronunciación eclesiástica) */
  var hablando=null;
  document.querySelectorAll('.j-oir').forEach(function(b){
    b.addEventListener('click',function(){
      if(!('speechSynthesis' in window)){b.textContent='Tu navegador no puede leer en voz alta';return}
      if(hablando===b){speechSynthesis.cancel();hablando=null;b.textContent='Escuchar el latín';return}
      speechSynthesis.cancel();
      document.querySelectorAll('.j-oir').forEach(function(x){x.textContent='Escuchar el latín'});
      var el=document.getElementById(b.getAttribute('data-t'));if(!el)return;
      var c=el.cloneNode(true);c.querySelectorAll('.v,sup').forEach(function(x){x.remove()});
      var u=new SpeechSynthesisUtterance(c.textContent.replace(/\s+/g,' '));
      var vs=speechSynthesis.getVoices(),v=vs.filter(function(x){return /^it/.test(x.lang)})[0]||vs.filter(function(x){return /^es/.test(x.lang)})[0];
      if(v){u.voice=v;u.lang=v.lang}else u.lang='it-IT';
      u.rate=0.85;
      u.onend=function(){hablando=null;b.textContent='Escuchar el latín'};
      speechSynthesis.speak(u);hablando=b;b.textContent='Parar';
    });
  });

  /* Concordancias en color */
  document.querySelectorAll('.j-conc-btn').forEach(function(b){
    b.addEventListener('click',function(){
      var el=document.getElementById(b.getAttribute('data-t'));if(!el)return;
      var on=!el.classList.contains('conc-on');el.classList.toggle('conc-on',on);b.setAttribute('aria-pressed',on?'true':'false');
    });
  });

  /* Del verso a la prosa */
  document.querySelectorAll('.j-ordo').forEach(function(o){
    var b=o.querySelector('button'),v=o.querySelector('.j-v'),p=o.querySelector('.j-p');
    b.addEventListener('click',function(){var aP=p.hidden;p.hidden=!aP;v.hidden=aP;b.textContent=aP?'Volver al verso':'Ponlo en orden de prosa';b.setAttribute('aria-pressed',aP?'true':'false')});
  });

  /* Primero la pista, después la solución */
  document.querySelectorAll('.j-paso').forEach(function(d){
    var b=d.querySelector('.j-sol-btn'),s=d.querySelector('.j-sol');if(!b||!s)return;
    b.addEventListener('click',function(){s.hidden=!s.hidden;b.setAttribute('aria-expanded',s.hidden?'false':'true');b.textContent=s.hidden?'Ver la solución':'Ocultar la solución'});
  });

  /* Tu traducción: se guarda en este navegador y se puede descargar */
  var tas=document.querySelectorAll('.j-mia');
  tas.forEach(function(t){var k='trad:'+pag+':'+t.id;t.value=lee(k)||'';t.addEventListener('input',function(){guarda(k,t.value)})});
  var d=document.getElementById('j-descargar');
  if(d)d.addEventListener('click',function(){
    var out=document.title+'\n\n';
    tas.forEach(function(t){if(t.value.trim())out+=(t.getAttribute('data-tit')||t.id)+'\n'+t.value.trim()+'\n\n'});
    var bl=new Blob([out],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');
    a.href=URL.createObjectURL(bl);a.download='mis-traducciones.txt';document.body.appendChild(a);a.click();a.remove();
  });

  /* Autoevaluación */
  document.querySelectorAll('.j-auto input[type=checkbox]').forEach(function(c){
    var k='auto:'+pag+':'+c.id;c.checked=lee(k)==='1';
    c.addEventListener('change',function(){guarda(k,c.checked?'1':'0')});
  });
})();
