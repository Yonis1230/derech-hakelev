(() => {
 const base='/';
 const media=window.DERECH_MEDIA || {};
 function image(photo,path,sizes) {
  photo.decoding='async';
  const entry=media[path];
  if(entry){photo.width=entry.width;photo.height=entry.height;photo.sizes=sizes;photo.srcset=entry.srcset.split(', ').map(part=>base+part).join(', ');}
  photo.src=base+(entry?.src || path);
 }
 function gallery(images,name,tag='',autoPlayMs=0) {
  const el=document.createElement('div');el.className='gallery';el.setAttribute('aria-label','Photos: '+name);
  const sizes=autoPlayMs?'(max-width: 760px) calc(100vw - 36px), 600px':'(max-width: 760px) calc(100vw - 36px), 320px';
  let img=document.createElement('img');img.alt=name+' - photo 1';img.loading=autoPlayMs?'eager':'lazy';
  if(autoPlayMs)img.fetchPriority='high';
  image(img,images[0],sizes);el.append(img);
  if(tag){const label=document.createElement('span');label.className='gallery-tag';label.textContent=tag;el.append(label);}
  if(images.length>1){
   let index=0,requestedIndex=0,requestId=0,pending=false,timer,visible=false;
   const cache=new Map(),count=document.createElement('span');count.className='gallery-count';
   count.textContent='1 / '+images.length;
   const initial=new Promise(resolve=>{if(img.complete)resolve(img.naturalWidth?img:null);else{img.onload=()=>resolve(img);img.onerror=()=>resolve(null);}});
   cache.set(0,initial);
   function preload(i){
    if(!cache.has(i)){
     const ready=new Promise(resolve=>{
      const photo=new Image();photo.fetchPriority='low';
      photo.onload=async()=>{try{await photo.decode();}catch{}resolve(photo);};
      photo.onerror=()=>{cache.delete(i);resolve(null);};image(photo,images[i],sizes);
     });cache.set(i,ready);
    }return cache.get(i);
   }
   function preloadNext(){if(visible&&!document.hidden)preload((index+1)%images.length);}
   function trimCache(){
    const keep=new Set([index,(index+1)%images.length,(index-1+images.length)%images.length]);
    for(const key of cache.keys())if(!keep.has(key))cache.delete(key);
   }
   async function show(nextIndex){
    const token=++requestId;pending=true;el.setAttribute('aria-busy','true');
    const photo=await preload(nextIndex);
    if(token!==requestId)return;
    pending=false;el.setAttribute('aria-busy','false');
    if(!photo){requestedIndex=index;return;}
    photo.alt=name+' - photo '+(nextIndex+1);
    img.replaceWith(photo);img=photo;index=nextIndex;requestedIndex=index;
    count.textContent=(index+1)+' / '+images.length;trimCache();preloadNext();
   }
   const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
   let playing=!!autoPlayMs&&!motion.matches,hovered=false,focused=false,explicitPlay=false;
   function resetTimer(){
    clearInterval(timer);
    if(playing&&visible&&!document.hidden&&(explicitPlay||(!hovered&&!focused)))timer=setInterval(()=>{
     if(!document.body.classList.contains('game-advisor-open')&&!pending&&img.complete&&img.naturalWidth){requestedIndex=(index+1)%images.length;show(requestedIndex);}
    },autoPlayMs);
   }
   ['prev','next'].forEach((dir,i)=>{
    const b=document.createElement('button');b.type='button';b.className=dir;b.textContent=i?'→':'←';
    b.setAttribute('aria-label',(i?'Next photo':'Previous photo')+' - '+name);
    b.addEventListener('click',()=>{explicitPlay=false;requestedIndex=(requestedIndex+(i?1:-1)+images.length)%images.length;show(requestedIndex);resetTimer();});el.append(b);
   });
   if(autoPlayMs){
    const pause=document.createElement('button');pause.type='button';pause.className='gallery-autoplay';
    function labelPause(){pause.textContent=playing?'Pause Ⅱ':'Play ▶';pause.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow');}
    pause.addEventListener('click',()=>{playing=!playing;explicitPlay=playing;labelPause();resetTimer();});labelPause();el.append(pause);
    el.addEventListener('focusin',()=>{focused=true;explicitPlay=false;resetTimer();});
    el.addEventListener('focusout',e=>{focused=el.contains(e.relatedTarget);if(!focused)explicitPlay=false;resetTimer();});
    el.addEventListener('mouseenter',()=>{hovered=true;explicitPlay=false;resetTimer();});
    el.addEventListener('mouseleave',()=>{hovered=false;resetTimer();});
    motion.addEventListener?.('change',e=>{if(e.matches){playing=false;labelPause();resetTimer();}});
    document.addEventListener('visibilitychange',()=>{resetTimer();preloadNext();});
   }
   if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resetTimer();initial.then(preloadNext);});observer.observe(el);
   }else{visible=true;initial.then(preloadNext);resetTimer();}
   el.append(count);
  }return el;
 }
 const catalog = window.DERECH_CATALOG || [];
 const products = new Map(catalog.map(item => [item.id, item]));
 const home = document.getElementById('home-gallery');
 if (home && window.DERECH_HOME_IMAGES?.length) {
   home.replaceChildren(gallery(window.DERECH_HOME_IMAGES, 'Derech HaKelev activities', '', 2000));
 }
 for (const card of document.querySelectorAll('[data-product]')) {
   const product = products.get(card.dataset.product);
   if (!product) continue;
   card.querySelector('.price').textContent = '₪' + product.price;
   card.querySelector('.stock').hidden = !product.outOfStock;
   card.querySelector('.english-order').hidden = Boolean(product.outOfStock);
   const photos = card.querySelector('.gallery');
   const details = card.querySelector('details');
   const name = card.querySelector('h2').textContent;
   if (photos && product.images?.length) {
     photos.replaceWith(gallery(product.images, name, card.querySelector('.eyebrow').textContent));
   }
   if (location.hash === '#' + card.id && details) details.open = true;
 }
 const labels = {
   solutions:['A Solution to Every Problem','Problem-solving and conversation · Ages 3+','Pick an everyday problem, look for a solution and explain your choice.'],
   resilience:['The Road to Resilience','Stress and coping · Ages 3+','Notice what makes you feel stressed, how it feels in your body, and what can help.']
 };
 const featured = document.getElementById('featured-games');
 for (const id of window.DERECH_FEATURED_GAMES || []) {
   if (!featured) break;
   const product = products.get(id), label = labels[id];
   if (!product?.images?.length || !label) continue;
   const card = document.createElement('article'); card.className = 'game-card';
   const main = document.createElement('div'); main.className = 'card-main';
   const copy = document.createElement('div'); copy.className = 'card-copy';
   const title = document.createElement('h3'); title.textContent = label[0];
   const summary = document.createElement('p'); summary.textContent = label[2];
   const bottom = document.createElement('div'); bottom.className = 'card-bottom';
   const price = document.createElement('span'); price.className = product.outOfStock ? 'stock' : 'price';
   price.textContent = product.outOfStock ? 'Currently out of stock' : '₪' + product.price;
   const link = document.createElement('a'); link.className = 'card-link';
   link.href = '/en/games/#game-' + id; link.textContent = 'Details and ordering →';
   bottom.append(price, link); copy.append(title, summary, bottom);
   main.append(gallery(product.images, label[0], label[1]), copy);
   card.append(main); featured.append(card);
 }
 const partners = document.getElementById('therapy-partners');
 const partnerNames = ['Hosen AMAN','Beit Moriah','Kivunim','Kesher','Slav','Ministry of Welfare and Social Affairs','Ministry of Education · GEFEN','Amit','Ministry of Defense Rehabilitation Department','MOVE','Adi Negev','Israel Trauma Coalition','Beer Sheva Municipality','SAR High School'];
 if (partners) (window.DERECH_PARTNERS || []).forEach(({name,logo},i) => {
   const li = document.createElement('li'), text = document.createElement('span');
   if (logo) { const img = document.createElement('img'); img.src = '/' + logo; img.alt = ''; img.width = 150; img.height = 64; img.loading = 'lazy'; li.append(img); }
   text.textContent = partnerNames[i] || name; li.append(text); partners.append(li);
 });

})();
