// picture viewer. A set is a list of {f: address of the 2560 px file, cap, el: the link it came from}
const box=$('.box');let L=[],at=0,from=null,built='';const bi=$('.box-m img',box),strip=$('.box-t',box),HI='-2560.webp',px=(f,n)=>f.replace(HI,'-'+n+'.webp');
const item=x=>x instanceof Element?{f:x.getAttribute('href'),cap:x.dataset.cap||'',el:x}:{f:x.src2560||x.f||x.href,cap:x.cap||'',el:x.el||null};
function build(){const k=L.map(a=>a.f).join();if(k===built)return;built=k;strip.innerHTML='';L.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',a.cap);const m=new Image;m.loading='lazy';m.alt='';m.src=px(a.f,420);b.append(m);b.onclick=()=>go(i);strip.append(b)});const one=L.length<2;$('.box-p',box).hidden=$('.box-f',box).hidden=strip.hidden=one}
function go(i){flat();at=(i+L.length)%L.length;const a=L[at];bi.removeAttribute('srcset');bi.style.background=`url(${px(a.f,420)}) center/contain no-repeat`;bi.src=px(a.f,1440);bi.srcset=px(a.f,1440)+' 1440w, '+a.f+' 2560w';bi.sizes='100vw';bi.alt=a.cap;$('.box-cap',box).textContent=a.cap;$('.box-n',box).textContent=(at+1)+' / '+L.length;[...strip.children].forEach((b,j)=>j===at?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));const c=strip.children[at];c&&strip.scrollTo({left:c.offsetLeft-strip.clientWidth/2+c.offsetWidth/2,behavior:still?'auto':'smooth'});new Image().src=px(L[(at+1)%L.length].f,1440)}
let vt=null,hit=0;
const swap=(before,act)=>{if(still||!document.startViewTransition){act();return}root.classList.add('vt-box');before&&(before.style.viewTransitionName='pic');const t=document.startViewTransition(()=>{before&&(before.style.viewTransitionName='');act()}),end=()=>{root.classList.remove('vt-box');if(vt===t)vt=null};vt=t;t.finished.then(end,end)};
// a press while the picture is still growing ends the growing and counts
document.addEventListener('pointerdown',()=>{if(vt){hit=performance.now();vt.skipTransition()}},true);document.addEventListener('click',e=>{if(hit&&performance.now()-hit<900&&(e.target===root||e.target===box)){const b=document.elementFromPoint(e.clientX,e.clientY);const k=b&&b.closest('.box button');k&&k.click()}hit=0},true);
// Back closes the picture first: an open picture is a step of its own in the history, taken away again when it is closed by hand
let step=false;const enter=()=>{try{history.scrollRestoration='manual';history.pushState({...(history.state||{}),box:1},'');step=true}catch(e){}},leave=()=>{if(step){step=false;history.back()}};
addEventListener('popstate',()=>{if(box.open){step=false;box.close()}setTimeout(()=>{if(!box.open)history.scrollRestoration='auto'},60)});history.scrollRestoration='auto';
window.openPictures=(list,i=0,start=null)=>{const S=[...list].map(item).filter(a=>a.f);if(!S.length||box.open)return;L=S;build();i=clamp(+i||0,0,L.length-1);const el=start||L[i].el;from=el||document.activeElement;lenis&&lenis.stop();swap(el&&$('img',el),()=>{box.showModal();enter();go(i)})};
document.addEventListener('click',e=>{const a=e.target.closest('[data-zoom]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const g=a.closest('[data-set]'),S=g?$$('[data-zoom]',g):$$('[data-zoom]').filter(x=>!x.closest('[data-set]'));openPictures(S,S.indexOf(a),a)});
$('.box-x',box).onclick=()=>box.close();$('.box-p',box).onclick=()=>go(at-1);$('.box-f',box).onclick=()=>go(at+1);
// back to the page: it only moves when the last picture is on the page and out of sight
const seen=x=>x&&x.isConnected&&x.getClientRects().length>0&&(!x.checkVisibility||x.checkVisibility({visibilityProperty:true,opacityProperty:true}));
box.addEventListener('close',()=>{leave();lenis&&lenis.start();const a=[L[at]&&L[at].el,from].find(seen);if(!a)return;const r=a.getBoundingClientRect(),top=bar.offsetHeight;if(r.bottom<top+40||r.top>innerHeight-40||r.right<20||r.left>innerWidth-20)a.scrollIntoView({block:'center',inline:'center',behavior:'instant'});a.focus({preventScroll:true})});// the page behind stands still for every key
document.addEventListener('keydown',e=>{if(!box.open||e.ctrlKey||e.metaKey||e.altKey)return;const n={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:L.length-1}[e.key];if(n!==undefined){e.preventDefault();go(n)}else if(/^(Arrow|Page)/.test(e.key)||(e.key===' '&&!e.target.closest('button')))e.preventDefault()});
// touch: a swipe turns the page, two taps or two fingers enlarge, one finger then moves the enlarged picture
let zo=1,zx=0,zy=0,T=null,two=false,tap=0,tp=[0,0];
const lens=soft=>{bi.style.transition=soft&&!still?'transform .28s cubic-bezier(.2,.7,.2,1)':'none';bi.style.transform=zo>1?`translate(${zx}px,${zy}px) scale(${zo})`:'';if(zo>1&&bi.sizes!=='300vw')bi.sizes='300vw'},
edge=()=>{const W=bi.clientWidth,H=bi.clientHeight,r=bi.naturalWidth/bi.naturalHeight||16/9,w=Math.min(W,H*r),h=w/r,X=Math.max(0,(w*zo-W)/2),Y=Math.max(0,(h*zo-H)/2);zx=clamp(zx,-X,X);zy=clamp(zy,-Y,Y)},
flat=()=>{if(zo===1&&!bi.style.transform)return;zo=1;zx=zy=0;lens(false)},
spot=t=>{const r=bi.parentNode.getBoundingClientRect();return[t.clientX-r.left-r.width/2,t.clientY-r.top-r.height/2]},
grab=e=>{const a=spot(e.touches[0]);if(e.touches[1]){const b=spot(e.touches[1]);T={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,zo,zx,zy};two=true}else T={x:a[0],y:a[1],zx,zy,t:performance.now(),far:0}};
bi.addEventListener('touchstart',e=>{if(e.touches.length===1)two=false;grab(e)},{passive:true});
bi.addEventListener('touchmove',e=>{if(!T)return;const a=spot(e.touches[0]);if(T.d&&e.touches[1]){const b=spot(e.touches[1]),n=clamp(T.zo*Math.hypot(a[0]-b[0],a[1]-b[1])/T.d,1,5),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;zx=x-(T.x-T.zx)*n/T.zo;zy=y-(T.y-T.zy)*n/T.zo;zo=n;edge();lens(false)}else if(!T.d){T.far=Math.max(T.far,Math.hypot(a[0]-T.x,a[1]-T.y));if(zo>1){zx=T.zx+a[0]-T.x;zy=T.zy+a[1]-T.y;edge();lens(false)}}},{passive:true});
bi.addEventListener('touchend',e=>{if(!T)return;if(e.touches.length){grab(e);return}const a=spot(e.changedTouches[0]),o=T,now=performance.now();T=null;if(zo<1.08&&zo>1){zo=1;zx=zy=0;lens(true)}if(two||o.d){tap=0;return}
if(o.far<12&&now-o.t<300){if(now-tap<330&&Math.hypot(a[0]-tp[0],a[1]-tp[1])<40){tap=0;if(zo>1){zo=1;zx=zy=0}else{zo=2.6;zx=-a[0]*(zo-1);zy=-a[1]*(zo-1);edge()}lens(true)}else{tap=now;tp=a}return}
tap=0;const d=a[0]-o.x;if(zo===1&&Math.abs(d)>45&&Math.abs(d)>Math.abs(a[1]-o.y))go(at+(d<0?1:-1))},{passive:true});
bi.addEventListener('touchcancel',()=>{T=null},{passive:true});box.addEventListener('close',flat);addEventListener('resize',()=>{if(zo>1){edge();lens(false)}});
})();
