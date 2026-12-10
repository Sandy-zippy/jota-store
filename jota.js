// Jota store shell: frame data, header + mega menu, mobile menu, search, cart drawer, footer.
// Frame numbers come from Dal's photo shoot; prices are placeholders (Dal's cards say $45) until his price list arrives. Never lead copy with the price (Sandy 5 + 9 Dec: cheap).
const SHAPES={
  aviator:{name:'Aviator',c:'#FFFFFF',tile:'013',face:'01',line:'Teardrop lenses on fine metal frames.',ids:['01','02','06','07','09','010','011','012','013','014','018']},
  square:{name:'Square',c:'#FFFFFF',tile:'03',face:'03',line:'Straight lines and clean edges.',ids:['03','015','020','022','023']},
  bold:{name:'Bold',c:'#FFFFFF',tile:'04',face:'04',line:'Thick fronts with presence.',ids:['04','05','021']},
  round:{name:'Round',c:'#FFFFFF',tile:'08',face:'08',line:'Soft circles and cat-eye curves.',ids:['08','017','019']},
  geometric:{name:'Geometric',c:'#FFFFFF',tile:'016',face:'016',line:'Hexagons and angled metal.',ids:['016','024','025','026']}
};
// On-face photos: ONLY the candid ChatGPT shots (Sandy 8 Dec: "no one looks into the camera like that"). Old posed AI shots are banned (gate).
const IG={'06':'ig/s1','01':'ig/s2','012':'ig/s3','07':'ig/s4','011':'ig/s5c','03':'ig/s6','02':'ig/s7','013':'ig/s8'};  /* s5c: Tofino wearer cropped out of the group shot (audit 8 Dec: two friends wore no sunglasses) */
// Every frame on a person (Sandy 8 Dec): p/f<id> = close candid on-face shot made from that frame's packshot (ChatGPT, gate checks the file exists).
// Second person shot: the wider ig photo where one exists, else p/l<id>.
/* small 480w copy for p/ photos */
const mimg=k=>/^(p|ig)\//.test(k)?'img/'+k.replace('/','/m/')+'.webp':'img/'+k+'.webp';
const timg=k=>k.startsWith('p/')?'img/p/t/'+k.slice(2)+'.webp':'img/'+k+'.webp';  /* 300w tiles for menus and search */
const FACE=Object.fromEntries(Object.values(SHAPES).flatMap(s=>s.ids).map(id=>[id,'p/f'+id]));
const LIFE=Object.fromEntries(Object.keys(FACE).map(id=>[id,IG[id]||'p/l'+id]));
const MORE={'01':['p/p01-2','p/p01-3','p/p01-4','p/p01-5','p/p01-7'],'02':['p/p02-4','p/p02-7','p/p02-8','p/p02-9','p/p02-10','p/p02-11','p/p02-13'],'03':['p/p03-2','p/p03-4','p/p03-5','p/p03-6','p/p03-7','p/p03-8'],'04':['p/p04-2','p/p04-3','p/p04-4','p/p04-5'],'05':['p/p05-2','p/p05-3','p/p05-4','p/p05-5','p/p05-6'],'06':['p/p06-2','p/p06-4','p/p06-7','p/p06-8','p/p06-10'],'07':['p/p07-2','p/p07-3','p/p07-5','p/p07-6','p/p07-7','p/p07-8'],'08':['p/p08-3','p/p08-4','p/p08-5','p/p08-6','p/p08-7','p/p08-8'],'09':['p/p09-2','p/p09-51'],'010':['p/p010-2','p/p010-3','p/p010-7','p/p010-8','p/p010-9','p/p010-10'],'011':['p/p011-2','p/p011-3','p/p011-7','p/p011-8'],'012':['p/p012-2','p/p012-3','p/p012-51'],'013':['p/p013-4','p/p013-6','p/p013-7','p/p013-10'],'014':['p/p014-5','p/p014-7','p/p014-8','p/p014-9','p/p014-11'],'015':['p/p015-4'],'016':['p/p016-2','p/p016-3','p/p016-4','p/p016-7','p/p016-9'],'017':['p/p017-2'],'018':['p/p018-2','p/p018-3'],'019':['p/p019-2','p/p019-51'],'020':['p/p020-2','p/p020-3','p/p020-51'],'021':['p/p021-4','p/p021-5','p/p021-51','p/p021-52'],'022':['p/p022-2','p/p022-51'],'023':['p/p023-2'],'024':['p/p024-3','p/p024-51'],'025':['p/p025-2'],'026':['p/p026-2','p/p026-3']};  /* extra people per frame, AI on ChatGPT from the packshot (Sandy 8 Dec 17:45Z: 6-7 people per frame) */
// Colour families for the menu and the shop filters
const COLOURS={black:['Black','#1C1C1C'],gold:['Gold and rose gold','#C99A8C'],metal:['Gunmetal and silver','#8A8F93']};
const fcol=f=>/^(rose|gold|black and gold|black and rose)/i.test(f.cw)?'gold':/^(gunmetal|silver|black and silver)/i.test(f.cw)?'metal':'black';
const LENS={smoke:'Smoke',tint:'Violet, blue and brown'};
const lcol=f=>/smoke/i.test(f.cw.split('/')[1])?'smoke':'tint';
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

const FR=Object.entries(SHAPES).flatMap(([k,s])=>s.ids.map(id=>({id,shape:k,name:NAMES[id][0],cw:NAMES[id][1],t:NAMES[id][2],d:NAMES[id][3],price:PRICE,face:FACE[id],life:LIFE[id]})))
  .sort((a,b)=>parseInt(a.id,10)-parseInt(b.id,10)||a.id.length-b.id.length);
const GIFTS=[25,50,100,150].map(v=>({id:'g'+v,name:'Gift card $'+v,price:v,img:'img/gift.webp',sub:'Digital gift card'}));
const fr=id=>FR.find(f=>f.id===id)||GIFTS.find(g=>g.id===id);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=n=>'$'+n.toFixed(2);
const I={
  cart:'<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  menu:'<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h12"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrow:'<svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  ig:'<svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.5 5.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  fb:'<svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.5V11H7v4h3v9h4v-9h3l1-4h-4V9c0-.6.4-1 1-1z"/></svg>'
};
// frame colour dot from the colour name (each frame has one colourway)
function swc(cw){const k=cw.split('/')[0].toLowerCase();return /^rose/.test(k)?'#C99A8C':/^gunmetal/.test(k)?'#55595C':/^silver/.test(k)?'#C3C7CB':/^gold/.test(k)?'#B8975A':'#1C1C1C'}
function card(f,o={}){
  // Person first, packshot on hover (Sandy 8 Dec). The frame itself sits on a white tile under the photo, so phones (no hover) still show the product (shopper audit 10 Dec, Sandy "go"). Badge sits in the text row, never on the photo.
  const flag=o.flag!==undefined?o.flag:(NEW.includes(f.id)?'New':BEST.includes(f.id)?'Best seller':'');
  return `<li class="pc"><div class="imw"><a class="im" href="product.html?id=${f.id}" aria-label="${f.name}, ${SHAPES[f.shape].name} sunglasses, ${money(f.price)}"><img class="a" src="img/${f.face}.webp" srcset="${mimg(f.face)} 480w, img/${f.face}.webp 880w" sizes="(max-width:640px) 50vw, (max-width:1100px) 33vw, 25vw" alt="Person wearing the ${f.name}" loading="lazy" width="880" height="1100">${MORE[f.id]?`<img class="b p" data-hsrc="img/${MORE[f.id][0]}.webp" data-hset="${mimg(MORE[f.id][0])} 480w, img/${MORE[f.id][0]}.webp 880w" sizes="(max-width:640px) 50vw, (max-width:1100px) 33vw, 25vw" alt="" loading="lazy" width="880" height="1100">`:`<img class="b" src="img/f/${f.id}.webp" alt="" loading="lazy" width="900" height="533">`}</a><button class="fav" type="button" data-fav="${f.id}" aria-label="Save ${f.name}" aria-pressed="false">${I.heart}</button><button class="qa" type="button" data-add="${f.id}" aria-label="Add the ${f.name} to your bag">Quick add</button></div><a class="ft" href="product.html?id=${f.id}" tabindex="-1" aria-hidden="true"><img src="img/f/${f.id}.webp" alt="" loading="lazy" width="900" height="533"></a><p class="fl">${flag||'&nbsp;'}</p><div class="meta"><h3><a href="product.html?id=${f.id}">${f.name}</a></h3><span class="price">${money(f.price)}</span></div><p class="shape"><i class="sw" style="--sw:${swc(f.cw)}" aria-hidden="true"></i>${f.cw}</p></li>`;
}
// Offers shown in five places before the scroll, like Kits (audit 8 Dec): bar, promo strip, hero, trust strip, pop-up.
const OFFERS=[['Second pair 50% off','shop.html'],['Free shipping over $150','help.html#shipping']];
function shell(active,over){
  const navL=[['shop.html','Sunglasses','mega'],['shop.html?c=new','New'],['shop.html?c=best','Best sellers'],['shop.html?c=offers','Offers']];
  const navR=[];  // fit guide and story live in the mega menu, phone menu and footer: the right side keeps search, account, saved, cart (Kits)
  const li=([h,t,m])=>m?`<li><button type="button" aria-expanded="false" aria-controls="mega" data-mega${active===t?' aria-current="page"':''}>${t}</button></li>`:`<li><a href="${h}"${active===t?' aria-current="page"':''}>${t}</a></li>`;
  const shapesMega=Object.entries(SHAPES).map(([k,s])=>`<a class="sh" href="shop.html?shape=${k}"><span><img data-src="${timg(FACE[s.face||s.tile])}" alt=""></span><b>${s.name}</b><small>${s.ids.length} frames</small></a>`).join('');
  const mcol=(h,l)=>`<div class="mcol"><h4>${h}</h4><ul>${l.map(([u,t])=>`<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>`;
  const megaCols=mcol('Collections',[['shop.html?c=new','New frames'],['shop.html?c=best','Best sellers'],['shop.html?c=offers','Second pair 50% off'],['shop.html','All '+FR.length+' frames'],['gift.html','Gift cards']])+mcol('Frame colour',Object.entries(COLOURS).map(([k,c])=>['shop.html?col='+k,c[0]]))+mcol('Lenses',Object.entries(LENS).map(([k,t])=>['shop.html?lens='+k,t]))+mcol('Help me choose',[['fit.html','Find your shape'],['help.html#returns','30-day exchanges'],['help.html#shipping','Shipping'],['story.html','Our story']]);
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr${over?' over':''}" id="hdr"><div class="in">
<div style="display:flex;align-items:center;gap:6px"><button class="ic burger" type="button" data-open="menu" aria-label="Open menu">${I.menu}</button><button class="ic msic" type="button" data-open="search" aria-label="Search">${I.search}</button><ul class="nav main">${navL.map(li).join('')}</ul></div>
<a class="brand" href="index.html" aria-label="Jota, home"><img src="img/brand/jota-logo-kelp.svg" alt="Jota" width="160" height="22"></a>
<div class="tools"><ul class="nav">${navR.map(li).join('')}</ul><button class="sbox" type="button" data-open="search">${I.search}<span>Search frames</span></button><button class="ic sic" type="button" data-open="search" aria-label="Search">${I.search}</button><a class="ic acct" href="account.html" aria-label="Account">${I.user}</a><a class="ic" href="shop.html?c=saved" aria-label="Saved frames">${I.heart}<span class="count fc" hidden></span></a><button class="ic" type="button" data-open="cart" aria-label="Cart">${I.cart}<span class="count cc" hidden></span></button></div>
</div>
<div class="mega" id="mega"><div class="in wrap"><div class="mshapes"><h4>Shop by shape</h4><div>${shapesMega}</div></div>${megaCols}</div></div>
</header>
<div class="pstrip"><div class="in wrap">${[['26','Frames in five shapes','shop.html'],['50% off','Your second pair','shop.html?c=offers'],['30 days','To swap your frame','help.html#returns']].map(([b,t,h])=>`<a href="${h}"><b>${b}</b> ${t}</a>`).join('')}</div></div>`;
}
function panels(){
  return `<div class="scrim" data-close></div>
<aside class="panel left" id="menu" aria-label="Menu"><div class="ph"><b>Menu</b><button class="ic" type="button" data-close aria-label="Close menu">${I.x}</button></div><div class="body"><div class="tiles">${Object.entries(SHAPES).map(([k,s])=>`<a href="shop.html?shape=${k}"><span><img data-src="${timg(FACE[s.face||s.tile])}" alt=""></span>${s.name}</a>`).join('')}<a href="shop.html"><span><img data-src="img/p/t/l023.webp" alt=""></span>All ${FR.length}</a></div><ul><li><a href="shop.html?c=new">New</a></li><li><a href="shop.html?c=best">Best sellers</a></li><li><a href="shop.html?c=offers">Offers</a></li>${Object.entries(COLOURS).map(([k,c])=>`<li><a href="shop.html?col=${k}">${c[0]} frames</a></li>`).join('')}<li><a href="account.html">Account</a></li><li><a href="fit.html">Find your shape</a></li><li><a href="gift.html">Gift card</a></li><li><a href="story.html">Our story</a></li><li><a href="help.html">Help</a></li></ul></div></aside>
<div class="search" id="search" role="dialog" aria-label="Search"><div class="wrap"><form role="search" onsubmit="return false"><label class="sr" for="q">Search frames</label>${I.search.replace('<svg','<svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"')}<input id="q" type="search" placeholder="Search by name, shape or colour" autocomplete="off"><button class="ic" type="button" data-close aria-label="Close search">${I.x}</button></form><div class="chips">${Object.entries(SHAPES).map(([k,s])=>`<a class="btn ghost" style="min-height:40px;padding:0 18px" href="shop.html?shape=${k}">${s.name}</a>`).join('')}</div><div class="res" id="res"></div></div></div>
<aside class="panel right" id="cart" aria-label="Cart"><div class="ph"><b>Your cart</b><button class="ic" type="button" data-close aria-label="Close cart">${I.x}</button></div><div id="cartbody" style="display:flex;flex-direction:column;flex:1;min-height:0"></div></aside>
<div class="pop" id="signup" role="dialog" aria-modal="true" aria-labelledby="poph"><div class="box"><img src="img/p/m/l08.webp" alt="" style="object-position:50% 25%"><div class="t"><button class="ic x" type="button" data-close aria-label="Close">${I.x}</button><p class="eyebrow">Join the Jota list</p><h2 id="poph" class="d2">10% off your first pair</h2><p>New frames and offers, about twice a month.</p><form onsubmit="this.innerHTML='<p class=d3>Check your inbox. Your 10% code is on its way.</p>';return false"><label class="sr" for="pe">Email</label><input id="pe" type="email" required placeholder="Email address"><button class="btn block" type="submit">Get my 10%</button></form><button class="nt" type="button" data-close>No thanks</button></div></div></div>`;
}
function footer(){
  const col=(h,l)=>`<div><h4>${h}</h4><ul>${l.map(([u,t])=>`<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>`;
  return `<footer class="foot"><div class="wrap"><div class="top">
<div><p class="ftl">Classic sunglasses in five shapes, named for the BC coast.</p><form class="fj" onsubmit="this.innerHTML='<p>Thanks. Your 10% code is on its way.</p>';return false"><label for="fe">10% off your first pair</label><div><input id="fe" type="email" required placeholder="Email address"><button class="btn" type="submit">Join</button></div></form></div>
${col('Shop',[['shop.html','All sunglasses'],['shop.html?c=new','New'],['shop.html?c=best','Best sellers'],['gift.html','Gift card']])}
${col('Shapes',Object.entries(SHAPES).map(([k,s])=>[`shop.html?shape=${k}`,s.name]))}
${col('Help',[['help.html#shipping','Shipping'],['help.html#returns','Exchanges'],['help.html#payments','Payments'],['help.html#contact','Contact us']])}
${col('Jota',[['story.html','Our story'],['fit.html','Find your shape']])}
</div><img class="big" src="img/brand/jota-logo-kelp.svg" alt="Jota" width="1200" height="160"><div class="base"><span>&copy; 2026 Jota Eyewear Inc.</span><div class="pay" aria-label="We accept"><span>VISA</span><span>MASTERCARD</span><span>AMEX</span><span>SHOP PAY</span><span>PAYPAL</span></div></div></div></footer>`;
}
// Cart
const Cart={mem:[],get(){try{return JSON.parse(localStorage.getItem('jota-cart'))||Cart.mem}catch(e){return Cart.mem}},
  set(v){Cart.mem=v;try{localStorage.setItem('jota-cart',JSON.stringify(v))}catch(e){}drawCart()},
  add(id){const c=Cart.get(),l=c.find(x=>x.id===id);l?l.q++:c.push({id,q:1});Cart.set(c);open('cart')},
  q(id,d){Cart.set(Cart.get().map(x=>x.id===id?{...x,q:x.q+d}:x).filter(x=>x.q>0))}};
function drawCart(){
  const c=Cart.get(),n=c.reduce((a,x)=>a+x.q,0),T=tally(c),sub=T.total;
  $$('.cc').forEach(b=>{b.hidden=!n;b.textContent=n});
  const el=$('#cartbody');if(!el)return;
  if(!c.length){el.innerHTML=`<div class="empty"><p class="d3">Your cart is empty</p><p>Free shipping on orders over $150.</p><a class="btn" href="shop.html">Shop sunglasses</a></div>`;return}
  const left=FREE-sub,inCart=c.map(x=>x.id),shapes=c.map(x=>fr(x.id).shape).filter(Boolean);
  const ups=FR.filter(f=>!inCart.includes(f.id)).sort((a,b)=>(shapes.includes(a.shape)?1:0)-(shapes.includes(b.shape)?1:0)||(b.face?1:0)-(a.face?1:0)).slice(0,6);
  el.innerHTML=`${T.pairs%2?`<p class="offer">${offerLine(T)}</p>`:''}<div class="meter">${left>0?`Add <b>${money(left)}</b> more for free shipping`:`<b>You have free shipping</b>`}<div class="bar"><i style="width:${Math.min(100,sub/FREE*100)}%"></i></div></div>
<ul class="lines">${c.map(x=>{const f=fr(x.id);return `<li class="line"><img src="${f.img||'img/f/'+f.id+'.webp'}" alt=""><div><b>${f.name}</b><span class="sub">${f.sub||SHAPES[f.shape].name}</span><br><span class="qty"><button type="button" data-q="${f.id}" data-d="-1" aria-label="Remove one">&minus;</button><span>${x.q}</span><button type="button" data-q="${f.id}" data-d="1" aria-label="Add one">+</button></span></div><div class="pr">${money(f.price*x.q)}<button class="rm" type="button" data-q="${f.id}" data-d="-${x.q}">Remove</button></div></li>`}).join('')}</ul>
<div class="upsell"><h3>Pairs well with</h3><div class="row">${ups.map(f=>`<div class="mini"><a href="product.html?id=${f.id}"><img src="img/f/${f.id}.webp" alt="" loading="lazy"></a><b>${f.name}</b><div class="r"><span>${money(f.price)}</span><button type="button" data-add="${f.id}" aria-label="Add ${f.name}">Add</button></div></div>`).join('')}</div></div>
<div class="cfoot">${T.disc?`<div class="tot dsc"><span>Second pair half price</span><span>&minus;${money(T.disc)}</span></div>`:''}<div class="tot"><span>Subtotal</span><span>${money(sub)}</span></div><p class="small">Taxes and shipping calculated at checkout.</p><a class="btn block" href="cart.html">Check out</a></div>`;
}
let lastF;
function open(p){lastF=document.activeElement;closeAll();document.body.classList.add('p-'+p);const t=p==='search'?$('#q'):$(`#${p} [data-close]`);if(p==='search')$('#q').dispatchEvent(new Event('input'));  /* best sellers show before typing (audit #19) */setTimeout(()=>t&&t.focus(),60)}
function closeAll(){document.body.classList.remove('p-cart','p-menu','p-search','p-signup');const m=$('#mega');if(m){m.classList.remove('open');$$('[data-mega]').forEach(b=>b.setAttribute('aria-expanded','false'))}}
function seen(id){try{const s=JSON.parse(localStorage.getItem('jota-seen')||'[]').filter(x=>x!==id);s.unshift(id);localStorage.setItem('jota-seen',JSON.stringify(s.slice(0,8)))}catch(e){}}
function seenList(){try{return JSON.parse(localStorage.getItem('jota-seen')||'[]')}catch(e){return[]}}
function reveal(){
  // every page: section headings wipe up, grid items rise in turn (stagger restarts each row of 4)
  $$('main h2, .pgrid>*, .shapes>*, .seen>*, .guides>*, .revs>*, .why4>*, .tl>*, .pil>*').forEach(el=>{if(el.closest('.rv')||el.closest('.hero,.drawer,dialog')||!el.getClientRects().length)return;el.classList.add('rv');if(el.tagName!=='H2')el.style.setProperty('--i',[...el.parentNode.children].indexOf(el)%4)});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target);setTimeout(()=>e.target.style.removeProperty('--i'),1200)}}),{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(el=>io.observe(el))}
function boot(active,over){
  document.body.insertAdjacentHTML('afterbegin',shell(active,over));
  const f=$('#ftr');if(f)f.outerHTML=footer();
  document.body.insertAdjacentHTML('beforeend',panels());
  // mega
  const mb=$('[data-mega]'),mega=$('#mega'),hdr=$('#hdr');let mt;
  /* menu tile photos load on first touch of the header, not with the page (Sandy 9 Dec 14:16Z: loading slow) */
  // ponytail: card hover photo loads on first hover only (keeps the home page under 750 KB)
  document.addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest('.pc')?.querySelector('img[data-hsrc]');if(b){b.srcset=b.dataset.hset;b.src=b.dataset.hsrc;b.removeAttribute('data-hsrc')}});
  const tiles=()=>document.querySelectorAll('img[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')});
  ['pointerover','focusin','touchstart'].forEach(e=>hdr.addEventListener(e,tiles,{once:true,passive:true}));
  let mAt=0;const setM=o=>{if(o&&!mega.classList.contains('open'))mAt=Date.now();mega.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)};
  // hover opens; a click on an open menu goes to the shop instead of shutting it (audit 8 Dec #14)
  mb.addEventListener('click',()=>{if(mega.classList.contains('open')&&Date.now()-mAt>400)location.href='shop.html';else setM(true)});
  mb.parentElement.addEventListener('mouseenter',()=>{clearTimeout(mt);setM(true)});
  hdr.addEventListener('mouseleave',()=>{mt=setTimeout(()=>setM(false),180)});
  mega.addEventListener('mouseenter',()=>clearTimeout(mt));
  // header state over hero
  {const s=()=>hdr.classList.toggle('stuck',scrollY>40);addEventListener('scroll',s,{passive:true});s()}
  document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-open],[data-close],[data-q]');if(!t)return;
    if(t.dataset.add){e.preventDefault();Cart.add(t.dataset.add)}else if(t.dataset.open){open(t.dataset.open)}else if(t.hasAttribute('data-close')){closeAll();lastF&&lastF.focus()}else if(t.dataset.q){Cart.q(t.dataset.q,+t.dataset.d)}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
  $('#q').addEventListener('input',e=>{const v=e.target.value.trim().toLowerCase().replace(/^no\.?\s*/,'');const r=v?FR.filter(f=>{const h=[f.id,f.name,f.cw,SHAPES[f.shape].name,COLOURS[fcol(f)][0]].join(' ').toLowerCase();return v.split(/\s+/).every(w=>h.includes(w))}).slice(0,6):FR.filter(f=>BEST.includes(f.id)).slice(0,6);
    $('#res').innerHTML=v&&!r.length?'<p class="small">No frames match. Try a name like Gastown, a colour like rose gold, or a shape like aviator.</p>':r.map(f=>`<a href="product.html?id=${f.id}"><img src="${timg(f.face)}" alt="">${f.name} · ${SHAPES[f.shape].name}</a>`).join('')});
  drawCart();reveal();drawFav();
  // offer bar rotates every 4 s
  const os=$$('.obar .o');let oi=0;if(os.length>1&&!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{os[oi].classList.toggle('on',false);oi=(oi+1)%os.length;os[oi].classList.add('on')},4000);
  // join pop-up once per visitor, after 12 s
  try{if(!localStorage.getItem('jota-pop')){const pop=()=>{if(!/p-/.test(document.body.className)){open('signup');localStorage.setItem('jota-pop','1')}};setTimeout(()=>{if(innerWidth>640||scrollY>innerHeight)pop();else addEventListener('scroll',function s(){if(scrollY>innerHeight){removeEventListener('scroll',s);pop()}},{passive:true})},12000)}}catch(e){}  /* phones: never cover the banner */
  document.addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;e.preventDefault();const id=b.dataset.fav,v=Fav.get();Fav.set(v.includes(id)?v.filter(x=>x!==id):[id,...v])});
}
const Fav={get(){try{return JSON.parse(localStorage.getItem('jota-fav')||'[]')}catch(e){return[]}},set(v){try{localStorage.setItem('jota-fav',JSON.stringify(v))}catch(e){}drawFav()}};
function drawFav(){const v=Fav.get();$$('.fc').forEach(b=>{b.hidden=!v.length;b.textContent=v.length});$$('[data-fav]').forEach(b=>b.setAttribute('aria-pressed',v.includes(b.dataset.fav)))}
