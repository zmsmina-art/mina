'use strict';
(()=>{
  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let toastTimer;
  function toast(message){const el=$('.reader-toast');el.textContent=message;el.classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('is-visible'),2500);}
  const library=$('.archive-library');
  if(library){
    const cards=$$('[data-essay]',library),search=$('#essay-search'),sort=$('#essay-sort'),grid=$('.archive-grid');
    let topic=library.dataset.selectedTopic||'';
    function filter(){
      const query=search.value.trim().toLowerCase();let count=0;
      for(const card of cards){const matches=(!topic||JSON.parse(card.dataset.tags).includes(topic))&&(!query||card.dataset.search.includes(query));card.hidden=!matches;if(matches)count++;}
      $$('.topic-filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)));
      $('#article-count').textContent=count;$('.archive-empty').hidden=count>0;$('.filter-status').textContent=count+' '+(count===1?'essay':'essays')+(topic?' about '+topic:'')+(query?' matching '+query:'');
    }
    $$('.topic-filters button').forEach(button=>button.addEventListener('click',()=>{topic=button.dataset.topic;filter();}));
    search.addEventListener('input',filter);
    sort.addEventListener('change',()=>{[...cards].sort((a,b)=>sort.value==='oldest'?a.dataset.date.localeCompare(b.dataset.date):b.dataset.date.localeCompare(a.dataset.date)).forEach(card=>grid.append(card));});
    $('#clear-filters').addEventListener('click',()=>{topic='';search.value='';filter();search.focus();});
    filter();
  }
  const body=$('#essay-body');
  if(!body)return;
  const root=document.documentElement,themeButton=$('#reading-theme'),decrease=$('#decrease-type'),increase=$('#increase-type');
  let size=20,dim=false;
  try{const stored=JSON.parse(localStorage.getItem('mina-reading')||'null');if(stored){size=Math.max(18,Math.min(26,Number(stored.size)||20));dim=stored.dim===true;}}catch{}
  function applyPreferences(){root.style.setProperty('--body-size',size+'px');document.body.dataset.readingTheme=dim?'dark':'light';themeButton.setAttribute('aria-pressed',String(dim));$('.theme-label').textContent=dim?'Bring back the light':'Dim the lights';decrease.disabled=size<=18;increase.disabled=size>=26;try{localStorage.setItem('mina-reading',JSON.stringify({size,dim}));}catch{}}
  decrease.addEventListener('click',()=>{size=Math.max(18,size-2);applyPreferences();toast('Text size decreased.');updateReading();});
  increase.addEventListener('click',()=>{size=Math.min(26,size+2);applyPreferences();toast('Text size increased.');updateReading();});
  themeButton.addEventListener('click',()=>{dim=!dim;applyPreferences();});applyPreferences();
  const disclosure=$('.chapter-disclosure');if(matchMedia('(max-width:760px)').matches)disclosure.open=false;
  const headings=$$('h2,h3',body),links=$$('.chapter-link'),progress=$('.reading-progress'),percent=$('#reading-percent');
  function updateReading(){
    const rect=body.getBoundingClientRect(),finish=$('.essay-finish').getBoundingClientRect();
    const total=Math.max(1,finish.top-rect.top-innerHeight*.45);
    const value=Math.max(0,Math.min(1,(100-rect.top)/total));
    progress.style.setProperty('--progress',String(value));percent.value=Math.round(value*100)+'%';
    let active=null;for(const h of headings){if(h.getBoundingClientRect().top<innerHeight*.35)active=h;else break;}
    links.forEach(link=>{const current=active&&link.hash.slice(1)===encodeURI(active.id);if(current)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});
  }
  let queued=false;window.addEventListener('scroll',()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;updateReading();});},{passive:true});
  window.addEventListener('resize',updateReading);new ResizeObserver(updateReading).observe(body);updateReading();
  links.forEach(link=>link.addEventListener('click',()=>{const target=document.getElementById(decodeURIComponent(link.hash.slice(1)));if(target)target.focus({preventScroll:true});}));
  $('#copy-article').addEventListener('click',async()=>{const link=$('#copy-article').dataset.url;try{await navigator.clipboard.writeText(link);toast('Article link copied.');}catch{toast('Couldn’t copy. You can copy the page address instead.');}});
  const hero=$('.essay-hero-main'),art=$('.essay-art');
  if(!reduceMotion&&matchMedia('(pointer:fine)').matches){hero.addEventListener('pointermove',e=>{const rect=hero.getBoundingClientRect();art.style.setProperty('--art-x',((e.clientX-rect.left)/rect.width-.5)*12+'deg');art.style.setProperty('--art-y',-((e.clientY-rect.top)/rect.height-.5)*8+'deg');},{passive:true});hero.addEventListener('pointerleave',()=>{art.style.setProperty('--art-x','0deg');art.style.setProperty('--art-y','0deg');});}
})();
