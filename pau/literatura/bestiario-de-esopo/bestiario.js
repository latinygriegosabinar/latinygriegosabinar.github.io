(function(){'use strict';
var R=document.getElementById('bestiario');if(!R)return;
var $=function(s,c){return(c||R).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||R).querySelectorAll(s))};
var norm=function(s){return(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
var dec=function(s){try{return decodeURIComponent(s)}catch(e){return ''}};
var lee=function(k){try{return localStorage.getItem('bestiario:'+k)}catch(e){return null}},guarda=function(k,v){try{localStorage.setItem('bestiario:'+k,v)}catch(e){}};
/* vistas: #animales #comparar #mapa #tabla #laboratorio; fichas #a-zorra y #f-uvas; historias #h-uvas */
/* audio: solo suena uno, y solo si se ve. Al pausar se conserva la posición */
var audios=$$('audio');
audios.forEach(function(a){a.addEventListener('play',function(){calla();audios.forEach(function(o){if(o!==a)o.pause()})})});
function callaOcultos(){audios.forEach(function(a){if(!a.paused&&!a.getClientRects().length)a.pause()})}
function ve(foco){
  calla();var h=dec(location.hash.slice(1))||'animales',d=document.getElementById(h);
  if(!d||!R.contains(d)){h='animales';d=document.getElementById(h)}
  if(d.classList.contains('b-hist')){$('#c-hist').value=h.slice(2)}
  var hist=d.classList.contains('b-hist'),v=hist?document.getElementById('comparar'):d;
  while(v&&!v.matches('.b-vista,.b-ficha'))v=v.parentElement;
  if(!v){v=document.getElementById('animales');h='animales';hist=false}
  $$('.b-vista,.b-ficha').forEach(function(x){x.classList.toggle('b-on',x===v)});
  if(v.id==='comparar')compara();
  var n=v.classList.contains('b-ficha')?(h[0]==='f'?'fabulas':'animales'):v.id;
  $$('.b-nav a').forEach(function(a){var s=a.getAttribute('href')==='#'+n;if(s)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  callaOcultos();
  if(foco){var t=$('h2',v);if(t){t.tabIndex=-1;t.focus({preventScroll:true})}R.scrollIntoView({block:'start'})}
}
window.addEventListener('hashchange',function(){ve(true)});
/* buscador y filtros */
var aB=$('#b-azar');
var campos=['q','autor','animal','epoca','tema'].map(function(i){return $('#b-'+i)});
function filtra(){
  var q=norm(campos[0].value).trim().split(/\s+/).filter(Boolean),f=campos.slice(1).map(function(c){return c.value}),n=0,an={};/* el texto libre se busca igual con filtros y sin ellos: un filtro nunca añade resultados */
  $$('#animales .b-lista li').forEach(function(l){
    var ok=q.every(function(p){return l.dataset.busca.indexOf(p)>=0})&&(!f[0]||l.dataset.autor===f[0])&&(!f[1]||(' '+l.dataset.animales+' ').indexOf(' '+f[1]+' ')>=0)&&(!f[2]||l.dataset.epoca===f[2])&&(!f[3]||(' '+l.dataset.temas+' ').indexOf(' '+f[3]+' ')>=0);
    l.hidden=!ok;if(ok){n++;l.dataset.animales.split(' ').forEach(function(a){an[a]=1})}});
  var m=0,todo=!q.length&&!f.some(Boolean),C=$$('.b-rejilla li'),di={},hay=false;
  if(q.length)C.forEach(function(l){if(q.every(function(p){return l.dataset.busca.indexOf(p)>=0})){di[l.dataset.id]=1;hay=true}});
  C.forEach(function(l){var i=l.dataset.id,ok=todo||(f[1]?i===f[1]&&n>0:hay?!!di[i]&&(!!an[i]||!(f[0]||f[2]||f[3])):!!an[i]);l.hidden=!ok;if(ok)m++});
  aB.disabled=!n;
  var el=f[1]&&campos[2].options[campos[2].selectedIndex].text.toLowerCase();
  $('#b-cuenta').textContent=el?(n?'Animal elegido: '+el+'. '+(n===1?'Coincide una fábula.':'Coinciden '+n+' fábulas.'):'Animal elegido: '+el+'. Ninguna fábula suya coincide con lo que buscas. Cambia la palabra o quita un filtro.'):todo?'Hay '+m+' animales y '+n+' fábulas.':(n||m?'Encontrados: '+m+(m===1?' animal':' animales')+' y '+n+(n===1?' fábula.':' fábulas.'):'No hay resultados. Prueba con otra palabra o quita un filtro.');
}
campos.forEach(function(c){c.addEventListener('input',filtra)});
$('#b-limpia').addEventListener('click',function(){campos.forEach(function(c){c.value=''});filtra();campos[0].focus()});
/* ejercicios autocorregibles */
R.addEventListener('submit',function(e){var f=e.target.closest('.b-quiz');if(!f)return;e.preventDefault();
  var r=$('.b-r',f),s=$('input:checked',f);if(!s){r.className='b-r no';r.textContent='Elige una respuesta.';return}
  var ok=s.value==='1';r.className='b-r '+(ok?'ok':'no');r.textContent=ok?'Correcto. '+f.dataset.x:'No es esa. Pista: '+f.dataset.p;if(ok){guarda('q-'+f.dataset.id,'1')}});
/* comparador */
function pareja(A,B,cual){/* respeta lo que se acaba de elegir y cambia la otra */if(A.value===B.value&&A.options.length>1){var o=cual===B?A:B,q=cual===B?B:A,v=q.dataset.v;o.value=v&&v!==q.value?v:(q.selectedIndex===0?o.options[1].value:o.options[0].value)}A.dataset.v=A.value;B.dataset.v=B.value}
var rot=function(s){return s.options[s.selectedIndex].text};
function compara(e){var h=$('#c-hist').value;$$('.b-hist').forEach(function(x){x.classList.toggle('b-on',x.id==='h-'+h)});
  var hi=document.getElementById('h-'+h),va=$$('.b-ver',hi).map(function(v,j){if(!v.dataset.j)v.dataset.j=j;return v}).sort(function(x,y){return x.dataset.j-y.dataset.j}),A=$('#c-a'),B=$('#c-b');
  if(A.dataset.h!==h){[A,B].forEach(function(s,i){s.innerHTML='';va.forEach(function(v,j){var o=document.createElement('option');o.value=j;o.textContent=v.dataset.t;s.appendChild(o)});s.value=Math.min(i?Math.max(1,va.length>2?2:1):0,va.length-1)});A.dataset.h=h}
  pareja(A,B,e&&e.currentTarget);
  $('#c-dice').textContent='Se comparan: '+rot(A)+' y '+rot(B)+'.';
  va.forEach(function(v,j){var on=String(j)===A.value||String(j)===B.value;v.hidden=!on});/* el orden de lectura es el mismo que se ve */[B.value,A.value].forEach(function(j){va[j].parentNode.insertBefore(va[j],va[j].parentNode.firstChild)});callaOcultos()}
$('#c-hist').addEventListener('change',function(){location.hash='h-'+this.value});['#c-a','#c-b'].forEach(function(s){$(s).addEventListener('change',compara)});
$$('textarea[data-g]').forEach(function(t){t.value=lee(t.dataset.g)||'';t.addEventListener('input',function(){guarda(t.dataset.g,t.value)})});
/* dos animales */
var dT=false,D=[$('#d-a'),$('#d-b')],dB=$('#d-todos');
function dos(e){pareja(D[0],D[1],e);
  $$('.b-dos tbody tr').forEach(function(t){t.hidden=!dT&&t.dataset.i!==D[0].value&&t.dataset.i!==D[1].value});
  dB.textContent=dT?'Volver a los dos':'Ver los dieciocho';
  $('#d-dice').textContent=dT?'Se muestran los dieciocho animales.':'Se muestran: '+D.map(function(s){return s.options[s.selectedIndex].text.toLowerCase()}).join(' y ')+'.'}
D.forEach(function(s){s.addEventListener('change',function(){dT=false;dos(s)})});
dB.addEventListener('click',function(){dT=!dT;dos()});dos();
/* mapa */
var P=$$('.mp-p'),L=$$('#mapa li'),rg=$('#m-reloj');
function marca(i,mueve){P.forEach(function(p){p.classList.toggle('on',p.dataset.i===i)});L.forEach(function(l){var s=l.dataset.i===i;l.classList.toggle('on',s);if(s){$('#m-dice').innerHTML=l.innerHTML;if(mueve){rg.value=l.dataset.n;hasta()}}})}
function hasta(){var n=+rg.value,ids={};L.forEach(function(l){var s=+l.dataset.n<=n;ids[l.dataset.i]=s;if(+l.dataset.n===n)$('#m-hasta').textContent=l.dataset.c});
  P.forEach(function(p){p.classList.toggle('fuera',!ids[p.dataset.i])});$$('.mp-r').forEach(function(r){r.classList.toggle('fuera',!(ids[r.dataset.a]&&ids[r.dataset.b]))})}
P.forEach(function(p){p.addEventListener('click',function(){marca(p.dataset.i)});p.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();marca(p.dataset.i)}})});
rg.addEventListener('input',function(){hasta();var l=L.filter(function(x){return x.dataset.n===rg.value})[0];if(l)marca(l.dataset.i)});hasta();
/* monedas o linograbados */
function modo(m){R.classList.toggle('b-ver-est',m==='est');$$('.b-modo button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.modo===m?'true':'false')})}
$$('.b-modo button').forEach(function(b){b.addEventListener('click',function(){modo(b.dataset.modo);guarda('modo',b.dataset.modo)})});modo(lee('modo')==='est'?'est':'mon');
/* voz del navegador para las fábulas sin grabar: por frases, para que no se corte. Si la fábula está grabada, la ficha trae un reproductor y este botón no existe */
var sy=window.speechSynthesis,hablando=null,turno=0;
function vozEs(){var v=sy?sy.getVoices():[],e=v.filter(function(x){return /^es([-_]|$)/i.test(x.lang)});return e.filter(function(x){return x.localService&&/es[-_]ES/i.test(x.lang)})[0]||e.filter(function(x){return x.localService})[0]||e.filter(function(x){return /es[-_]ES/i.test(x.lang)})[0]||e[0]||null}
function dice(b,t){$('.b-oye-r',b.parentNode).textContent=t}
function calla(){turno++;/* los avisos de una lectura anterior ya no cuentan */if(!hablando)return;var b=hablando;hablando=null;dice(b,'');try{sy.cancel()}catch(e){}$('.b-oye-t',b).textContent='Escuchar la fábula';b.classList.remove('on')}
R.addEventListener('click',function(e){var b=e.target.closest('.b-oye');if(!b)return;if(hablando===b){calla();dice(b,'Lectura detenida.');return}calla();
  if(!sy||!window.SpeechSynthesisUtterance){dice(b,'Tu navegador no puede leer en voz alta. Usa el guion a varias voces.');return}
  if(!vozEs()&&!b.dataset.espera&&sy.addEventListener){/* algunas voces tardan en cargarse */b.dataset.espera='1';dice(b,'Buscando una voz en español…');var hecho=false,t0=turno,sigue=function(){if(hecho)return;hecho=true;if(t0===turno)lectura(b)};sy.addEventListener('voiceschanged',sigue,{once:true});setTimeout(sigue,1500);return}
  lectura(b)});
function lectura(b){
  var vo=vozEs();if(!vo){dice(b,'No hay ninguna voz en español en este navegador. Usa el guion a varias voces.');return}
  var c=b.closest('.b-ficha'),t=$('.b-txt p',c).textContent.replace(/\s+/g,' ').match(/[^.!?;:]+[.!?;:»”]*\s*/g)||[];hablando=b;b.classList.add('on');$('.b-oye-t',b).textContent='Detener la lectura';dice(b,'Leyendo con la voz del navegador.');
  var yo=turno;(function sig(i){if(yo!==turno)return;if(i>=t.length){calla();dice(b,'Fin de la lectura.');return}var u=new SpeechSynthesisUtterance(t[i]);u.lang=vo.lang;u.voice=vo;u.rate=.95;u.onend=function(){sig(i+1)};u.onerror=function(){if(yo===turno){calla();dice(b,'La voz del navegador ha fallado. Usa el guion a varias voces.')}};sy.speak(u)})(0)}
if(sy&&sy.getVoices)sy.getVoices();window.addEventListener('pagehide',calla);
/* volver al capítulo del que se viene: ?de=g6-c9 */
(function(){var m=/[?&]de=(g6|l6)-c0?(\d{1,2})(?:&|$)/.exec(location.search),z=document.getElementById('b-volver');if(!m||!z||+m[2]<1||+m[2]>+z.dataset[m[1]])return;var a=document.createElement('a');a.href='../'+(m[1]==='g6'?'griego2':'latin2')+'-fabula/'+(location.protocol==='file:'?'index.html':'')+'#c'+m[2];a.textContent='← Volver al capítulo '+m[2]+' de '+(m[1]==='g6'?'La fábula griega':'La fábula latina');z.appendChild(a);z.hidden=false})();
/* azar e impresión */
aB.addEventListener('click',function(){var a=$$('#animales .b-lista li:not([hidden]) a');if(a.length)location.hash=a[Math.floor(Math.random()*a.length)].getAttribute('href')});
$('#b-imprime').addEventListener('click',function(){window.print()});
window.addEventListener('beforeprint',function(){$$('details').forEach(function(d){d.dataset.a=d.open?'1':'';d.open=true});$$('[hidden]').forEach(function(x){x.dataset.o='1';x.hidden=false})});
window.addEventListener('afterprint',function(){$$('details').forEach(function(d){d.open=!!d.dataset.a});$$('[data-o]').forEach(function(x){x.hidden=true;x.removeAttribute('data-o')})});
filtra();R.classList.add('b-js');ve(false);
})();
