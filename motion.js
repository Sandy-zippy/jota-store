// Scroll-driven motion (motion thread, 9 Dec). No timers, no loops: every frame is a function of scroll position.
// Piece 1: #lens. The frame is drawn in a 100-wide box; the left lens centre is the point we fly into.
(()=>{
  const sec=document.getElementById('lens');if(!sec)return;
  const stage=sec.querySelector('.lens-stage'),svg=stage.querySelector('svg'),pin=sec.querySelector('.lens-pin'),track=sec.querySelector('.lens-track');
  const movers=[...svg.querySelectorAll('[data-fly]')],tint=svg.querySelector('.lens-tint'),rim=svg.querySelector('.lens-rim'),glare=svg.querySelector('.lens-glare');
  const LCX=23.5,LCY=19,GW=100,GH=38;  // left lens centre and frame size, in frame units
  let W=0,H=0,on=false,raf=0;
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const top=()=>{const h=document.getElementById('hdr'),b=document.querySelector('.buy');sec.style.setProperty('--lens-top',((h?h.offsetHeight:0)+(b?b.offsetHeight:0))+'px')};
  const size=()=>{W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);glare.setAttribute('width',W);glare.setAttribute('height',H);draw()};
  function draw(){
    raf=0;if(!W)return;
    let p=0;
    if(!still){const r=track.getBoundingClientRect(),t0=parseFloat(getComputedStyle(pin).top)||0,span=r.height-pin.offsetHeight;p=Math.min(1,Math.max(0,(t0-r.top)/span))}
    const e=p;                                           // straight from scroll: the exponential zoom below already reads as one steady move
    const s0=(W<700?.66:.4)*W/GW;                       // frame starts at 40% of the photo (66% on phones)
    const s1=Math.max(W/2/18,H/2/15.5)*1.1;              // ends when one lens (about 39 x 34 units) just covers the whole photo
    const s=s0*Math.pow(s1/s0,e);
    const k=Math.min(1,e*1.35);                          // the lens centre slides to the middle of the photo as it grows
    const cx=W/2-(GW/2-LCX)*s*(1-k), cy=H*(.56-.06*k);  // where the left lens centre sits now
    const tf=`translate(${(cx-LCX*s).toFixed(2)} ${(cy-LCY*s).toFixed(2)}) scale(${s.toFixed(4)})`;
    movers.forEach(m=>m.setAttribute('transform',tf));
    tint.style.fillOpacity=(.2-.12*Math.max(0,(e-.75)/.25)).toFixed(3);  // tint eases off once you are "wearing" them
    rim.style.opacity=(1-Math.max(0,(e-.85)/.15)).toFixed(3);
  }
  const tick=()=>{if(on&&!raf)raf=requestAnimationFrame(draw)};
  new IntersectionObserver(es=>{on=es[0].isIntersecting;tick()},{rootMargin:'200px 0px'}).observe(sec);
  addEventListener('scroll',tick,{passive:true});
  new ResizeObserver(()=>{top();size()}).observe(stage);
  const h=document.getElementById('hdr');if(h)new ResizeObserver(top).observe(h);
  top();size();
})();
// Piece 2: "Shop by shape". Each frame tilts and lifts as its tile crosses the screen: level and largest at the middle,
// leaning the other way on the way out. Uses the rotate/scale properties so the hover zoom (transform) still works.
(()=>{
  const list=document.getElementById('shapelist');if(!list||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let on=false,raf=0;
  const draw=()=>{raf=0;const vh=innerHeight;list.querySelectorAll('img').forEach((im,i)=>{
    const r=im.parentNode.getBoundingClientRect();
    const c=Math.min(1,Math.max(0,(vh-r.top+i*vh*.035)/(vh+r.height)));  // 0 as the tile enters at the bottom, 1 as it leaves the top; each tile a beat behind the last
    const d=c*2-1;                                                          // -1 .. 1, zero at mid-screen
    im.style.rotate=(-d*13*(i%2?-1:1)).toFixed(2)+'deg';
    im.style.scale=(1.08-.3*d*d).toFixed(3);
    im.style.translate='0 '+(d*d*14).toFixed(1)+'%';
  })};
  const tick=()=>{if(on&&!raf)raf=requestAnimationFrame(draw)};
  new IntersectionObserver(es=>{on=es[0].isIntersecting;tick()},{rootMargin:'100px 0px'}).observe(list);
  addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);
  draw();
})();

// Piece 3: "Made with you in mind". The frames act out each promise as its card scrolls up: two slide together to compare,
// one settles over its name, two trade places, one drops onto a face. Settled by mid-screen; plain and still with reduced motion.
(()=>{
  const list=document.getElementById('prom');if(!list||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const pv=[...list.querySelectorAll('.pv')];let on=false,raf=0;
  const set=(el,x,y,r,s)=>{el.style.translate=x.toFixed(1)+'% '+y.toFixed(1)+'%';el.style.rotate=r.toFixed(2)+'deg';el.style.scale=s.toFixed(3)};
  const draw=()=>{raf=0;const vh=innerHeight;pv.forEach(v=>{
    const r=v.getBoundingClientRect(),im=v.querySelectorAll('img');
    let p=Math.min(1,Math.max(0,(vh-r.top)/(vh*.5+r.height)));p=1-(1-p)*(1-p);const q=1-p;   // 0 as the card enters, 1 once it is settled near mid-screen
    if(v.classList.contains('pv-cmp')){set(im[0],-70*q,0,-10*q,1);set(im[1],70*q,0,10*q,1)}
    else if(v.classList.contains('pv-nm')){set(im[0],0,-30*q,-16*q,.8+.2*p);const s=v.querySelector('span');s.style.opacity=Math.max(0,p*2-1).toFixed(2);s.style.translate='-50% '+(60*q).toFixed(0)+'%'}
    else if(v.classList.contains('pv-ex')){const a=Math.PI*p,x=Math.sin(a)*46,y=Math.cos(a)*62;set(im[0],x,y,0,1);set(im[1],-x,-y,0,1)}
    else{set(im[0],0,-150*q,14*q,1)}
  })};
  const tick=()=>{if(on&&!raf)raf=requestAnimationFrame(draw)};
  new IntersectionObserver(es=>{on=es[0].isIntersecting;tick()},{rootMargin:'100px 0px'}).observe(list);
  addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);
  draw();
})();
// Piece 4: the photos in "A day on the coast" and the guides row drift inside their frames as they cross the screen,
// like looking through a window. Moves the crop (object-position), never the size, so nothing is ever upscaled.
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const ims=[...document.querySelectorAll('.mom .ph img,.guides .ph img')];if(!ims.length)return;
  const live=new Set();let raf=0;
  const draw=()=>{raf=0;const vh=innerHeight;live.forEach(im=>{
    const r=im.parentNode.getBoundingClientRect(),d=Math.min(1,Math.max(-1,(r.top+r.height/2-vh/2)/(vh/2+r.height/2)));  // -1 leaving the top, 1 entering at the bottom
    if(im._y==null)im._y=parseFloat(getComputedStyle(im).objectPosition.split(' ')[1])||25;
    im.style.objectPosition='50% '+Math.min(100,Math.max(0,im._y+d*14)).toFixed(1)+'%';
  })};
  const tick=()=>{if(live.size&&!raf)raf=requestAnimationFrame(draw)};
  const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?live.add(e.target):live.delete(e.target));tick()},{rootMargin:'80px 0px'});
  ims.forEach(im=>io.observe(im));
  addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);
})();
// Piece 5 (desktop): the fit picker shows the chosen face shape wearing the first frame it suggests.
// The frame drops onto the face as the picker scrolls in, and swaps when another face is picked.
(()=>{
  const faces=document.getElementById('faces'),res=document.getElementById('fitres');if(!faces||!res)return;
  const wrap=document.createElement('div');wrap.className='fitl';faces.before(wrap);
  const pv=document.createElement('div');pv.className='facepv';pv.setAttribute('aria-hidden','true');
  pv.innerHTML='<svg viewBox="0 0 38 46"></svg><img alt="" width="900" height="533">';wrap.append(pv,faces);
  const svg=pv.firstChild,im=pv.lastChild;let cur='';
  const sync=()=>{
    const b=faces.querySelector('[aria-pressed=true] svg');if(b)svg.innerHTML=b.innerHTML;
    const f=res.querySelector('.pc .ft img');if(f&&f.getAttribute('src')!==cur){cur=f.getAttribute('src');im.style.opacity=0;setTimeout(()=>{im.src=cur;im.style.opacity=1},cur&&im.src?180:0)}
  };
  new MutationObserver(sync).observe(res,{childList:true,subtree:true});faces.addEventListener('click',()=>setTimeout(sync,0));sync();
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let on=false,raf=0;
  const draw=()=>{raf=0;const r=pv.getBoundingClientRect();if(!r.height)return;const vh=innerHeight;
    let p=Math.min(1,Math.max(0,(vh-r.top)/(vh*.45+r.height)));p=1-(1-p)*(1-p);
    im.style.translate='0 '+(-170*(1-p)).toFixed(1)+'%';im.style.rotate=(12*(1-p)).toFixed(2)+'deg'};
  const tick=()=>{if(on&&!raf)raf=requestAnimationFrame(draw)};
  new IntersectionObserver(es=>{on=es[0].isIntersecting;tick()},{rootMargin:'100px 0px'}).observe(wrap);
  addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);draw();
})();
// Piece 6: "Seen on the coast". The columns start at different heights and line up as the row reaches mid-screen.
(()=>{
  const list=document.getElementById('seen');if(!list||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let on=false,raf=0;const off=[0,1,.35,.8];
  const draw=()=>{raf=0;const r=list.getBoundingClientRect(),vh=innerHeight,two=innerWidth<=640;
    const q=1-Math.min(1,Math.max(0,(vh-r.top)/(vh*.5+r.height*.5)));
    [...list.children].forEach((li,i)=>{li.style.translate='0 '+((two?i%2:off[i%4])*40*q).toFixed(1)+'px'})};
  const tick=()=>{if(on&&!raf)raf=requestAnimationFrame(draw)};
  new IntersectionObserver(es=>{on=es[0].isIntersecting;tick()},{rootMargin:'100px 0px'}).observe(list);
  addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);draw();
})();

// Piece 7: the frame tile under each person photo (Trending now, fit picker) starts tipped and small and levels out as its card reaches mid-screen.
// The footer wordmark rises into place the same way.
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const big=document.querySelector('.foot .big');let raf=0;
  const draw=()=>{raf=0;const vh=innerHeight;
    document.querySelectorAll('main .pc .ft img').forEach((im,i)=>{const r=im.parentNode.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)return;
      const q=1-Math.min(1,Math.max(0,(vh-r.top)/(vh*.55)));im.style.rotate=((i%2?-1:1)*9*q).toFixed(2)+'deg';im.style.scale=(1-.22*q).toFixed(3)});
    if(big){const r=big.getBoundingClientRect();if(r.top<vh+50){const q=1-Math.min(1,Math.max(0,(vh-r.top)/(r.height+140)));big.style.translate='0 '+(34*q).toFixed(1)+'px'}}
  };
  const tick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);draw();
})();
