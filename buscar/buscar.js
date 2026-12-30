/* Buscador de la web. Todo ocurre en el navegador: lo que se escribe no se envía a ningún sitio.
   Lee indice.json, que genera indice.py. Si el mapa del sitio dice que alguna página ha cambiado
   después de hacer el índice, la vuelve a leer directamente, así que un índice algo atrasado no
   impide encontrar lo nuevo. */
(function(){
  'use strict';
  var RAIZ=new URL('../',location.href).href, BASE='https://latinygriegosabinar.github.io/';
  var MAX_RELEER=12, DE_UNA_VEZ=10, TARDA=15000;
  var $=function(id){ return document.getElementById(id); };
  var form=$('bus-form'), caja=$('bus-q'), estado=$('bus-estado'), lista=$('bus-lista'), mas=$('bus-mas'),
      inicio=$('bus-inicio'), nada=$('bus-nada'), filtros=$('bus-filtros'), otra=$('bus-parecida');
  var paginas=null, fichasDoc={}, documentos=[], resultados=[], vistos=0, espera=0;

  /* ---------- Palabras ---------- */
  /* Quita tildes, espíritus y mayúsculas sin cambiar la longitud: así las posiciones valen para el texto original. La ñ se respeta. */
  var letra={'ς':'σ','º':' ','ª':' '};
  function base(c){
    if(letra[c]!==undefined) return letra[c];
    var m=c.toLowerCase(), r=m;
    if(m!=='ñ'){ r=m.normalize('NFD').charAt(0); if(r==='ς') r='σ'; }
    if(r.length!==1) r=c;
    return (letra[c]=r);
  }
  function llano(t){ return t.replace(/[^\x00-\x7f]/g,base).toLowerCase(); }
  function esLetra(c){ return !!c && /[\p{L}\p{N}]/u.test(c); }
  var VACIAS=' a al ante con cual cuales cuando de del donde e el en es esta hay la las lo los me mi mis o para por que quien se ser si sin son su sus te tu un una uno y como puedo quiero ';
  /* Lo que escribe la gente y no siempre coincide con lo que dicen las páginas. "=" delante: solo la palabra entera. */
  var IGUALES={selectividad:['pau'],evau:['pau'],ebau:['pau'],pevau:['pau'],mates:['matematicas'],bach:['bachillerato'],bachiller:['bachillerato'],
    nocturno:['nocturno','adult','semipresencial'],nocturna:['nocturn','adult','semipresencial'],adulto:['adult'],adultos:['adult'],adulta:['adult'],adultas:['adult'],
    pelicula:['pelicula','cine'],peliculas:['pelicula','cine'],profes:['profesor','docente'],inscripcion:['matricula','admision'],
    primero:['primero','=1','=i'],segundo:['segundo','=2','=ii'],tercero:['tercero','=3'],cuarto:['cuarto','=4'],'1':['=1','=i'],'2':['=2','=ii']};
  /* El teléfono y el correo están en el pie, que no entra en el índice. */
  var CONTACTO=/^(telefono|contact|correo|email|mail|direccion|llamar|whatsapp|secretaria|ubicacion)/;
  /* La palabra tal cual, también como comienzo de otra, y su singular exacto: "exámenes" encuentra "examen", y "leyes", "ley". */
  function formas(p){
    var r=[p];
    if(p.length>3&&/[aeiou]s$/.test(p)) r.push('='+p.slice(0,-1));
    if(p.length>4&&/es$/.test(p)) r.push('='+p.slice(0,-2));
    if(p.length>4&&/ces$/.test(p)) r.push('='+p.slice(0,-3)+'z');
    return r;
  }
  function trocear(t){ return t.split(/[^\p{L}\p{N}]+/u).filter(Boolean); }
  function utiles(t){ return trocear(t).filter(function(p){ return VACIAS.indexOf(' '+p+' ')<0; }); }
  function terminos(q){
    var t=llano(q.normalize('NFC')), ps=utiles(t);
    return (ps.length?ps:trocear(t)).slice(0,8).map(function(p){
      return {p:p, v:IGUALES.hasOwnProperty(p)?IGUALES[p]:formas(p)};
    });
  }
  /* Posiciones de una palabra por su comienzo. Los números y las palabras muy cortas han de coincidir enteras. */
  function buscar(t,v,tope){
    var r=[], i=-1, exacta=v.charAt(0)==='=';
    if(exacta) v=v.slice(1);
    exacta=exacta||v.length<3||/^\d+$/.test(v);
    while((i=t.indexOf(v,i+1))>=0){
      if(i&&esLetra(t[i-1])) continue;
      var entera=!esLetra(t[i+v.length]);
      if(exacta&&!entera) continue;
      r.push([i,v.length,entera]); if(r.length>=tope) break;
    }
    return r;
  }
  function cuantas(t,term){
    var n=0; term.v.forEach(function(v){ buscar(t,v,6).forEach(function(x){ n+=x[2]?1.5:1; }); });
    return n;
  }

  /* ---------- Zonas ---------- */
  var ESTUDIAR={'':'Portada',familias:'Información para familias','4eso':'Latín en 4.º de ESO',griego:'Griego',bachillerato:'Bachillerato de Humanidades',
    adultos:'Personas adultas',programaciones:'Programaciones',noticias:'Noticias',profesorado:'Para el profesorado'};
  var CULTURA={aprende:'Aprende y juega',galeria:'Arte de Grecia y Roma',etimologia:'Etimología',nostoi:'Mitología',homero:'Homero',
    'odisea-en-el-cine':'Cine',turaniana:'Turaniana',saturnales:'Saturnales','antes-de-la-flecha':'Música'};
  function zona(u){
    var c=u.split('/')[0];
    if(c==='pau') return ['pau', /^pau\/(latin|literatura\/latin|autores\/(eutropio|antologia-latina))/.test(u)?'PAU · Latín II'
      : u==='pau/'||/^pau\/(examenes|autores|literatura)\/$/.test(u)?'PAU':'PAU · Griego II'];
    if(ESTUDIAR.hasOwnProperty(c)) return ['estudiar',ESTUDIAR[c]];
    return ['cultura',CULTURA[c]||'Cultura clásica'];
  }

  /* ---------- Lectura de una página. Mismas reglas que leer() en indice.py ---------- */
  var FUERA=/^(script|style|svg|nav|template|noscript|button|select|iframe|audio|video)$/;
  var CLASES=['vh','eyebrow','ga-miga','cred','ga-cred','od-cr','grupo-cred','sda-cred','dia-cred','not-cred','g-item']; /* g-item: fotos de clase; sus pies pueden nombrar a alumnado */
  var ENLINEA=/^(a|b|i|em|strong|span|sup|sub|mark|u|abbr|cite|q|code|s)$/;
  var GENERICO=/^[^\p{L}\p{N}]*descarga(r|)( el| la| los| las)?( \d+)?( textos)?( en)? *(pdf|word|powerpoint)?[^\p{L}\p{N}]*$/iu;
  var CORREO=/[A-Za-z0-9._+-]+@[A-Za-z0-9.-]*[A-Za-z0-9]/g;
  function limpio(t){ return t.replace(/\s+/g,' ').trim(); }
  function omitir(e){ return FUERA.test(e.localName)||e.getAttribute('aria-hidden')==='true'||CLASES.some(function(c){ return e.classList.contains(c); }); }
  /* Los testimonios se leen enteros en su página: no se buscan ni se trocean. */
  function quitarTestimonios(main){
    var autores=[].map.call(main.querySelectorAll('.testimonio .autor b'),function(b){ return limpio(b.textContent); });
    main.querySelectorAll('.testimonio blockquote, .testimonio .autor').forEach(function(e){ e.remove(); });
    main.querySelectorAll('li, p').forEach(function(e){ if(autores.some(function(a){ return e.textContent.indexOf(a)>=0; })) e.remove(); });
  }
  function Cinta(separador){ this.t=''; this.borde=false; this.separador=separador||' '; }
  Cinta.prototype.texto=function(x){
    if(!x) return;
    var a=this.t.slice(-1), b=x.charAt(0); /* la última letra escrita y la primera de lo que llega */
    if(this.borde&&a&&((/\p{Uppercase}/u.test(b)&&/[\p{Lowercase}0-9).!?…]/u.test(a))||(b==='('&&esLetra(a))
      ||(/[0-9]/.test(a)&&/\p{L}/u.test(b)) /* el número de un verso y su primera palabra */
      ||(/[.!?…]/.test(a)&&/[¿¡]/.test(b))
      ||(/\p{Uppercase}/u.test(a)&&/\p{Uppercase}/u.test(b)&&/^\p{Lowercase}/u.test(x.slice(1))))) this.t+=' '; /* "la PAU" y "Cómo" */
    this.t+=x; this.borde=false;
  };
  Cinta.prototype.espacio=function(){ this.t+=this.separador; };
  function andar(e,cinta,alEntrar,ocultos){
    var antes='';
    e.childNodes.forEach(function(h){
      if(h.nodeType===3){ cinta().texto(h.data); antes='t'; return; }
      if(h.nodeType!==1) return;
      var fuera=omitir(h)&&!(ocultos&&h.classList.contains('vh')), separa=!ENLINEA.test(h.localName);
      if(separa||(antes==='e'&&!fuera)) cinta().espacio();
      cinta().borde=true;
      if(!fuera && !(alEntrar&&alEntrar(h))) andar(h,cinta,alEntrar,ocultos);
      if(separa) cinta().espacio();
      cinta().borde=true; antes='e';
    });
  }
  function texto(e){ var c=new Cinta(); andar(e,function(){ return c; }); return limpio(c.t); }
  /* Con lo que solo oyen los lectores de pantalla, y " · " entre las partes que se ven en líneas distintas. */
  function textoDeEnlace(e){
    var c=new Cinta('\x01'); andar(e,function(){ return c; },null,true);
    return limpio(c.t.replace(/[→⬇\uFE0F]+|\(se abre en una pestaña nueva\)/g,' ').replace(/[\s\x01]*\x01[\s\x01]*/g,' · ')).replace(/^[ ·]+|[ ·]+$/g,'');
  }
  function leerPagina(html,u){
    var d=new DOMParser().parseFromString(html,'text/html'), main=d.querySelector('main');
    var robots=d.querySelector('meta[name=robots]');
    if(!main||(robots&&/noindex/.test(robots.content))) return null;
    quitarTestimonios(main);
    var ap=[['','',new Cinta()]], docs={}, orden=[], usados={};
    /* El identificador del apartado. Si no tiene uno propio, "~" (o ">" en los desplegables) y el del bloque que lo contiene.
       El de un bloque solo es propio de su primer título: los demás pueden quedar varias pantallas más abajo. */
    function ancla(e){
      var ajeno=e.localName==='summary'?'>':'~', h=e;
      for(;e&&e!==main;e=e.parentElement) if(e.id){
        if(usados['#'+e.id]||(e!==h&&e.querySelector('h1,h2,h3,summary')!==h)) return ajeno+e.id;
        usados['#'+e.id]=1; return e.id;
      }
      return ajeno;
    }
    andar(main,function(){ return ap[ap.length-1][2]; },function(h){
      if(/^(h1|h2|h3|summary)$/.test(h.localName)){
        var t=texto(h);
        if(t&&h.localName==='h1') ap[ap.length-1][2].texto(' '+t+' '); else if(t) ap.push([t,ancla(h),new Cinta()]);
        return true;
      }
      if(h.localName==='a'&&h.getAttribute('href')){
        var url; try{ url=new URL(h.getAttribute('href'),BASE+u).href.split('#')[0].split('?')[0]; }catch(x){ return false; }
        if(url.indexOf(BASE)===0&&/\.(pdf|docx?|pptx?)$/i.test(url)){
          var n=textoDeEnlace(h), k=decodeURIComponent(url.slice(BASE.length));
          if(n&&!GENERICO.test(n)&&!docs['/'+k]){ docs['/'+k]=1; orden.push([k,n]); }
        }
      }
      return false;
    });
    var desc=d.querySelector('meta[name=description]');
    return {u:u, t:limpio(d.title).replace(/( · Latín y Griego)?( · IES Sabinar.*)?$/,''), d:desc?limpio(desc.content):'',
      s:ap.map(function(a){ return [a[0],a[1],limpio(a[2].t).replace(CORREO,'[correo]')]; }).filter(function(a){ return a[0]||a[2]; }), f:orden};
  }

  /* Las páginas que el índice marca con r se buscan por sus títulos y los de sus apartados, no por su texto. */
  function reducir(p){
    p.s=p.s.filter(function(a){ return a[0]; }).map(function(a){ return [a[0],a[1],'']; }); p.r=1;
    return p;
  }

  /* ---------- Carga ---------- */
  /* Una ficha a la que le falta algo se completa y se queda sin fecha, para que ponerAlDia() lea su página de nuevo.
     Si no tiene dirección, título o apartados, se descarta. Así una ficha defectuosa no afecta a las demás. */
  function deTexto(x){ return typeof x==='string'; }
  function filas(x,n){ return Array.isArray(x)?x.filter(function(a){ return Array.isArray(a)&&a.length===n&&a.every(deTexto); }):[]; }
  function sanear(x){
    var vistas={}, malas=[], buenas=[];
    x.forEach(function(p,i){
      var s=p&&filas(p.s,3), f=p&&filas(p.f,2);
      if(!p||!deTexto(p.u)||!deTexto(p.t)||!p.t||!s.length||vistas['/'+p.u]){ malas.push(p&&deTexto(p.u)?p.u:'n.º '+(i+1)); return; }
      vistas['/'+p.u]=1;
      var bien=deTexto(p.d)&&deTexto(p.m)&&Array.isArray(p.f)&&s.length===p.s.length&&f.length===p.f.length;
      if(!bien) malas.push(p.u);
      var y={u:p.u, t:p.t, d:deTexto(p.d)?p.d:'', s:s, f:f, m:bien?p.m:''}; if(p.r) y.r=1;
      try{ buenas.push(preparar(y)); }catch(e){ malas.push(p.u); }
    });
    if(malas.length&&window.console) console.warn('Buscador: fichas defectuosas en indice.json: '+malas.map(function(u){ return u||'(portada)'; }).join(', '));
    return buenas;
  }
  function preparar(p){
    var z=zona(p.u); p.zona=z[0]; p.rotulo=z[1];
    p.nt=llano(p.t); p.largo=utiles(p.nt).length||1; p.nr=llano(z[1]); p.nd=llano(p.d);
    p.ns=p.s.map(function(a){ return [llano(a[0]),llano(a[2])]; });
    return p;
  }
  /* Un documento puede estar enlazado en varias páginas: aquí se junta en una sola ficha. */
  function reunirDocumentos(){
    var d={}; documentos=[];
    paginas.forEach(function(p){ p.f.forEach(function(f){
      var x=d['/'+f[0]]; if(!x){ x=d['/'+f[0]]={u:f[0], textos:[]}; documentos.push(x); }
      if(x.textos.indexOf(f[1])<0) x.textos.push(f[1]);
    }); });
    documentos.forEach(function(x){
      var f=fichasDoc.hasOwnProperty(x.u)&&filas([fichasDoc[x.u]],2)[0]||['',''], turno=/(diurno|nocturno)/.exec(x.u);
      var frases=x.textos.map(function(t){ return limpio(t.replace(/ *\((pdf|word)[^)]*\)/i,' ')); }).sort(function(a,b){ return b.length-a.length; });
      x.t=f[0]||frases[0].replace(/^descargar? (el |la |los |las |nuestro )?/i,'')||x.u;
      if(turno&&llano(x.t).indexOf(turno[0])<0) x.t+=' · '+turno[0];
      x.t=x.t.charAt(0).toUpperCase()+x.t.slice(1);
      x.d=f[0]&&frases[0].split(' ').length>3?frases[0]:'';
      x.nt=llano(x.t); x.largo=utiles(x.nt).length||1; x.nd=llano(x.textos.join(' · ')); x.nw=llano(f[1]);
    });
  }
  function traer(ruta){
    return fetch(RAIZ+ruta).then(function(r){ if(!r.ok) throw new Error(ruta+' '+r.status); return r; });
  }
  function cargar(){
    estado.textContent='Preparando el buscador…';
    var aviso=setTimeout(function(){ estado.textContent='El buscador está tardando más de lo normal. Puedes esperar o entrar por el menú.'; },TARDA);
    return traer('buscar/indice.json').then(function(r){ return r.json(); }).then(function(x){
      fichasDoc=x.documentos||{}; paginas=sanear(x.paginas); if(!paginas.length) throw new Error('índice sin fichas');
      reunirDocumentos();
      clearTimeout(aviso); estado.textContent=''; pintar();
      return ponerAlDia();
    }).catch(function(e){
      clearTimeout(aviso); paginas=null; if(window.console) console.error('Buscador:',e);
      estado.textContent='No se ha podido cargar el buscador. Comprueba la conexión y recarga la página, o entra por el menú.';
    });
  }
  /* Compara el índice con el mapa del sitio: quita lo retirado y relee lo nuevo o cambiado. */
  function ponerAlDia(){
    return traer('sitemap.xml').then(function(r){ return r.text(); }).then(function(x){
      var mapa={}, tengo={}, soloTitulos={}, re=/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g, m;
      while((m=re.exec(x))) if(m[1].indexOf(BASE)===0) mapa['/'+m[1].slice(BASE.length)]=m[2];
      if(!Object.keys(mapa).length) return;
      paginas.forEach(function(p){ tengo['/'+p.u]=p.m; if(p.r) soloTitulos['/'+p.u]=1; });
      var quedan=paginas.filter(function(p){ return mapa['/'+p.u]; }), cambia=quedan.length!==paginas.length;
      var pend=Object.keys(mapa).filter(function(u){ return mapa[u]!==tengo[u]; })
        .sort(function(a,b){ return (tengo[a]?1:0)-(tengo[b]?1:0) || (mapa[a]<mapa[b]?1:-1); }).slice(0,MAX_RELEER);
      return Promise.all(pend.map(function(k){
        var u=k.slice(1);
        return traer(u).then(function(r){ return r.text(); }).then(function(h){
          var p=leerPagina(h,u); if(!p) return;
          if(soloTitulos[k]) reducir(p);
          p.m=mapa[k]; preparar(p); cambia=true;
          for(var i=0;i<quedan.length;i++) if(quedan[i].u===u){ quedan[i]=p; return; }
          quedan.push(p);
        }).catch(function(){});
      })).then(function(){
        if(!cambia) return;
        paginas=quedan; reunirDocumentos();
        if(!lista.contains(document.activeElement)) pintar(true);
      });
    }).catch(function(){});
  }

  /* ---------- Resultados ---------- */
  /* Primero, las páginas que tienen todas las palabras. Con flexible=true, las que tienen al menos la mitad. */
  function consultar(q,flexible){
    var ts=terminos(q); if(!ts.length||!paginas) return [];
    var minimo=flexible?Math.ceil(ts.length/2):ts.length, frase=trocear(llano(q.normalize('NFC'))).join(' '), varias=ts.length>1, r=[];
    paginas.forEach(function(p){
      var esta=ts.map(function(){ return false; }), enTitulo=0, puntos=0;
      ts.forEach(function(t,i){
        var n=cuantas(p.nt,t);
        if(n){ esta[i]=true; enTitulo++; puntos+=8+2*Math.min(n,2); if(t.v.some(function(v){ return p.nt.indexOf(v.replace('=',''))===0; })) puntos+=4; }
        if(cuantas(p.nr,t)){ esta[i]=true; puntos+=4; }
        if(cuantas(p.nd,t)){ esta[i]=true; puntos+=2; }
      });
      puntos+=6*enTitulo/p.largo; /* cuanto más breve el título, más trata de lo buscado */
      if(varias&&p.nt.indexOf(frase)>=0) puntos+=6;
      var ap=p.ns.map(function(s,k){
        var v=0, n=0, enCabeza=false;
        ts.forEach(function(t,i){
          var a=cuantas(s[0],t), b=cuantas(s[1],t);
          if(a||b){ esta[i]=true; n++; v+=(a?5:0)+Math.min(3,Math.log(1+b)*1.4); if(a) enCabeza=true; }
        });
        if(!n) return null;
        if(varias&&(s[0].indexOf(frase)>=0||s[1].indexOf(frase)>=0)) v+=6;
        return {k:k, v:v*n/ts.length, todas:n===ts.length, enCabeza:enCabeza};
      }).filter(Boolean).sort(function(a,b){ return b.v-a.v||a.k-b.k; });
      var halladas=esta.filter(Boolean).length;
      if(halladas<minimo) return;
      if(ap.length){ puntos+=ap[0].v+Math.min(3,ap.length*0.3); if(!ap[0].todas&&enTitulo<ts.length) puntos*=0.6; }
      if(p.zona==='estudiar') puntos*=1.15;
      if(/^([^\/]*\/){0,2}$/.test(p.u)) puntos*=1.3; /* portadas de sección */
      puntos*=Math.pow(halladas/ts.length,2);
      r.push({tipo:p.zona, p:p, ap:ap, v:puntos, ts:ts, porTitulo:enTitulo===ts.length});
    });
    documentos.forEach(function(d){
      var v=0, dentro=[], n=0;
      ts.forEach(function(t){
        var a=cuantas(d.nt,t), b=cuantas(d.nd,t), c=cuantas(d.nw,t);
        if(a||b||c) n++;
        v+=a?12+8/d.largo:b?8:c?1.5:0; if(!a&&!b&&c) dentro.push(t.p);
      });
      if(n<minimo) return;
      if(varias&&(d.nt.indexOf(frase)>=0||d.nd.indexOf(frase)>=0)) v+=6;
      r.push({tipo:'docs', d:d, v:v*Math.pow(n/ts.length,2), ts:ts, dentro:dentro});
    });
    if(ts.some(function(t){ return CONTACTO.test(t.p); })) r.push({tipo:'estudiar', contacto:true, v:1e3, ts:ts});
    return r.sort(function(a,b){ return b.v-a.v; });
  }
  /* Escribe t en el, con las palabras buscadas marcadas. Siempre como texto, nunca como HTML. */
  function marcar(el,t,ts){
    var n=llano(t), z=[], i=0;
    ts.forEach(function(x){ x.v.forEach(function(v){ buscar(n,v,50).forEach(function(h){
      var f=h[0]+h[1]; while(f<n.length&&esLetra(n[f])) f++; z.push([h[0],f]); }); }); });
    z.sort(function(a,b){ return a[0]-b[0]; }).forEach(function(h){
      if(h[0]<i) return;
      el.appendChild(document.createTextNode(t.slice(i,h[0])));
      crear('mark','',el).textContent=t.slice(h[0],h[1]); i=h[1];
    });
    el.appendChild(document.createTextNode(t.slice(i)));
  }
  /* El trozo de unas dos líneas donde se juntan más palabras de las buscadas. */
  function extracto(t,ts){
    var n=llano(t), pos=[], mejor=0, max=-1, L=190;
    ts.forEach(function(x,i){ x.v.forEach(function(v){ buscar(n,v,40).forEach(function(h){ pos.push([h[0],i]); }); }); });
    pos.forEach(function(p){
      var dentro={}; pos.forEach(function(o){ if(o[0]>=p[0]&&o[0]<p[0]+L-40) dentro[o[1]]=1; });
      var c=Object.keys(dentro).length; if(c>max||(c===max&&p[0]<mejor)){ max=c; mejor=p[0]; }
    });
    var a=Math.max(0,mejor-50), b=Math.min(t.length,a+L);
    if(a>0){ var e=t.indexOf(' ',a); if(e>=0&&e<=mejor) a=e+1; }
    if(b<t.length){ var f=t.lastIndexOf(' ',b); if(f>mejor) b=f; }
    return (a>0?'… ':'')+t.slice(a,b)+(b<t.length?' …':'');
  }
  function propio(s){ return /^[^~>]/.test(s[1]); }
  /* Un apartado sin identificador cuyo título se repite ("Ver soluciones") no se puede enlazar: se usa el anterior que sí. */
  function enlazable(p,k){
    for(;k>0;k--){
      var s=p.s[k]; if(!s[0]) continue;
      if(propio(s)||p.s.filter(function(o){ return o[0]===s[0]; }).length===1) return k;
    }
    return -1;
  }
  function destino(p,k){
    var s=p.s[k], u=RAIZ+encodeURI(p.u);
    if(propio(s)) return u+'#'+encodeURIComponent(s[1]);
    /* Sin identificador propio, el navegador busca las palabras que se le digan después de :~:text= y va a las primeras que
       encuentre. Si no encuentra ninguna, va al bloque que contiene el apartado. */
    var h=s[0].replace(/^(\d+|[IVX]+|[^\p{L}\p{N}¿¡"(]+) /u,''), ws=s[2]?s[2].split(' '):[], suyas='', busca=[];
    function cod(x){ return encodeURIComponent(x).replace(/-/g,'%2D'); }
    function yaSale(x){ x=llano(x); return p.ns.slice(0,k).some(function(o){ return buscar(o[0],x,1).length||buscar(o[1],x,1).length; }); }
    function enOtro(x){ x=llano(x); return p.ns.some(function(o,j){ return j!==k&&(buscar(o[0],x,1).length||buscar(o[1],x,1).length); }); }
    /* Las primeras cinco palabras seguidas de su texto que no salen en ningún otro apartado de la página: ni antes ni
       después, porque el texto de una respuesta puede estar oculto hasta que se pide verla y el navegador iría a la otra.
       Se saltan las que llevan un número suelto: puede ser el de un verso, que en la página va pegado a la palabra
       siguiente o no se ve. */
    for(var i=0;i<60&&i+5<=ws.length&&!suyas;i++){
      var x=ws.slice(i,i+5).join(' '); if(!/[.:;?!] |\[|(^| )\d+( |$)/.test(x)&&!enOtro(x)) suyas=x;
    }
    var plegado=s[1].charAt(0)==='>';
    if(plegado){ if(suyas) busca.push(cod(suyas)); } /* al encontrarlas, el navegador abre el desplegable */
    else if(ws.length) busca.push(cod(h)+',-'+cod(ws[0])); /* el título, seguido de la primera palabra del texto */
    if(!yaSale(h)){
      busca.push(cod(h));
      /* Un título que acaba en número ("Mitología clásica 30") puede llevarlo en una pastilla aparte, y entonces el
         navegador no lo encuentra entero: el título sin el número, seguido del número. */
      var fin=h.match(/^(.+) (\d+)$/); if(fin) busca.push(cod(fin[1])+',-'+fin[2]);
    }
    else if(!plegado&&suyas) busca.push(cod(suyas));
    return u+'#'+encodeURIComponent(s[1].slice(1))+(busca.length?':~:text='+busca.join('&text='):'');
  }
  function crear(et,cl,padre){ var e=document.createElement(et); if(cl) e.className=cl; if(padre) padre.appendChild(e); return e; }
  function ficha(r){
    var li=crear('li','bus-r'), a=crear('a','',crear('h2','',li)), z=crear('p','bus-z',li), c;
    if(r.contacto){
      a.href=RAIZ+'#contacto'; a.textContent='Contacto con el centro'; z.textContent='Portada';
      crear('p','bus-t',li).textContent='Teléfono y correos del Departamento de Latín y Griego y del IES Sabinar.';
      return li;
    }
    if(r.tipo==='docs'){
      a.href=RAIZ+encodeURI(r.d.u); a.target='_blank'; a.rel='noopener'; marcar(a,r.d.t,r.ts);
      crear('span','vh',a).textContent=' (se abre en una pestaña nueva)';
      z.textContent='Documento '+r.d.u.split('.').pop().toUpperCase();
      if(r.d.d) marcar(crear('p','bus-t',li),r.d.d,r.ts);
      if(r.dentro.length) crear('p','bus-t',li).textContent='Dentro del documento aparece: '+r.dentro.join(', ')+'.';
      return li;
    }
    var p=r.p, m=r.ap[0], s=m&&p.s[m.k];
    a.href=RAIZ+encodeURI(p.u); marcar(a,p.t,r.ts); z.textContent=p.rotulo;
    c=r.porTitulo&&p.d?p.d:s&&s[2]?extracto(s[2],r.ts):p.d;
    if(c) marcar(crear('p','bus-t',li),c,r.ts);
    var otros=r.ap.filter(function(x,i){ return r.porTitulo?x.enCabeza:x.todas||!i; })
      .map(function(x){ return enlazable(p,x.k); }).filter(function(k,i,o){ return k>=0&&o.indexOf(k)===i; }).slice(0,3);
    if(otros.length){
      var ul=crear('ul','bus-ap',li);
      otros.forEach(function(k){ var b=crear('a','',crear('li','',ul)); b.href=destino(p,k); marcar(b,p.s[k][0],r.ts); });
    }
    return li;
  }

  /* ---------- ¿Es esto lo que buscas? Solo si no hay resultados: la palabra de la web más próxima a la que no aparece. ---------- */
  var voc=null, vocDe=null;
  function vocabulario(){
    if(vocDe===paginas) return voc;
    voc=Object.create(null); vocDe=paginas;
    paginas.forEach(function(p){ p.s.forEach(function(s){ trocear(p.t+' '+s[0]+' '+s[2]).forEach(function(w){
      if(w.length<4) return;
      var k=llano(w), x=voc[k]; if(!x) x=voc[k]={n:0,w:w};
      x.n++; if(w===w.toLowerCase()) x.w=w;
    }); }); });
    return voc;
  }
  function distancia(a,b){
    var f=[], i, j, ant, t;
    for(j=0;j<=b.length;j++) f[j]=j;
    for(i=1;i<=a.length;i++){ ant=f[0]; f[0]=i;
      for(j=1;j<=b.length;j++){ t=f[j]; f[j]=Math.min(f[j]+1,f[j-1]+1,ant+(a[i-1]===b[j-1]?0:1)); ant=t; } }
    return f[b.length];
  }
  function parecida(ts){
    var x=vocabulario(), ws=Object.keys(x), cambio=false;
    var q=ts.map(function(t){
      if(t.p.length<4||ws.some(function(w){ return t.v.some(function(v){ return buscar(w,v,1).length; }); })) return t.p;
      var tope=t.p.length>7?2:1, mejor='', d=tope+1;
      ws.forEach(function(w){
        if(Math.abs(w.length-t.p.length)>tope) return;
        var y=distancia(t.p,w); if(y<d||(mejor&&y===d&&x[w].n>x[mejor].n)){ d=y; mejor=w; }
      });
      if(!mejor) return t.p;
      cambio=true; return x[mejor].w;
    });
    return cambio?q.join(' '):'';
  }

  /* ---------- Página ---------- */
  function elegida(){ var e=filtros.querySelector('input:checked'); return e?e.value:'todo'; }
  function anadir(){
    var n=resultados.slice(vistos,vistos+DE_UNA_VEZ); n.forEach(function(r){ lista.appendChild(ficha(r)); });
    vistos+=n.length; mas.hidden=vistos>=resultados.length;
  }
  function pintar(conserva){
    var q=caja.value.trim(), antes=vistos;
    inicio.hidden=!!q;
    if(!paginas) return;
    nada.hidden=mas.hidden=otra.hidden=true; lista.textContent=''; vistos=0; filtros.hidden=!q; resultados=[];
    if(!q){ estado.textContent=''; return; }
    var todos=consultar(q), f=elegida(), sueltas=!todos.length, s=sueltas?parecida(terminos(q)):'';
    if(sueltas) todos=consultar(q,true);
    if(s){ otra.hidden=false; otra.querySelector('button').textContent=s; }
    if(!todos.length){ filtros.hidden=true; nada.hidden=false; estado.textContent='No hay resultados para "'+q+'".'; return; }
    filtros.querySelectorAll('input').forEach(function(i){
      var n=i.value==='todo'?todos.length:todos.filter(function(r){ return r.tipo===i.value; }).length;
      i.parentNode.querySelector('b').textContent=n;
      i.disabled=!n&&!i.checked;
    });
    resultados=f==='todo'?todos:todos.filter(function(r){ return r.tipo===f; });
    var n=resultados.length;
    estado.textContent=!n?'No hay resultados de este tipo para "'+q+'". Elige "Todo".'
      :sueltas?'Ninguna página tiene todas las palabras. '+(n===1?'Esta tiene':'Estas '+n+' tienen')+' al menos la mitad.'
      :n+(n===1?' resultado':' resultados')+' para "'+q+'".';
    do anadir(); while(conserva&&vistos<antes&&vistos<n);
  }
  /* La búsqueda se guarda detrás de #, que el navegador no manda al servidor. Sirve para volver atrás y para compartir el enlace. */
  function deLaDireccion(){ try{ return decodeURIComponent((/^#q=(.*)$/.exec(location.hash)||['',''])[1].replace(/\+/g,' ')); }catch(x){ return ''; } }
  function recordar(){
    var q=caja.value.trim();
    try{ history.replaceState(null,'',q?'#q='+encodeURIComponent(q):location.pathname); }catch(x){}
  }
  function lanzar(){ clearTimeout(espera); recordar(); pintar(); }
  function irAResultados(){ estado.focus({preventScroll:true}); }
  caja.addEventListener('input',function(){ clearTimeout(espera); espera=setTimeout(lanzar,200); });
  form.addEventListener('submit',function(e){ e.preventDefault(); lanzar(); if(caja.value.trim()) irAResultados(); });
  filtros.addEventListener('change',function(){ pintar(); });
  mas.addEventListener('click',function(){ var n=vistos; anadir(); var a=lista.children[n]; if(a) a.querySelector('a').focus(); });
  window.addEventListener('hashchange',function(){ if(/^#q=/.test(location.hash)){ caja.value=deLaDireccion(); pintar(); } });
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-q]'); if(!b) return;
    caja.value=b.dataset.q||b.textContent; lanzar(); irAResultados();
  });
  form.hidden=false; caja.value=deLaDireccion(); inicio.hidden=!!caja.value;
  if(!caja.value&&window.matchMedia('(hover:hover)').matches) caja.focus();
  var listo=cargar();
  /* Para las pruebas automáticas. */
  window.buscadorSabinar={listo:listo, leerPagina:leerPagina, reducir:reducir, consultar:consultar, enlazable:enlazable, destino:destino,
    paginas:function(){ return paginas; }, documentos:function(){ return documentos; }};
})();
