(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,still=matchMedia('(prefers-reduced-motion: reduce)').matches,G=window.gsap,move=!still&&!!G&&!!window.ScrollTrigger,rtl=root.dir==='rtl',dr=rtl?-1:1; // dr: -1 where the lines run from right to left. Forward is then to the left: arrow keys, swipes and the way pictures come in
if(!move)root.classList.add('still');
let lenis=null;
if(move){G.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});if(window.Lenis){lenis=new Lenis({lerp:.12});lenis.on('scroll',ScrollTrigger.update);G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}}
// a strip that scrolls sideways puts one of its items in the middle, whichever way the strip runs
const centre=(s,x,behavior)=>{const a=s.getBoundingClientRect(),b=x.getBoundingClientRect();s.scrollTo({left:s.scrollLeft+b.left-a.left-(a.width-b.width)/2,behavior})};
// the language button is a choice that lasts: the home page asks for it before it sends anybody to /ar/ (common.py)
document.addEventListener('click',e=>{const a=e.target.closest('a[hreflang]');if(a)try{localStorage.setItem('ilijas-lang',a.hreflang)}catch(x){}});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(p,a,b)=>clamp((p-a)/(b-a));
// links inside the page glide there. Ctrl, Shift and middle click stay with the browser, and Back stops a glide that is still running, so the page really returns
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
let open=false,pin=false,t=0,y0=0,since=0;const warm=()=>$$('img',mm).forEach(i=>i.loading='eager'),set=(v,p=false)=>{clearTimeout(t);if(v&&!open)y0=scrollY;open=v;pin=v&&p;mm.classList.toggle('on',v);mb.setAttribute('aria-expanded',v)};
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
// F: the frames that exist for this screen shape; everything below counts in places of that list, and the page scrolls through it evenly
if(fl&&move){let F=[],N=1;const cv=$('.t-fly',fl),cx=cv.getContext('2d',{alpha:false}),says=$$('.t-say',fl),open=$('.t-open',fl),veil=$('.t-veil',fl),sh=$('.t-sharp',fl),post=$('.t-poster',fl);let gauge=1,aim=-1,kind='',im=[],shown=-1,want=0,tok=0,bm={},pend={},busy=0,rest=0,sid=-1,pick=null,blob='',at=0,more=()=>{};
const con=navigator.connection,lean=con&&(con.saveData||/2g/.test(con.effectiveType||'')),url=(i,x='')=>fl.dataset.flight+kind+'/'+String(F[i]).padStart(3,'0')+x+'.webp?'+fl.dataset.v,past=()=>scrollY>fl.offsetTop+fl.offsetHeight;
function load(){const k=innerHeight>innerWidth?'h':'w';if(k===kind)return;kind=k;F=JSON.parse(fl.dataset[k]);N=F.length;const at01=v=>v>180?2:F.findIndex(x=>x>=v)/(N-1);says.forEach(e=>[e.A,e.B]=e.dataset[k].split(',').map(v=>at01(+v)));want=Math.round(at*(N-1));im=[];shown=-1;blur();for(const x in bm)bm[x].close();bm={};pend={};const t=++tok,step=k==='w'&&innerWidth<1000?2:1,o=[],seen=new Set;gauge=step;for(const s of lean?[8]:[16,8,4,2,1])if(s>=step)for(let i=0;i<N;i+=s)if(!seen.has(i)){seen.add(i);o.push(i)}
const rq=[],far=()=>{for(let d=0;d<=12;d++)if(rq[want-d]||rq[want+d])return false;return true},pull=()=>{if(past())return;let j=0;const w=dir?-1:o.findIndex(x=>Math.abs(x-want)<gauge);if(w>=0)j=w;else if(far())o.forEach((x,n)=>{if(Math.abs(x-want)<Math.abs(o[j]-want))j=n});else j=o.findIndex(x=>{const q=(x-want)*(dir||1);return x%8===0||(dir?q>=-1&&q<=24:Math.abs(q)<=20)});return j<0?undefined:o.splice(j,1)[0]};
let run=0;const again=[],get=u=>location.protocol==='file:'?new Promise((y,n)=>{const a=new Image;a.onload=()=>y(a);a.onerror=n;a.src=u}):fetch(u).then(r=>r.ok?r.blob():Promise.reject(404));const next=()=>{while(run<4&&o.length&&t===tok){const i=pull();if(i===undefined)return;rq[i]=1;run++;get(url(i)).then(a=>{if(t===tok){im[i]=a;warm()}}).catch(x=>{if(x!==404&&!again[i]&&t===tok){again[i]=1;setTimeout(()=>{o.push(i);next()},2500)}}).then(()=>{run--;next()})}};more=next;next()}
// the nearest loaded picture that is not ahead of the page: what arrives later then always lies forward and nothing has to step back. Only when that one is more than 16 places behind (a jump on a slow line) the nearest on either side is taken
let way=1;function near(m){let b=-1,f=-1;for(let d=0;d<N&&(b<0||f<0);d++){if(b<0&&m[want-d*way])b=want-d*way;if(f<0&&m[want+d*way])f=want+d*way}return b<0||f>=0&&Math.abs(b-want)>16&&Math.abs(f-want)<Math.abs(b-want)?f:b}
const span=innerWidth<1000?5:8;
function warm(){if(past())return;const n=near(im);if(n<0)return;for(const x in bm)if(Math.abs(x-want)>span+1&&+x!==n){bm[x].close();delete bm[x]}const c=[n];for(let d=1;d<=span;d++)c.push(want+d,want-d);for(const x of c)if(busy<4&&im[x]&&!bm[x]&&!pend[x]){const t=tok;pend[x]=1;busy++;createImageBitmap(im[x]).then(b=>{if(t===tok&&!past())bm[x]=b;else b.close()},()=>{if(t===tok)delete im[x]}).then(()=>{busy--;if(t===tok)delete pend[x];paint();warm()})}}
// moving pictures are light; the moment you stop, the same picture arrives in full sharpness. Where you stop, the exact picture comes before all others and only that one is sharpened
function blur(){sid=-1;sh.classList.remove('on')}
function sharpen(){clearTimeout(rest);pick&&pick.abort();if(lean||past())return;rest=setTimeout(async()=>{const i=shown,t=tok;if(i<=0||i===sid||!lean&&Math.abs(i-want)>=gauge)return;aim=i;try{let u=url(i,'x');if(location.protocol!=='file:'){pick=new AbortController;const r=await fetch(u,{signal:pick.signal});if(!r.ok)return;u=URL.createObjectURL(await r.blob())}if(t!==tok||i!==shown){u[0]==='b'&&URL.revokeObjectURL(u);return}sh.src=u;blob&&URL.revokeObjectURL(blob);blob=u[0]==='b'?u:'';await sh.decode()}catch(e){return}finally{if(aim===i)aim=-1}if(t===tok&&i===shown){sid=i;sh.classList.add('on')}},180)}
// a picture slightly ahead stays until the page has caught up with it: the flight never steps back while you move on
let dir=0,calm=0;
function paint(){const b=near(bm);if(b<0||b===shown||(shown>=0&&Math.abs(b-want)>=Math.abs(shown-want)))return;if(shown>=0&&(b-shown)*dir<0&&Math.abs(shown-want)<=4)return;shown=b;if(sid>=0&&sid!==b)blur();const a=bm[b];if(cv.width!==a.width||cv.height!==a.height){cv.width=a.width;cv.height=a.height}cx.drawImage(a,0,0);cv.classList.toggle('ready',b>0||!post.naturalWidth);sharpen()}
function set(p){at=p;side(p);const to=Math.round(p*(N-1));if(to!==want){way=dir=Math.sign(to-want);clearTimeout(calm);calm=setTimeout(()=>{dir=0;paint();more();if(sid!==shown&&aim!==shown)sharpen()},160)}want=to;paint();warm();more();const o=1-ease(p,.05,.15);open.style.opacity=o;open.style.visibility=o?'visible':'hidden';open.style.transform=`translateY(${(o-1)*40}px)`;let vm=o;for(const s of says){const a=s.A,b=s.B,i=ease(p,a,a+.045),q=ease(p,b-.045,b),v=Math.min(i,1-q);vm=Math.max(vm,v);s.style.opacity=v;s.style.visibility=v>.01?'visible':'hidden';s.style.transform=`translateY(${(1-i)*36-q*36}px)`}veil.style.opacity=vm}
// upright screens narrower than the picture: from picture 106 to 130 the view moves to its right edge, where the tower of the house stands, and back to the middle before the door
const cam=$('.t-cam',fl);let sx='';function side(p){const n=kind==='h'?F[Math.round(p*(N-1))]:0,u=soft(ease(n,106,130))-soft(ease(n,158,176)),v=kind==='h'?(50+50*u).toFixed(1)+'% 50%':'';if(v!==sx){sx=v;cam.style.setProperty('--ox',v||'50% 50%')}}
const soft=p=>p*p*(3-2*p);
const st={p:0};G.to(st,{p:1,ease:'none',onUpdate:()=>set(st.p),scrollTrigger:{trigger:fl,start:'top top',end:'bottom bottom',scrub:.5,onRefresh:s=>set(s.progress)}});
// far below the flight nothing of it stays unpacked
ScrollTrigger.create({trigger:fl,start:'top bottom',end:'bottom top',onLeave(){for(const x in bm)bm[x].close();bm={}},onEnterBack(){warm();more()}});
load();set(st.p);addEventListener('resize',load)}
// ---------------------------------------------------------------- three houses, one stage
const hm=$('.t-homes');
if(hm&&move){const tabs=$$('.t-tab',hm),figs=$$('.t-fig',hm),txts=$$('.t-txt',hm),pic=i=>$('img',figs[i]);let at=0,tick=0,z=1,fade=null;
txts.forEach((t,i)=>{t.setAttribute('role','tabpanel');t.setAttribute('aria-labelledby',tabs[i].id)});
// all three photographs are fetched when the section comes near, so the next one is there before it is chosen
const wake=()=>figs.forEach((f,i)=>{const m=pic(i);if(m.loading!=='eager'){m.loading='eager';m.decode().catch(()=>{})}});
// the new photograph fades in over the one before; nothing else is ever shown in between
function lay(i){const f=figs[i],t=tick;fade&&fade.finish();figs.forEach(g=>{g.classList.toggle('was',g!==f&&g.classList.contains('on'));g.classList.toggle('on',g===f)});f.style.zIndex=++z;const end=()=>figs.forEach(g=>g.classList.remove('was'));if(!f.animate)return end();const a=fade=f.animate([{opacity:0},{opacity:1}],{duration:480,easing:'ease-in-out'});a.onfinish=()=>{if(fade===a){fade=null;end()}}}
// a slow line: the soft preview of the chosen house with a quiet moving line, then its photograph fades in
function turn(i){const t=++tick,f=figs[i],m=pic(i);let done=false;m.loading='eager';
const late=setTimeout(()=>{if(t!==tick||done)return;f.classList.add('low');lay(i)},m.complete&&m.naturalWidth?700:240);
const up=()=>{if(done)return;done=true;clearTimeout(late);const low=f.classList.contains('low');f.classList.remove('low');if(t!==tick)return;if(low&&f.classList.contains('on')){m.animate&&m.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'})}else lay(i)};
m.decode().then(up,()=>m.complete&&up());m.complete?setTimeout(up,900):['load','error'].forEach(e=>m.addEventListener(e,()=>setTimeout(up,300),{once:true}))}
function choose(i,focus){if(focus)tabs[i].focus({preventScroll:true});if(i===at)return;at=i;tabs.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});txts.forEach((x,j)=>x.classList.toggle('on',j===i));turn(i)}
tabs.forEach((b,i)=>{b.addEventListener('click',()=>choose(i));b.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:dr,ArrowUp:-1,ArrowLeft:-dr}[e.key];const n=d?(i+d+3)%3:e.key==='Home'?0:e.key==='End'?2:-1;if(n>=0){e.preventDefault();choose(n,true)}})});
let x0=null,y0=0;hm.addEventListener('touchstart',e=>{const o=e.touches.length===1&&e.target.closest('.t-fig');x0=o?e.touches[0].clientX:null;y0=o?e.touches[0].clientY:0},{passive:true});hm.addEventListener('touchend',e=>{if(x0===null)return;const c=e.changedTouches[0],dx=c.clientX-x0,dy=c.clientY-y0;x0=null;if(Math.abs(dx)>45&&Math.abs(dx)>1.6*Math.abs(dy))choose((at+(dx*dr<0?1:2))%3)},{passive:true});
if('IntersectionObserver'in window){const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){wake();o.disconnect()}},{rootMargin:'100% 0px'});o.observe(hm)}else wake()}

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
const pl=$('.planw');if(pl){const L=$$('path[pathLength]',pl),nos=$$('.no',pl),F=$$('path:not([pathLength]),rect,ellipse,circle.f-wood,circle.f-cloth',pl);G.set(L,{strokeDasharray:'1 1',strokeDashoffset:1});G.set(nos,{opacity:0});const tl=G.timeline({scrollTrigger:{trigger:pl,start:'top 82%',once:true},onComplete:()=>G.set(L,{clearProps:'strokeDasharray,strokeDashoffset'})});tl.from(F,{opacity:0,duration:.6,stagger:{amount:.5}},0).to(L,{strokeDashoffset:0,duration:.5,ease:'power1.inOut',stagger:{amount:1}},0).to(nos,{opacity:1,duration:.3,stagger:.08},1.1)}}
// floor plan, front, side: one sheet at a time
const tabs=$$('.h-tabs [role=tab]');if(tabs.length){const draws=()=>$$('.h-pd img').forEach(i=>{i.loading='eager';if(i.dataset.f){i.srcset=i.dataset.s;i.src=i.dataset.f;delete i.dataset.f}}),pick=(b,focus)=>{draws();tabs.forEach(x=>{const on=x===b,p=document.getElementById(x.getAttribute('aria-controls')),was=p.classList.contains('on');x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;p.classList.toggle('on',on);const im=$('.h-pd img',p);if(on&&!was&&im&&move)G.fromTo(im,{clipPath:rtl?'inset(0% 0% 0% 100%)':'inset(0% 100% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.8,ease:'power2.inOut',clearProps:'clipPath'})});focus&&b.focus()};
tabs.forEach((b,i)=>{b.addEventListener('click',()=>pick(b));b.addEventListener('keydown',e=>{const k={ArrowRight:i+dr,ArrowLeft:i-dr,Home:0,End:tabs.length-1}[e.key];if(k===undefined)return;e.preventDefault();pick(tabs[(k+tabs.length)%tabs.length],true)})});
// the drawings wait until the sheet comes near (house.py takes their addresses away before the browser sees them)
if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){draws();o.disconnect()}},{rootMargin:'60% 0px'});o.observe($('.h-paper'))}else draws()}
// the house on its plinth: frames from all around, coarse first, turned by hand with a little weight
const tu=$('[data-turn]');if(tu&&'createImageBitmap'in window){const box=$('.turn-s',tu),cv=$('canvas',box),cx=cv.getContext('2d'),im=[],n=72,shot=$('img',box),dial=$$('.h-dial path',box),views=$$('[data-to]',tu),inp=$('input',box);let a=0,v=0,down=null,seen=false,near=false,moved=false,hand=false,raf=0,on=false,sz=0,poor=false,drawn=-1,auto=0,spun=0,goal=null,t0=0;
const EY=745,ER=425,url=i=>tu.dataset.turn+String(i).padStart(3,'0')+'-'+sz+'.webp',con=navigator.connection||{},lean=!!con.saveData||/2g/.test(con.effectiveType||''),
// how fast this page itself has arrived so far, in bytes per millisecond; below 250 (2 Mbit) the line counts as slow
crawl=()=>{if(lean||con.effectiveType==='3g')return true;let sum=0,busy=0,end=0;performance.getEntriesByType('resource').filter(e=>e.encodedBodySize>2e4&&e.transferSize!==0).sort((x,y)=>x.requestStart-y.requestStart).forEach(e=>{sum+=e.encodedBodySize;busy+=Math.max(0,e.responseEnd-Math.max(end,e.requestStart));end=Math.max(end,e.responseEnd)});return sum?sum/busy<250:performance.now()>3000},
// no larger than the screen can show
size=()=>{const r=box.clientWidth*Math.min(devicePixelRatio||1,2);return poor||r<=(innerWidth<700?900:800)?1000:r<=1300?1280:1920},mod=x=>((x%n)+n)%n;
const bm={},pend={};let busy=0,fresh=false;const closest=(m,w)=>{for(let d=0;d<=n/2;d++){if(m[mod(w+d)])return mod(w+d);if(m[mod(w-d)])return mod(w-d)}return -1},gap=(x,y)=>Math.min(mod(x-y),mod(y-x));
// only the views around the present one are kept unpacked
const warm=()=>{const w=Math.round(mod(a))%n,c=closest(im,w);if(c<0)return;for(const x in bm)if(gap(+x,w)>8&&+x!==c&&+x!==drawn){bm[x].close();delete bm[x]}const l=[c];for(let d=1;d<=6;d++)l.push(mod(w+d),mod(w-d));for(const x of l){const q=im[x];if(busy<4&&q&&(!bm[x]||bm[x].q!==q)&&!pend[x]){pend[x]=1;busy++;createImageBitmap(q.b).then(b=>{const o=bm[x];b.q=q;bm[x]=b;if(o)o.close();if(x===drawn)fresh=true},()=>{if(im[x]===q)delete im[x]}).then(()=>{busy--;delete pend[x];draw()})}}};
// the marks around the plinth turn with the house
const ring=()=>{const d=['',''];for(let i=0;i<n;i++){const q=(i-a)/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q);if(c<.12)continue;const m=i%6===0,l=m?46:26,x=960+958*s,y=EY+ER*c;d[m?1:0]+='M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(l*s).toFixed(1)+' '+(l*.42*c+l*.3).toFixed(1)}d.forEach((v,i)=>dial[i].setAttribute('d',v))};
const draw=()=>{const w=Math.round(mod(a))%n;warm();if(on)next();const b=closest(bm,w);
// until the first turn the photograph under the canvas is view 0: it gives way only to something nearer, or to a view 0 that is at least as sharp
if(b>=0&&(drawn<0?(b?gap(b,w)<gap(0,w):w||!shot.complete||bm[0].width>=(shot.currentSrc.match(/-(\d+)\.webp/)||[0,0])[1]):b===drawn?fresh:gap(b,w)<gap(drawn,w))){drawn=b;fresh=false;const p=bm[b];if(p.width>cv.width||!box.classList.contains('on')){cv.width=p.width;cv.height=p.height}else cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(p,0,0,cv.width,cv.height);box.classList.add('on')}ring();views.forEach(x=>x.setAttribute('aria-pressed',gap(+x.dataset.to,mod(a))<2.5));const q=Math.round(mod(-a))%n;if(+inp.value!==q){inp.value=q;inp.setAttribute('aria-valuetext',q*5+'°')}};
// the word on the edge of the plinth has done its work after the first turn
const known=()=>box.classList.add('known');
// first every 12th view, then every 4th, so that it can be turned at once, then the ones between; always the nearest to the present view first. On a slow line the ones between wait until the model is on the screen, with data saver they stay away and only the view you stop at is fetched
const asked=[],bad=[];let run=0;const pick=()=>{const w=Math.round(mod(a))%n;if(hand&&!down&&goal===null&&!v&&!asked[w])return w;for(const k of[12,4,2,1]){if(k<4&&(lean||poor&&!seen))return -1;let b=-1;for(let i=0;i<n;i+=k)if(!asked[i]&&(b<0||gap(i,w)<gap(b,w)))b=i;if(b>=0)return b}return -1};
const next=()=>{while(run<(poor?2:4)){const i=pick();if(i<0)break;asked[i]=1;run++;const s=sz;fetch(url(i),{priority:seen||hand?'auto':'low'}).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{if(!im[i]||im[i].s<s)im[i]={b,s}}).catch(()=>{if(!bad[i]){bad[i]=1;setTimeout(()=>{asked[i]=0;next()},2500)}}).then(()=>{run--;draw();next();if(!run&&!auto&&!spun&&!hand&&move&&Object.keys(im).length>n-3){auto=1;tick()}})}};
const load=()=>{if(on)return;on=true;poor=crawl();sz=size();next()},touch=()=>{hand=true;auto=0;load()};
// one slow round of its own unless you touch it; then it follows the hand and glides out
const tick=()=>{if(!raf)raf=requestAnimationFrame(step)},step=t=>{raf=0;const dt=Math.min(50,t-(t0||t));t0=t;if(!down){if(goal!==null){a+=(goal-a)*(1-Math.exp(-dt/190));if(Math.abs(goal-a)<.04){a=goal;goal=null}}else if(auto&&seen){a+=dt*.0045;spun+=dt*.0045;if(spun>=n){auto=0;a=0}}else{a+=v*dt;v*=Math.pow(.9955,dt);if(Math.abs(v)<.0006)v=0}draw()}if(goal!==null||seen&&(v||auto))tick();else t0=0};
const pp=e=>box.clientWidth/62;box.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;goal=null;down={x:e.clientX,t:e.timeStamp,id:e.pointerId};touch();v=0;box.setPointerCapture(e.pointerId)});
box.addEventListener('pointermove',e=>{if(!down)return;const dx=(e.clientX-down.x)/pp(),dt=Math.max(1,e.timeStamp-down.t);if(Math.abs(e.clientX-down.x)>2)known();a-=dx;v=still?0:v*.6-.4*dx/dt;down.x=e.clientX;down.t=e.timeStamp;draw()});
const up=()=>{if(!down)return;down=null;tick()};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);box.addEventListener('dragstart',e=>e.preventDefault());inp.addEventListener('input',()=>{touch();v=0;goal=null;a=mod(-inp.value);draw()});
const turnTo=g=>{touch();known();v=0;if(still){a=g;goal=null;draw()}else{goal=g;tick()}};
$$('[data-step]',box).forEach(b=>b.addEventListener('click',()=>turnTo(Math.round(goal===null?a:goal)-b.dataset.step)));
// arrow keys turn it the same way as the buttons, a third of their step, round and round
inp.addEventListener('keydown',e=>{const d={ArrowRight:-3,ArrowUp:-3,ArrowLeft:3,ArrowDown:3,PageUp:-9,PageDown:9}[e.key];if(e.ctrlKey||e.metaKey||e.altKey||d===undefined&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();const w=goal===null?a:goal;turnTo(d?Math.round(w)+d:Math.round(w/n)*n+(e.key==='End'?n/2:0))});
views.forEach(b=>b.addEventListener('click',()=>{const g=+b.dataset.to,w=mod(a);turnTo(a+((g-w+n*1.5)%n)-n/2)}));ring();
// the section lies right below the first screen, so being near is not enough: the views come with the first scroll towards it, or when the page has been quiet for a while
const come=()=>{if(near&&moved&&!lean)load()};let hush=0;const calm=()=>{clearTimeout(hush);if(!on&&!lean)hush=setTimeout(()=>document.hidden?calm():load(),3500)};
if('IntersectionObserver'in window){new IntersectionObserver(e=>{near=e[0].isIntersecting;come()},{rootMargin:'125% 0px'}).observe(box);new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen){load();next();tick()}},{threshold:.15}).observe(box);
addEventListener('scroll',()=>{moved=true;come()},{passive:true,once:true});for(const k of['scroll','pointermove','pointerdown','keydown'])addEventListener(k,()=>hush&&!on&&calm(),{passive:true});document.readyState==='complete'?calm():addEventListener('load',calm)}else load();
// a larger window or a turned tablet gets sharper pictures; the old ones stay until each new one is here
let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(on&&size()>sz){sz=size();asked.length=bad.length=0;next()}},300)})}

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
