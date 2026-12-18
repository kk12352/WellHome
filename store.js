'use strict';
const $ = selector => document.querySelector(selector);
const {brand,groups,products}=shop;
const prefix=shop.id+':';
const current = products.find(p => p.slug === document.body.dataset.page);
const drawer = $('dialog');
const query = new URLSearchParams(location.search);
function read(key) {
  try { return localStorage.getItem(prefix + key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(prefix + key, value); } catch { /* private browsing */ }
}
let arabic = (query.get('lang') || read('lang')) === 'ar';
if(query.has('lang')) write('lang',arabic?'ar':'en');
const tr = (en, ar) => arabic ? ar : en;
const label = pair => pair[Number(arabic)];
let category = 0;
const local = location.protocol === 'file:';
function quantities(value) {
  let saved;
  try { saved = JSON.parse(value); } catch { saved = null; }
  return products.map(p=>{
    const n=saved?.[p.slug];
    return Number.isInteger(n) && n>=0 && n<=99 ? n : 0;
  });
}
function encodedCart(){
  return JSON.stringify(Object.fromEntries(products.flatMap((p,i)=>cart[i]?[[p.slug,cart[i]]]:[])));
}
let cart=quantities((local && query.get('bag')) || read('cart'));
const count = () => cart.reduce((sum,n)=>sum+n,0);
const total = () => products.reduce((sum,p,i)=>sum+p.cents*cart[i],0);
const usd = cents => '$' + (cents/100).toFixed(2);
const money = cents => '<bdi dir="ltr">'+usd(cents)+' USD</bdi>';
const paths = {
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>',
  bag:'<path d="M4 7h16l1 14H3L4 7Z M8 9V6a4 4 0 0 1 8 0v3"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  minus:'<path d="M5 12h14"/>', plus:'<path d="M5 12h14M12 5v14"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'
};
const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[key]+'</svg>';
function url(file, hash='') {
  const params = new URLSearchParams();
  if(local) params.set('bag',encodedCart());
  if(local || (arabic && !read("lang"))) params.set('lang',arabic?'ar':'en');
  return file + (params.size?'?'+params:'') + hash;
}
const link = p => url(p.slug+'.html');
const logo = `<img src="${shop.logo}" alt="${brand}" width="204" height="48">`;
function photo(p) {
  return `<img class="photo" src="${p.slug}.webp" alt="${label(p.name)}" width="800" height="800">`;
}
const card = p => `<a class="card" href="${link(p)}">${photo(p)}<h3>${label(p.name)}</h3>${money(p.cents)}</a>`;
function navigation() {
  const home = url('index.html');
  $('header').innerHTML = `<div class="wrap bar"><a href="${home}">${logo}</a>
    <nav><a href="${home}">${tr('Home','الرئيسية')}</a><a href="${home}#shop">${tr('Shop','المنتجات')}</a>
    <a href="${home}#about">${tr('Our story','قصّتنا')}</a></nav>
    <div class="tools"><button id="language" lang="${arabic?'en':'ar'}">${icon('globe')}${tr('العربية','English')}</button>
    <button data-action="open" title="${tr('Cart','السلة')}" aria-label="${tr('Cart','السلة')} (${count()})">${icon('bag')}<span>${count()}</span></button></div></div>`;
  $('footer').innerHTML = `<div class="wrap story">
    <div><div class="stamp" aria-hidden="true"></div><h2>${tr('Our story','قصّتنا')}</h2></div>
    <p>${label(shop.story)}</p>
    <div class="links"><a href="${home}">${tr('Home','الرئيسية')}</a><a href="${home}#shop">${tr('Shop all','كل المنتجات')}</a>
    <button data-action="open">${tr('View cart','عرض السلة')}</button></div></div>
    <div class="wrap signature" dir="ltr">© ${new Date().getFullYear()} WellHome</div>`;
}
function homePage(){
  $('main').innerHTML = `<section class="hero"><div class="wrap"><div class="intro">
    <div class="kicker"><span aria-hidden="true"></span>${label(shop.kicker)}</div>
    <h1 dir="ltr">${brand}</h1><p>${label(shop.intro)}</p>
    <a class="primary" href="#shop">${tr('Shop the collection','تسوّق المجموعة')}</a>
    </div></div></section>
    <section class="wrap collection" id="shop"><div class="row">
      <h2>${label(shop.heading)}</h2>
      <div class="filters">${groups.map((g,i)=>`<button data-filter="${i}">${label(g)}</button>`).join('')}</div></div>
      <div class="grid" id="catalog"></div></section>`;
  filter();
}
function filter(){
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed', Number(b.dataset.filter)===category));
  $('#catalog').innerHTML = products.filter(p=>!category || p.group===category).map(card).join('');
}
function detailPage(p) {
  const others = products.filter(item=>item!==p).sort((a,b)=>Number(b.group===p.group)-Number(a.group===p.group));
  $('main').innerHTML = `<div class="wrap"><div class="crumb"><a href="${url('index.html','#shop')}">${tr('All products','كل المنتجات')}</a> / ${label(p.name)}</div>
    <section class="product">${photo(p)}<div class="copy">
    <div class="kicker">${label(groups[p.group])}</div><h1>${label(p.name)}</h1>
    <p>${label(p.text)}</p><div class="price">${money(p.cents)}</div>
    <button class="primary" data-action="add">${icon('bag')}${tr('ADD TO CART','أضف إلى السلة')}</button>
    <dl><dt>${tr('Color','اللون')}</dt><dd>${label(p.color)}</dd>
    <dt>${tr('Design','التصميم')}</dt><dd>${label(p.detail)}</dd></dl>
    </div></section>
    <section class="collection"><h2>${tr('You may also like','قد يعجبك أيضاً')}</h2><div class="grid">${others.slice(0,4).map(card).join('')}</div></section></div>`;
}
function render() {
  document.documentElement.lang = arabic?'ar':'en';
  document.documentElement.dir = arabic?'rtl':'ltr';
  document.title = (current?label(current.name):label(shop.heading))+' | '+brand;
  navigation();
  if (current) detailPage(current); else homePage();
}
function control(action,i,title) {
  return `<button data-action="${action}" data-i="${i}" title="${title}" aria-label="${title}: ${label(products[i].name)}" ${action==='plus'&&cart[i]>=99?'disabled':''}>${icon(action)}</button>`;
}
function showCart(focusAction,idx) {
  const lines = products.map((p,i)=>!cart[i]?'':`<article>
    <a href="${link(p)}">${photo(p)}</a><div><a href="${link(p)}">${label(p.name)}</a><div class="unit">${money(p.cents)}</div>
    <div class="quantity">${control('minus',i,tr('Decrease quantity','تقليل الكمية'))}<span>${cart[i]}</span>${control('plus',i,tr('Increase quantity','زيادة الكمية'))}</div></div>
    <div class="line">${control('close',i,tr('Remove','إزالة'))}${money(p.cents*cart[i])}</div></article>`).join('');
  drawer.innerHTML = `<div class="row"><h2 id="cartTitle">${tr('Your cart','سلّة التسوّق')} (${count()})</h2>
    <button data-action="dismiss" aria-label="${tr('Close','إغلاق')}" title="${tr('Close','إغلاق')}">${icon('close')}</button></div>
    ${count()?`<div class="items">${lines}</div><div class="summary"><div class="row" aria-live="polite">${tr('Total','المجموع')}${money(total())}</div>
      <button class="primary" data-action="download">${icon('download')}${tr('Download shopping list','تنزيل قائمة التسوّق')}</button>
      <p>${tr('Save your list for later. No orders or payments are processed here.','احفظ قائمتك لوقت لاحق. لا يتم تقديم طلبات أو تحصيل مدفوعات هنا.')}</p></div>`:
      `<p>${tr('Your cart is empty.','سلّة التسوّق فارغة.')}</p>`}
      <a class="continue" href="${url('index.html','#shop')}">${tr('Continue shopping','متابعة التسوّق')}</a>`;
  if(!drawer.open) drawer.showModal();
  const next = drawer.querySelector(`[data-action="${focusAction}"][data-i="${idx}"]:enabled`);
  (next || drawer.querySelector('[data-action=dismiss]')).focus({preventScroll:true});
}
function downloadList() {
  const lines = [brand,tr('Shopping list','قائمة التسوّق'),''];
  products.forEach((p,i)=>{
    if(cart[i]) lines.push(label(p.name),cart[i]+' x '+usd(p.cents)+' = '+usd(cart[i]*p.cents)+' USD','');
  });
  lines.push(tr('Total','المجموع')+': '+usd(total())+' USD');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  a.download=shop.id+'-shopping-list.txt';
  drawer.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function remember(){
  write('cart',encodedCart());
  write('lang',arabic?'ar':'en');
  if((local && location.search) || (!local && query.has('lang'))){
    try { history.replaceState(null,'',url(document.body.dataset.page+'.html',location.hash)); } catch { /* restricted file URL */ }
  }
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(event.target.closest('.continue')) drawer.close();
  if(!b) return;
  if(b.id==='language'){
    arabic=!arabic; remember(); render(); $('#language').focus({preventScroll:true}); return;
  }
  if(b.dataset.filter!==undefined){category=Number(b.dataset.filter);filter();return;}
  const action=b.dataset.action;
  if(action==='open') return showCart();
  if(action==='dismiss') return drawer.close();
  if(action==='download') return downloadList();
  const i=action==='add'?products.indexOf(current):Number(b.dataset.i);
  if(!products[i]) return;
  const top=drawer.querySelector('.items')?.scrollTop || 0;
  if(action==='add' && cart[i]>=99) return showCart();
  cart[i]=action==='close'?0:Math.min(99,Math.max(0,cart[i]+(action==='minus'?-1:1)));
  remember();
  navigation();
  if(local){if(current)detailPage(current);else filter();}
  showCart(action,i);
  if(drawer.querySelector('.items')) drawer.querySelector('.items').scrollTop=top;
});
function restore(){
  const legacy=location.hash.match(/^#item([0-9]+)$/);
  if(legacy && products[Number(legacy[1])]){location.replace(link(products[Number(legacy[1])]));return;}
  if(['#shop','#about'].includes(location.hash)) $(location.hash)?.scrollIntoView();
}
function sync(){
  if(local) return;
  cart=quantities(read('cart'));
  arabic=read("lang")==="ar";
  render();
  if(drawer.open)showCart();
}
window.addEventListener('storage',e=>{if(e.key===prefix+'cart')sync();});
window.addEventListener('pageshow',e=>{if(e.persisted){if(drawer.open)drawer.close();sync();}});
window.addEventListener('hashchange',restore);
render();
restore();
