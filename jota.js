// Jota store shell: frame data, header + mega menu, mobile menu, search, cart drawer, footer.
// Frame numbers come from Dal's photo shoot; $49 is Dal's "starting at $49" until his price list arrives.
const SHAPES={
  aviator:{name:'Aviator',c:'#cfe6f5',tile:'013',face:'010',line:'Teardrop lenses on fine metal frames.',ids:['01','02','06','07','09','010','011','012','013','014','018']},
  square:{name:'Square',c:'#cfe6f5',tile:'03',face:'03',line:'Straight lines and clean edges.',ids:['03','015','020','022','023']},
  bold:{name:'Bold',c:'#cfe6f5',tile:'04',face:'04',line:'Thick fronts with presence.',ids:['04','05','021']},
  round:{name:'Round',c:'#cfe6f5',tile:'08',face:'08',line:'Soft circles and cat-eye curves.',ids:['08','017','019']},
  geometric:{name:'Geometric',c:'#cfe6f5',tile:'016',face:'016',line:'Hexagons and angled metal.',ids:['016','024','025','026']}
};
const FACE={'03':'m03-t1a','04':'m04-2B3B','05':'m05-D034','08':'m08-1598','010':'m010-6AEB','016':'m016-C721','025':'m025-BC46','01':'m01-ai','02':'m02-ai','06':'m06-ai','07':'m07-ai','09':'m09-ai','011':'m011-ai','012':'m012-ai','013':'m013-ai','014':'m014-ai','018':'m018-ai','015':'m015-ai','020':'m020-ai','022':'m022-ai','023':'m023-ai','021':'m021-ai','017':'m017-ai','019':'m019-ai','024':'m024-ai','026':'m026-ai'};
const NEW=['024','025','026','022','023','021','020','019'];
const BEST=['03','010','016','04','017','025','05','013'];
const PRICE=49,FREE=150;
// Offers (PROPOSED by us, Dal to approve): second pair half price; 10% signup code. (Points club cut, Sandy 7 Dec: cheapens the brand.)
const HALF=.5;
function tally(c){const sub=c.reduce((a,x)=>a+x.q*fr(x.id).price,0),u=c.flatMap(x=>fr(x.id).shape?Array(x.q).fill(fr(x.id).price):[]).sort((a,b)=>a-b),disc=u.slice(0,Math.floor(u.length/2)).reduce((a,p)=>a+p*HALF,0),total=sub-disc;return{sub,disc,total,pairs:u.length,}}
function offerLine(t){return t.pairs%2?`Add one more pair and it is <b>half price</b>.`:t.pairs?`<b>Second pair half price</b> applied. You save ${money(t.disc)}.`:`Second pair half price on any two frames.`}
// Frame names: Vancouver and BC places (Jota Eyewear Inc. is a BC company). Proposed by us, Dal to approve.
// cw = frame / lens colours as seen in Dal's product photos. No material or UV claims until Dal sends specs.
const NAMES={
'01':['Granville','Gunmetal / Smoke','The everyday aviator in gunmetal.','A classic teardrop aviator in a gunmetal frame with smoke lenses. A straight brow bar and slim temples keep it clean and easy to wear with anything.'],
'02':['Lonsdale','Black / Violet','Violet lenses that turn heads.','A black wire aviator with violet tinted lenses. Same classic teardrop shape, with a colour that makes it the pair people ask about.'],
'06':['Kits','Black / Smoke','A smaller aviator for narrower faces.','Our compact aviator. A slim black frame with smoke lenses, sized for narrower faces that get lost in a big aviator.'],
'07':['Steveston','Rose gold / Smoke','Warm rose gold, classic shape.','A teardrop aviator in rose gold with smoke lenses. The warm metal softens the look and works with every skin tone.'],
'09':['Lions Gate','Silver / Smoke','Bright silver, sharp lines.','A silver aviator with smoke lenses and a straight double bridge. Crisp and bright, made for summer light.'],
'010':['Seawall','Matte black / Smoke','The wide aviator with a flat brow.','A wide aviator in matte black with a flat double bridge and smoke lenses. A bolder take on the classic aviator.'],
'011':['Tofino','Black / Violet','Wide frame, violet lenses.','A wide black aviator with violet tinted lenses. Big coverage and a colour that stands out on the beach or in the city.'],
'012':['Spanish Banks','Black / Blue fade','Blue lenses that fade to clear.','A black aviator with gradient lenses that go from blue grey at the top to light at the bottom. Easy to wear from sunny afternoons to evening patios.'],
'013':['Cypress','Black / Dark brown','A rounder teardrop in dark brown.','A black aviator with a rounder teardrop and dark brown grey lenses. Softer than a classic aviator, with a warmer tint.'],
'014':['Grouse','Gunmetal and black / Smoke','Two-tone metal, classic shape.','A gunmetal brow bar over black rims with smoke lenses. A two tone aviator that looks sharp without trying too hard.'],
'018':['Whistler','Rose gold / Smoke','Flat top, rose gold bridge.','A flat top aviator with a rose gold double bridge and smoke lenses. A modern shape with a warm metal finish.'],
'03':['Gastown','Black and gold / Smoke','Square black frame, gold bridge.','A square black frame with a thin gold metal bridge and smoke lenses. Clean straight lines with one warm detail.'],
'015':['Burrard','Gunmetal / Smoke','A sleek square in gunmetal.','A slim gunmetal square with a flat brow line and smoke lenses. Understated and sharp, made for every day.'],
'020':['Robson','Matte black / Smoke','The classic black square.','A matte black square frame with smoke lenses. The shape everyone reaches for, done simply.'],
'022':['Yaletown','Matte black / Smoke','A slim black rectangle.','A slim matte black rectangle with smoke lenses. Low profile and lightweight looking, built for a clean, modern face.'],
'023':['Coal Harbour','Black / Smoke','A soft square in fine black metal.','A soft square in fine black metal with smoke lenses. Thin rims keep it light on the face.'],
'04':['Point Grey','Black / Smoke','Our signature oversized frame.','An oversized black frame with three metal studs at each hinge and smoke lenses. Our signature frame, and the one we put first.'],
'05':['Kingsway','Gloss black / Smoke','Thick black front, gold pins.','A thick gloss black front with gold pin details at the hinges and smoke lenses. Big presence, classic shape.'],
'021':['Main','Matte black / Smoke','Compact bold frame, gold dots.','A compact bold frame in matte black with small gold dot accents and smoke lenses. All the presence of a thick frame in a smaller size.'],
'08':['English Bay','Black and gold / Smoke','Round black rims, gold brow.','Round black rims under a double gold brow bar, with smoke lenses. A vintage shape with a modern finish.'],
'017':['Deep Cove','Black and gold / Smoke','A round browline with a gold top bar.','Soft round black rims with a straight gold bar across the top and smoke lenses. Part round, part aviator, all style.'],
'019':['Stanley','Black and silver / Smoke','Round frame, silver rim, brow bar.','A round black frame with a silver inner rim, a flat brow bar and smoke lenses. A detailed frame that still looks simple.'],
'016':['Okanagan','Black and rose gold / Smoke','Rounded square with a rose gold outline.','Rounded square black rims traced with a fine rose gold wire, with smoke lenses. Soft shape, sharp detail.'],
'024':['Sunset','Gold and black / Smoke','A square in gold with black rims.','A square gold frame with black inner rims and smoke lenses. Retro shape, bright metal.'],
'025':['Jericho','Rose gold / Violet','Rose gold hexagon, violet lenses.','A rose gold hexagon frame with violet tinted lenses. Light, geometric and a little bit playful.'],
'026':['Ambleside','Rose gold / Smoke','Rose gold hexagon, smoke lenses.','A rose gold hexagon frame with smoke lenses. Our geometric shape in its most wearable colour.']
};

const FR=Object.entries(SHAPES).flatMap(([k,s])=>s.ids.map(id=>({id,shape:k,name:NAMES[id][0],cw:NAMES[id][1],t:NAMES[id][2],d:NAMES[id][3],price:PRICE,face:FACE[id]})))
  .sort((a,b)=>parseInt(a.id,10)-parseInt(b.id,10)||a.id.length-b.id.length);
const GIFTS=[25,50,100,150].map(v=>({id:'g'+v,name:'Gift card $'+v,price:v,img:'img/gift.webp',sub:'Digital gift card'}));
const fr=id=>FR.find(f=>f.id===id)||GIFTS.find(g=>g.id===id);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=n=>'$'+n.toFixed(2);
const I={
  cart:'<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  menu:'<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h12"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrow:'<svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  ig:'<svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.5 5.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>',
  fb:'<svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.5V11H7v4h3v9h4v-9h3l1-4h-4V9c0-.6.4-1 1-1z"/></svg>'
};
function card(f,o={}){
  const flag=o.flag||'';
  const W=o.worn&&f.face, pa=W?`ai/${f.face}`:`f/${f.id}`, pb=W?`f/${f.id}`:(f.face?'ai/'+f.face:'s/'+f.id);  // worn: person first, packshot on hover
  return `<li class="pc${W?' worn':''}"><div class="imw"><a class="im" href="product.html?id=${f.id}" aria-label="${f.name}, ${SHAPES[f.shape].name} sunglasses, ${money(f.price)}"><img class="a" src="img/${pa}.webp" alt="${W?`Person wearing the ${f.name}`:''}" loading="lazy" width="900" height="533"><img class="b" src="img/${pb}.webp" alt="" loading="lazy" width="900" height="533">${flag?`<span class="flag">${flag}</span>`:''}</a></div><div class="meta"><h3><a href="product.html?id=${f.id}">${f.name}</a></h3><span class="price">${money(f.price)}</span></div><p class="shape">${f.cw}</p></li>`;
}
function shell(active,over){
  const navL=[['shop.html','Sunglasses','mega'],['fit.html','Fit guide'],['gift.html','Gift card']];
  const navR=[['story.html','Our story'],['help.html','Help']];
  const li=([h,t,m])=>m?`<li><button type="button" aria-expanded="false" aria-controls="mega" data-mega${active===t?' aria-current="page"':''}>${t}</button></li>`:`<li><a href="${h}"${active===t?' aria-current="page"':''}>${t}</a></li>`;
  const shapesMega=Object.entries(SHAPES).map(([k,s])=>`<a class="sh" href="shop.html?shape=${k}" style="--c:${s.c}"><span><img src="img/ai/${FACE[s.face]}.webp" alt="" loading="lazy"></span><b>${s.name}</b><small>${s.ids.length} frames</small></a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr${over?' over':''}" id="hdr"><div class="in">
<div style="display:flex;align-items:center;gap:6px"><button class="ic burger" type="button" data-open="menu" aria-label="Open menu">${I.menu}</button><ul class="nav main">${navL.map(li).join('')}</ul></div>
<a class="brand" href="index.html" aria-label="Jota Eyewear, home"><img src="img/logo-word-ink.png" alt="Jota Eyewear" width="600" height="228"></a>
<div class="tools"><ul class="nav">${navR.map(li).join('')}</ul><button class="ic" type="button" data-open="search" aria-label="Search">${I.search}</button><button class="ic" type="button" data-open="cart" aria-label="Cart">${I.cart}<span class="count" hidden></span></button></div>
</div>
<div class="mega" id="mega"><div class="in wrap">${shapesMega}<a class="feat" href="shop.html"><img src="img/life/l12.webp" alt="" loading="lazy"><p>Shop all ${FR.length} frames</p></a></div></div>
</header>`;
}
function panels(){
  return `<div class="scrim" data-close></div>
<aside class="panel left" id="menu" aria-label="Menu"><div class="ph"><b>Menu</b><button class="ic" type="button" data-close aria-label="Close menu">${I.x}</button></div><div class="body"><div class="tiles">${Object.entries(SHAPES).map(([k,s])=>`<a href="shop.html?shape=${k}" style="--c:${s.c}"><img src="img/t/${s.tile}.webp" alt="" loading="lazy">${s.name}</a>`).join('')}<a class="all" href="shop.html">Shop all</a></div><ul><li><a href="gift.html">Gift card</a></li><li><a href="fit.html">Fit guide</a></li><li><a href="story.html">Our story</a></li><li><a href="help.html">Help</a></li></ul></div></aside>
<div class="search" id="search" role="dialog" aria-label="Search"><div class="wrap"><form role="search" onsubmit="return false"><label class="sr" for="q">Search frames</label>${I.search.replace('<svg','<svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"')}<input id="q" type="search" placeholder="Search by shape or number" autocomplete="off"><button class="ic" type="button" data-close aria-label="Close search">${I.x}</button></form><div class="chips">${Object.entries(SHAPES).map(([k,s])=>`<a class="btn ghost" style="min-height:40px;padding:0 18px" href="shop.html?shape=${k}">${s.name}</a>`).join('')}</div><div class="res" id="res"></div></div></div>
<aside class="panel right" id="cart" aria-label="Cart"><div class="ph"><b>Your cart</b><button class="ic" type="button" data-close aria-label="Close cart">${I.x}</button></div><div id="cartbody" style="display:flex;flex-direction:column;flex:1;min-height:0"></div></aside>`;
}
function footer(){
  return `<footer class="foot"><div class="wrap"><div class="top">
<div><img class="mk" src="img/logo-word-cream.png" alt="Jota Eyewear" width="105" height="40"><p class="tag">Classic sunglasses in five shapes, from a BC company.</p></div>
<div><h4>Shop</h4><ul><li><a href="shop.html">All sunglasses</a></li>${Object.entries(SHAPES).map(([k,s])=>`<li><a href="shop.html?shape=${k}">${s.name}</a></li>`).join('')}</ul></div>
<div><h4>Help</h4><ul><li><a href="help.html#shipping">Shipping</a></li><li><a href="help.html#returns">Returns and exchanges</a></li><li><a href="help.html#payments">Payments</a></li><li><a href="help.html#contact">Contact us</a></li></ul></div>
<div><h4>Jota</h4><ul><li><a href="story.html">Our story</a></li><li><a href="fit.html">Fit guide</a></li><li><a href="gift.html">Gift card</a></li></ul></div>
</div><div class="base"><span>&copy; 2026 Jota Eyewear Inc.</span><div class="pay" aria-label="We accept"><span>VISA</span><span>MASTERCARD</span><span>AMEX</span><span>SHOP PAY</span><span>PAYPAL</span></div></div></div></footer>`;
}
// Cart
const Cart={mem:[],get(){try{return JSON.parse(localStorage.getItem('jota-cart'))||Cart.mem}catch(e){return Cart.mem}},
  set(v){Cart.mem=v;try{localStorage.setItem('jota-cart',JSON.stringify(v))}catch(e){}drawCart()},
  add(id){const c=Cart.get(),l=c.find(x=>x.id===id);l?l.q++:c.push({id,q:1});Cart.set(c);open('cart')},
  q(id,d){Cart.set(Cart.get().map(x=>x.id===id?{...x,q:x.q+d}:x).filter(x=>x.q>0))}};
function drawCart(){
  const c=Cart.get(),n=c.reduce((a,x)=>a+x.q,0),T=tally(c),sub=T.total;
  $$('.count').forEach(b=>{b.hidden=!n;b.textContent=n});
  const el=$('#cartbody');if(!el)return;
  if(!c.length){el.innerHTML=`<div class="empty"><p class="d3">Your cart is empty</p><p>Free shipping on orders over $150.</p><a class="btn" href="shop.html">Shop sunglasses</a></div>`;return}
  const left=FREE-sub,inCart=c.map(x=>x.id),shapes=c.map(x=>fr(x.id).shape).filter(Boolean);
  const ups=FR.filter(f=>!inCart.includes(f.id)).sort((a,b)=>(shapes.includes(a.shape)?1:0)-(shapes.includes(b.shape)?1:0)||(b.face?1:0)-(a.face?1:0)).slice(0,6);
  el.innerHTML=`${T.pairs%2?`<p class="offer">${offerLine(T)}</p>`:''}<div class="meter">${left>0?`Add <b>${money(left)}</b> more for free shipping`:`<b>You have free shipping</b>`}<div class="bar"><i style="width:${Math.min(100,sub/FREE*100)}%"></i></div></div>
<ul class="lines">${c.map(x=>{const f=fr(x.id);return `<li class="line"><img src="${f.img||'img/f/'+f.id+'.webp'}" alt=""><div><b>${f.name}</b><span class="sub">${f.sub||SHAPES[f.shape].name}</span><br><span class="qty"><button type="button" data-q="${f.id}" data-d="-1" aria-label="Remove one">&minus;</button><span>${x.q}</span><button type="button" data-q="${f.id}" data-d="1" aria-label="Add one">+</button></span></div><div class="pr">${money(f.price*x.q)}<button class="rm" type="button" data-q="${f.id}" data-d="-${x.q}">Remove</button></div></li>`}).join('')}</ul>
<div class="upsell"><h3>Pairs well with</h3><div class="row">${ups.map(f=>`<div class="mini"><a href="product.html?id=${f.id}"><img src="img/f/${f.id}.webp" alt="" loading="lazy"></a><b>${f.name}</b><div class="r"><span>${money(f.price)}</span></div></div>`).join('')}</div></div>
<div class="cfoot">${T.disc?`<div class="tot dsc"><span>Second pair half price</span><span>&minus;${money(T.disc)}</span></div>`:''}<div class="tot"><span>Subtotal</span><span>${money(sub)}</span></div><p class="small">Taxes and shipping calculated at checkout.</p><a class="btn block" href="cart.html">Check out</a></div>`;
}
let lastF;
function open(p){lastF=document.activeElement;closeAll();document.body.classList.add('p-'+p);const t=p==='search'?$('#q'):$(`#${p} [data-close]`);setTimeout(()=>t&&t.focus(),60)}
function closeAll(){document.body.classList.remove('p-cart','p-menu','p-search');const m=$('#mega');if(m){m.classList.remove('open');$$('[data-mega]').forEach(b=>b.setAttribute('aria-expanded','false'))}}
function seen(id){try{const s=JSON.parse(localStorage.getItem('jota-seen')||'[]').filter(x=>x!==id);s.unshift(id);localStorage.setItem('jota-seen',JSON.stringify(s.slice(0,8)))}catch(e){}}
function seenList(){try{return JSON.parse(localStorage.getItem('jota-seen')||'[]')}catch(e){return[]}}
function reveal(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(el=>io.observe(el))}
function boot(active,over){
  document.body.insertAdjacentHTML('afterbegin',shell(active,over));
  const f=$('#ftr');if(f)f.outerHTML=footer();
  document.body.insertAdjacentHTML('beforeend',panels());
  // mega
  const mb=$('[data-mega]'),mega=$('#mega'),hdr=$('#hdr');let mt;
  const setM=o=>{mega.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)};
  mb.addEventListener('click',()=>setM(!mega.classList.contains('open')));
  mb.parentElement.addEventListener('mouseenter',()=>{clearTimeout(mt);setM(true)});
  hdr.addEventListener('mouseleave',()=>{mt=setTimeout(()=>setM(false),180)});
  mega.addEventListener('mouseenter',()=>clearTimeout(mt));
  // header state over hero
  if(over){const s=()=>hdr.classList.toggle('stuck',scrollY>40);addEventListener('scroll',s,{passive:true});s()}
  document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-open],[data-close],[data-q]');if(!t)return;
    if(t.dataset.add){e.preventDefault();Cart.add(t.dataset.add)}else if(t.dataset.open){open(t.dataset.open)}else if(t.hasAttribute('data-close')){closeAll();lastF&&lastF.focus()}else if(t.dataset.q){Cart.q(t.dataset.q,+t.dataset.d)}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
  $('#q').addEventListener('input',e=>{const v=e.target.value.trim().toLowerCase().replace(/^no\.?\s*/,'');const r=v?FR.filter(f=>f.id.includes(v)||SHAPES[f.shape].name.toLowerCase().includes(v)).slice(0,6):[];
    $('#res').innerHTML=v&&!r.length?'<p class="small">No frames match. Try a shape: aviator, square, bold, round or geometric.</p>':r.map(f=>`<a href="product.html?id=${f.id}"><img src="img/f/${f.id}.webp" alt="">${f.name} · ${SHAPES[f.shape].name}</a>`).join('')});
  drawCart();reveal();
}
