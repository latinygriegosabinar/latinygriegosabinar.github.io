/* Herramientas DUA: tamaño de letra, lectura fácil, escuchar el texto, comentario propio */
(function(){
  var raiz=document.documentElement, LS={};
  try{LS=JSON.parse(localStorage.getItem('dua')||'{}')}catch(e){}
  function guarda(){try{localStorage.setItem('dua',JSON.stringify(LS))}catch(e){}}
  function aplica(){raiz.style.setProperty('--dua-escala',LS.escala||1);document.body.classList.toggle('dua-facil',!!LS.facil)}
  aplica();
  document.querySelectorAll('[data-dua]').forEach(function(b){
    var a=b.getAttribute('data-dua');
    if(a==='facil')b.setAttribute('aria-pressed',LS.facil?'true':'false');
    b.addEventListener('click',function(){
      if(a==='mas')LS.escala=Math.min(1.5,(LS.escala||1)+0.1);
      if(a==='menos')LS.escala=Math.max(0.9,(LS.escala||1)-0.1);
      if(a==='facil'){LS.facil=!LS.facil;b.setAttribute('aria-pressed',LS.facil?'true':'false')}
      if(a==='oir')lee(b);
      guarda();aplica();
    });
  });
  var hablando=false;
  function lee(b){
    if(!('speechSynthesis' in window)){b.textContent='Tu navegador no puede leer en voz alta';return}
    if(hablando){speechSynthesis.cancel();hablando=false;b.textContent='Escuchar el texto';return}
    var t=document.querySelector('.pau-texto');if(!t)return;
    var u=new SpeechSynthesisUtterance(t.innerText.replace(/^\s*\d+[\.,]?\d*\s*/gm,''));u.lang='es-ES';u.rate=0.95;
    var v=speechSynthesis.getVoices().filter(function(x){return /^es/.test(x.lang)})[0];if(v)u.voice=v;
    u.onend=function(){hablando=false;b.textContent='Escuchar el texto'};
    speechSynthesis.speak(u);hablando=true;b.textContent='Parar la lectura';
  }
  /* Guía en dos pasos: primero una pista, después la respuesta orientativa */
  var PISTAS={autor:'Fíjate en el título de la página y en el contexto: ¿quién lo escribió, en qué época y en qué obra está el texto?',
    genero:'Mira la forma (¿prosa o verso?, ¿narración, diálogo, discurso?) y el contenido (¿héroes, sentimientos, hechos reales, una enseñanza?). Con eso puedes nombrar el género y justificarlo.',
    rasgos:'Nombra el género y busca en el texto dos rasgos suyos (narrador, dioses, discursos, sentimientos del autor, coro, moraleja...). Copia las palabras exactas que los demuestran.',
    topicos:'Un tópico es una idea que se repite en la literatura (carpe diem, beatus ille, la muerte que iguala a todos...). Busca la frase del texto que lo expresa y piensa en algún autor posterior que la haya imitado.',
    contenido:'Vuelve a leer "En pocas palabras". Di quiénes son los personajes y explica en tres o cuatro líneas qué ocurre y por qué es importante.'};
  function pista(t){t=t.toLowerCase();if(/tópic/.test(t))return PISTAS.topicos;if(/rasgos|caracter/.test(t))return PISTAS.rasgos;if(/género/.test(t))return PISTAS.genero;if(/identifica la obra|quién es (su|el) autor|quién escribió/.test(t))return PISTAS.autor;return PISTAS.contenido}
  document.querySelectorAll('.faq-pau details').forEach(function(d){
    var r=d.querySelector('.resp');if(!r||d.querySelector('.dua-pista-btn'))return;
    var c=document.createElement('div');
    var bp=document.createElement('button');bp.type='button';bp.className='dua-pista-btn';bp.setAttribute('aria-expanded','false');bp.textContent='Ver una pista';
    var p=document.createElement('p');p.className='dua-pista';p.hidden=true;p.textContent=pista(d.querySelector('summary').textContent);
    var br=document.createElement('button');br.type='button';br.className='dua-ver-btn';br.setAttribute('aria-expanded','false');br.textContent='Ver la respuesta';
    c.appendChild(bp);c.appendChild(br);c.appendChild(p);c.style.padding='0 18px';
    d.insertBefore(c,r);r.hidden=true;
    br.addEventListener('click',function(){r.hidden=!r.hidden;br.setAttribute('aria-expanded',r.hidden?'false':'true');br.textContent=r.hidden?'Ver la respuesta':'Ocultar la respuesta'});
  });
  /* Pistas: botón que muestra la pista antes de la respuesta */
  document.querySelectorAll('.dua-pista-btn').forEach(function(b){b.addEventListener('click',function(){var p=b.parentNode.querySelector('.dua-pista');p.hidden=!p.hidden;b.setAttribute('aria-expanded',p.hidden?'false':'true')})});
  /* Comentario propio: guardar en el navegador y descargar */
  var ta=document.getElementById('dua-comentario');
  if(ta){
    var k='com:'+location.pathname;try{ta.value=localStorage.getItem(k)||''}catch(e){}
    ta.addEventListener('input',function(){try{localStorage.setItem(k,ta.value)}catch(e){}});
    var d=document.getElementById('dua-descargar');
    if(d)d.addEventListener('click',function(){var bl=new Blob([document.title+'\n\n'+ta.value],{type:'text/plain;charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='mi-comentario.txt';document.body.appendChild(a);a.click();a.remove()});
  }
})();
