(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,still=matchMedia('(prefers-reduced-motion: reduce)').matches,G=window.gsap,move=!still&&!!G&&!!window.ScrollTrigger,rtl=root.dir==='rtl',dr=rtl?-1:1; // dr: -1 where the lines run from right to left. Forward is then to the left: arrow keys, swipes and the way pictures come in
if(!move)root.classList.add('still');
let lenis=null;
if(move){G.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});if(window.Lenis){// turning the wheel round stops what is left of the old movement at once
lenis=new Lenis({lerp:.12,virtualScroll:({deltaY:d})=>{if((lenis.targetScroll-lenis.animatedScroll)*d<0)lenis.targetScroll=lenis.animatedScroll;return true}});lenis.on('scroll',ScrollTrigger.update);G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}}
// a strip that scrolls sideways puts one of its items in the middle, whichever way the strip runs
const centre=(s,x,behavior)=>{const a=s.getBoundingClientRect(),b=x.getBoundingClientRect();s.scrollTo({left:s.scrollLeft+b.left-a.left-(a.width-b.width)/2,behavior})};
// the language button is a choice that lasts: the home page asks for it before it sends anybody to /ar/ (common.py)
document.addEventListener('click',e=>{const a=e.target.closest('a[hreflang]');if(a)try{localStorage.setItem('ilijas-lang',a.hreflang)}catch(x){}});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(p,a,b)=>clamp((p-a)/(b-a));
// links inside the page glide there. Ctrl, Shift and middle click stay with the browser, and Back stops a glide that is still running, so the page really returns
// the home button on the home page goes back to the top without loading the page again: everything is already there and the next scroll runs freely
if(lenis&&$('.flight'))document.addEventListener('click',e=>{const a=e.target.closest('a'),n=u=>u.pathname.replace(/index\.html$/,'');if(!a||a.hash||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.host!==location.host||n(a)!==n(location))return;e.preventDefault();if(location.hash)history.pushState(null,'',location.pathname);lenis.scrollTo(0,{immediate:true,force:true});ScrollTrigger.refresh()});
if(lenis){document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.classList.contains('skip')||a.host!==location.host||a.pathname!==location.pathname)return;const s=document.getElementById(a.hash.slice(1));if(!s)return;e.preventDefault();if(a.hash!==location.hash)history.pushState(null,'',a.hash);s.tabIndex=-1;s.focus({preventScroll:true});s.addEventListener('blur',()=>s.removeAttribute('tabindex'),{once:true});lenis.scrollTo(s,{duration:1,easing:t=>1-(1-t)**4,force:true})});
addEventListener('popstate',()=>{if(!lenis.isStopped){lenis.stop();lenis.start()}})}
// a turned phone or a resized window keeps the section you were looking at
{const S=$$('main>section,main>div,main>nav,.foot');let W=innerWidth,keep=null,t=0,q=0;const top=()=>$('.top').offsetHeight,
note=()=>{q=0;if(t||innerWidth!==W)return;const m=innerHeight/2,s=scrollY>4&&S.find(s=>{const r=s.getBoundingClientRect();return r.top<=m&&r.bottom>m});if(!s){keep=null;return}const r=s.getBoundingClientRect();keep={s,fly:s.matches('.flight')&&r.height>innerHeight*1.5,head:Math.abs(r.top-top())<innerHeight*.25,f:(m-r.top)/r.height,p:clamp(-r.top/(r.height-innerHeight))}},
put=()=>{const r=keep.s.getBoundingClientRect(),y=Math.round(r.top+scrollY+(keep.fly?keep.p*(r.height-innerHeight):keep.head?-top():keep.f*r.height-innerHeight/2));lenis?lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)};
addEventListener('scroll',()=>{q=q||requestAnimationFrame(note)},{passive:true});
addEventListener('resize',()=>{if(innerWidth===W&&!t)return;if(!keep){W=innerWidth;return}clearTimeout(t);requestAnimationFrame(put);t=setTimeout(()=>{window.ScrollTrigger&&move&&ScrollTrigger.refresh();put();W=innerWidth;t=0},260)})}
// very large letters (text enlarged, page not): the bar takes a second row and scrolls away with the page
{const big=()=>root.classList.toggle('big-text',innerWidth/parseFloat(getComputedStyle(root).fontSize)<18);big();addEventListener('resize',big);'ResizeObserver'in window&&new ResizeObserver(big).observe($('.brand'))}
// a picture that does not arrive leaves its calm ground, not the sign of a broken file
{const gone=i=>i.tagName==='IMG'&&i.classList.add('gone');document.addEventListener('error',e=>gone(e.target),true);document.addEventListener('load',e=>e.target.tagName==='IMG'&&e.target.classList.remove('gone'),true);$$('img').forEach(i=>i.complete&&!i.naturalWidth&&i.currentSrc&&gone(i))}
// contact: the chosen house goes into the ready message, also for the mail. Nothing is sent by itself
$$('.ct-h').forEach(h=>{const c=h.closest('.contact'),A=$$('button',h),wa=$('.ct-r a',c),m=$('.ct-m',c),q=$('.ct-q q',c),d=[wa.href,m.href,q.textContent];A.forEach(b=>b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';A.forEach(x=>x.setAttribute('aria-pressed',on&&x===b));[wa.href,m.href,q.textContent]=on?[b.dataset.wa,b.dataset.mail,b.dataset.say]:d}))});
// the bar: marks where you are, and opens the three houses under it
const bar=$('.top'),NB=$$('.nav-b[data-n]',bar),mh=$('.nav-h',bar),mb=$('.nav-b',mh),mm=$('.nav-m',mh);
{const base=NB.find(a=>a.hasAttribute('aria-current')),kind=base&&base.getAttribute('aria-current'),zones=[['homes',$('#homes')],['contact',$('#contact')]].filter(z=>z[1]),mark=a=>NB.forEach(x=>x===a?x.setAttribute('aria-current',x===base?kind:'true'):x.removeAttribute('aria-current'));
if('IntersectionObserver'in window){const on=new Set,ob=new IntersectionObserver(es=>{es.forEach(e=>on[e.isIntersecting?'add':'delete'](e.target));const z=[...zones].reverse().find(z=>on.has(z[1]));mark(z?NB.find(a=>a.dataset.n===z[0]):base)},{rootMargin:'-49% 0px -49% 0px'});zones.forEach(z=>ob.observe(z[1]))}
// under the open menu lies a clear sheet over the whole page: a tap beside the menu closes it and presses nothing else
const sheet=document.createElement('div');sheet.className='nav-x';sheet.setAttribute('aria-hidden','true');bar.after(sheet);let off=0;
let open=false,pin=false,t=0,y0=0,since=0;const warm=()=>$$('img',mm).forEach(i=>i.loading='eager'),set=(v,p=false)=>{clearTimeout(t);if(v&&!open)y0=scrollY;open=v;pin=v&&p;clearTimeout(off);v?sheet.classList.add('on'):off=setTimeout(()=>sheet.classList.remove('on'),350);mm.classList.toggle('on',v);mb.setAttribute('aria-expanded',v)};
mb.setAttribute('role','button');mb.setAttribute('aria-controls','nav-m');set(false);
addEventListener('load',()=>(window.requestIdleCallback||setTimeout)(warm,{timeout:6000}));
mh.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(t);open||set(true)}});mh.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!pin)t=setTimeout(()=>set(false),220)});
mb.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();const now=performance.now();if(open&&pin){if(now-since>450)set(false)}else{since=now;set(true,true)}});mb.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();mb.click()}if(e.key==='ArrowDown'){e.preventDefault();set(true,true);$('a',mm).focus()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){const f=mm.contains(document.activeElement);set(false);f&&mb.focus()}});document.addEventListener('pointerdown',e=>{if(open&&!mh.contains(e.target))set(false)});
mm.addEventListener('keydown',e=>{const A=$$('a',mm),i=A.indexOf(document.activeElement),d={ArrowDown:1,ArrowRight:dr,ArrowUp:-1,ArrowLeft:-dr}[e.key],n=d?i+d:e.key==='Home'?0:e.key==='End'?A.length-1:null;if(n===null||i<0)return;e.preventDefault();n<0?mb.focus():A[Math.min(n,A.length-1)].focus()});
mh.addEventListener('focusout',e=>{if(open&&e.relatedTarget&&!mh.contains(e.relatedTarget))set(false)});addEventListener('scroll',()=>{if(open&&Math.abs(scrollY-y0)>80)set(false)},{passive:true});addEventListener('pageshow',e=>e.persisted&&set(false))}
// text switch (.sw): fades only where more words wait, and keeps the chosen one in view
$$('.sw').forEach(s=>{const f=()=>{const m=s.scrollWidth-s.clientWidth,x=Math.abs(s.scrollLeft);s.style.setProperty('--fa',x>4?'2.6rem':'0px');s.style.setProperty('--fb',m>4&&x<m-4?'2.6rem':'0px')};s.addEventListener('scroll',f,{passive:true});if('ResizeObserver'in window)new ResizeObserver(f).observe(s);document.fonts.ready.then(f);f();
new MutationObserver(es=>{const b=es.map(e=>e.target).find(b=>b.parentNode===s&&['aria-selected','aria-pressed','aria-current'].some(k=>b.hasAttribute(k)&&b.getAttribute(k)!=='false'));if(b&&s.scrollWidth>s.clientWidth+4)centre(s,b,still?'auto':'smooth')}).observe(s,{subtree:true,attributes:true,attributeFilter:['aria-selected','aria-pressed','aria-current']})});
// headlines: words rise once. Always whole words, never letters: Arabic letters are joined
function rise(el){const t=el.textContent.trim();el.innerHTML='<span class="sr">'+t+'</span><span aria-hidden="true">'+t.split(/[ \n]+/).map(w=>`<span class="wm"><span class="w">${w}</span></span>`).join(' ')+'</span>';G.fromTo($$('.w',el),{yPercent:125,rotate:4*dr},{yPercent:0,rotate:0,duration:.55,ease:'power4.out',stagger:.03,scrollTrigger:{trigger:el,start:'top 108%',once:true}})}
if(move)document.fonts.ready.then(()=>{$$('[data-rise]').forEach(rise);ScrollTrigger.refresh()});
if(move){$$('.contact .back').forEach(i=>G.fromTo(i,{yPercent:-4,scale:1.1},{yPercent:4,scale:1.1,ease:'none',scrollTrigger:{trigger:i.parentNode,start:'top bottom',end:'bottom top',scrub:true}}));}

{
const fl=$('.flight');
// ---------------------------------------------------------------- the flight
// F: the frames that exist for this screen shape; everything below counts in places of that list. P: how far along the way each one lies, by movement, so equal scrolling moves the picture equally (flight_web.py). Every picture is drawn exactly as it is, never moved or bent
if(fl&&move){let F=[],N=1,P=[0];const cv=$('.t-fly',fl),cx=cv.getContext('2d',{alpha:false}),says=$$('.t-say',fl),open=$('.t-open',fl),veil=$('.t-veil',fl),sh=$('.t-sharp',fl),post=$('.t-poster',fl);let gauge=1,aim=-1,kind='',im=[],shown=-1,want=0,tok=0,bm={},pend={},busy=0,rest=0,sid=-1,pick=null,blob='',at=0,pos=0,vel=0,begun=false,more=()=>{};
const con=navigator.connection,lean=con&&(con.saveData||/2g/.test(con.effectiveType||'')),url=(i,x='')=>fl.dataset.flight+kind+'/'+String(F[i]|0).padStart(3,'0')+(F[i]%1?'_5':'')+x+'.webp?'+fl.dataset.v,past=()=>scrollY>fl.offsetTop+fl.offsetHeight;
function load(){const k=innerHeight>innerWidth?'h':'w';if(k===kind)return;kind=k;F=JSON.parse(fl.dataset[k]);N=F.length;P=JSON.parse(fl.dataset['p'+k]);const at01=v=>v>180?2:P[F.findIndex(x=>x>=v)];says.forEach(e=>[e.A,e.B]=e.dataset[k].split(',').map(v=>at01(+v)));pos=place(at);want=Math.round(pos);im=[];shown=-1;blur();for(const x in bm)bm[x].close();bm={};pend={};const t=++tok;gauge=k==='w'&&innerHeight<500?2:1;const rq=[],again=[],ok=(i,s)=>!rq[i]&&(i%s===0||i===N-1);let run=0,took=300,ends=[];
// what to fetch next: the picture under a visitor who stands still, then a thin set over the whole way, then the stretch ahead. On the move it starts where the page will be when the picture arrives, and takes bigger steps if the line cannot keep up. The rest follows once the flight has begun
const pull=()=>{if(past())return;const g=lean?8:gauge,s=dir||1,lead=dir?Math.min(40,Math.round(vel*took/1000)):0,scan=(from,to,step)=>{for(let q=from;q<=to;q++){const i=want+s*q;if(i<0||i>=N)return;if(ok(i,step))return i}},// on the move only what still lies ahead, first what the page will reach when it arrives
thin=step=>{const c=clamp(want+s*lead,0,N-1);let b;for(let i=0;i<N;i++)if(ok(i,step)&&(!dir||s*(i-want)>=0)&&(b===undefined||Math.abs(i-c)<Math.abs(b-c)))b=i;return b};
if(!dir&&ok(want,g))return want;let i=thin(16);if(i!==undefined)return i;if(lean)return thin(8);
const rate=ends.length>3?(ends.length-1)*1000/Math.max(1,performance.now()-ends[0]):99,big=dir&&vel>rate*1.15?Math.min(16,2**Math.ceil(Math.log2(vel/rate)))*g:g;
for(const st of new Set([big,g]))if((i=scan(lead,lead+(begun?48:24),st))!==undefined)return i;
if((i=thin(8))!==undefined)return i;if(begun&&(i=scan(0,N,g))!==undefined)return i;for(let q=1;q<=(begun?N:20);q++)for(i of[want-q,want+q])if(i>=0&&i<N&&ok(i,g))return i;if(g>1&&!lean&&begun)return scan(0,N,1)??thin(1)};
const get=u=>location.protocol==='file:'?new Promise((y,n)=>{const a=new Image;a.onload=()=>y(a);a.onerror=n;a.src=u}):fetch(u).then(r=>r.ok?r.blob():Promise.reject(404)),
next=()=>{while(run<8&&t===tok){const i=pull();if(i===undefined)return;rq[i]=1;run++;const t0=performance.now();get(url(i)).then(a=>{if(t!==tok)return;const now=performance.now();took+=(now-t0-took)*.2;ends.push(now);ends.length>12&&ends.shift();im[i]=a;warm()}).catch(x=>{if(x!==404&&!again[i]&&t===tok){again[i]=1;setTimeout(()=>{rq[i]=0;next()},2500)}}).then(()=>{run--;next()})}};more=next;next()}
// place in the list for a part p of the way, with what lies between two pictures behind the point
function place(p){if(N<2)return 0;let i=Math.min(N-2,pos|0);while(i>0&&P[i]>p)i--;while(i<N-2&&P[i+1]<=p)i++;return i+clamp((p-P[i])/(P[i+1]-P[i]||1),0,1)}
// the nearest loaded picture that is not ahead of the page: what arrives later then always lies forward and nothing has to step back. Only when that one is more than 16 places behind (a jump on a slow line) the nearest on either side is taken
let way=1;function near(m){let b=-1,f=-1;for(let d=0;d<N&&(b<0||f<0);d++){if(b<0&&m[want-d*way])b=want-d*way;if(f<0&&m[want+d*way])f=want+d*way}if(b<0&&shown<0&&Math.abs(f-want)>16)return -1;return b<0||f>=0&&Math.abs(b-want)>16&&Math.abs(f-want)<Math.abs(b-want)?f:b}
// this many pictures lie ready on both sides, so turning round needs nothing new
const span=innerWidth<600||innerHeight<500?8:12;
function warm(){if(past())return;const n=near(im);if(n<0)return;for(const x in bm)if(Math.abs(x-want)>span+1&&+x!==n){bm[x].close();delete bm[x]}const c=[n];for(let d=1;d<=span;d++)c.push(want+d*way,want-d*way);for(const x of c)if(busy<4&&im[x]&&!bm[x]&&!pend[x]){const t=tok;pend[x]=1;busy++;createImageBitmap(im[x]).then(b=>{if(t===tok&&!past())bm[x]=b;else b.close()},()=>{if(t===tok)delete im[x]}).then(()=>{busy--;if(t===tok)delete pend[x];paint();warm()})}}
// moving pictures are light; the moment you stop, the same picture arrives in full sharpness. Where you stop, the exact picture comes before all others and only that one is sharpened
function blur(){sid=-1;sh.classList.remove('on')}
let drawn=null;function draw(){const a=bm[shown];if(!a||drawn===a)return;drawn=a;if(cv.width!==a.width||cv.height!==a.height){cv.width=a.width;cv.height=a.height}cx.drawImage(a,0,0)}
function sharpen(){clearTimeout(rest);pick&&pick.abort();if(lean||past())return;rest=setTimeout(async()=>{const i=shown,t=tok;if(i<=0||i===sid||!lean&&Math.abs(i-want)>=gauge)return;aim=i;try{let u=url(i,'x');if(location.protocol!=='file:'){pick=new AbortController;const r=await fetch(u,{signal:pick.signal});if(!r.ok)return;u=URL.createObjectURL(await r.blob())}if(t!==tok||i!==shown){u[0]==='b'&&URL.revokeObjectURL(u);return}sh.src=u;blob&&URL.revokeObjectURL(blob);blob=u[0]==='b'?u:'';await sh.decode()}catch(e){return}finally{if(aim===i)aim=-1}if(t===tok&&i===shown){sid=i;sh.classList.add('on')}},400)}
// a picture slightly ahead stays until the page has caught up with it: the flight never steps back while you move on
let dir=0,calm=0,then=0;
function paint(){pickup();draw()}
// a stand-in must lie close to the wanted picture, otherwise the last one stays: never a flash of another place. What lies between the picture shown and the wanted one is always welcome. Before the first one the still poster stays until the exact picture is there
function pickup(){let b=near(bm);const gap=i=>i<0?999:Math.abs(i-want),far=lean?8:shown<0&&!dir?gauge-1:shown>=0&&gap(shown)>24&&dir?12:6;if(gap(b)>far&&!(shown>=0&&b>=0&&(b-shown)*(want-b)>0)){b=-1;for(let d=0;d<=far&&b<0;d++)b=bm[want+d]?want+d:bm[want-d]?want-d:-1}if(b<0||b===shown||(shown>=0&&gap(b)>=gap(shown)))return;if(shown>=0&&(b-shown)*dir<0&&Math.abs(shown-want)<=4)return;shown=b;if(sid>=0&&sid!==b)blur();cv.classList.toggle('ready',b>0||!post.naturalWidth);sharpen()}
function set(p){at=p;pos=place(p);side();begun=begun||p>.004;const to=Math.round(pos);if(to!==want){if(sid>=0)blur();const now=performance.now(),v=Math.abs(to-want)*1000/Math.max(8,now-then);vel+=(Math.min(v,240)-vel)*(now-then>300?1:.2);then=now;way=dir=Math.sign(to-want);clearTimeout(calm);calm=setTimeout(()=>{dir=0;vel=0;paint();more();if(sid!==shown&&aim!==shown)sharpen()},160)}want=to;paint();warm();more();tell(p)}
// the texts come and go on their own as the flight passes them: there or gone, never half, and nothing to work out in between
function put(e,v){v=!!v;if(e.K===v)return;e.K=v;e.classList.toggle('in',v);e.style.opacity=v?1:0;e.style.visibility=v?'visible':'hidden'}
function tell(p){put(open,p<.1);let any=p<.1||says.length&&p>says[0].A+.0225&&p<says.at(-1).B;for(const s of says){const v=p>s.A+.0225&&p<s.B-.0225;any=any||v;put(s,v)}if(veil.K!==any){veil.K=any;veil.style.opacity=any?1:0}}
// upright screens narrower than the picture: from picture 106 to 130 the view moves to its right edge, where the tower of the house stands, and back to the middle before the door
const cam=$('.t-cam',fl);let sx='';function side(){const j=pos|0,n=kind==='h'?F[j]+(F[Math.min(N-1,j+1)]-F[j])*(pos-j):0,u=soft(ease(n,106,130))-soft(ease(n,158,176)),v=kind==='h'?(50+50*u).toFixed(1)+'% 50%':'';if(v!==sx){sx=v;cam.style.setProperty('--ox',v||'50% 50%');}}
const soft=p=>p*p*(3-2*p);
// the flight follows the page like a soft spring: it gains and loses speed gradually, so single turns of the wheel flow into each other instead of kicking and stopping; under a finger it stays close to the finger. When the page turns round it lets go of the old direction at once
const T=matchMedia('(pointer:coarse)').matches?30:110;let goal=0,run0=0,v0=0,glides=false;function glide(t,dt){const s=Math.min(dt,50);if(v0*(goal-run0)<0)v0=0;const x=run0-goal,q=(v0+x/T)*s,E=Math.exp(-s/T);let r=(x+q)*E;v0=(v0-q/T)*E;if(r*x<0){r=0;v0=0}run0=goal+r;if(Math.abs(r)<2e-5){run0=goal;v0=0;glides=false;G.ticker.remove(glide)}set(run0)}
ScrollTrigger.create({trigger:fl,start:'top top',end:'bottom bottom',onUpdate:s=>{goal=s.progress;if(!glides){glides=true;G.ticker.add(glide)}},onRefresh:s=>{goal=run0=s.progress;v0=0;set(goal)}});
// far below the flight nothing of it stays unpacked
ScrollTrigger.create({trigger:fl,start:'top bottom',end:'bottom top',onLeave(){for(const x in bm)bm[x].close();bm={}},onEnterBack(){warm();more()}});addEventListener('pagehide',()=>{for(const x in bm)bm[x].close();bm={}});addEventListener('pageshow',e=>{e.persisted&&warm()});
load();set(run0);addEventListener('resize',load);
// the first drawing of the sections below costs the graphics card a quarter of a second, and it would fall into the flight just before the door. So they are drawn once behind the opening picture while the first view stands still
addEventListener('load',()=>setTimeout(()=>{if(scrollY>5)return;const c=[];let s=fl.nextElementSibling;for(let i=0;i<3&&s;i++,s=s.nextElementSibling)if(s.tagName==='SECTION'){const k=s.cloneNode(true);k.removeAttribute('id');k.setAttribute('aria-hidden','true');k.inert=true;k.style.cssText='position:fixed;left:0;right:0;top:0;height:100vh;overflow:hidden;z-index:-1;pointer-events:none;content-visibility:visible';c.push(k)}
const step=()=>{const k=c.shift();if(!k)return;fl.append(k);setTimeout(()=>{k.remove();scrollY>5||step()},350)};step()},350))}

}
{
// "Which one is yours?". Every plot and number is a plain link; this adds light, label, the two views and the way in
const sec=$('.f-homes');if(sec){const view=$('.f-view',sec),frame=$('.f-frame',sec),pan=$('.f-pan',sec),tip=$('.f-tip',sec),pins=$$('.f-pin',sec),nos=$$('.no',sec),sw=$('.f-sw',sec),pic=$('.f-pic',sec),img=$('img',pic),hi=$('.f-hi',sec),data=JSON.parse(sec.dataset.pics),phone=matchMedia('(max-width:599px) and (orientation:portrait)'),fine=matchMedia('(hover:hover)').matches;
// at the end of the picture a further swipe does nothing: without this the browser would take it as "one page back"
let tx=0,ty=0;pan.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});pan.addEventListener('touchmove',e=>{const x=e.touches[0].clientX-tx,y=e.touches[0].clientY-ty;if(e.cancelable&&e.touches.length===1&&Math.abs(x)>Math.abs(y)&&(x>0?pan.scrollLeft<1:pan.scrollLeft>pan.scrollWidth-pan.clientWidth-2))e.preventDefault()},{passive:false});
let show='';const grounds={};let more=null,going=0,hold=0;const pinOf=n=>pins.find(p=>p.dataset.n===n),pair=()=>phone.matches?['low_wide','up']:['low_wide','wide'],
// ---------------- the light on the ground. White in a mask = shown: outside = everything but plot and house, inside = plot and house, both without the houses that stand in front of them; ground = where the line may lie, so it runs behind houses and trees
glow=n=>{if(!n||!show){hi.classList.remove('on');return}const s=$('svg.f-svg[data-k="'+show+'"]',sec),A=$$('a',s),i=A.findIndex(a=>a.dataset.n===n),key=show+n;if(i<0)return;if(hi.dataset.key!==key){hi.dataset.key=key;const[,,w,h]=s.getAttribute('viewBox').split(' ').map(Number),d=data[show],H0=show==='up'?w*1.25:w*.5625,all=(x,f)=>$$('polygon',x).map(p=>`<polygon points="${p.getAttribute('points')}" fill="${f}"/>`).join(''),house=(x,f)=>`<polygon points="${$$('polygon',x)[1].getAttribute('points')}" fill="${f}"/>`,box=`x="0" y="0" width="${w}" height="${h}"`,big=`x="-40" y="-40" width="${w+80}" height="${h+80}"`,
way=(k,f)=>A[i].dataset[k]?`<path d="${A[i].dataset[k]}" fill="${f}"/>`:'',P=$('polygon',A[i]).getAttribute('points'),front=A.slice(i+1),u=w/frame.clientWidth,M=(id,c)=>`<mask id="${id}" maskUnits="userSpaceOnUse" ${big} style="mask-type:luminance">${c}</mask>`;hi.setAttribute('viewBox','0 0 '+w+' '+h);hi.setAttribute('preserveAspectRatio','none');
hi.innerHTML=`<defs>${M('f-out',`<rect ${big} fill="#fff"/>${all(A[i],'#000')}${way('lit','#000')}${way('dark','#fff')}${house(A[i],'#000')}${front.map(x=>house(x,'#fff')).join('')}`)}${M('f-in',all(A[i],'#fff')+way('lit','#fff')+way('dark','#000')+house(A[i],'#fff')+front.map(x=>house(x,'#000')).join(''))}${M('f-gr',d.g?`<rect ${big} fill="#fff"/><image href="${d.g}" x="0" y="${-d.y*H0}" width="${w}" height="${H0}" preserveAspectRatio="none"/>`:`<rect ${big} fill="#fff"/>${A.map(x=>house(x,'#000')).join('')}`)}<filter id="f-bl" filterUnits="userSpaceOnUse" ${big}><feGaussianBlur stdDeviation="${Math.max(9,4.5*u)}"/></filter></defs><g><rect ${box} fill="#000" fill-opacity=".28" mask="url(#f-out)"/></g><rect class="f-lit" ${box} mask="url(#f-in)"/><g mask="url(#f-gr)" fill="none" stroke-linejoin="round"><polygon points="${P}" stroke="#ffe2a8" stroke-opacity=".95" stroke-width="${Math.max(12,6*u)}" filter="url(#f-bl)"/><polygon points="${P}" stroke="#fff6e0" stroke-width="${Math.max(4.5,2.1*u)}"/></g>`;hi.getBoundingClientRect()}hi.classList.add('on')},
// ---------------- light: plot, number and label belong together
lit=n=>{$$('.on[data-n]',sec).forEach(x=>x.classList.remove('on'));glow(n);if(!n){tip.classList.remove('on');return}$$('[data-n="'+n+'"]',sec).forEach(x=>x.classList.add('on'));const p=pinOf(n);if(!fine||!p)return;tip.textContent=p.dataset.label;const v=view.getBoundingClientRect(),b=p.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,cx=b.left+b.width/2-v.left,cy=b.top+b.height/2-v.top,own=$$('svg[data-k="'+show+'"] a[data-n="'+n+'"] polygon',sec)[1].getBoundingClientRect(),taken=[...pins.filter(x=>x!==p).map(x=>x.getBoundingClientRect()),...(sw?[sw.getBoundingClientRect()]:[])],homes=$$('svg[data-k="'+show+'"] a[data-n]',sec).filter(a=>a.dataset.n!==n).map(a=>$$('polygon',a)[1].getBoundingClientRect());
// the nearest place that covers no other number, not the switch and no house, or it would seem to belong to that one
let best=null;for(const dy of[-h/2-32,own.bottom-v.top-cy+h/2+10,own.top-v.top-cy-h/2-10,...Array.from({length:31},(_,j)=>j*10-150)])for(let i=0;i<81;i++){const dx=(i%2?1:-1)*Math.ceil(i/2)*10,near=Math.hypot(dx*.5,dy);if(best&&near>=best[0])continue;const x=cx+dx-w/2,y=cy+dy-h/2,on=(r,a,c)=>x<r.right-v.left+a&&x+w>r.left-v.left-a&&y<r.bottom-v.top+c&&y+h>r.top-v.top-a;if(x<5||y<3||x+w>v.width-5||y+h>v.height-8)continue;let cost=near+(on(b,5,14)?2000:0)+(on(own,2,2)?300:0);for(const r of taken)if(on(r,5,14))cost+=1000;for(const r of homes)if(on(r,0,0))cost+=120;if(!best||cost<best[0])best=[cost,x,y]}if(!best)best=[0,8,8];
tip.style.transform=`translate(${best[1]}px,${best[2]}px)`;tip.classList.add('on')},
// ---------------- the page and its large picture are on their way before the finger is up
warmed={},warm=n=>{const p=pinOf(n);if(!p||warmed[n]||location.protocol==='file:')return;warmed[n]=1;fetch(p.href).then(r=>r.text()).then(t=>{const m=new DOMParser().parseFromString(t,'text/html').querySelector('.n-1');if(!m)return;const i=new Image;i.fetchPriority='high';i.sizes=m.sizes;i.srcset=m.getAttribute('srcset')}).catch(()=>{warmed[n]=0})},
of=e=>{const a=e.target.closest&&e.target.closest('a[data-n]');return a&&sec.contains(a)?a:null};
let asleep=null,px=0,py=0;sec.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY},{passive:true});sec.addEventListener('pointermove',e=>{if(!asleep||e.clientX===px&&e.clientY===py)return;asleep=null;const a=of(e);a&&e.pointerType==='mouse'&&lit(a.dataset.n)},{passive:true});
sec.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||going||asleep)return;const a=of(e);lit(a?a.dataset.n:'');if(a)setTimeout(()=>a.matches(':hover')&&warm(a.dataset.n),60)});view.addEventListener('pointerleave',()=>going||lit(''));
sec.addEventListener('focusin',e=>{const a=of(e);if(a&&a.matches(':focus-visible')){lit(a.dataset.n);warm(a.dataset.n)}});sec.addEventListener('focusout',()=>going||lit(''));sec.addEventListener('pointerdown',e=>{const a=of(e);if(!a)return;warm(a.dataset.n);if(e.pointerType!=='mouse'){clearTimeout(hold);hold=setTimeout(()=>going||lit(a.dataset.n),110)}},{passive:true});sec.addEventListener('pointercancel',()=>{clearTimeout(hold);going||lit('')});sec.addEventListener('pointerup',e=>{clearTimeout(hold);if(e.pointerType!=='mouse')setTimeout(()=>going||lit(''),350)});
// ---------------- the way in: the picture comes closer to the plot, and the page of the house takes over while it still moves
const rest=()=>{clearTimeout(going);going=0;sec.classList.remove('go');frame.style.transition='none';frame.style.transform='';lit('');frame.offsetWidth;frame.style.transition=''};
sec.addEventListener('click',e=>{const a=of(e);if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||still)return;e.preventDefault();if(going)return;const n=a.dataset.n,p=pinOf(n),v=view.getBoundingClientRect(),b=p.getBoundingClientRect(),x=b.left+b.width/2-v.left,y=b.bottom-v.top+v.height*.05,sl=pan.scrollLeft,wide=frame.offsetWidth,s=wide>v.width+2?1.8:2.5;warm(n);lit(n);tip.classList.remove('on');sec.classList.add('go');
frame.style.transition='transform .72s cubic-bezier(.5,.05,.25,1)';frame.style.transform=`translate(${clamp(v.width/2+sl-(x+sl)*s,v.width+sl-wide*s,sl)}px,${clamp(v.height/2-y*s,v.height*(1-s),0)}px) scale(${s})`;
const vt='CSSViewTransitionRule'in window;going=setTimeout(()=>{try{vt?sessionStorage.removeItem('f-in'):sessionStorage.setItem('f-in','1')}catch(x){}location.href=p.href;going=setTimeout(rest,7000)},600)});
// back again: the picture is at rest, also when the browser has kept the whole page. It gives the focus back to the plot that was clicked, sometimes a moment later, and acts as if the mouse still stood there: no light before the mouse has really moved
const quiet=()=>{sec.contains(document.activeElement)&&document.activeElement.blur();rest()};addEventListener('pageshow',e=>{if(e.persisted){asleep=1;quiet();setTimeout(quiet,0)}});addEventListener('keydown',e=>e.key==='Escape'&&going&&rest());
// ---------------- close view and overview
const base=()=>phone.matches?'up':data.low_wide?'low_wide':'wide',
load=k=>{if(more&&more.dataset.k===k)return more;more&&more.remove();more=new Image;more.className='f-more';more.alt='';more.dataset.k=k;more.sizes=phone.matches?'720px':img.sizes;more.srcset=data[k].s;more.style.setProperty('--o',data[k].y);const low=base()===pair()[0];pic.classList.toggle('f-low',low);pic.classList.toggle('f-high',!low);more.classList.add(low?'f-high':'f-low');more.style.opacity=low?'calc(1 - var(--L))':'var(--L)';pic.after(more);return more},
look=async(k,soft)=>{show=k;const low=k===pair()[0];if(k!==base()){const m=load(k);try{await m.decode()}catch(e){}if(show!==k)return}const ph=phone.matches;if(ph&&soft){sec.classList.add('swap');await new Promise(r=>setTimeout(r,210));if(show!==k)return}if(!soft||ph)view.style.transition='none';sec.style.setProperty('--L',low?1:0);if(!soft||ph){view.offsetWidth;view.style.transition=''}sec.dataset.show=k;pan.scrollLeft=ph&&low?frame.offsetWidth*.46-pan.clientWidth/2:0;sec.classList.remove('swap');const g=data[k].g;if(g&&!grounds[k]){grounds[k]=new Image;grounds[k].src=g}lit('');press(low)},
press=low=>sw&&$$('button',sw).forEach(x=>x.setAttribute('aria-pressed',(x.dataset.v==='low')===low)),
start=()=>{const[lo,hi]=pair();if(more){more.remove();more=null}let k=base();try{const s=sessionStorage.getItem('f-view');if(s&&data[lo])k=s==='low'?lo:hi}catch(e){}look(k,false)};
if(sw){sw.hidden=false;const other=()=>{const[lo,hi]=pair();data[lo]&&load(base()===lo?hi:lo)};sw.addEventListener('pointerenter',other);if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){other();o.disconnect()}},{rootMargin:'0px 0px -20% 0px'});o.observe(view)}
sw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||going)return;const[lo,hi]=pair(),low=b.dataset.v==='low',k=low?lo:hi;if(k===show)return;press(low);try{sessionStorage.setItem('f-view',b.dataset.v)}catch(x){}look(k,!still)})}
start();phone.addEventListener('change',start);
// ---------------- the designs: the others go quiet, but stay links
const F=$$('.f-fil button',sec),T=Object.fromEntries(pins.map(p=>[p.dataset.n,p.dataset.t]));F.forEach(b=>b.addEventListener('click',()=>{F.forEach(x=>x.setAttribute('aria-pressed',x===b));[...pins,...nos].forEach(x=>x.classList.toggle('off',!!b.dataset.f&&T[x.dataset.n]!==b.dataset.f))}))}

}
{
// materials: a point on the porch or a texture shows the close-up
const press=(all,f)=>all.forEach(x=>x.setAttribute('aria-pressed',f(x)));
const PT=$$('.r-pt,.r-tex button');PT.forEach(b=>b.onclick=()=>{const m=b.dataset.m;press(PT,x=>x.dataset.m===m);$$('.r-sm').forEach(s=>s.classList.toggle('on',s.dataset.m===m))});
// points and flags stay away until their picture is there. A name that would be cut off at the edge of the photograph flies to the other side
[['.r-photo','.r-stage img'],['.r-map','img']].forEach(([a,b])=>{const x=$(a),i=x&&$(b,x);if(!i||i.complete&&i.naturalWidth)return;x.classList.add('wait');i.addEventListener('load',()=>x.classList.remove('wait'),{once:true})});
{const ph=$('.r-photo');if(ph){const P=$$('.r-pt',ph).map(b=>[b,b.classList.contains('l')]),fit=()=>{const r=ph.getBoundingClientRect();P.forEach(([b,l])=>{b.classList.toggle('l',l);const s=$('span',b),q=s.getBoundingClientRect();if(!l&&q.right>r.right-4)b.classList.add('l');else if(l&&q.left<r.left+4)b.classList.remove('l')})};fit();document.fonts.ready.then(fit);'ResizeObserver'in window&&new ResizeObserver(fit).observe(ph)}}
// map: a city shows its line from the homes, chosen in the list or on its flag
const FAR=$$('.r-far button'),PIN=$$('.r-pin[data-p]'),city=k=>{press(FAR,b=>b.dataset.to===k);press(PIN.filter(p=>p.tagName==='BUTTON'),p=>p.dataset.p===k);$$('.r-map g').forEach(g=>g.classList.toggle('on',g.dataset.l===k));PIN.forEach(p=>p.classList.toggle('on',p.dataset.p===k))};
FAR.forEach(b=>b.onclick=()=>city(b.dataset.to));PIN.forEach(p=>p.onclick=()=>city(p.dataset.p));
// the last scene: day, then the light goes down once. The switch works from the first moment and wins over the clock
const sc=$('.ct-scene');
if(sc){const p=$('.ct-p',sc),W=$$('.ct-w button',sc),set=v=>{p.classList.toggle('day',v==='day');press(W,b=>b.dataset.w===v)};let io=null,t=0;
W.forEach(b=>b.onclick=()=>{io&&io.disconnect();clearTimeout(t);p.classList.remove('slow');set(b.dataset.w)});
if(move&&'IntersectionObserver'in window){p.classList.add('now','slow');set('day');p.offsetWidth;p.classList.remove('now');io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();t=setTimeout(()=>set('evening'),700)},{rootMargin:'0px 0px -55% 0px'});io.observe(sc)}}
$$('.r-faq details,.r-credit details').forEach(d=>d.addEventListener('toggle',()=>move&&ScrollTrigger.refresh()));

}
{
// hero: the photograph drifts a little behind the name plate
if(move){const hh=$('.h-photo .back');hh&&G.fromTo(hh,{scale:1},{scale:1.08,yPercent:4,ease:'none',scrollTrigger:{trigger:hh.parentNode,start:'top top',end:'bottom top',scrub:true}});
const hi=$('.h-name h1');hi&&document.fonts.ready.then(()=>G.from(hi,{yPercent:45,opacity:0,duration:.9,ease:'power4.out'}));
// the floor plan is drawn once, line by line
const pl=$('.h-paper .planw');if(pl){const L=$$('path[pathLength]',pl),nos=$$('.no',pl),F=$$('path:not([pathLength]),rect,ellipse,circle.f-wood,circle.f-cloth',pl);G.set(L,{strokeDasharray:'1 1',strokeDashoffset:1});G.set(nos,{opacity:0});const tl=G.timeline({scrollTrigger:{trigger:pl,start:'top 82%',once:true},onComplete:()=>G.set(L,{clearProps:'strokeDasharray,strokeDashoffset'})});tl.from(F,{opacity:0,duration:.6,stagger:{amount:.5}},0).to(L,{strokeDashoffset:0,duration:.5,ease:'power1.inOut',stagger:{amount:1}},0).to(nos,{opacity:1,duration:.3,stagger:.08},1.1)}}
// floor plan, front, side: one sheet at a time
const tabs=$$('.h-tabs [role=tab]');if(tabs.length){const draws=()=>$$('.h-pd img').forEach(i=>{i.loading='eager';if(i.dataset.f){i.srcset=i.dataset.s;i.src=i.dataset.f;delete i.dataset.f}}),pick=(b,focus)=>{draws();tabs.forEach(x=>{const on=x===b,p=document.getElementById(x.getAttribute('aria-controls')),was=p.classList.contains('on');x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;p.classList.toggle('on',on);const im=$('.h-pd img',p);if(on&&!was&&im&&move)G.fromTo(im,{clipPath:rtl?'inset(0% 0% 0% 100%)':'inset(0% 100% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.8,ease:'power2.inOut',clearProps:'clipPath'})});focus&&b.focus()};
tabs.forEach((b,i)=>{b.addEventListener('click',()=>pick(b));b.addEventListener('keydown',e=>{const k={ArrowRight:i+dr,ArrowLeft:i-dr,Home:0,End:tabs.length-1}[e.key];if(k===undefined)return;e.preventDefault();pick(tabs[(k+tabs.length)%tabs.length],true)})});
// the drawings wait until the sheet comes near (house.py takes their addresses away before the browser sees them)
if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){draws();o.disconnect()}},{rootMargin:'60% 0px'});o.observe($('.h-paper'))}else draws()}
// the house on its plinth: frames from all around, coarse first, turned by hand with a little weight
const tu=$('[data-turn]');if(tu&&'createImageBitmap'in window){const box=$('.turn-s',tu),cv=$('canvas',box),cx=cv.getContext('2d'),im=[],n=72,shot=$('img',box),dial=$$('.h-dial path',box),views=$$('[data-to]',tu),inp=$('input',box),mi=tu.dataset.flip?-1:1;let a=0,v=0,down=null,seen=false,near=false,moved=false,hand=false,raf=0,on=false,sz=0,poor=false,drawn=-1,auto=0,spun=0,goal=null,t0=0;
const url=i=>tu.dataset.turn+String(i).padStart(3,'0')+'-'+sz+'.webp?'+tu.dataset.v,con=navigator.connection||{},lean=!!con.saveData||/2g/.test(con.effectiveType||''),
// how fast this page itself has arrived so far, in bytes per millisecond; below 250 (2 Mbit) the line counts as slow
crawl=()=>{if(lean||con.effectiveType==='3g')return true;let sum=0,busy=0,end=0;performance.getEntriesByType('resource').filter(e=>e.encodedBodySize>2e4&&e.transferSize!==0).sort((x,y)=>x.requestStart-y.requestStart).forEach(e=>{sum+=e.encodedBodySize;busy+=Math.max(0,e.responseEnd-Math.max(end,e.requestStart));end=Math.max(end,e.responseEnd)});return sum?sum/busy<250:performance.now()>3000},
// no larger than the screen can show
size=()=>{const r=box.clientWidth*Math.min(devicePixelRatio||1,2);return poor||r<=(innerWidth<700?900:800)?1000:r<=1300?1280:1920},mod=x=>((x%n)+n)%n;
const bm={},pend={};let busy=0,fresh=false;const closest=(m,w)=>{for(let d=0;d<=n/2;d++){if(m[mod(w+d)])return mod(w+d);if(m[mod(w-d)])return mod(w-d)}return -1},gap=(x,y)=>Math.min(mod(x-y),mod(y-x));
// only the views around the present one are kept unpacked
const warm=()=>{const w=Math.round(mod(a))%n,c=closest(im,w);if(c<0)return;for(const x in bm)if(gap(+x,w)>8&&+x!==c&&+x!==drawn){bm[x].close();delete bm[x]}const l=[c];for(let d=1;d<=6;d++)l.push(mod(w+d),mod(w-d));for(const x of l){const q=im[x];if(busy<4&&q&&(!bm[x]||bm[x].q!==q)&&!pend[x]){pend[x]=1;busy++;createImageBitmap(q.b).then(b=>{const o=bm[x];b.q=q;bm[x]=b;if(o)o.close();if(x===drawn)fresh=true},()=>{if(im[x]===q)delete im[x]}).then(()=>{busy--;delete pend[x];draw()})}}};
// the marks around the plinth turn with the house
const ring=()=>{const d=['',''];for(let i=0;i<n;i++){const q=(i-mi*a)/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q);if(c<.12)continue;const m=i%6===0,l=(m?40:22)*(1-.35*c),u=s/888,w=c/241,h=Math.hypot(u,w),p=u/h,r=w/h;d[m?1:0]+='M'+(960+888*s+26*p).toFixed(1)+' '+(785+241*c+26*r).toFixed(1)+'l'+(l*p).toFixed(1)+' '+(l*r).toFixed(1)}d.forEach((v,i)=>dial[i].setAttribute('d',v))};
const draw=()=>{const w=Math.round(mod(a))%n;warm();if(on)next();const b=closest(bm,w);
// until the first turn the photograph under the canvas is view 0: it gives way only to something nearer, or to a view 0 that is at least as sharp
if(b>=0&&(drawn<0?(b?gap(b,w)<gap(0,w):w||!shot.complete||bm[0].width>=(shot.currentSrc.match(/-(\d+)\.webp/)||[0,0])[1]):b===drawn?fresh:gap(b,w)<gap(drawn,w))){drawn=b;fresh=false;const p=bm[b];if(p.width>cv.width||!box.classList.contains('on')){cv.width=p.width;cv.height=p.height}else cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(p,0,0,cv.width,cv.height);box.classList.add('on')}ring();views.forEach(x=>x.setAttribute('aria-pressed',gap(+x.dataset.to,mod(a))<2.5));const q=Math.round(mod(-mi*a))%n;if(+inp.value!==q){inp.value=q;inp.setAttribute('aria-valuetext',q*5+'°')}};
// the word on the edge of the plinth has done its work after the first turn
const known=()=>box.classList.add('known');
// first every 12th view, then every 4th, so that it can be turned at once, then the ones between; always the nearest to the present view first. On a slow line the ones between wait until the model is on the screen, with data saver they stay away and only the view you stop at is fetched
const asked=[],bad=[];let run=0;const pick=()=>{const w=Math.round(mod(a))%n;if(hand&&!down&&goal===null&&!v&&!asked[w])return w;for(const k of[12,4,2,1]){if(k<4&&(lean||poor&&!seen))return -1;let b=-1;for(let i=0;i<n;i+=k)if(!asked[i]&&(b<0||gap(i,w)<gap(b,w)))b=i;if(b>=0)return b}return -1};
const next=()=>{while(run<(poor?2:4)){const i=pick();if(i<0)break;asked[i]=1;run++;const s=sz;fetch(url(i),{priority:seen||hand?'auto':'low'}).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{if(!im[i]||im[i].s<s)im[i]={b,s}}).catch(()=>{if(!bad[i]){bad[i]=1;setTimeout(()=>{asked[i]=0;next()},2500)}}).then(()=>{run--;draw();next();if(!run&&!auto&&!spun&&!hand&&move&&Object.keys(im).length>n-3){auto=1;tick()}})}};
const load=()=>{if(on)return;on=true;poor=crawl();sz=size();next()},touch=()=>{hand=true;auto=0;load()};
// one slow round of its own unless you touch it; then it follows the hand and glides out
const tick=()=>{if(!raf)raf=requestAnimationFrame(step)},step=t=>{raf=0;const dt=Math.min(50,t-(t0||t));t0=t;if(!down){if(goal!==null){a+=(goal-a)*(1-Math.exp(-dt/190));if(Math.abs(goal-a)<.04){a=goal;goal=null}}else if(auto&&seen){a+=dt*.0045;spun+=dt*.0045;if(spun>=n){auto=0;a=0}}else{a+=v*dt;v*=Math.pow(.9955,dt);if(Math.abs(v)<.0006)v=0}draw()}if(goal!==null||seen&&(v||auto))tick();else t0=0};
const pp=e=>box.clientWidth/62;box.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;goal=null;down={x:e.clientX,t:e.timeStamp,id:e.pointerId};touch();v=0;box.setPointerCapture(e.pointerId)});
box.addEventListener('pointermove',e=>{if(!down)return;const dx=(e.clientX-down.x)/pp(),dt=Math.max(1,e.timeStamp-down.t);if(Math.abs(e.clientX-down.x)>2)known();a-=mi*dx;v=still?0:v*.6-.4*mi*dx/dt;down.x=e.clientX;down.t=e.timeStamp;draw()});
const up=()=>{if(!down)return;down=null;tick()};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);box.addEventListener('dragstart',e=>e.preventDefault());inp.addEventListener('input',()=>{touch();v=0;goal=null;a=mod(-mi*inp.value);draw()});
const turnTo=g=>{touch();known();v=0;if(still){a=g;goal=null;draw()}else{goal=g;tick()}};
$$('[data-step]',box).forEach(b=>b.addEventListener('click',()=>turnTo(Math.round(goal===null?a:goal)-mi*b.dataset.step)));
// arrow keys turn it the same way as the buttons, a third of their step, round and round
inp.addEventListener('keydown',e=>{const d={ArrowRight:-3,ArrowUp:-3,ArrowLeft:3,ArrowDown:3,PageUp:-9,PageDown:9}[e.key];if(e.ctrlKey||e.metaKey||e.altKey||d===undefined&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();const w=goal===null?a:goal;turnTo(d?Math.round(w)+mi*d:Math.round(w/n)*n+(e.key==='End'?n/2:0))});
views.forEach(b=>b.addEventListener('click',()=>{const g=+b.dataset.to,w=mod(a);turnTo(a+((g-w+n*1.5)%n)-n/2)}));ring();
// a page that is left stays in the browser's memory for the way back: it keeps the view on the canvas and lets go of the unpacked ones
addEventListener('pagehide',()=>{for(const x in bm)if(+x!==drawn){bm[x].close();delete bm[x]}});addEventListener('pageshow',e=>{e.persisted&&on&&draw()});
// the section lies right below the first screen, so being near is not enough: the views come with the first scroll towards it, or when the page has been quiet for a while
const come=()=>{if(near&&moved&&!lean)load()};let hush=0;const calm=()=>{clearTimeout(hush);if(!on&&!lean)hush=setTimeout(()=>document.hidden||!box.offsetWidth?calm():load(),3500)};
if('IntersectionObserver'in window){new IntersectionObserver(e=>{near=e[0].isIntersecting;come()},{rootMargin:'125% 0px'}).observe(box);new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen){load();next();tick()}},{threshold:.15}).observe(box);
addEventListener('scroll',()=>{moved=true;come()},{passive:true,once:true});for(const k of['scroll','pointermove','pointerdown','keydown'])addEventListener(k,()=>hush&&!on&&calm(),{passive:true});document.readyState==='complete'?calm():addEventListener('load',calm)}else load();
// a larger window or a turned tablet gets sharper pictures; the old ones stay until each new one is here
let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(on&&size()>sz){sz=size();asked.length=bad.length=0;next()}},300)})}

}
{
// a swipe past the end of a strip does nothing: without this the browser would take it as "one page back" (home page and house pages)
for(const e of $$('.n-track,.n-th,.f-fil,.f-nos')){let X=0,Y=0;
e.addEventListener('touchstart',t=>{X=t.touches[0].clientX;Y=t.touches[0].clientY},{passive:true});
e.addEventListener('touchmove',t=>{const x=t.touches[0].clientX-X,y=t.touches[0].clientY-Y,m=e.scrollWidth-e.clientWidth,s=getComputedStyle(e).direction==='rtl'?m+e.scrollLeft:e.scrollLeft;
if(t.cancelable&&t.touches.length===1&&Math.abs(x)>Math.abs(y)&&(x>0?s<2:s>m-2))t.preventDefault()},{passive:false})}
// the page of one house: pictures that move with a finger, thumbnails, and the model and the plan that load when they are opened
const pg=$('.n-top');if(pg){const tr=$('.n-track',pg),S=$$('a',tr),th=$('.n-th',pg),TB=$$('button',th),look=$('.n-look',pg),stage=$('.n-stage',pg),panes=$$('.n-pane',stage),SB=$$('.n-sw button',pg),ap=$('.n-ap',pg),an=$('.n-an',pg),N=S.length;let at=0,want=0,rest=0;
// want: the picture asked for last. The strip is still on its way there when the next click comes, so that click counts from want, not from what is seen
const open=()=>tr.classList.contains('on'),near=i=>[i,i-1,i+1].forEach(k=>S[k]&&($('img',S[k]).loading='eager')),
go=(i,soft=true)=>{want=clamp(i,0,N-1);near(want);tr.scrollTo({left:dr*want*tr.clientWidth,behavior:soft&&!still?'smooth':'instant'})},
// round and round, as in the large viewer: both arrows always stay, so neither the finger nor the keyboard focus falls into nothing. From the last to the first there is no run past all the others
step=d=>{const i=(want+d+N)%N;go(i,Math.abs(i-want)<2)},
light=i=>{TB.forEach((b,j)=>j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));S.forEach((a,j)=>a.tabIndex=j===i?0:-1);centre(th,TB[i],still?'auto':'smooth')},
mark=()=>{ap.hidden=an.hidden=!open()||N<2;if(!open())return;const i=clamp(Math.round(Math.abs(tr.scrollLeft)/(tr.clientWidth||1)),0,N-1);if(i===at)return;at=i;light(i)},
calm=()=>{if(open()){mark();want=at;near(at)}};
tr.addEventListener('scroll',()=>{mark();clearTimeout(rest);rest=setTimeout(calm,220)},{passive:true});
TB.forEach((b,i)=>b.addEventListener('click',()=>go(i,Math.abs(i-want)<2)));ap.onclick=()=>step(-1);an.onclick=()=>step(1);
// the pictures beside the present one are there before they are asked for
for(const k of['pointerenter','touchstart'])tr.addEventListener(k,()=>near(at),{passive:true});
// arrow keys: anywhere around the pictures, and while nothing else on the page is chosen
document.addEventListener('keydown',e=>{const d={ArrowRight:dr,ArrowLeft:-dr}[e.key];if(!d||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!open()||$('dialog[open]')||!(e.target===document.body||look.contains(e.target)))return;const r=stage.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-80)return;e.preventDefault();step(d);const f=document.activeElement;if(tr.contains(f))S[want].focus({preventScroll:true});else if(th.contains(f))TB[want].focus({preventScroll:true})});
// the row of small pictures fades where it goes on
const fade=()=>{const max=th.scrollWidth-th.clientWidth,l=rtl?max+th.scrollLeft:th.scrollLeft;th.style.setProperty('--ml',l>6?'2.6rem':'0px');th.style.setProperty('--mr',max-l>6?'2.6rem':'0px')};th.addEventListener('scroll',fade,{passive:true});
let w=tr.clientWidth;addEventListener('resize',()=>{fade();if(tr.clientWidth&&tr.clientWidth!==w){w=tr.clientWidth;go(at,false)}});
SB.forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.p;SB.forEach(x=>x.setAttribute('aria-pressed',x===b));panes.forEach(p=>{const on=p.id===id;p.classList.toggle('on',on);if(on&&!still&&G)G.fromTo(p,{opacity:0},{opacity:1,duration:.35,clearProps:'opacity'})});stage.classList.toggle('tall',id!=='n-pics');th.classList.toggle('quiet',id!=='n-pics');id==='n-pics'&&go(at,false);mark();fade();window.ScrollTrigger&&move&&ScrollTrigger.refresh()}));
// the large viewer gives the focus back to the picture it closed on
tr.addEventListener('focusin',e=>{const i=S.indexOf(e.target);if(i>=0&&i!==want)go(i,false)});
light(0);th.scrollTo({left:0,behavior:'instant'});mark();fade()}

}
{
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
else{const f=how==='back',s=f?-dr:dr;run=[n.animate([{clipPath:s<0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],o),im.animate([{translate:s*12+'% 0'},{translate:'0 0'}],o),old.animate([{translate:'0 0'},{translate:s*-5+'% 0'}],o)]}
run[0].finished.then(()=>{old.remove();run.forEach(a=>a.cancel())},()=>{})}
if(im===lo)hr.then(()=>{if(t!==tok)return;sharp.add(p.id);lo.alt='';n.append(hi);if(!still&&hi.animate)hi.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});ahead(i)},()=>{});else{sharp.add(p.id);ahead(i)}}
const go=(i,how,focus)=>{i=(i+P.length)%P.length;if(i===at)return;const p=P[i],o=P[at],n=sets[p.g].dataset.n,now=performance.now(),quick=now-last<240;last=now;
if(!o||o.g!==p.g){room.dataset.k=T[p.g].dataset.k;sets.forEach((s,g)=>s.classList.toggle('on',g===p.g));$$('img',sets[p.g]).forEach(x=>x.loading='eager');T.forEach((t,g)=>{t.setAttribute('aria-selected',g===p.g);t.tabIndex=g===p.g?0:-1});room.setAttribute('aria-labelledby',T[p.g].id);const t=T[p.g];if(!o)centre(tl,t,'instant');const hu=sets[p.g].dataset.house;house.hidden=!hu;if(hu)house.href=hu;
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
t.addEventListener('keydown',e=>{const n={ArrowRight:g+dr,ArrowLeft:g-dr,Home:0,End:T.length-1,' ':g,Enter:g}[e.key];if(n===undefined||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopPropagation();const k=(n+T.length)%T.length;T[k].focus({preventScroll:true});go(first[k]===undefined||P[at].g===k?at:first[k],'fade')})});
// small pictures, buttons, the large picture
P.forEach((p,i)=>{p.a.tabIndex=-1;p.a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();go(i)})});
$('.g-prev',room).onclick=()=>step(-1);$('.g-next',room).onclick=()=>step(1);$('.g-full',room).onclick=open;
let tx=null,ty=0,dx=0;stage.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();if(Math.abs(dx)<10)open();dx=0});
stage.addEventListener('dragstart',e=>e.preventDefault());
const pull=x=>{const l=layer;if(l)l.style.translate=x?x+'px 0':''},drop=()=>{const l=layer,x=l.style.translate;pull(0);if(x&&!still&&l.animate)l.animate([{translate:x},{translate:'0 0'}],{duration:260,easing:'ease-out'})};
stage.addEventListener('touchstart',e=>{dx=0;tx=e.touches.length===1&&!(window.visualViewport&&visualViewport.scale>1.05)?e.touches[0].clientX:null;ty=e.touches[0].clientY},{passive:true});
stage.addEventListener('touchmove',e=>{if(tx===null||e.touches.length>1)return;dx=e.touches[0].clientX-tx;if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.touches[0].clientY-ty)&&!still)pull(dx*.3)},{passive:true});
stage.addEventListener('touchend',()=>{if(tx===null)return;tx=null;if(Math.abs(dx)>40){step(dx*dr<0?1:-1)}drop()},{passive:true});stage.addEventListener('touchcancel',()=>{tx=null;dx=0;drop()},{passive:true});
// arrows work anywhere on the page while the room is in view; Home and End once you are inside it
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||$('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const inside=room.contains(e.target),r=pic.getBoundingClientRect(),tray=!!e.target.closest&&!!e.target.closest('.g-tray');if(!inside&&(e.target!==document.body||r.bottom<80||r.top>innerHeight-80))return;
const g=P[at].g;if(e.key==='ArrowRight')step(dr,tray);else if(e.key==='ArrowLeft')step(-dr,tray);else if(inside&&e.key==='Home')go(first[g],'back',tray);else if(inside&&e.key==='End')go(first[g]+ +sets[g].dataset.n-1,'on',tray);else return;e.preventDefault()});
// closing the full screen: the room shows the picture you stopped at
$('.box').addEventListener('close',()=>setTimeout(()=>{const i=P.findIndex(p=>p.a===document.activeElement);if(i>=0)go(i,'cut')}));
addEventListener('hashchange',()=>{const i=find();if(i>=0)go(i,'fade')});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const im=layer.lastElementChild;if(im&&im.srcset)im.sizes=Math.round(pic.clientWidth)+'px'},200)});
go(Math.max(0,find()));{const im=layer.lastElementChild;im.sizes=Math.round(pic.clientWidth)+'px';const p=P[at];ready(im).then(()=>{sharp.add(p.id);if(P[at]===p)ahead(at)},()=>{})}
}
}
// picture viewer. A set is a list of {f: address of the 2560 px file, cap, el: the link it came from}
const box=$('.box');let L=[],at=0,from=null,built='';const bi=$('.box-m img',box),strip=$('.box-t',box),HI='-2560.webp',px=(f,n)=>f.replace(HI,'-'+n+'.webp');
const item=x=>x instanceof Element?{f:x.getAttribute('href'),cap:x.dataset.cap||'',el:x}:{f:x.src2560||x.f||x.href,cap:x.cap||'',el:x.el||null};
function build(){const k=L.map(a=>a.f).join();if(k===built)return;built=k;strip.innerHTML='';L.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',a.cap);const m=new Image;m.loading='lazy';m.alt='';m.src=px(a.f,420);b.append(m);b.onclick=()=>go(i);strip.append(b)});const one=L.length<2;$('.box-p',box).hidden=$('.box-f',box).hidden=strip.hidden=one}
function go(i){flat();at=(i+L.length)%L.length;const a=L[at];bi.removeAttribute('srcset');bi.style.background=`url(${px(a.f,420)}) center/contain no-repeat`;bi.src=px(a.f,1440);bi.srcset=px(a.f,1440)+' 1440w, '+a.f+' 2560w';bi.sizes='100vw';bi.alt=a.cap;$('.box-cap',box).textContent=a.cap;$('.box-n',box).textContent=(at+1)+' / '+L.length;[...strip.children].forEach((b,j)=>j===at?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));const c=strip.children[at];c&&centre(strip,c,still?'auto':'smooth');new Image().src=px(L[(at+1)%L.length].f,1440)}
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
document.addEventListener('keydown',e=>{if(!box.open||e.ctrlKey||e.metaKey||e.altKey)return;const n={ArrowLeft:at-dr,ArrowRight:at+dr,Home:0,End:L.length-1}[e.key];if(n!==undefined){e.preventDefault();go(n)}else if(/^(Arrow|Page)/.test(e.key)||(e.key===' '&&!e.target.closest('button')))e.preventDefault()});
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
tap=0;const d=a[0]-o.x;if(zo===1&&Math.abs(d)>45&&Math.abs(d)>Math.abs(a[1]-o.y))go(at+(d*dr<0?1:-1))},{passive:true});
bi.addEventListener('touchcancel',()=>{T=null},{passive:true});box.addEventListener('close',flat);addEventListener('resize',()=>{if(zo>1){edge();lens(false)}});
})();
