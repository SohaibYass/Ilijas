// gallery: one room, a few groups on one line. Small file first, then the sharp one; the old picture stays until the new one can be drawn
const room=$('.g-room');if(room){
const T=$$('.g-tabs a'),tl=$('.g-tabs>div'),sets=T.map(t=>$('.g-set[data-k='+t.dataset.k+']',room)),P=sets.flatMap((s,g)=>$$('.g-tray a',s).map((a,i)=>({a,g,i,cap:a.dataset.cap,h:a.getAttribute('href'),id:a.getAttribute('href').match(/([\w-]+)-2560/)[1]}))),first=sets.map((_,g)=>P.findIndex(p=>p.g===g)),
stage=$('.g-stage',room),pic=$('.g-pic',room),cap=$('.g-cap',room),num=$('.g-num',room),house=$('.g-house',room),say=$('[role=status]',room),sharp=new Set,keep=new Map,file=(p,n)=>p.h.replace('-2560.','-'+n+'.'),lean=!!(navigator.connection&&navigator.connection.saveData);
let at=-1,tok=0,last=0,layer=$('.g-l',pic),run=[],sayT=0,urlT=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),loaded=im=>im.complete&&im.naturalWidth?Promise.resolve():new Promise((y,n)=>{im.addEventListener('load',y,{once:true});im.addEventListener('error',n,{once:true})}),ready=async im=>{await loaded(im);await Promise.race([im.decode().catch(()=>{}),wait(300)]);return im}; // decode() alone can hang in a background tab
const low=p=>{const im=new Image,t=$('img',p.a);im.alt='';im.src=t.complete&&t.naturalWidth?t.currentSrc:file(p,420);return im},
high=p=>{const im=new Image;im.alt=p.cap;im.sizes=Math.round(pic.clientWidth)+'px';im.srcset=[800,1440,2560].map(n=>file(p,n)+' '+n+'w').join(', ');return im};
// the next and the previous picture are fetched before they are asked for
const ahead=i=>{for(const d of[1,-1,2]){const p=P[(i+d+P.length)%P.length];if(!keep.has(p.id+'s'))keep.set(p.id+'s',low(p));if(lean||d===2||sharp.has(p.id)||keep.has(p.id))continue;const im=high(p);keep.set(p.id,im);ready(im).then(()=>sharp.add(p.id),()=>keep.delete(p.id))}}
const settle=()=>{run.forEach(a=>a.finish());run=[];$$('.g-l',pic).forEach(l=>l!==layer&&l.remove())};
const draw=async(i,how)=>{const t=++tok,p=P[i],lo=low(p),hi=high(p),w=setTimeout(()=>t===tok&&pic.classList.add('wait'),350),hr=ready(hi),lr=ready(lo);hr.catch(()=>{});lr.catch(()=>{});
let im;try{im=sharp.has(p.id)?await Promise.race([hr,wait(160).then(()=>lr)]):await Promise.any([lr,hr])}catch(e){im=null}
clearTimeout(w);if(t!==tok){if(!sharp.has(p.id)&&!hi.complete){hi.srcset='';hi.removeAttribute('srcset')}return}
pic.classList.remove('wait');settle();if(!im){im=lo;lo.alt=p.cap}
const old=layer,n=layer=document.createElement('div');n.className='g-l';im.style.transform='';n.append(im);if(im===lo)lo.alt=p.cap;pic.append(n);
if(still||how==='cut'||!n.animate)old.remove();else{const o={duration:how==='fade'?520:560,easing:'cubic-bezier(.22,.8,.2,1)',fill:'both'};
if(how==='fade')run=[n.animate([{opacity:0},{opacity:1}],o),im.animate([{scale:1.05},{scale:1}],o)];
else{const f=how==='back',s=f?-1:1;run=[n.animate([{clipPath:f?'inset(0 100% 0 0)':'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],o),im.animate([{translate:s*12+'% 0'},{translate:'0 0'}],o),old.animate([{translate:'0 0'},{translate:s*-5+'% 0'}],o)]}
run[0].finished.then(()=>{old.remove();run.forEach(a=>a.cancel())},()=>{})}
if(im===lo)hr.then(()=>{if(t!==tok)return;sharp.add(p.id);lo.alt='';n.append(hi);if(!still&&hi.animate)hi.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});ahead(i)},()=>{});else{sharp.add(p.id);ahead(i)}}
const go=(i,how,focus)=>{i=(i+P.length)%P.length;if(i===at)return;const p=P[i],o=P[at],n=sets[p.g].dataset.n,now=performance.now(),quick=now-last<240;last=now;
if(!o||o.g!==p.g){room.dataset.k=T[p.g].dataset.k;sets.forEach((s,g)=>s.classList.toggle('on',g===p.g));$$('img',sets[p.g]).forEach(x=>x.loading='eager');T.forEach((t,g)=>{t.setAttribute('aria-selected',g===p.g);t.tabIndex=g===p.g?0:-1});room.setAttribute('aria-labelledby',T[p.g].id);const t=T[p.g];if(!o)tl.scrollTo({left:t.offsetLeft-tl.offsetLeft-(tl.clientWidth-t.offsetWidth)/2,behavior:'instant'});const hu=sets[p.g].dataset.house;house.hidden=!hu;if(hu)house.href=hu;
if(o&&!still&&!quick&&p.a.animate)$$('a',sets[p.g]).forEach((a,k)=>a.animate([{opacity:0,translate:'0 .5rem'},{opacity:1,translate:'0 0'}],{duration:380,delay:k*14,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}
if(o){o.a.removeAttribute('aria-current');o.a.tabIndex=-1}p.a.setAttribute('aria-current','true');p.a.tabIndex=0;if(focus)p.a.focus({preventScroll:true});{const s=sets[p.g],long=getComputedStyle(s).overflowY==='auto'&&s.scrollHeight>s.clientHeight+2;s.toggleAttribute('data-lenis-prevent',long);if(long)s.scrollTo({top:p.a.offsetTop-(s.clientHeight-p.a.offsetHeight)/2,behavior:o&&o.g===p.g&&!still?'smooth':'auto'})}
at=i;cap.textContent=p.cap;num.textContent=(p.i+1)+' / '+n;stage.href=p.h;stage.setAttribute('aria-label',$('.g-full span',room).textContent+': '+p.cap);
clearTimeout(sayT);if(o)sayT=setTimeout(()=>say.textContent=room.dataset.say.replace('{0}',p.i+1).replace('{1}',n)+': '+p.cap,350);
const hash='#'+sets[p.g].id+(p.i?'/'+p.id:'');clearTimeout(urlT);if(o)urlT=setTimeout(()=>{try{history.replaceState(history.state,'',hash)}catch(e){}},180);$$('a[hreflang]').forEach(a=>a.hash=hash);
if(o)draw(i,quick?'cut':how||(o.g!==p.g?'fade':i>o.i+first[o.g]?'on':'back'))}
const find=()=>{const m=/^#([a-z]+)(?:\/([\w-]+))?$/.exec(location.hash),g=m?sets.findIndex(s=>s.id===m[1]):-1;if(g<0)return -1;const i=m[2]?P.findIndex(p=>p.g===g&&p.id===m[2]):-1;return i<0?first[g]:i};
const step=(d,f)=>go(at+d,P[(at+d+P.length)%P.length].g!==P[at].g?'fade':d>0?'on':'back',f),open=()=>openPictures($$('a',sets[P[at].g]),P[at].i,stage);
// tabs
tl.setAttribute('role','tablist');tl.setAttribute('aria-label',tl.parentNode.getAttribute('aria-label'));tl.parentNode.removeAttribute('aria-label');tl.parentNode.setAttribute('role','presentation');room.setAttribute('role','tabpanel');
T.forEach((t,g)=>{t.id='tab-'+sets[g].id;t.setAttribute('role','tab');t.setAttribute('aria-controls','room');t.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();if(P[at].g!==g)go(first[g],'fade')});
const warm=()=>{const p=P[first[g]];if(!keep.has(p.id+'s'))keep.set(p.id+'s',low(p));$$('img',sets[g]).forEach(i=>i.loading='eager')};t.addEventListener('pointerenter',warm);t.addEventListener('focus',warm);
t.addEventListener('keydown',e=>{const n={ArrowRight:g+1,ArrowLeft:g-1,Home:0,End:T.length-1,' ':g,Enter:g}[e.key];if(n===undefined||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopPropagation();const k=(n+T.length)%T.length;T[k].focus({preventScroll:true});go(first[k]===undefined||P[at].g===k?at:first[k],'fade')})});
// small pictures, buttons, the large picture
P.forEach((p,i)=>{p.a.tabIndex=-1;p.a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();go(i)})});
$('.g-prev',room).onclick=()=>step(-1);$('.g-next',room).onclick=()=>step(1);$('.g-full',room).onclick=open;
let tx=null,ty=0,dx=0;stage.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();if(Math.abs(dx)<10)open();dx=0});
stage.addEventListener('dragstart',e=>e.preventDefault());
const pull=x=>{const l=layer;if(l)l.style.translate=x?x+'px 0':''},drop=()=>{const l=layer,x=l.style.translate;pull(0);if(x&&!still&&l.animate)l.animate([{translate:x},{translate:'0 0'}],{duration:260,easing:'ease-out'})};
stage.addEventListener('touchstart',e=>{dx=0;tx=e.touches.length===1&&!(window.visualViewport&&visualViewport.scale>1.05)?e.touches[0].clientX:null;ty=e.touches[0].clientY},{passive:true});
stage.addEventListener('touchmove',e=>{if(tx===null||e.touches.length>1)return;dx=e.touches[0].clientX-tx;if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.touches[0].clientY-ty)&&!still)pull(dx*.3)},{passive:true});
stage.addEventListener('touchend',()=>{if(tx===null)return;tx=null;if(Math.abs(dx)>40){step(dx<0?1:-1)}drop()},{passive:true});stage.addEventListener('touchcancel',()=>{tx=null;dx=0;drop()},{passive:true});
// arrows work anywhere on the page while the room is in view; Home and End once you are inside it
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||$('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const inside=room.contains(e.target),r=pic.getBoundingClientRect(),tray=!!e.target.closest&&!!e.target.closest('.g-tray');if(!inside&&(e.target!==document.body||r.bottom<80||r.top>innerHeight-80))return;
const g=P[at].g;if(e.key==='ArrowRight')step(1,tray);else if(e.key==='ArrowLeft')step(-1,tray);else if(inside&&e.key==='Home')go(first[g],'back',tray);else if(inside&&e.key==='End')go(first[g]+ +sets[g].dataset.n-1,'on',tray);else return;e.preventDefault()});
// closing the full screen: the room shows the picture you stopped at
$('.box').addEventListener('close',()=>setTimeout(()=>{const i=P.findIndex(p=>p.a===document.activeElement);if(i>=0)go(i,'cut')}));
addEventListener('hashchange',()=>{const i=find();if(i>=0)go(i,'fade')});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const im=layer.lastElementChild;if(im&&im.srcset)im.sizes=Math.round(pic.clientWidth)+'px'},200)});
go(Math.max(0,find()));{const im=layer.lastElementChild;im.sizes=Math.round(pic.clientWidth)+'px';const p=P[at];ready(im).then(()=>{sharp.add(p.id);if(P[at]===p)ahead(at)},()=>{})}
}