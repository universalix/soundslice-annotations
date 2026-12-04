/* Annotations sur une partition Soundslice — v3
   Les annotations sont accrochées à la musique (mesure, notes, portée) et suivent
   tous les changements de mise en page : zoom, largeur, « Adapté à l'écran »,
   sauts de portée. La mise en page est relevée en touchant chaque mesure
   (Soundslice encadre la mesure touchée et place la tête de lecture sur sa
   première note) et en lisant les lignes de portée dans l'image. */
(function(){
'use strict';
if(window.__ssAnn3){ window.__ssAnn3.toggle(); return; }
var sc=document.querySelector('.scrollland'), cv=document.querySelector('canvas.notecanvas'),
    ml=document.querySelector('.mouseland'), bbg=document.querySelector('.barbg'), ph=document.querySelector('.playhead');
if(!sc||!cv||!ml||!bbg){ alert('Ouvrez une partition Soundslice (avec la notation affichée), puis relancez le favori.'); return; }
var NS='http://www.w3.org/2000/svg', PATH=location.pathname, KEY='ssAnn3:'+PATH, MKEY='ssAnn3Maps:'+PATH;
var COLORS=[['Graphite','#2b2b2b'],['Rouge','#d7263d'],['Bleu','#1f5fd6'],['Vert','#138a4a'],['Jaune','#ffd400']];
var SIZES={pen:[0.14,0.24,0.4], hl:[1.1,1.7,2.6], text:[1.6,2.2,3.0], stamp:[2.0,2.8,3.8]};
var STAMPS=[['mf','dyn'],['p','dyn'],['mp','dyn'],['f','dyn'],['pp','dyn'],['ff','dyn'],['cresc.','dyn'],['dim.','dyn'],
 ['✓','g'],['’','g'],['lunettes','svg'],['↑','g'],['↓','g'],['♯','g'],['♭','g'],['♮','g'],['○','g'],['1','g']];
var LAB={pg:'page (titre)',near:'note proche',head:'tête de note',note:'note (tête + hampe)',grp:'groupe de notes',meas:'mesure',span:'de note à note',pts:'suit la portée'};
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function uid(){ return 'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function r3(v){ return Math.round(v*1000)/1000; }
var tick=function(){ return new Promise(function(r){ setTimeout(r,0); }); };
var raf=function(){ return new Promise(function(r){ requestAnimationFrame(function(){ r(); }); }); };

/* ---------------- données ---------------- */
function newStore(){ return {v:3, layers:[{id:'l1',name:'Mes annotations',visible:true},{id:'l2',name:'Professeur',visible:true}], active:'l1', items:[], savedAt:0}; }
var store=newStore();
try{ var raw=localStorage.getItem(KEY); if(raw) store=JSON.parse(raw); }catch(e){}
if(!store.layers||!store.layers.length) store=newStore();
// reprise des annotations de la version précédente du favori
try{ var old=JSON.parse(localStorage.getItem('ssAnn:'+PATH)||'null');
 if(old&&old.items&&old.items.length&&!store.migrated){ old.items.forEach(function(it){ var n=migrate(it); if(n) store.items.push(n); }); store.migrated=1; save(); } }catch(e){}
function migrate(it){ var b={id:it.id||uid(), t:it.t||Date.now(), layer:'l1', type:'stroke', c:it.c||'#d7263d', w:it.w||0.24};
 if(it.pg){ b.an={k:'pg',P:it.pg}; return b; }
 if(it.at&&it.off){ if(it.aL&&it.aR&&it.ex!=null) b.an={k:'grp',at:it.at,aL:it.aL,aR:it.aR,ex:it.ex,off:it.off}; else b.an={k:'pt',kind:'near',at:it.at,off:it.off}; return b; }
 if(it.pts){ b.an={k:'pts',P:it.pts}; return b; }
 return null; }
var saveT=null;
function save(){ store.savedAt=Date.now(); try{ localStorage.setItem(KEY,JSON.stringify(store)); }catch(e){ toast('Enregistrement impossible : stockage du navigateur plein.'); } }
var mcache={}; try{ mcache=JSON.parse(localStorage.getItem(MKEY)||'{}')||{}; }catch(e){}
function saveMaps(){ var ks=Object.keys(mcache).sort(function(a,b){ return mcache[b].t-mcache[a].t; }); ks.slice(40).forEach(function(k){ delete mcache[k]; });
 try{ localStorage.setItem(MKEY,JSON.stringify(mcache)); }catch(e){} }

/* ---------------- géométrie de la page ---------------- */
function hsH(){ var h=sc.querySelector('.heightspacer'); return h?h.offsetHeight:sc.scrollHeight; }
function sig(){ return sc.clientWidth+'x'+hsH()+'x'+sc.scrollWidth; }
function cvr(){ return cv.getBoundingClientRect(); }
// Quand une barre de défilement apparaît, Soundslice ne fait pas défiler sa partition d'autant que la page :
// son propre défilement est proportionnel (KV, KH), mesuré à chaque relevé.
var KV=1, KH=1;
function iST(){ return sc.scrollTop*KV; } function iSL(){ return sc.scrollLeft*KH; }
function toN(X,Y){ var r=cvr(); return [X-r.left+iSL(), Y-r.top+iST()]; }   // écran → partition
function toS(x,y){ var r=cvr(); return [r.left+x-iSL(), r.top+y-iST()]; }   // partition → écran
function bT(){ var m=bbg.style.transform.match(/translate\(\s*([\d.\-]+)px,\s*([\d.\-]+)px/); return m?[+m[1],+m[2]]:null; }
function measureK(){
 var mv=sc.scrollHeight-sc.clientHeight, mh=sc.scrollWidth-sc.clientWidth, t0=sc.scrollTop, l0=sc.scrollLeft;
 KV=1; KH=1; if(mv<=0&&mh<=0) return Promise.resolve();
 var wait=function(){ return raf().then(raf).then(raf); };
 var ready=bRect()?Promise.resolve():(function(){ var r=cvr(); tap(r.left+r.width/2,r.top+Math.min(r.height,sc.clientHeight)/2); return wait(); })();
 return ready.then(function(){ sc.scrollTop=0; sc.scrollLeft=0; return wait(); }).then(function(){ var a=bT(); if(!a) return;
  sc.scrollTop=mv>0?mv:0; sc.scrollLeft=mh>0?mh:0; return wait().then(function(){ var b=bT(); if(!b) return;
   if(mv>0){ var kv=(a[1]-b[1])/mv; if(kv>0.2&&kv<=1.01) KV=kv; } if(mh>0){ var kh=(a[0]-b[0])/mh; if(kh>0.2&&kh<=1.01) KH=kh; } }); })
 .then(function(){ sc.scrollTop=t0; sc.scrollLeft=l0; return wait(); }); }

/* ---------------- relevé par touches ---------------- */
function tap(X,Y){ var o={clientX:X,clientY:Y,bubbles:true,cancelable:true,button:0,view:window};
 ml.dispatchEvent(new MouseEvent('mousedown',o)); ml.dispatchEvent(new MouseEvent('mouseup',o)); ml.dispatchEvent(new MouseEvent('click',o)); }
function bRect(){ var r=bbg.getBoundingClientRect(); return r.width>0?[r.left,r.top,r.width,r.height]:null; }
function phX(){ var r=ph&&ph.getBoundingClientRect(); return r&&r.height>0?r.left+r.width/2:null; }
function same(a,b){ return !!(a&&b&&Math.abs(a[0]-b[0])<0.5&&Math.abs(a[1]-b[1])<0.5&&Math.abs(a[2]-b[2])<0.5&&Math.abs(a[3]-b[3])<0.5); }
// touche (x,y) en coordonnées de la partition ; renvoie la mesure encadrée par Soundslice et la position de sa première note
var LAT=[]; // délais de réponse de Soundslice (ms), pour savoir combien attendre avant de conclure « rien »
function latLimit(){ if(LAT.length<3) return 45; var v=LAT.slice().sort(function(a,b){ return a-b; }); return Math.max(18,Math.min(150,v[Math.floor(v.length*0.9)]*2.5)); }
function probe(x,y,noN,again){
 var p=toS(x,y), r0=bRect(), p0=phX(), t0=performance.now(), lim=latLimit();
 tap(p[0],p[1]);
 return (function wait(n,retried){ return tick().then(function(){
  var r=bRect(), q=phX(), dt=performance.now()-t0;
  if(r&&!same(r,r0)){ if(noN||q!==p0||n>6){ if(!retried){ LAT.push(dt); if(LAT.length>40) LAT.shift(); } return [r,noN?null:q]; } return n<12?wait(n+1,retried):[r,q]; }
  if(r&&q!=null&&p0!=null&&Math.abs(q-p0)>0.5&&n>1) return [r,q]; // même mesure, autre endroit : la tête de lecture a bougé
  if(dt<lim) return wait(n+1,retried);
  if(!retried){ tap(p[0],p[1]); t0=performance.now(); return wait(0,true); }
  // rien n'a bougé : c'est peut-être que la mesure touchée était déjà la mesure encadrée
  if(r){ var c=toN(r[0],r[1]); if(x>=c[0]-1&&x<=c[0]+r[2]+1&&y>=c[1]-1&&y<=c[1]+r[3]+1) return [r,null]; }
  return null; }); })(0,false).then(function(res){
  // rien n'a changé : le point n'est pas dans une mesure, ou c'est la même mesure qu'avant
  if(!res||!res[0]) return null; var r=res[0];
  var a=toN(r[0],r[1]), L=a[0], T=a[1], R=L+r[2], B=T+r[3], N=res[1]!=null?toN(res[1],0)[0]:null;
  if(N!=null&&!(N>=L-1&&N<R-1)) N=null;
  lastN=[L,T];
  // le cadre doit contenir le point touché ; sinon la touche a été mal prise (défilement pas encore
  // pris en compte par Soundslice) ou c'est un cadre resté d'une touche précédente : on réessaie une fois
  if(x<L-3||x>R+3) return null;
  if(y<T-4||y>B+4){ if(again) return null; return raf().then(raf).then(raf).then(function(){ return probe(x,y,noN,true); }); }
  return {L:L,R:R,T:T,B:B,N:N==null?L:N,hasN:N!=null,tx:x}; }); }
function view(y,h,x){ h=h||0; var t=iST(), CH=sc.clientHeight, l=iSL(), CW=sc.clientWidth, moved=false;
 if(!(y>=t+12&&y+h<=t+CH-12)){ sc.scrollTop=Math.max(0,Math.min(sc.scrollHeight-CH,(y-Math.max(20,(CH-h)/2))/KV)); moved=true; }
 if(x!=null&&!(x>=l+12&&x<=l+CW-12)){ sc.scrollLeft=Math.max(0,Math.min(sc.scrollWidth-CW,(x-CW/2)/KH)); moved=true; }
 if(!moved) return Promise.resolve(false);
 // Soundslice ne prend le nouveau défilement en compte qu'un peu plus tard : on attend que son cadre de
 // mesure soit replacé là où il doit être (même position dans la partition qu'avant le défilement)
 var want=lastN;
 return (function settle(n){ return raf().then(function(){ var r=bRect();
  if(want&&r){ var a=toN(r[0],r[1]); if(Math.abs(a[0]-want[0])<1&&Math.abs(a[1]-want[1])<1) return n>0?true:settle(n+1); }
  else if(n>=3) return true;
  if(n>30) return true; return settle(n+1); }); })(0); }
var lastN=null; // position (partition) du dernier cadre de mesure relevé

/* ---------------- lecture des portées dans l'image ---------------- */
// cherche, entre y0 et y1 (partition), des groupes de 5 lignes horizontales longues régulièrement espacées
function stavesIn(y0,y1,x0,x1){
 var k=cv.width/cv.offsetWidth, r=cvr(), st=iST(), sl=iSL();
 var Y0=Math.max(0,Math.floor((y0-st)*k)), Y1=Math.min(cv.height-1,Math.ceil((y1-st)*k));
 var X0=Math.max(0,Math.floor((x0-sl)*k)), X1=Math.min(cv.width-1,Math.ceil((x1-sl)*k));
 if(Y1<=Y0||X1<=X0) return [];
 var W=X1-X0+1, H=Y1-Y0+1, d;
 try{ d=cv.getContext('2d').getImageData(X0,Y0,W,H).data; }catch(e){ return []; }
 var rows=[];
 for(var y=0;y<H;y++){ var best=0,run=0,o=y*W*4;
  for(var x=0;x<W;x++){ var j=o+x*4; if(d[j+3]>60&&d[j]+d[j+1]+d[j+2]<620){ run++; if(run>best) best=run; } else run=0; }
  rows.push(best); }
 var need=W*0.5, lines=[];
 for(var y2=0;y2<H;y2++){ if(rows[y2]>=need){ var l=lines[lines.length-1]; if(l&&y2-l.b<=1) l.b=y2; else lines.push({a:y2,b:y2}); } }
 lines.forEach(function(l){ l.y=(l.a+l.b)/2; });
 var out=[], used={};
 // cinq lignes régulièrement espacées : on part des lignes extrêmes et on vérifie les trois du milieu
 // (aux petites tailles, l'arrondi au pixel décale les lignes d'un pixel : tolérance proportionnelle)
 for(var i=0;i<lines.length;i++){ if(used[i]) continue;
  for(var l=i+4;l<lines.length;l++){ var D=lines[l].y-lines[i].y; if(D<6) continue; if(D>240*k) break;
   var gp=D/4, tol=Math.max(1.05,gp*0.2), pick=[i];
   for(var kk=1;kk<=3;kk++){ var want=lines[i].y+kk*gp, hit=-1;
    for(var q=pick[pick.length-1]+1;q<l;q++){ if(lines[q].y>want+tol) break; if(Math.abs(lines[q].y-want)<=tol){ hit=q; break; } }
    if(hit<0) break; pick.push(hit); }
   if(pick.length===4){ pick.push(l); pick.forEach(function(q){ used[q]=1; });
    var top=lines[i].y, bot=lines[l].y;
    out.push({top:(top+Y0)/k+st, bot:(bot+Y0)/k+st, sp:(bot-top)/4/k}); break; } } }
 return out; }

/* ---------------- relevé complet d'une mise en page ---------------- */
var scanning=false, MAP=null, maps={}, lastGood=null, TRACE=[], ERR=[];
function scan(){
 if(scanning) return Promise.resolve(MAP); scanning=true; busy(true); var r00=bRect(); lastN=r00?toN(r00[0],r00[1]):null;
 var t0=Date.now(), s0=sig(), keepT=sc.scrollTop, keepL=sc.scrollLeft, phr=ph&&ph.getBoundingClientRect(),
     back=phr&&phr.height>0?toN(phr.left+phr.width/2,phr.top+phr.height/2):null, taps=0;
 var TH=hsH(), W=sc.scrollWidth, systems=[], ms=[], xStart=W*0.1, minL=null;
 function pr(x,y,noN){ if(Date.now()-t0>30000) return Promise.reject(new Error('relevé trop long')); taps++; var tq=performance.now(), tv; return view(y,0,x).then(function(){ tv=performance.now(); return probe(x,y,noN); }).then(function(m){ TRACE.push([Math.round(x),Math.round(y),Math.round(iST()),Math.round(tv-tq),Math.round(performance.now()-tv),m&&[Math.round(m.L),Math.round(m.R),Math.round(m.T),Math.round(m.B)]]); if(TRACE.length>400) TRACE.shift(); return m; }); }
 function known(m){ return systems.filter(function(Y){ return Math.abs(Y.T-m.T)<3; })[0]; }
 function walk(Y,first){ // une ligne : on touche le début de chaque mesure, de gauche à droite
  var row=[first]; Y.ms=row;
  return (function next(){ var lm=row[row.length-1]; if(lm.R>=W-3||(maxR!=null&&maxRn>=2&&lm.R>=maxR-1.5)||taps>4000||sig()!==s0) return Promise.resolve();
   var mid=(Y.T+Y.B)/2;
   var noN=nN>=6; // la première note de quelques mesures suffit pour l'espace avant la musique
   return pr(lm.R+4,mid,noN).then(function(m){
    // juste après la barre, Soundslice peut encore désigner la mesure de gauche : on essaie un peu plus loin
    if(m&&Math.abs(m.L-lm.L)<1&&lm.R+12<W-2) return pr(lm.R+12,mid,noN);
    if(!m&&lm.R+12<W-2) return pr(lm.R+12,mid,noN);
    return m; }).then(function(m){
    if(!m||Math.abs(m.T-Y.T)>3||m.L<lm.R-2) return; // fin de la ligne
    if(m.hasN) nN++; row.push(m); return next(); }); })(); }
 function staves(Y){ return view(Y.T,Y.B-Y.T,(Y.ms[0].L+Y.ms[Y.ms.length-1].R)/2).then(function(){ var L=Y.ms[0].L, R=Y.ms[Y.ms.length-1].R;
  Y.staves=stavesIn(Y.T-4,Y.B+4,L+(R-L)*0.02,R-(R-L)*0.02).filter(function(S){ return S.top>=Y.T-3&&S.bot<=Y.B+3; }); }); }
 var y=2, maxR=null, maxRn=0, hMin=null, nN=0;
 // la prochaine portée sous y, lue dans l'image (pour ne pas tâtonner dans les blancs entre les lignes)
 function nextStaff(y){ var CH=sc.clientHeight; return view(y,Math.min(CH*0.8,TH-y)).then(function(){
  var L=minL!=null?minL:0, R=maxR!=null?maxR:W, S=stavesIn(y,Math.min(TH,iST()+CH),L+(R-L)*0.05,R-(R-L)*0.05).filter(function(S){ return S.top>y; });
  return S.length?(S[0].top+S[0].bot)/2:null; }); }
 return measureK().then(function(){ var r00=bRect(); lastN=r00?toN(r00[0],r00[1]):null; return nextStaff(0); }).then(function(c){ if(c!=null&&c>2) y=c; }).then(function down(){
  if(y>=TH-1||taps>4000||sig()!==s0) return Promise.resolve();
  // on touche à gauche de la portée (si on la connaît), sinon à plusieurs endroits de la largeur
  // les lignes commencent toutes au même endroit : une seule touche suffit dès qu'on le connaît
  var xs=minL!=null?[minL+20]:[W*0.5,W*0.2];
  return (function tryX(i){ return pr(xs[i],y).then(function(m){ return m||i>=xs.length-1?m:tryX(i+1); }); })(0).then(function(m){
   if(!m){ y+=hMin?Math.max(6,hMin*0.4):12; return down(); }
   var Y=known(m);
   if(Y||m.B<y-1){ y=Math.max(y+8,(Y?Y.B:m.B)+2); return down(); }
   // nouvelle ligne : on part de sa première mesure
   Y={T:m.T,B:m.B}; systems.push(Y);
   // la première mesure de la ligne : on remonte vers la gauche, mesure par mesure
   var mid=(m.T+m.B)/2;
   var left=function(f){ if(f.L<=(minL!=null?minL+2:6)) return Promise.resolve(f);
    var ok=function(q){ return q&&Math.abs(q.T-Y.T)<=3&&q.L<f.L-1&&q.R<=f.L+2; };
    // juste avant une barre de mesure, Soundslice ne réagit pas : on touche un peu plus à gauche
    return pr(f.L-20,mid).then(function(q){ return ok(q)?q:(f.L-45>2?pr(f.L-45,mid):null); }).then(function(q){ return ok(q)?left(q):f; }); };
   var first=(minL!=null&&m.L>minL+2)?pr(minL+3,mid).then(function(q){ return left(q&&Math.abs(q.T-Y.T)<=3&&q.L<m.L?q:m); }):left(m);
   return first.then(function(f){ if(!f||Math.abs(f.T-Y.T)>3) f=m; minL=minL==null?f.L:Math.min(minL,f.L); xStart=Math.max(2,minL+3);
    // la première note de la mesure : il faut l'avoir touchée tout au début (sinon on y retouche)
    // si la tête de lecture est allée à droite du point touché, c'est qu'elle s'est placée sur la première note
    return (f.hasN&&f.tx!=null&&(f.N>f.tx+1||f.tx<=f.L+6)?Promise.resolve(f):pr(f.L+Math.min(12,(f.R-f.L)*0.04+3),(Y.T+Y.B)/2)).then(function(f2){ return walk(Y,(f2&&Math.abs(f2.T-Y.T)<=3&&Math.abs(f2.L-f.L)<2)?f2:f); })
     .then(function(){ var R=Y.ms[Y.ms.length-1].R; if(maxR!=null&&Math.abs(R-maxR)<1.5) maxRn++; else if(maxR==null||R>maxR+1.5){ maxR=R; maxRn=1; } hMin=hMin==null?Y.B-Y.T:Math.min(hMin,Y.B-Y.T); return staves(Y); })
     .then(function(){ y=Y.B+2; return nextStaff(y).then(function(c){ if(c!=null) y=c; return down(); }); }); }); });
 }).then(function gaps(){
  // contrôle : un grand blanc entre deux lignes relevées peut cacher une ligne dont la portée n'a pas été vue dans l'image
  if(!hMin||sig()!==s0) return;
  var sorted=systems.slice().sort(function(a,b){ return a.T-b.T; }), todo=[];
  if(sorted.length&&sorted[0].T>hMin*0.6&&!systems.topDone){ systems.topDone=1; todo.push([2,sorted[0].T-2]); }
  for(var i=1;i<sorted.length;i++){ if(sorted[i].T-sorted[i-1].B>hMin*0.6&&!sorted[i-1].gapDone){ sorted[i-1].gapDone=1; todo.push([sorted[i-1].B+2,sorted[i].T-2]); } }
  if(!todo.length) return;
  return todo.reduce(function(pm,g){ return pm.then(function(){ var yy=g[0];
   return (function stepG(){ if(yy>=g[1]) return; return pr(minL+20,yy).then(function(m){ return m||pr(W*0.5,yy); }).then(function(m){
    if(m&&!known(m)&&m.T>=g[0]-2&&m.T<=g[1]){ /* les zones des lignes voisines peuvent se chevaucher un peu */ var Y={T:m.T,B:m.B}; systems.push(Y);
     return pr(m.L+Math.min(12,(m.R-m.L)*0.04+3),(m.T+m.B)/2).then(function(f2){ return walk(Y,f2&&Math.abs(f2.T-Y.T)<=3?f2:m); }).then(function(){ return staves(Y); }).then(function(){ yy=Y.B+2; return stepG(); }); }
    yy+=Math.max(6,hMin*0.4); return stepG(); }); })(); }); },Promise.resolve()).then(gaps);
 }).catch(function(e){ ERR.push(String(e&&e.stack||e).slice(0,400)); }).then(function(){
  var ok=sig()===s0&&systems.length>0;
  var restore=function(){ sc.scrollTop=keepT; sc.scrollLeft=keepL; };
  var after=back?view(back[1]).then(function(){ var p=toS(back[0],back[1]); tap(p[0],p[1]); }).then(tick):Promise.resolve();
  return after.then(function(){ restore(); scanning=false; busy(false);
   if(!ok){ return sig()!==s0?scan():MAP; }
   var M=build(systems); M.sig=s0; M.KV=KV; M.KH=KH; M.stats={ms:M.ms.length,taps:taps,t:Date.now()-t0};
   maps[s0]=M; mcache[s0]=pack(M); saveMaps(); if(!store.mcount||M.ms.length>store.mcount){ store.mcount=M.ms.length; save(); }
   lastGood=M; return M; }); });
}
function build(systems){
 systems.sort(function(a,b){ return a.T-b.T; });
 var ms=[];
 systems.forEach(function(Y,i){ Y.i=i; Y.ms.forEach(function(m){ m.y=i; ms.push(m); }); });
 // portées non lues dans l'image : on reprend l'interligne et la position lus sur les autres lignes de CETTE mise en page
 var refs=systems.filter(function(Y){ return Y.staves&&Y.staves.length; }), GR=null;
 if(refs.length){ var a=refs.map(function(Y){ return (Y.staves[0].top-Y.T)/(Y.B-Y.T); }).sort(function(p,q){ return p-q; }), b=refs.map(function(Y){ return Y.staves[0].sp; }).sort(function(p,q){ return p-q; });
  GR={off:a[a.length>>1], sp:b[b.length>>1]}; }
 systems.forEach(function(Y){
  if(!Y.staves||!Y.staves.length){ var sp=GR?GR.sp:(Y.B-Y.T)/11, top=GR?Y.T+(Y.B-Y.T)*GR.off:(Y.T+Y.B)/2-2*sp; Y.staves=[{top:top,bot:top+4*sp,sp:sp,est:1}]; }
  Y.staves.sort(function(a,b){ return a.top-b.top; });
  Y.top=Y.staves[0].top; Y.bot=Y.staves[Y.staves.length-1].bot; Y.sp=Y.staves[0].sp; });
 // départ de la musique de chaque mesure : là où commencerait la mesure si elle était en milieu de ligne
 var mids=[]; systems.forEach(function(Y){ Y.ms.slice(1).forEach(function(m){ if(m.hasN) mids.push((m.N-m.L)/Y.sp); }); });
 mids.sort(function(a,b){ return a-b; }); var lead=mids.length?mids[mids.length>>1]:1.5;
 systems.forEach(function(Y){ Y.ms.forEach(function(m,j){ m.O=j?m.L:Math.max(m.L,m.N-lead*Y.sp); }); });
 return {systems:systems.map(function(Y){ return {T:Y.T,B:Y.B,i:Y.i,top:Y.top,bot:Y.bot,sp:Y.sp,staves:Y.staves}; }), ms:ms.map(function(m){ return {y:m.y,L:m.L,R:m.R,N:m.N,O:m.O}; }), lead:lead}; }
function r1(v){ return Math.round(v*10)/10; }
function pack(M){ return {t:Date.now(), lead:M.lead, KV:M.KV, KH:M.KH, systems:M.systems.map(function(Y){ return [r1(Y.T),r1(Y.B),Y.staves.map(function(S){ return [r1(S.top),r1(S.sp*100)/100,S.est?1:0]; })]; }),
 ms:M.ms.map(function(m){ return [m.y,r1(m.L),r1(m.R),r1(m.N),r1(m.O)]; })}; }
function unpack(P,s){ var systems=P.systems.map(function(a,i){ var st=a[2].map(function(q){ return {top:q[0],bot:q[0]+4*q[1],sp:q[1],est:q[2]}; });
  return {T:a[0],B:a[1],i:i,staves:st,top:st[0].top,bot:st[st.length-1].bot,sp:st[0].sp}; });
 return {sig:s,lead:P.lead,KV:P.KV||1,KH:P.KH||1,systems:systems,ms:P.ms.map(function(a){ return {y:a[0],L:a[1],R:a[2],N:a[3],O:a[4]}; }),cached:true}; }
// vérifie en deux touches qu'une mise en page mémorisée est toujours la bonne
function verify(M){
 KV=M.KV||1; KH=M.KH||1;
 // une mise en page mémorisée qui n'a pas toutes les mesures connues est relevée à nouveau
 if(store.mcount&&M.ms.length<store.mcount) return Promise.resolve(false);
 var cand=[M.ms[0], M.ms[Math.floor(M.ms.length*0.6)]].filter(Boolean), keepT=sc.scrollTop, phr=ph&&ph.getBoundingClientRect(),
     back=phr&&phr.height>0?toN(phr.left+phr.width/2,phr.top+phr.height/2):null, good=true;
 scanning=true; var r00=bRect(); lastN=r00?toN(r00[0],r00[1]):null;
 return cand.reduce(function(p,m){ return p.then(function(){ if(!good) return; var Y=M.systems[m.y];
  return view((Y.T+Y.B)/2).then(function(){ return probe(m.L+3,(Y.T+Y.B)/2); }).then(function(r){
   if(!r||Math.abs(r.L-m.L)>1.5||Math.abs(r.R-m.R)>1.5||Math.abs(r.T-Y.T)>1.5) good=false; }); }); },Promise.resolve())
 .then(function(){ return back?view(back[1]).then(function(){ var p=toS(back[0],back[1]); tap(p[0],p[1]); }):null; })
 .then(function(){ sc.scrollTop=keepT; scanning=false; return good; }); }

/* ---------------- accrochage ---------------- */
function sysAt(y){ if(!MAP) return null; var best=null, bd=1e9;
 MAP.systems.forEach(function(Y){ var dd=y<Y.T?Y.T-y:(y>Y.B?y-Y.B:0); if(dd<bd||(dd===bd&&best&&Math.abs(y-(Y.top+Y.bot)/2)<Math.abs(y-(best.top+best.bot)/2))){ bd=dd; best=Y; } }); return best; }
function inStaff(y){ return MAP.systems.filter(function(Y){ return y>=Y.top-Y.sp*0.6&&y<=Y.bot+Y.sp*0.6; })[0]||null; }
function measAt(x,Y){ var list=MAP.ms.filter(function(m){ return m.y===Y.i; }), m=list[0]; list.forEach(function(q){ if(x>=q.L) m=q; }); return m; }
function anchor(x,y,Y){ Y=Y||sysAt(y); if(!Y) return null;
 var S=Y.staves.reduce(function(b,s){ return Math.abs((s.top+s.bot)/2-y)<Math.abs((b.top+b.bot)/2-y)?s:b; }), si=Y.staves.indexOf(S);
 var m=measAt(x,Y), gi=MAP.ms.indexOf(m), o=m.O!=null?m.O:m.N;
 return [gi,si,r3((x-o)/(m.R-o)),r3((y-S.top)/S.sp)]; }
// ancre → [x, y, interligne, ligne]
function resolve(a){ var m=MAP&&a&&MAP.ms[a[0]]; if(!m) return null; var Y=MAP.systems[m.y], S=Y.staves[Math.min(a[1],Y.staves.length-1)], o=m.O!=null?m.O:m.N;
 return [o+a[2]*(m.R-o), S.top+a[3]*S.sp, S.sp, m.y]; }
function firstSys(){ return MAP&&MAP.systems[0]; }
function centerX(){ var F=firstSys(); if(!F) return cv.offsetWidth/2; var l=MAP.ms.filter(function(m){ return m.y===F.i; }); return (l[0].L+l[l.length-1].R)/2; }
function pgXY(q){ var F=firstSys(); return [centerX()+q[0]*F.sp, F.top+q[1]*F.sp, F.sp]; }

// choix de l'accroche selon ce que le tracé entoure
function classify(P,item){
 var Y=sysAt(P[0][1]); if(!Y) return false; var sp=Y.sp, F=firstSys();
 var xs=P.map(function(p){ return p[0]; }), ys=P.map(function(p){ return p[1]; });
 var x0=Math.min.apply(null,xs), x1=Math.max.apply(null,xs), y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys), cx=(x0+x1)/2, cy=(y0+y1)/2;
 if(F&&y1<F.top-2.5*F.sp){ item.w=r3(item.w*sp/F.sp); item.an={k:'pg',P:P.map(function(p){ return [r3((p[0]-centerX())/F.sp), r3((p[1]-F.top)/F.sp)]; })}; return true; }
 var W=(x1-x0)/sp, H=(y1-y0)/sp, big=Math.max(W,H), len=0;
 for(var i=1;i<P.length;i++) len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
 var gap=Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])/sp, closed=len/sp>2.1*big&&gap<Math.max(1.5,big*0.35);
 var Yc=sysAt(cy), pts=P.map(function(p){ var Z=inStaff(p[1]); return anchor(p[0],p[1],Z&&Z!==Yc?Z:Yc); });
 var ma=measAt(x0,Yc), mb=measAt(x1,Yc), ia=MAP.ms.indexOf(ma), ib=MAP.ms.indexOf(mb);
 var cov=function(m){ return (Math.min(x1,m.R)-Math.max(x0,m.L))/(m.R-m.L); };
 if(closed||big<=4.5){
  if(cov(ma)>=0.8&&cov(mb)>=0.8&&H<12){ // une ou plusieurs mesures entières
   var S=Yc.staves[0], X0=ma.L, X1=mb.R;
   item.an={k:'meas',m0:ia,m1:ib,off:P.map(function(p){ return [r3((p[0]-X0)/(X1-X0)), r3((p[1]-S.top)/S.sp)]; }),pts:pts}; return true; }
  var at=anchor(cx,cy,Yc);
  if(big<=0.7){ item.an={k:'pt',kind:'near',at:at,off:P.map(function(p){ return [r3((p[0]-cx)/sp), r3((p[1]-cy)/sp)]; })}; return true; }
  if(W<2.3){ item.an={k:'pt',kind:H<1.9?'head':'note',at:at,off:P.map(function(p){ return [r3((p[0]-cx)/sp), r3((p[1]-cy)/sp)]; })}; return true; }
  if(W<=16){ item.an={k:'grp',at:at,aL:anchor(x0,cy,Yc),aR:anchor(x1,cy,Yc),ex:r3(W),off:P.map(function(p){ return [r3((p[0]-x0)/(x1-x0)), r3((p[1]-cy)/sp)]; }),pts:pts}; return true; }
 }
 // trait ouvert d'un point à un autre de la même ligne : ses deux bouts suivent la musique
 var A=P[0], Bp=P[P.length-1], dx=Bp[0]-A[0], dy=Bp[1]-A[1], d2=dx*dx+dy*dy;
 if(!closed&&Math.abs(dx)>=2*sp&&sysAt(A[1])===sysAt(Bp[1])&&sysAt(A[1])===Yc){
  var Ld=Math.sqrt(d2);
  item.an={k:'span',a0:anchor(A[0],A[1],Yc),a1:anchor(Bp[0],Bp[1],Yc),f:P.map(function(p){ var px=p[0]-A[0], py=p[1]-A[1]; return [r3((px*dx+py*dy)/d2), r3((px*-dy+py*dx)/Ld/sp)]; }),pts:pts}; return true; }
 item.an={k:'pts',P:pts}; return true; }

// points du tracé dans la mise en page actuelle (null si impossible) ; [P, interligne, segments]
function placeStroke(an){
 var R, sp;
 if(an.k==='pg'){ if(!firstSys()) return null; var F=firstSys(); return {segs:[an.P.map(function(q){ return [centerX()+q[0]*F.sp, F.top+q[1]*F.sp]; })], sp:F.sp}; }
 if(an.k==='pt'){ var c=resolve(an.at); if(!c) return null; return {segs:[an.off.map(function(o){ return [c[0]+o[0]*c[2], c[1]+o[1]*c[2]]; })], sp:c[2], kind:an.kind, box:[c[0],c[1]]}; }
 if(an.k==='grp'){ var c2=resolve(an.at), l=resolve(an.aL), r=resolve(an.aR); if(!c2) return null; var s2=c2[2], xl, xr;
  if(l&&r&&l[3]===c2[3]&&r[3]===c2[3]&&r[0]>l[0]){ xl=l[0]; xr=r[0]; } else { xl=c2[0]-an.ex*s2/2; xr=c2[0]+an.ex*s2/2; }
  if(xr-xl<0.8*an.ex*s2){ var mx=(xl+xr)/2, hw=0.4*an.ex*s2; xl=mx-hw; xr=mx+hw; }
  return {segs:[an.off.map(function(o){ return [xl+o[0]*(xr-xl), c2[1]+o[1]*s2]; })], sp:s2}; }
 if(an.k==='meas'){ var a=MAP.ms[an.m0], b=MAP.ms[an.m1]; if(a&&b&&a.y===b.y){ var Y=MAP.systems[a.y], S=Y.staves[0];
   return {segs:[an.off.map(function(o){ return [a.L+o[0]*(b.R-a.L), S.top+o[1]*S.sp]; })], sp:S.sp}; } return perPoint(an.pts); }
 if(an.k==='span'){ var p0=resolve(an.a0), p1=resolve(an.a1); if(p0&&p1&&p0[3]===p1[3]){ var dx=p1[0]-p0[0], dy=p1[1]-p0[1], L=Math.hypot(dx,dy)||1, s=p0[2];
   return {segs:[an.f.map(function(q){ return [p0[0]+q[0]*dx-q[1]*s*dy/L, p0[1]+q[0]*dy+q[1]*s*dx/L]; })], sp:s}; } return perPoint(an.pts); }
 return perPoint(an.P); }
function perPoint(A){ if(!A) return null; var segs=[], seg=[], last=null, sp=null;
 A.forEach(function(a){ var p=resolve(a); if(!p) return; if(last!==null&&p[3]!==last){ segs.push(seg); seg=[]; } seg.push([p[0],p[1]]); last=p[3]; if(sp===null) sp=p[2]; });
 if(seg.length) segs.push(seg); return segs.length?{segs:segs,sp:sp}:null; }
function placePoint(it){ if(it.pg){ if(!firstSys()) return null; return pgXY(it.pg); } var c=resolve(it.at); return c?[c[0],c[1],c[2]]:null; }

/* ---------------- calque ---------------- */
var box=document.createElement('div');
box.style.cssText='position:absolute;z-index:8;pointer-events:none;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none';
var svg=document.createElementNS(NS,'svg'); svg.setAttribute('style','position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible');
var g=document.createElementNS(NS,'g'); svg.appendChild(g); box.appendChild(svg); cv.parentElement.appendChild(box);
var geo={};
function pathD(P){ if(!P.length) return ''; var f=function(v){ return v.toFixed(1); }, d='M'+f(P[0][0])+' '+f(P[0][1]); if(P.length===1) return d+' l0.01 0';
 for(var i=1;i<P.length-1;i++){ d+=' Q'+f(P[i][0])+' '+f(P[i][1])+' '+f((P[i][0]+P[i+1][0])/2)+' '+f((P[i][1]+P[i+1][1])/2); }
 var l=P[P.length-1]; return d+' L'+f(l[0])+' '+f(l[1]); }
function itemSVG(it){
 if(it.type==='stroke'){ var R=placeStroke(it.an); if(!R) return ''; geo[it.id]={pts:[].concat.apply([],R.segs),segs:R.segs,stroke:1};
  var w=Math.max(0.6,it.w*R.sp), extra=it.hl?' stroke-opacity=".38" style="mix-blend-mode:multiply"':'';
  return R.segs.map(function(P){ return '<path data-id="'+it.id+'" d="'+pathD(P)+'" fill="none" stroke="'+it.c+'" stroke-width="'+w.toFixed(2)+'" stroke-linecap="round" stroke-linejoin="round"'+extra+'/>'; }).join(''); }
 var p=placePoint(it); if(!p) return ''; var fs=it.size*p[2];
 geo[it.id]={pts:[[p[0],p[1]]],r:fs*(it.type==='text'?Math.max(0.6,String(it.text).length*0.3):0.6)};
 if(it.type==='text') return '<text data-id="'+it.id+'" x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" font-size="'+fs.toFixed(1)+'" fill="'+it.c+'" font-family="system-ui,-apple-system,sans-serif" font-weight="700">'+esc(it.text)+'</text>';
 if(it.g==='lunettes'){ var k=fs/30; return '<g data-id="'+it.id+'" transform="translate('+(p[0]-15*k).toFixed(1)+' '+(p[1]-8*k).toFixed(1)+') scale('+k.toFixed(3)+')" fill="none" stroke="'+it.c+'" stroke-width="2" stroke-linecap="round"><circle cx="7" cy="9" r="5"/><circle cx="23" cy="9" r="5"/><path d="M12 8q3-3 6 0M2 7L1 3M28 7l1-4"/></g>'; }
 var dyn=it.k==='dyn';
 return '<text data-id="'+it.id+'" x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" font-size="'+fs.toFixed(1)+'" fill="'+it.c+'" text-anchor="middle" dominant-baseline="central" '+(dyn?'font-family="Georgia,Times New Roman,serif" font-style="italic" font-weight="700"':'font-family="system-ui,-apple-system,sans-serif" font-weight="700"')+'>'+esc(it.g)+'</text>'; }
function visibleLayers(){ var s={}; store.layers.forEach(function(l){ if(l.visible) s[l.id]=1; }); return s; }
function draw(){
 geo={}; var h='', vis=visibleLayers();
 if(MAP){ var hl=store.items.filter(function(it){ return vis[it.layer]&&it.hl; }), rest=store.items.filter(function(it){ return vis[it.layer]&&!it.hl; });
  h=hl.map(itemSVG).join('')+rest.map(itemSVG).join(''); }
 g.innerHTML=(st.anch&&MAP?anchSVG():'')+h; if(txtEd&&txtEd.mk) g.appendChild(txtEd.mk); syncBar(); }
function anchSVG(){ var o='', sysBox=function(m){ var Y=MAP.systems[m.y]; return [m.L,Y.T,m.R-m.L,Y.B-Y.T]; }, vis=visibleLayers();
 MAP.ms.forEach(function(m,i){ var b=sysBox(m);
  o+='<rect x="'+b[0].toFixed(1)+'" y="'+b[1].toFixed(1)+'" width="'+b[2].toFixed(1)+'" height="'+b[3].toFixed(1)+'" fill="none" stroke="#1f6fe5" stroke-opacity=".35" stroke-dasharray="3 3"/>'+
   '<text x="'+(b[0]+3).toFixed(1)+'" y="'+(b[1]+11).toFixed(1)+'" font-size="10" fill="#1f6fe5" fill-opacity=".7" font-family="sans-serif">'+(i+1)+'</text>'; });
 MAP.systems.forEach(function(Y){ Y.staves.forEach(function(S){ o+='<rect x="0" y="'+S.top.toFixed(1)+'" width="6" height="'+(S.bot-S.top).toFixed(1)+'" fill="#1f6fe5" fill-opacity="'+(S.est?'.15':'.45')+'"/>'; }); });
 store.items.forEach(function(it){ if(!vis[it.layer]) return; var an=it.an||{}, k=an.k||(it.pg?'pg':'pt'), lab=LAB[an.kind||k]||'', c=it.c, P=geo[it.id]&&geo[it.id].pts; if(!P||!P.length) return;
  var xs=P.map(function(p){ return p[0]; }), ys=P.map(function(p){ return p[1]; }), bx=[Math.min.apply(null,xs),Math.min.apply(null,ys),Math.max.apply(null,xs),Math.max.apply(null,ys)];
  var mark=function(a){ var p=a&&resolve(a); if(p) o+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.5" fill="#fff" stroke="'+c+'" stroke-width="2"/>'; };
  var mbox=function(i){ var m=MAP.ms[i]; if(!m) return; var b=sysBox(m); o+='<rect x="'+b[0].toFixed(1)+'" y="'+b[1].toFixed(1)+'" width="'+b[2].toFixed(1)+'" height="'+b[3].toFixed(1)+'" fill="'+c+'" fill-opacity=".10" stroke="'+c+'" stroke-opacity=".6"/>'; };
  if(k==='meas'){ for(var i=an.m0;i<=an.m1;i++) mbox(i); }
  else if(k==='pt'||(!it.an&&it.at)){ mark(an.at||it.at); }
  else if(k==='grp'){ mark(an.aL); mark(an.aR); }
  else if(k==='span'){ mark(an.a0); mark(an.a1); }
  else if(k==='pts'&&an.P){ mark(an.P[0]); mark(an.P[an.P.length-1]); }
  o+='<text x="'+bx[0].toFixed(1)+'" y="'+(bx[1]-4).toFixed(1)+'" font-size="10" fill="'+c+'" font-family="sans-serif" paint-order="stroke" stroke="#fff" stroke-width="3">'+esc(lab)+'</text>'; });
 return o; }

/* ---------------- barre d'outils ---------------- */
var st={mode:'read', instant:true, tool:'pen', color:'#2b2b2b', hlColor:'#ffd400', size:1, stamp:STAMPS[0], anch:false, visible:true, finger:false, penSeen:false};
try{ var pref=JSON.parse(localStorage.getItem('ssAnn3:prefs')||'{}'); ['color','hlColor','size','finger','top','instant','tool'].forEach(function(k){ if(pref[k]!=null) st[k]=pref[k]; }); }catch(e){}
function savePrefs(){ try{ localStorage.setItem('ssAnn3:prefs',JSON.stringify({color:st.color,hlColor:st.hlColor,size:st.size,finger:st.finger,top:!!st.top,instant:!!st.instant,tool:st.tool})); }catch(e){} }
var css=document.createElement('style');
css.textContent='#ssa3{position:fixed;left:50%;transform:translateX(-50%);bottom:70px;z-index:2147483001;display:flex;gap:4px;align-items:center;flex-wrap:nowrap;max-width:calc(100vw - 16px);padding:6px;border-radius:14px;background:rgba(28,28,32,.94);color:#fff;font:14px/1.2 -apple-system,system-ui,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.35)}'+
'#ssa3 button{font:inherit;color:#fff;background:transparent;border:0;border-radius:9px;padding:0 9px;min-height:38px;min-width:38px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}'+
'#ssa3 button[aria-pressed=true]{background:#2f6fed}#ssa3 button:disabled{opacity:.35}#ssa3 .sep{width:1px;height:24px;background:rgba(255,255,255,.2);margin:0 2px}'+
'#ssa3 .sw{width:30px;min-width:30px;min-height:30px;height:30px;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.35)}#ssa3 .sw[aria-pressed=true]{outline:3px solid #fff;outline-offset:1px;background:var(--c)}'+
'#ssa3 .dot{display:inline-block;border-radius:50%;background:#fff}#ssa3 .info{font-size:12px;opacity:.8;padding:0 4px}'+
'#ssa3 svg.i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.ssa3pop{position:fixed;z-index:2147483002;background:#fff;color:#222;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);padding:10px;font:14px/1.3 -apple-system,system-ui,sans-serif;max-width:min(360px,calc(100vw - 20px));display:none}'+
'.ssa3pop.on{display:block}.ssa3pop h3{margin:2px 4px 8px;font-size:15px}.ssa3pop button{font:inherit;border:1px solid #ddd;background:#f6f6f6;border-radius:9px;min-height:38px;min-width:42px;margin:3px;cursor:pointer;color:#222}'+
'.ssa3pop .dyn{font:italic 700 18px Georgia,serif}.ssa3pop .row{display:flex;align-items:center;gap:6px;margin:4px 0}.ssa3pop .row.act{background:#eef3ff;border-radius:9px}.ssa3pop input[type=text]{font:inherit;flex:1;min-width:0;border:1px solid #ccc;border-radius:8px;padding:6px}'+
'.ssa3pop .small{font-size:12px;color:#666;margin:6px 4px 0}'+
'@media (max-width:700px){#ssa3{left:8px;right:8px;transform:none;bottom:calc(64px + env(safe-area-inset-bottom));padding:4px;gap:2px}#ssa3 div.bs{flex:1;flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;gap:2px}#ssa3 div.bs::-webkit-scrollbar{display:none}#ssa3 div.bf{gap:2px}#ssa3 button{flex:none;min-width:40px;min-height:40px;padding:0 6px}#ssa3 .sw{width:28px;min-width:28px;height:28px;min-height:28px}#ssa3 #ssa3ln{display:none}#ssa3 .info{display:none}}'+
'#ssa3 .bf,#ssa3 .bs{display:flex;gap:4px;align-items:center}#ssa3 .bs{flex-wrap:wrap;justify-content:center;min-width:0}#ssa3 .bf{flex:none;padding-right:4px;margin-right:2px;border-right:1px solid rgba(255,255,255,.2)}#ssa3 button.ok{background:#1f8a4c}#ssa3 button.ko{background:rgba(255,255,255,.12)}#ssa3mini span{margin-left:6px;font:600 14px -apple-system,system-ui,sans-serif}'+'@media (max-width:700px){#ssa3mini span{display:none}}#ssa3.top{bottom:auto;top:calc(8px + env(safe-area-inset-top))}#ssa3mini.top{bottom:auto;top:calc(8px + env(safe-area-inset-top))}'+
'#ssa3mini{position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:2147483001;display:none;gap:4px;padding:4px;border-radius:24px;background:rgba(28,28,32,.94);box-shadow:0 6px 22px rgba(0,0,0,.35)}'+
'#ssa3mini button{font:inherit;color:#fff;background:transparent;border:0;border-radius:20px;min-width:42px;min-height:42px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}#ssa3mini button[aria-pressed=true]{background:#2f6fed}#ssa3mini svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'#ssa3ring{position:fixed;z-index:2147483000;pointer-events:none;border:2px solid rgba(40,40,40,.75);box-shadow:0 0 0 1px rgba(255,255,255,.9);border-radius:50%;background:rgba(255,255,255,.25);display:none}'+
'#ssa3toast{position:fixed;left:50%;transform:translateX(-50%);bottom:130px;z-index:2147483003;background:#222;color:#fff;border-radius:10px;padding:8px 12px;font:13px -apple-system,system-ui,sans-serif;display:none;max-width:90vw}'+
'#ssa3busy{position:fixed;right:14px;top:14px;z-index:2147483003;background:rgba(28,28,32,.9);color:#fff;border-radius:10px;padding:7px 11px;font:13px -apple-system,system-ui,sans-serif;display:none}';
document.head.appendChild(css);
var bar=document.createElement('div'); bar.id='ssa3'; document.body.appendChild(bar);
var bf=document.createElement('div'); bf.className='bf'; var bs=document.createElement('div'); bs.className='bs'; bar.appendChild(bf); bar.appendChild(bs); // bf : ✓ ✕ toujours visibles ; bs : outils (défilent sur téléphone)
var I={nav:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-6.5v-1a1.5 1.5 0 0 1 3 0V12m0-6a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.6L4.2 15a1.6 1.6 0 0 1 2.6-1.8L8 15"/>',
 pen:'<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>', hl:'<path d="M9 15l-3 5h6l1-2"/><path d="M9 15l8-11 4 3-8 11z"/>',
 eraser:'<path d="M8 20h12"/><path d="M4.5 15.5l9-9a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L11 19H8z"/><path d="M9 11l5 5"/>', text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
 anch:'<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 12H3a9 9 0 0 0 18 0h-2"/>', layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 finger:'<path d="M10 12V5.5a1.5 1.5 0 0 1 3 0V11l4.4.9a2 2 0 0 1 1.6 2.3L18 20H10l-3.6-4.2a1.5 1.5 0 0 1 2.2-2z"/>', eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 ok:'<path d="M5 12.5l4.5 4.5L19 7"/>', more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>', close:'<path d="M6 6l12 12M18 6L6 18"/>'};
function ico(n){ return '<svg class="i" viewBox="0 0 24 24">'+I[n]+'</svg>'; }
function B(html,title,fn,cls){ var b=document.createElement('button'); b.type='button'; b.innerHTML=html; b.title=title; if(cls) b.className=cls;
 b.addEventListener('click',function(e){ e.stopPropagation(); fn(b,e); }); bs.appendChild(b); return b; }
function sep(){ var s=document.createElement('span'); s.className='sep'; bs.appendChild(s); }
var T={};
T.pen=B(ico('pen'),'Crayon (P)',function(){ setTool('pen'); });
T.hl=B(ico('hl'),'Surligneur (S)',function(){ setTool('hl'); });
T.eraser=B(ico('eraser'),'Gomme (E)',function(){ setTool('eraser'); });
T.text=B(ico('text'),'Texte (T)',function(){ setTool('text'); });
T.stamp=B('<span id="ssa3st" style="font:italic 700 17px Georgia,serif;min-width:20px">mf</span>','Symboles (Y)',function(b){ if(pops.stamp.classList.contains('on')){ closePops(); return; } setTool('stamp'); openPop(pops.stamp,b); });
sep();
var SW=COLORS.map(function(c){ var b=B('',c[0],function(){ if(st.tool==='hl') st.hlColor=c[1]; else { st.color=c[1]; if(['pen','text','stamp'].indexOf(st.tool)<0) setTool('pen'); } savePrefs(); syncBar(); },'sw'); b.style.setProperty('--c',c[1]); b.style.background=c[1]; b.dataset.c=c[1]; return b; });
sep();
var SZ=[0,1,2].map(function(i){ return B('<span class="dot" style="width:'+(5+i*4)+'px;height:'+(5+i*4)+'px"></span>','Taille '+(['fine','moyenne','grande'][i]),function(){ st.size=i; savePrefs(); syncBar(); }); });
sep();
var bUndo=B(ico('undo'),'Annuler (Ctrl/Cmd+Z)',function(){ doUndo(); }), bRedo=B(ico('redo'),'Rétablir (Maj+Ctrl/Cmd+Z)',function(){ doRedo(); });
sep();
var bAnch=B(ico('anch'),'Ancrages : montrer à quoi chaque annotation est accrochée (A)',function(){ st.anch=!st.anch; draw(); });
var bLayers=B(ico('layers')+'<span id="ssa3ln" style="max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span>','Calques',function(b){ if(pops.layers.classList.contains('on')){ closePops(); return; } renderLayers(); openPop(pops.layers,b); });
var bMore=B(ico('more'),'Plus : masquer, exporter, importer, analyser à nouveau',function(b){ if(pops.more.classList.contains('on')){ closePops(); return; } openPop(pops.more,b); });
var info=document.createElement('span'); info.className='info'; bs.appendChild(info);
var bCancel=B(ico('close'),'Abandonner les modifications de cette séance',function(){ cancelAnn(); },'ko'); bf.appendChild(bCancel);
var bDone=B(ico('ok'),'Terminer : enregistrer et revenir à la lecture (Échap)',function(){ exitAnn(true); },'ok'); bf.insertBefore(bDone,bCancel);
// mode lecture : un seul bouton « Annoter »
var mini=document.createElement('div'); mini.id='ssa3mini'; document.body.appendChild(mini);
mini.innerHTML='<button type="button" data-a="ann" title="Annoter (ou toucher la partition avec le stylet)"><svg viewBox="0 0 24 24">'+I.pen+'</svg><span>Annoter</span></button>';
mini.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; e.stopPropagation(); enterAnn(false); });
function place2(){ bar.classList.toggle('top',!!st.top); mini.classList.toggle('top',!!st.top); }
var busyEl=document.createElement('div'); busyEl.id='ssa3busy'; busyEl.textContent='Recalage des annotations…'; document.body.appendChild(busyEl);
var toastEl=document.createElement('div'); toastEl.id='ssa3toast'; document.body.appendChild(toastEl);
var toastT=null; function toast(m,ms){ toastEl.textContent=m; toastEl.style.display='block'; clearTimeout(toastT); toastT=setTimeout(function(){ toastEl.style.display='none'; },ms||3500); }
var busyT=null; function busy(on){ clearTimeout(busyT); if(on) busyT=setTimeout(function(){ busyEl.style.display='block'; },250); else busyEl.style.display='none'; }

var pops={};
function mkPop(id){ var p=document.createElement('div'); p.className='ssa3pop'; p.id=id; document.body.appendChild(p); p.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); return p; }
pops.text=mkPop('ssa3text'); pops.stamp=mkPop('ssa3stamps'); pops.layers=mkPop('ssa3layers'); pops.more=mkPop('ssa3more');
pops.stamp.innerHTML='<h3>Symboles</h3><div>'+STAMPS.map(function(s,i){ return '<button data-i="'+i+'" class="'+(s[1]==='dyn'?'dyn':'')+'" title="'+(s[0]==='lunettes'?'Lunettes (attention)':esc(s[0]))+'">'+(s[0]==='lunettes'?'<svg width="30" height="16" viewBox="0 0 30 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="9" r="5"/><circle cx="23" cy="9" r="5"/><path d="M12 8q3-3 6 0M2 7L1 3M28 7l1-4"/></svg>':esc(s[0]))+'</button>'; }).join('')+'</div><p class="small">Touchez la partition pour poser le symbole.</p>';
pops.stamp.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; st.stamp=STAMPS[+b.dataset.i]; setTool('stamp'); closePops(); });
pops.more.innerHTML='<h3>Plus</h3><div style="display:flex;flex-direction:column;align-items:stretch">'+
 '<button data-a="hide">Masquer les annotations</button><button data-a="exp">Exporter les annotations (fichier)</button>'+
 '<button data-a="copy">Copier les annotations (texte)</button><label style="display:block"><button data-a="imp" type="button" style="width:calc(100% - 6px)">Importer un fichier…</button><input type="file" accept=".json,application/json" hidden></label>'+
 '<button data-a="pos">Mettre la palette en haut de l\'écran</button><button data-a="inst">Stylet : annotation instantanée activée</button><button data-a="rescan">Analyser à nouveau la mise en page</button><button data-a="close">Fermer les annotations (relancer le favori pour les rouvrir)</button></div><p class="small" id="ssa3stats"></p>';
var impIn=pops.more.querySelector('input[type=file]');
pops.more.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var a=b.dataset.a;
 if(a==='hide'){ st.visible=!st.visible; box.style.display=st.visible?'':'none'; if(!st.visible) exitAnn(true); b.textContent=st.visible?'Masquer les annotations':'Afficher les annotations'; }
 if(a==='exp'){ var blob=new Blob([JSON.stringify(exportData(),null,1)],{type:'application/json'}), u=URL.createObjectURL(blob), l=document.createElement('a');
  l.href=u; l.download='annotations-'+(document.title||'partition').replace(/[^\w\-]+/g,'_').slice(0,40)+'.json'; document.body.appendChild(l); l.click(); setTimeout(function(){ URL.revokeObjectURL(u); l.remove(); },1000); toast('Fichier d\'annotations téléchargé.'); }
 if(a==='copy'){ var txt=JSON.stringify(exportData()); (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){ toast('Annotations copiées dans le presse-papiers.'); },function(){ prompt('Copiez ce texte :',txt); }); }
 if(a==='imp'){ impIn.click(); }
 if(a==='pos'){ st.top=!st.top; place2(); savePrefs(); b.textContent=st.top?'Mettre la palette en bas de l\'écran':'Mettre la palette en haut de l\'écran'; closePops(); }
 if(a==='inst'){ st.instant=!st.instant; savePrefs(); b.textContent='Stylet : annotation instantanée '+(st.instant?'activée':'désactivée'); }
 if(a==='close'){ closePops(); api.toggle(); }
 if(a==='rescan'){ closePops(); delete maps[sig()]; delete mcache[sig()]; saveMaps(); MAP=null; draw(); relayout(true); } });
impIn.addEventListener('change',function(){ var f=impIn.files&&impIn.files[0]; if(!f) return; var rd=new FileReader(); rd.onload=function(){ try{ importData(JSON.parse(rd.result)); }catch(e){ toast('Fichier illisible.'); } impIn.value=''; }; rd.readAsText(f); });
function exportData(){ return {app:'soundslice-annotations',v:3,page:PATH,title:document.title,exportedAt:new Date().toISOString(),layers:store.layers,items:store.items}; }
function importData(d){ if(!d||!d.items){ toast('Ce fichier ne contient pas d\'annotations.'); return; } push();
 var have={}; store.layers.forEach(function(l){ have[l.id]=l; }); (d.layers||[]).forEach(function(l){ if(!have[l.id]){ store.layers.push({id:l.id,name:l.name,visible:true}); have[l.id]=1; } });
 var ids={}; store.items.forEach(function(it){ ids[it.id]=1; }); var n=0;
 d.items.forEach(function(it){ if(ids[it.id]) return; if(!have[it.layer]) it.layer=store.active; store.items.push(it); n++; });
 save(); draw(); closePops(); toast(n+' annotation'+(n>1?'s':'')+' importée'+(n>1?'s':'')+'.'); }
function openPop(p,anchorEl){ closePops(); p.classList.add('on'); var r=anchorEl.getBoundingClientRect(), w=p.offsetWidth, h=p.offsetHeight;
 p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px'; p.style.top=(st.top?Math.min(innerHeight-h-8,r.bottom+8):Math.max(8,r.top-h-8))+'px'; }
function closePops(){ Object.keys(pops).forEach(function(k){ if(k!=='text') pops[k].classList.remove('on'); }); }
document.addEventListener('pointerdown',function(e){ if(!e.target.closest('.ssa3pop')&&!e.target.closest('#ssa3')) closePops(); },true);
function renderLayers(){
 var cnt=function(id){ return store.items.filter(function(i){ return i.layer===id; }).length; };
 pops.layers.innerHTML='<h3>Calques</h3>'+store.layers.map(function(l){ return '<div class="row'+(l.id===store.active?' act':'')+'" data-id="'+esc(l.id)+'">'+
  '<button data-a="vis" title="Afficher ou masquer" style="'+(l.visible?'':'opacity:.4')+'">'+'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">'+I.eye+'</svg></button>'+
  '<input type="text" value="'+esc(l.name)+'" aria-label="Nom du calque">'+
  '<button data-a="act" title="Calque actif : reçoit les nouvelles annotations">'+(l.id===store.active?'● actif':'○')+'</button>'+
  '<button data-a="clear" title="Vider ce calque">Vider ('+cnt(l.id)+')</button>'+
  '<button data-a="del" title="Supprimer le calque" '+(store.layers.length<2?'disabled':'')+'>✕</button></div>'; }).join('')+
  '<button data-a="add" style="width:calc(100% - 6px)">+ Nouveau calque</button><p class="small">Le calque actif reçoit les nouvelles annotations ; l\'œil affiche ou masque un calque.</p>'; }
pops.layers.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var a=b.dataset.a;
 if(a==='add'){ var id='l'+Date.now().toString(36); store.layers.push({id:id,name:'Calque '+(store.layers.length+1),visible:true}); store.active=id; save(); renderLayers(); syncBar(); return; }
 var row=b.closest('.row'); if(!row) return; var id2=row.dataset.id, L=store.layers.filter(function(l){ return l.id===id2; })[0];
 if(a==='vis'){ L.visible=!L.visible; save(); draw(); }
 if(a==='act'){ store.active=id2; L.visible=true; save(); draw(); }
 if(a==='clear'){ if(!store.items.some(function(i){ return i.layer===id2; })) return; if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Sûr ?'; return; } push(); store.items=store.items.filter(function(i){ return i.layer!==id2; }); save(); draw(); }
 if(a==='del'){ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Sûr ?'; return; } push(); store.layers=store.layers.filter(function(l){ return l.id!==id2; }); store.items=store.items.filter(function(i){ return i.layer!==id2; }); if(store.active===id2) store.active=store.layers[0].id; save(); draw(); }
 renderLayers(); syncBar(); });
pops.layers.addEventListener('change',function(e){ if(e.target.type==='text'){ var id=e.target.closest('.row').dataset.id; store.layers.filter(function(l){ return l.id===id; })[0].name=e.target.value.trim()||'Calque'; save(); syncBar(); } });

function setTool(t){ if(t==='nav'){ exitAnn(true); return; } st.tool=t; savePrefs(); if(st.mode!=='ann') enterAnn(false);
 if(!st.visible){ st.visible=true; box.style.display=''; } syncBar(); }
var sess=null, autoT=null;
function enterAnn(auto){ if(st.hidden) return; if(st.mode==='ann'){ if(!auto) st.auto=false; return; }
 st.mode='ann'; st.auto=!!auto; sess=snap(); undoS=[]; redoS=[]; if(!st.visible){ st.visible=true; box.style.display=''; }
 bar.style.display=''; mini.style.display='none'; nl.style.cursor='crosshair'; syncBar(); if(!auto) toast('Mode annotation : un doigt dessine, deux doigts agrandissent. ✓ pour terminer.',2500); }
function exitAnn(keep){ if(st.mode!=='ann') return; clearTimeout(autoT); cancelCur(); if(txtEd){ if(keep) commitText(); else closeText(); } if(!keep&&sess) restoreSnap(sess);
 sess=null; undoS=[]; redoS=[]; st.mode='read'; st.auto=false; Object.keys(P).forEach(function(k){ delete P[k]; }); gest=null; pan=null; pend=null;
 setZ(1,0,0); nl.style.cursor=''; bar.style.display='none'; mini.style.display=st.hidden?'none':'flex'; closePops(); syncBar(); }
function cancelAnn(){ if(sess&&snap()!==sess&&!confirm('Abandonner les annotations ajoutées ou modifiées pendant cette séance ?')) return; exitAnn(false); }
function syncBar(){
 ['pen','hl','eraser','text','stamp'].forEach(function(k){ T[k].setAttribute('aria-pressed',st.tool===k); });
 var cur=st.tool==='hl'?st.hlColor:st.color; SW.forEach(function(b){ b.setAttribute('aria-pressed',b.dataset.c===cur); });
 SZ.forEach(function(b,i){ b.setAttribute('aria-pressed',st.size===i); });
 bUndo.disabled=!undoS.length; bRedo.disabled=!redoS.length; bAnch.setAttribute('aria-pressed',st.anch);
 var L=store.layers.filter(function(l){ return l.id===store.active; })[0]; document.getElementById('ssa3ln').textContent=L?L.name:'Calques';
 document.getElementById('ssa3st').textContent=st.stamp[0]==='lunettes'?'oo':st.stamp[0];
 info.textContent=scanning?'Recalage…':(MAP?'':'Analyse…');
 var s=document.getElementById('ssa3stats'); if(s&&MAP) s.textContent=MAP.ms.length+' mesures sur '+MAP.systems.length+' lignes'+(MAP.stats?' · relevé en '+(MAP.stats.t/1000).toFixed(1)+' s':' · mise en page mémorisée')+' · version '+BUILD; }

/* ---------------- annuler / rétablir ---------------- */
var undoS=[], redoS=[];
function push(){ undoS.push(JSON.stringify({items:store.items,layers:store.layers,active:store.active})); if(undoS.length>80) undoS.shift(); redoS=[]; }
function restoreSnap(s){ var o=JSON.parse(s); store.items=o.items; store.layers=o.layers; store.active=o.active; save(); draw(); }
function snap(){ return JSON.stringify({items:store.items,layers:store.layers,active:store.active}); }
function doUndo(){ if(!undoS.length) return; redoS.push(snap()); restoreSnap(undoS.pop()); }
function doRedo(){ if(!redoS.length) return; undoS.push(snap()); restoreSnap(redoS.pop()); }

/* ---------------- suivi du défilement et des changements de mise en page ---------------- */
var lastSig='', lastSL=-1, lastST=-1, sigT=null, pending=false;
function relayout(force){
 var s=sig(); if(scanning){ pending=true; return; }
 if(!force&&maps[s]){ MAP=maps[s]; KV=MAP.KV||1; KH=MAP.KH||1; draw(); return; }
 if(!force&&mcache[s]){ var M=unpack(mcache[s],s); busy(true);
  verify(M).then(function(ok){ busy(false); if(sig()!==s){ relayout(); return; }
   if(ok){ maps[s]=M; MAP=M; draw(); } else { delete mcache[s]; saveMaps(); doScan(s); } }); return; }
 doScan(s); }
function doScan(s){ MAP=null; draw(); scan().then(function(M){ if(M&&M.sig===sig()){ MAP=M; } draw(); if(pending){ pending=false; if(sig()!==s) relayout(); } }); }
function place(){
 box.style.left=cv.offsetLeft+'px'; box.style.top=cv.offsetTop+'px'; box.style.width=cv.offsetWidth+'px'; box.style.height=cv.offsetHeight+'px';
 var isl=iSL(), ist=iST(); if(isl!==lastSL||ist!==lastST){ lastSL=isl; lastST=ist; g.setAttribute('transform','translate('+(-lastSL)+' '+(-lastST)+')'); }
 if(scanning) return;
 var s=sig();
 if(s!==lastSig){ lastSig=s; clearTimeout(sigT);
  if(maps[s]){ MAP=maps[s]; KV=MAP.KV||1; KH=MAP.KH||1; draw(); }
  else { if(MAP&&MAP.sig!==s){ MAP=null; draw(); } sigT=setTimeout(function(){ if(sig()===s&&!scanning) relayout(); },400); } } }

/* ---------------- saisie (façon forScore) ----------------
   Mode lecture : la partition réagit normalement ; le stylet démarre l'annotation (annotation instantanée),
   l'appui long du doigt aussi. Mode annotation : un doigt (ou stylet, souris) dessine, deux doigts font
   une loupe (agrandissement visuel : Soundslice ne recalcule pas sa mise en page), double-tap = taille normale. */
var nl=cv.parentElement; // .notationland : image, cadre de mesure, tête de lecture et notre calque
var Z={s:1,x:0,y:0};
function setZ(s,x,y){ var W=nl.offsetWidth, H=nl.offsetHeight; s=Math.max(1,Math.min(6,s));
 x=Math.min(0,Math.max(W-s*W,x)); y=Math.min(0,Math.max(H-s*H,y)); if(s<1.001){ s=1; x=0; y=0; }
 Z={s:s,x:x,y:y}; nl.style.transformOrigin='0 0'; nl.style.transform=s===1?'':'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+s.toFixed(4)+')'; }
function origin(){ var r=nl.getBoundingClientRect(); return [r.left-Z.x, r.top-Z.y]; }
function zoomAt(cx,cy,s){ var O=origin(), qx=(cx-O[0]-Z.x)/Z.s, qy=(cy-O[1]-Z.y)/Z.s; setZ(s,cx-O[0]-s*qx,cy-O[1]-s*qy); }
function animZ(s,x,y){ var a=Object.assign({},Z), t0=performance.now();
 (function f(){ var k=Math.min(1,(performance.now()-t0)/180), e=k*(2-k); setZ(a.s+(s-a.s)*e,a.x+(x-a.x)*e,a.y+(y-a.y)*e); if(k<1) requestAnimationFrame(f); })(); }

var cur=null, P={}, gest=null, pan=null, pend=null, mine={}, lp=null, lastTap=null;
function pt(e){ var r=box.getBoundingClientRect(); return [(e.clientX-r.left)/Z.s+iSL(), (e.clientY-r.top)/Z.s+iST()]; }
function hit(p){ var best=null, bd=1e9;
 Object.keys(geo).forEach(function(id){ var G=geo[id], rad=Math.max(10/Z.s,G.r||0);
  G.pts.forEach(function(q){ var d=Math.hypot(q[0]-p[0],q[1]-p[1]); if(d<rad&&d<bd){ bd=d; best=id; } }); });
 return best; }
function dens(P,step){ var out=[]; for(var i=0;i<P.length;i++){ if(i){ var a=P[i-1], b=P[i], d=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.floor(d/step); for(var k=1;k<n;k++) out.push([a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n]); } out.push(P[i]); } return out; }
// gomme : symboles et textes disparaissent en entier ; les traits ne perdent que la partie touchée (comme forScore)
function eraseAt(p){ var rad=(cur&&cur.r||10)/Z.s, changed=false, rep={};
 Object.keys(geo).forEach(function(id){ var G=geo[id];
  if(!G.stroke){ var rr=Math.max(rad,G.r||0); if(G.pts.some(function(q){ return Math.hypot(q[0]-p[0],q[1]-p[1])<rr; })) rep[id]=[]; return; }
  var hitOne=false, pieces=[];
  G.segs.forEach(function(S){ var D=dens(S,Math.max(0.5,rad/3)), cur2=[];
   D.forEach(function(q){ if(Math.hypot(q[0]-p[0],q[1]-p[1])<rad){ hitOne=true; if(cur2.length) pieces.push(cur2); cur2=[]; } else cur2.push(q); });
   if(cur2.length) pieces.push(cur2); });
  if(hitOne) rep[id]=pieces; });
 var ids=Object.keys(rep); if(!ids.length) return;
 if(!cur.erased){ push(); cur.erased=1; }
 var out=[]; store.items.forEach(function(it){ if(!rep[it.id]){ out.push(it); return; }
  rep[it.id].forEach(function(P){ if(P.length<2) return; var L=0; for(var i=1;i<P.length;i++) L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); if(L<rad*0.6) return;
   var n={id:uid(),t:it.t,layer:it.layer,type:'stroke',c:it.c,w:it.w}; if(it.hl) n.hl=1; if(classify(simplify(P),n)) out.push(n); }); });
 store.items=out; save(); draw(); }
var ERAD=[7,13,22]; // rayon de la gomme à l'écran (px), selon la taille choisie
var ringEl=document.createElement('div'); ringEl.id='ssa3ring'; document.body.appendChild(ringEl);
function ring(e,off){ if(off||!e){ ringEl.style.display='none'; return; } var r=(cur&&cur.r)||ERAD[st.size]; ringEl.style.width=ringEl.style.height=(2*r)+'px'; ringEl.style.left=(e.clientX-r)+'px'; ringEl.style.top=(e.clientY-r)+'px'; ringEl.style.display='block'; }
var txtEd=null;
function openText(a){ if(txtEd){ if(txtEd.inp.value.trim()) commitText(); else closeText(); }
 var q=placePoint(a); if(!q) return; var c=st.color, size=sizeNow(), fs=size*q[2], sp=q[2];
 var mk=document.createElementNS(NS,'g'); mk.setAttribute('pointer-events','none');
 mk.innerHTML='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+sp+'" fill="'+c+'" fill-opacity=".3" stroke="'+c+'" stroke-width="1.5"><animate attributeName="r" values="'+(sp*0.5)+';'+(sp*2.2)+';'+(sp*0.5)+'" dur="1.1s" repeatCount="indefinite"/><animate attributeName="fill-opacity" values=".4;.05;.4" dur="1.1s" repeatCount="indefinite"/></circle>'+
  '<line x1="'+q[0].toFixed(1)+'" y1="'+(q[1]-fs*0.9).toFixed(1)+'" x2="'+q[0].toFixed(1)+'" y2="'+(q[1]+fs*0.2).toFixed(1)+'" stroke="'+c+'" stroke-width="1.5"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></line>'+
  '<text x="'+q[0].toFixed(1)+'" y="'+q[1].toFixed(1)+'" font-size="'+fs.toFixed(1)+'" fill="'+c+'" font-family="system-ui,-apple-system,sans-serif" font-weight="700"></text>';
 g.appendChild(mk);
 var P=pops.text; P.innerHTML='<div class="row"><input type="text" placeholder="Tapez le texte…" enterkeyhint="done"><button data-a="ok" title="Poser le texte">✓</button><button data-a="x" title="Annuler">✕</button></div><p class="small">Le texte s\'écrit à l\'endroit qui clignote sur la partition.</p>';
 var inp=P.querySelector('input'); txtEd={a:a,c:c,size:size,mk:mk,inp:inp};
 inp.addEventListener('input',function(){ mk.querySelector('text').textContent=inp.value; var l=mk.querySelector('line'), w=mk.querySelector('text').getComputedTextLength?mk.querySelector('text').getComputedTextLength():0; l.setAttribute('x1',(q[0]+w+1).toFixed(1)); l.setAttribute('x2',(q[0]+w+1).toFixed(1)); });
 inp.addEventListener('keydown',function(e){ e.stopPropagation(); if(e.key==='Enter'){ e.preventDefault(); commitText(); } else if(e.key==='Escape'){ e.preventDefault(); closeText(); } });
 P.onclick=function(e){ var b=e.target.closest('button'); if(!b) return; if(b.dataset.a==='ok') commitText(); else closeText(); };
 P.style.left='50%'; P.style.transform='translateX(-50%)'; P.style.top=st.top?'calc(72px + env(safe-area-inset-top))':'calc(10px + env(safe-area-inset-top))';
 P.classList.add('on'); try{ inp.focus(); }catch(e){} setTimeout(function(){ if(txtEd&&txtEd.inp===inp) inp.focus(); },80); } // focus immédiat : iOS n'ouvre le clavier que pendant le geste
function commitText(){ if(!txtEd) return; var t=txtEd.inp.value.trim(); if(t){ push(); store.items.push(Object.assign({id:uid(),t:Date.now(),layer:store.active,type:'text',text:t,size:txtEd.size,c:txtEd.c},txtEd.a)); save(); } closeText(); draw(); }
function closeText(){ if(!txtEd) return; if(txtEd.mk.parentNode) txtEd.mk.parentNode.removeChild(txtEd.mk); pops.text.classList.remove('on'); try{ txtEd.inp.blur(); }catch(e){} txtEd=null; }
function sizeNow(){ return SIZES[st.tool==='hl'?'hl':(st.tool==='text'?'text':(st.tool==='stamp'?'stamp':'pen'))][st.size]; }
function placeAt(x,y){ var F=firstSys(); if(F&&y<F.top-2.5*F.sp) return {pg:[r3((x-centerX())/F.sp), r3((y-F.top)/F.sp)]}; var Y=sysAt(y); return Y?{at:anchor(x,y,Y)}:null; }
function cancelCur(){ if(cur&&cur.el&&cur.el.parentNode) cur.el.parentNode.removeChild(cur.el); cur=null; }

function startTool(e){
 if(!MAP||scanning){ toast('Patientez : la mise en page est en cours d\'analyse.',1500); return; }
 var p=pt(e);
 if(st.tool==='eraser'){ cur={id:e.pointerId,er:true,r:ERAD[st.size]+(e.pointerType==='touch'?3:0),t0:Date.now()}; ring(e); eraseAt(p); return; }
 if(st.tool==='text'||st.tool==='stamp'){ var a=placeAt(p[0],p[1]); if(!a) return;
  if(st.tool==='text'){ openText(a); return; }
  else { push(); store.items.push(Object.assign({id:uid(),t:Date.now(),layer:store.active,type:'stamp',g:st.stamp[0],k:st.stamp[1],size:sizeNow(),c:st.color},a)); }
  save(); draw(); return; }
 var hl=st.tool==='hl', c=hl?st.hlColor:st.color, Y=sysAt(p[1]), sp=Y?Y.sp:6, pr=(e.pointerType==='pen'&&e.pressure>0)?(0.55+e.pressure*0.9):1;
 var el=document.createElementNS(NS,'path'); el.setAttribute('fill','none'); el.setAttribute('stroke',c); el.setAttribute('stroke-linecap','round'); el.setAttribute('stroke-linejoin','round');
 el.setAttribute('stroke-width',Math.max(0.6,sizeNow()*sp*(hl?1:pr))); if(hl){ el.setAttribute('stroke-opacity','.38'); el.style.mixBlendMode='multiply'; }
 g.appendChild(el); cur={id:e.pointerId,P:[p],el:el,hl:hl,c:c,prs:[pr]}; el.setAttribute('d',pathD(cur.P)); }
function moveTool(e){
 if(cur.er){ ring(e); var evs0=e.getCoalescedEvents?e.getCoalescedEvents():[e]; (evs0.length?evs0:[e]).forEach(function(ev){ eraseAt(pt(ev)); }); return; }
 var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e]; if(!evs.length) evs=[e];
 evs.forEach(function(ev){ var q=pt(ev), l=cur.P[cur.P.length-1]; if(Math.abs(q[0]-l[0])+Math.abs(q[1]-l[1])>=1/Z.s){ cur.P.push(q); if(ev.pointerType==='pen'&&ev.pressure>0) cur.prs.push(0.55+ev.pressure*0.9); } });
 cur.el.setAttribute('d',pathD(cur.P)); }
function endTool(){
 if(!cur.er&&MAP){ var P2=simplify(cur.P), avg=cur.prs.reduce(function(a,b){ return a+b; },0)/cur.prs.length;
  var it={id:uid(),t:Date.now(),layer:store.active,type:'stroke',c:cur.c,w:r3(sizeNow()*(cur.hl?1:avg))}; if(cur.hl) it.hl=1;
  if(classify(P2,it)){ push(); store.items.push(it); save(); } }
 cur=null; draw(); }
function simplify(P){ if(P.length<3) return P; var out=[P[0]]; for(var i=1;i<P.length-1;i++){ var l=out[out.length-1]; if(Math.hypot(P[i][0]-l[0],P[i][1]-l[1])>=1.5/Z.s) out.push(P[i]); } out.push(P[P.length-1]); return out; }

// loupe à deux doigts
function two(){ var ids=Object.keys(P); return ids.length>=2?[P[ids[0]],P[ids[1]]]:null; }
function startGest(){ var t=two(); if(!t) return; var O=origin();
 gest={s0:Z.s,x0:Z.x,y0:Z.y,c0:[(t[0][0]+t[1][0])/2,(t[0][1]+t[1][1])/2],d0:Math.max(20,Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1])),O:O,st0:sc.scrollTop,sl0:sc.scrollLeft}; }
function doGest(){ var t=two(); if(!t||!gest) return; var c=[(t[0][0]+t[1][0])/2,(t[0][1]+t[1][1])/2], d=Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1]);
 var s=Math.max(1,Math.min(6,gest.s0*d/gest.d0));
 if(s===1&&gest.s0===1){ sc.scrollTop=gest.st0-(c[1]-gest.c0[1])/KV; sc.scrollLeft=gest.sl0-(c[0]-gest.c0[0])/KH; return; } // pas de loupe : deux doigts font défiler
 var qx=(gest.c0[0]-gest.O[0]-gest.x0)/gest.s0, qy=(gest.c0[1]-gest.O[1]-gest.y0)/gest.s0;
 setZ(s,c[0]-gest.O[0]-s*qx,c[1]-gest.O[1]-s*qy); }
function endGest(){ gest=null; if(Z.s<1.08) animZ(1,0,0); }
function doPan(e){ var dx=e.clientX-pan.x, dy=e.clientY-pan.y; pan.x=e.clientX; pan.y=e.clientY;
 if(Z.s>1) setZ(Z.s,Z.x+dx,Z.y+dy); else { sc.scrollTop-=dy/KV; sc.scrollLeft-=dx/KH; } }
function tapAt(x,y){ var n=Date.now();
 if(lastTap&&n-lastTap.t<350&&Math.hypot(x-lastTap.x,y-lastTap.y)<40){ lastTap=null; if(Z.s>1) animZ(1,0,0); else { var O=origin(); var s=2.5, qx=x-O[0], qy=y-O[1]; animZ(s,x-O[0]-s*qx,y-O[1]-s*qy); } return; }
 lastTap={t:n,x:x,y:y}; }

function ours(e){ var t=e.target; return !!(t&&t.closest&&t.closest('#ssa3,#ssa3mini,.ssa3pop')); }
function onScore(e){ return e.isTrusted&&!api.dead&&!st.hidden&&nl.contains(e.target)&&!ours(e); }
function swallow(e){ if(e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }
function autoLater(){ clearTimeout(autoT); if(st.mode==='ann'&&st.auto) autoT=setTimeout(function(){ if(st.auto&&!cur) exitAnn(true); },3500); }

window.addEventListener('pointerdown',function(e){
 if(!onScore(e)) return;
 if(st.mode!=='ann'){
  if(e.pointerType==='pen'&&st.instant){ enterAnn(true); }
  else { if(false&&e.pointerType==='touch'&&!lp){ lp={id:e.pointerId,x:e.clientX,y:e.clientY,t:setTimeout(function(){ var id=lp&&lp.id; lp=null; enterAnn(false); if(id!=null) mine[id]='ign'; },600)}; } return; }
 }
 swallow(e); closePops(); clearTimeout(autoT);
 if(e.pointerType==='pen'){ st.penSeen=true; mine[e.pointerId]=1; cancelCur(); startTool(e); return; }
 if(e.pointerType!=='touch'){ mine[e.pointerId]=1; startTool(e); return; }
 mine[e.pointerId]=1; P[e.pointerId]=[e.clientX,e.clientY]; var n=Object.keys(P).length;
 if(n===2){ if(cur&&cur.id!=null&&P[cur.id]){ if(cur.er){ if(cur.erased&&Date.now()-cur.t0<350&&undoS.length){ restoreSnap(undoS.pop()); } cur=null; ring(null,true); } else cancelCur(); } pend=null; pan=null; startGest(); return; }
 if(n>2) return;
 if(st.tool==='eraser'){ startTool(e); return; } // gomme : un doigt gomme tout de suite (forScore)
 pend={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now(),ev:e}; // doigt : on attend de savoir si c'est un trait, un tap ou un geste à deux doigts
},true);
window.addEventListener('pointermove',function(e){
 if(!cur&&e.pointerType!=='touch'){ if(st.mode==='ann'&&st.tool==='eraser'&&onScore(e)) ring(e); else if(ringEl.style.display==='block') ring(null,true); } // cercle de gomme au survol (souris, stylet)
 if(lp&&e.pointerId===lp.id&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>8){ clearTimeout(lp.t); lp=null; }
 var m=mine[e.pointerId]; if(!m||!e.isTrusted) return; swallow(e); if(m==='ign') return;
 if(P[e.pointerId]) P[e.pointerId]=[e.clientX,e.clientY];
 if(gest){ doGest(); return; }
 if(pan&&pan.id===e.pointerId){ pan.m+=Math.abs(e.clientX-pan.x)+Math.abs(e.clientY-pan.y); doPan(e); return; }
 if(pend&&pend.id===e.pointerId){ var mv=Math.hypot(e.clientX-pend.x,e.clientY-pend.y);
  if(st.tool==='stamp'||st.tool==='text'){ if(mv<10) return; pan={id:e.pointerId,x:pend.x,y:pend.y,t:pend.t,m:99}; pend=null; doPan(e); return; } // symbole, texte : glisser un doigt fait défiler
  if(mv<5&&Date.now()-pend.t<120) return; var ev=pend.ev; pend=null; startTool(ev); }
 if(cur&&cur.id===e.pointerId) moveTool(e);
},true);
function up(e){
 if(lp&&e.pointerId===lp.id){ clearTimeout(lp.t); lp=null; }
 var m=mine[e.pointerId]; if(!m||!e.isTrusted) return; swallow(e); delete mine[e.pointerId];
 var wasTouch=!!P[e.pointerId]; delete P[e.pointerId];
 if(m==='ign') return;
 if(gest){ if(Object.keys(P).length<2){ endGest(); Object.keys(P).forEach(function(k){ mine[k]='ign'; delete P[k]; }); } return; }
 if(pan&&pan.id===e.pointerId){ if(pan.m<8&&Date.now()-pan.t<300) tapAt(e.clientX,e.clientY); pan=null; return; }
 if(pend&&pend.id===e.pointerId){ var pe=pend.ev; pend=null; if(e.type!=='pointerup') return;
  if(st.tool==='stamp'||st.tool==='text'){ startTool(pe); return; } // posé au moment où le doigt se lève
  tapAt(e.clientX,e.clientY); return; }
 if(cur&&cur.id===e.pointerId){ if(cur.er) ring(null,true); if(e.type==='pointercancel'&&!cur.er) cancelCur(); else endTool(); }
 if(e.pointerType==='pen') autoLater();
 if(txtEd){ var ti=txtEd.inp; setTimeout(function(){ if(txtEd&&txtEd.inp===ti) ti.focus(); },60); }
}
window.addEventListener('pointerup',up,true); window.addEventListener('pointercancel',up,true);
// en mode annotation, Soundslice ne reçoit plus rien sur la partition (sauf nos propres touches de relevé, non « isTrusted »)
['mousedown','mousemove','mouseup','click','dblclick','contextmenu'].forEach(function(t){
 window.addEventListener(t,function(e){ if(st.mode==='ann'&&onScore(e)) swallow(e); },true); });
['touchstart','touchmove','touchend'].forEach(function(t){
 window.addEventListener(t,function(e){ if(!onScore(e)) return;
  var sty=e.touches&&e.touches[0]&&e.touches[0].touchType==='stylus'||e.changedTouches&&e.changedTouches[0]&&e.changedTouches[0].touchType==='stylus';
  if(st.mode==='ann'||(sty&&st.instant)) swallow(e); },{capture:true,passive:false}); });
['gesturestart','gesturechange','gestureend'].forEach(function(t){
 window.addEventListener(t,function(e){ if(st.mode==='ann'&&onScore(e)) swallow(e); },{capture:true,passive:false}); });
// ordinateur : pincer sur le pavé tactile (ou Ctrl + molette) = loupe
window.addEventListener('wheel',function(e){ if(st.mode!=='ann'||!onScore(e)||!e.ctrlKey) return; swallow(e); zoomAt(e.clientX,e.clientY,Z.s*Math.exp(-e.deltaY*0.01)); },{capture:true,passive:false});
document.addEventListener('pointerdown',function(e){ if(ours(e)&&e.target.closest('#ssa3')){ st.auto=false; clearTimeout(autoT); } },true);
document.addEventListener('keydown',function(e){ if(!api||api.dead||st.hidden) return; var t=e.target; if(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
 var k=e.key.toLowerCase();
 if(st.mode==='ann'&&(e.metaKey||e.ctrlKey)&&k==='z'){ e.preventDefault(); e.stopPropagation(); if(e.shiftKey) doRedo(); else doUndo(); return; }
 if(e.metaKey||e.ctrlKey||e.altKey) return;
 var map={p:'pen',s:'hl',e:'eraser',t:'text',y:'stamp'};
 if(map[k]){ setTool(map[k]); e.stopPropagation(); }
 else if(k==='a'&&st.mode==='ann'){ st.anch=!st.anch; draw(); e.stopPropagation(); }
 else if((k==='escape'||k==='m')&&st.mode==='ann'){ exitAnn(true); e.stopPropagation(); }
 else if(k==='0'&&st.mode==='ann'){ animZ(1,0,0); e.stopPropagation(); } },true);

var BUILD='__BUILD__';
var api={dead:false, version:3, build:BUILD, map:function(){ return MAP; }, scan:function(){ return scan(); }, store:function(){ return store; }, sig:sig,
 relayout:relayout, zoomAt:function(x,y,k){ zoomAt(x,y,k); return Z; }, mode:function(){ return st.mode; }, stavesIn:stavesIn, probe:probe, trace:function(){ return TRACE; }, errors:function(){ return ERR; },
 toggle:function(){ if(!st.hidden){ exitAnn(true); st.hidden=true; mini.style.display='none'; box.style.display='none'; closePops(); } else { st.hidden=false; box.style.display=st.visible?'':'none'; mini.style.display='flex'; } }};
window.__ssAnn3=api;
if(['pen','hl','eraser','text','stamp'].indexOf(st.tool)<0) st.tool='pen';
st.hidden=false; bar.style.display='none'; mini.style.display='flex'; place2(); syncBar();
(function loop(){ if(!api.dead){ place(); requestAnimationFrame(loop); } })();
})();
