/* E08 · Fichas en órbita · piezas HF.E08.* (todo sale del tiempo t: determinista) */
(function(){
const HF=window.HF=window.HF||{};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,p)=>a+(b-a)*p,p01=(t,a,d)=>cl((t-a)/d);
const eo=p=>1-Math.pow(1-p,3),eio=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const back=p=>{const c=1.9;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
const S='fill="none" stroke="#0B0B0F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const ICONOS={
 hoja:{c:'#E8006F',svg:`<svg viewBox="0 0 24 24" ${S}><rect x="5" y="3" width="14" height="18" rx="2.5"/><path class="l" pathLength="1" d="M9 8h6" stroke="#E8006F"/><path class="l" pathLength="1" d="M9 12h6" stroke="#E8006F"/><path class="l" pathLength="1" d="M9 16h3.5" stroke="#E8006F"/></svg>`},
 agenda:{c:'#FF6A00',svg:`<svg viewBox="0 0 24 24" ${S}><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><g fill="#0B0B0F" stroke="none" opacity=".22"><circle cx="8" cy="13.6" r="1.1"/><circle cx="12" cy="13.6" r="1.1"/><circle cx="16" cy="13.6" r="1.1"/><circle cx="8" cy="17" r="1.1"/><circle cx="12" cy="17" r="1.1"/></g><circle class="d" cx="12" cy="15" r="2" fill="#FF6A00" stroke="none"/></svg>`},
 catalogo:{c:'#FFD600',svg:`<svg viewBox="0 0 24 24" ${S}><rect class="k" x="4" y="4" width="7" height="7" rx="2"/><rect class="k" x="13" y="4" width="7" height="7" rx="2"/><rect class="k" x="13" y="13" width="7" height="7" rx="2"/><rect class="k" x="4" y="13" width="7" height="7" rx="2"/></svg>`},
 capas:{c:'#E8006F',svg:`<svg viewBox="0 0 24 24" ${S}><path class="y" d="M3 17l9 5 9-5"/><path class="y" d="M3 12.5l9 5 9-5"/><path class="y" d="M12 3l9 5-9 5-9-5z" fill="#E8006F" stroke="#E8006F"/></svg>`}
};
/* ficha({n, icono, oculta}) → pieza con micro-animación, brillo y volteo */
function ficha(padre,o,i){
 const ic=ICONOS[o.icono],el=document.createElement('div');el.className='ficha8';
 el.innerHTML=`<div class="in"><div class="halo" style="background:${ic.c}"></div>${ic.svg}${o.oculta?'<div class="q">?</div>':''}<div class="br"></div></div><b>${o.n}</b>`;
 padre.appendChild(el);
 const svg=el.querySelector('svg'),q=el.querySelector('.q'),br=el.querySelector('.br'),halo=el.querySelector('.halo');
 const L=[...svg.querySelectorAll('.l')],D=svg.querySelector('.d'),K=[...svg.querySelectorAll('.k')],Y=[...svg.querySelectorAll('.y')];
 L.forEach(l=>l.setAttribute('stroke-dasharray','1'));
 return {el,i,
  /* micro-animación propia de cada icono + brillo que barre cada 2,6 s */
  vive(t){const u=t+i*.37;
   L.forEach((l,j)=>{const c=(u%2.4)/2.4;l.setAttribute('stroke-dashoffset',1-eo(cl((c-.08-j*.16)/.16))*(c<.9?1:1-(c-.9)/.1))});
   if(D){const P=[[8,13.6],[12,13.6],[16,13.6],[12,17]],s=u/.55,a=P[Math.floor(s)%4],b=P[(Math.floor(s)+1)%4],p=eio(cl((s%1-.55)/.45));D.setAttribute('cx',lerp(a[0],b[0],p));D.setAttribute('cy',lerp(a[1],b[1],p)-Math.sin(Math.PI*p)*1.6);D.setAttribute('r',1.9+.5*Math.sin(Math.PI*p))}
   K.forEach((k,j)=>{const on=Math.floor(u/.42)%4==j;k.setAttribute('fill',on?'#FFD600':'none');k.setAttribute('transform',on?`translate(${k.x.baseVal.value+3.5} ${k.y.baseVal.value+3.5}) scale(1.12) translate(${-k.x.baseVal.value-3.5} ${-k.y.baseVal.value-3.5})`:'')});
   Y.forEach((y,j)=>y.setAttribute('transform',`translate(0 ${Math.sin(u*3.2+j*.9)*(j==2?-1.3:.9)})`));
   const b=((u+.6)%2.6)/.7;br.style.left=(b<1?lerp(-70,130,eio(b)):-70)+'%';halo.style.transform=`scale(${1+.12*Math.sin(u*2.4)})`},
  /* pone(x,y,escala,opacidad,{rot,sx,foco,revela}) */
  pone(x,y,s,op,e={}){el.style.opacity=op;el.style.transform=`translate(${x}px,${y}px) rotate(${e.rot||0}deg) scale(${s*(e.sx==null?1:e.sx)},${s})`;el.style.filter=e.foco?`blur(${e.foco}px)`:'';
   if(q){q.style.opacity=e.revela?0:1;svg.style.opacity=e.revela?1:0}}};
}
/* cuadros clave [t,x,y,escala,opacidad] con curva suave entre cada par */
function clave(k,t){if(t<=k[0][0])return k[0];for(let j=1;j<k.length;j++)if(t<k[j][0]){const a=k[j-1],b=k[j],p=eio(cl((t-a[0])/(b[0]-a[0])));return [t,lerp(a[1],b[1],p),lerp(a[2],b[2],p),lerp(a[3],b[3],p),lerp(a[4],b[4],p)]}return k[k.length-1]}
/* fondo: barrido del color nuevo sobre el anterior + golpe de zoom. escenas=[[t,'negro|hueso|fuego',dir 0-3],…] */
function fondo(bA,bB,escena,escenas,t){let si=0;for(let i=0;i<escenas.length;i++)if(t>=escenas[i][0])si=i;const pw=eio(p01(t,escenas[si][0],.44)),r=100-pw*100;
 bA.className='bg '+escenas[Math.max(0,si-1)][1];bB.className='bg '+escenas[si][1];
 bB.style.clipPath=si?[`inset(0 ${r}% 0 0)`,`inset(${r}% 0 0 0)`,`inset(0 0 0 ${r}%)`,`inset(0 0 ${r}% 0)`][escenas[si][2]]:'none';
 escena.style.transform=`scale(${1+(si?Math.sin(Math.PI*p01(t,escenas[si][0],.46))*.028:0)})`;return {i:si,p:pw,color:escenas[si][1]}}
function ver(el,o,tr,bl){el.style.opacity=o;el.style.transform=tr||'';el.style.filter=bl?`blur(${bl}px)`:''}
/* grupo visible entre a y b; sale acercándose y desenfocado (zoom con destino) */
function grupo(g,a,b,t){const o=t<a?0:t>b-.16?cl((b-t)/.16):1;g.style.display=(t>=a-.01&&t<b)?'block':'none';g.style.opacity=o;g.style.transform=`scale(${(1+.016*Math.max(0,t-a))*(1+.09*(1-o))})`;g.style.filter=o<1?`blur(${(1-o)*14}px)`:''}
/* número gigante: nace con rebote, suelta un aro que crece y se va, luego sube y se achica */
function numero(n,aro,t,a,cy,sube,fin){const p=p01(t,a,.26),up=eio(p01(t,a+.45,.36));
 ver(n,p,`translateY(${-up*sube}px) scale(${lerp(lerp(.3,1.15,back(p)),fin,up)})`,(1-p)*18);
 const ar=eo(p01(t,a+.03,.7)),d=lerp(240,1400,ar);Object.assign(aro.style,{left:540-d/2+'px',top:cy-d/2+'px',width:d+'px',height:d+'px',opacity:p*(1-ar)})}
/* letras que suben una a una desde desenfocado */
function letras(el,txt,t,a,paso=.03){el.innerHTML=[...txt].map((c,i)=>{const q=p01(t,a+i*paso,.2);return `<span style="display:inline-block;opacity:${q};transform:translateY(${(1-eo(q))*60}px);filter:blur(${(1-q)*8}px)">${c==' '?'&nbsp;':c}</span>`}).join('')}
/* etiqueta de 2–3 palabras que cambia en el segundo indicado */
function etiqueta(el,t,a,txtA,b,txtB){const s=t<b;el.innerHTML=s?txtA:txtB;const p=p01(t,s?a:b,.18);ver(el,p,`translateY(${(1-eo(p))*24}px)`)}
/* puntos que se dibujan de la ficha al centro, con cabeza gruesa */
function puntos(svg,lineas,t,a){let h='';lineas.forEach((l,i)=>{const lp=p01(t,a+i*.07,.36);for(let n=0;n<=9;n++)if(n/9<=lp){const cab=Math.abs(n/9-lp)<.12||n==9;h+=`<circle cx="${lerp(l[0],l[2],n/9)}" cy="${lerp(l[1],l[3],n/9)}" r="${cab?9:4.5}" fill="#E8006F"/>`}});svg.innerHTML=h}
/* engancha pinta(t) a la línea de tiempo pausada de Hyperframes (igual que E06/E07) */
function motor(tl,total,pinta){const st={p:0},f=()=>pinta(st.p*total);tl.to(st,{p:1,duration:total,ease:'none',onUpdate:f,onComplete:f,onReverseComplete:f},0);f()}
HF.E08={cl,lerp,p01,eo,eio,back,ICONOS,ficha,clave,fondo,ver,grupo,numero,letras,etiqueta,puntos,motor};
})();
