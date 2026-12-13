const track=document.querySelector('.testimonials');
document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>track.scrollBy({left:Number(b.dataset.scroll)*(track.querySelector('.testimonial').offsetWidth+16),behavior:'smooth'})));
track?.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();track.scrollBy({left:(e.key==='ArrowRight'?1:-1)*track.clientWidth,behavior:'smooth'});}});
let dragging=false,startX=0,startScroll=0,moved=false;
track?.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dragging=true;moved=false;startX=e.clientX;startScroll=track.scrollLeft;});
window.addEventListener('pointermove',e=>{if(!dragging)return;const delta=e.clientX-startX;if(Math.abs(delta)>7){moved=true;track.scrollLeft=startScroll-delta;e.preventDefault();}});
window.addEventListener('pointerup',()=>{dragging=false;setTimeout(()=>{moved=false},0)});
const modal=document.querySelector('#lightbox');let lastTrigger=null;
document.querySelectorAll('.zoom').forEach(b=>b.addEventListener('click',e=>{if(moved){e.preventDefault();return;}lastTrigger=b;modal.querySelector('img').src=b.dataset.image;modal.querySelector('img').alt=b.getAttribute('aria-label')||b.textContent.trim();modal.showModal();}));
document.querySelector('#close-lightbox').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('close',()=>lastTrigger?.focus());
document.querySelectorAll('.faq details').forEach(detail=>detail.addEventListener('toggle',()=>{if(detail.open)document.querySelectorAll('.faq details').forEach(other=>{if(other!==detail)other.open=false;});}));
const attributionKeys=['src','sck','xcod','fbclid','gclid','ttclid','msclkid','gbraid','wbraid','kclid'];
const attributionStorageKey='checkout_attribution';
function checkoutAttribution(){
  let saved={};
  try{saved=JSON.parse(sessionStorage.getItem(attributionStorageKey)||'{}')||{};}catch{}
  const current=new URLSearchParams(location.search);
  for(const [key,value] of current){
    if((key.startsWith('utm_')||attributionKeys.includes(key))&&value)saved[key]=value;
  }
  try{sessionStorage.setItem(attributionStorageKey,JSON.stringify(saved));}catch{}
  return saved;
}
function checkoutUrl(value){
  const url=new URL(value);
  if(url.protocol!=='https:')throw new Error('Checkout inseguro');
  for(const [key,paramValue] of Object.entries(checkoutAttribution()))url.searchParams.set(key,paramValue);
  return url.href;
}
fetch('offer.json').then(r=>r.json()).then(offer=>{
  if(offer.salesEnabled!==true)return;
  for(const key of ['basic','super']){
    const value=offer[key+'Checkout'];
    const button=document.querySelector(`[data-plan="${key}"]`);
    if(!value||!button)continue;
    try{
      const link=document.createElement('a');
      link.className=button.className;
      link.dataset.plan=key;
      link.textContent=button.textContent;
      link.href=checkoutUrl(value);
      link.addEventListener('click',()=>{link.href=checkoutUrl(value);});
      button.replaceWith(link);
    }catch{}
  }
  if(offer.basicCheckout&&offer.superCheckout)document.querySelector('#checkout-status')?.setAttribute('hidden','');
}).catch(()=>{});


const offerDate=document.querySelector('#offer-date');function refreshOfferDate(){if(offerDate)offerDate.textContent=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'}).format(new Date());}refreshOfferDate();setInterval(refreshOfferDate,60000);
