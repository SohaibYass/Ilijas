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
