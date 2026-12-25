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
