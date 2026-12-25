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
