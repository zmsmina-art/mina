/* A tactile index of the actual site. No automatic rotation or decorative mode. */
(()=>{
  const stage=document.getElementById('folio-stage');
  const cards=[...stage.querySelectorAll('.folio-card')];
  const pagination=[...document.querySelectorAll('[data-select-folio]')];
  const projects=[
    {name:'Vantage',description:'The hard questions of positioning, turned into a workspace for founders.',link:'#project-vantage',action:'Explore Vantage'},
    {name:'Olunix',description:'The company connecting positioning, content, and startup growth.',link:'#project-olunix',action:'Meet Olunix'},
    {name:'Writing',description:'Notes on marketing, making things, and finding your footing.',link:'#notes',action:'Read the essays'},
    {name:'The human',description:'Born in Egypt. Raised in Canada. A few chapters of the story so far.',link:'#about',action:'A little about me'}
  ];
  let current=0,dragOffset=0,dragging=false,startX=0,startY=0,lastX=0,startTime=0,moved=false,tiltX=0,tiltY=0;
  let motion=document.body.dataset.motion!=='off';
  let selectedFromPointer=false,pressedIndex=null;
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  function layout(){
    const mobile=stage.clientWidth<430;
    const spread=mobile?88:stage.clientWidth<520?123:148;
    cards.forEach((card,i)=>{
      let offset=(i-current+cards.length)%cards.length;
      if(offset>2)offset-=cards.length;
      const far=offset===2;
      let x=far?spread*.25:offset*spread;
      let y=far?-20:offset===0?-11:offset<0?14:27;
      let z=far?-215:offset===0?60:-105;
      let rotate=far?13:offset===0?-5:offset<0?-17:12;
      let ry=far?-7:offset===0?-5:offset<0?16:-17;
      x+=dragOffset*(offset===0?1:.7);
      rotate+=dragOffset*.025;
      const scale=far?.89:offset===0?1:.91;
      card.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotateY(${ry+tiltX}deg) rotateX(${tiltY}deg) rotateZ(${rotate}deg) scale(${scale})`;
      card.style.zIndex=offset===0?'5':far?'1':offset===1?'3':'2';
      card.classList.toggle('is-current',i===current);
      card.setAttribute('aria-pressed',String(i===current));
      card.setAttribute('aria-label',i===current?`${projects[i].name}. Open ${projects[i].name.toLowerCase()}.`:`Select ${projects[i].name}`);
      card.tabIndex=i===current?0:-1;
    });
  }
  function select(index,announce=true){
    current=(index+cards.length)%cards.length;dragOffset=0;
    const project=projects[current];
    pagination.forEach((button,i)=>{button.classList.toggle('is-current',i===current);button.setAttribute('aria-pressed',String(i===current));});
    document.querySelector('.folio-count').textContent=String(current+1).padStart(2,'0')+' / 04';
    const description=document.getElementById('folio-description');
    description.textContent=project.description;
    const link=document.getElementById('folio-open');link.href=project.link;link.textContent=project.action;
    layout();
  }
  function openSelected(){document.querySelector(projects[current].link).scrollIntoView({behavior:motion?'smooth':'instant'});}
  document.querySelector('.folio-previous').addEventListener('click',()=>select(current-1));
  document.querySelector('.folio-next').addEventListener('click',()=>select(current+1));
  pagination.forEach(button=>button.addEventListener('click',()=>select(Number(button.dataset.selectFolio))));
  cards.forEach((card,i)=>card.addEventListener('click',e=>{if(selectedFromPointer){e.preventDefault();selectedFromPointer=false;return;}if(i===current)openSelected();else select(i);}));
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1));if(e.target!==stage)cards[current].focus({preventScroll:true});}else if(e.key==='Enter'&&e.target===stage){e.preventDefault();openSelected();}else if(e.key==='Home'){e.preventDefault();select(0);}else if(e.key==='End'){e.preventDefault();select(cards.length-1);}});
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    pressedIndex=e.target.closest('.folio-card')?.dataset.folio??null;
    startX=lastX=e.clientX;startY=e.clientY;startTime=performance.now();moved=false;dragging=true;selectedFromPointer=false;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if(dragging){
      const dx=e.clientX-startX,dy=e.clientY-startY;
      if(!moved&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>12){dragging=false;return;}
      if(Math.abs(dx)>6)moved=true;
      if(moved){stage.classList.add('is-dragging');dragOffset=clamp(dx,-190,190);layout();}
      lastX=e.clientX;
    }else if(motion&&e.pointerType==='mouse'){
      const r=stage.getBoundingClientRect();tiltX=((e.clientX-r.left)/r.width-.5)*5;tiltY=-((e.clientY-r.top)/r.height-.5)*3;layout();
    }
  });
  function release(e){
    if(!dragging)return;
    dragging=false;stage.classList.remove('is-dragging');
    const dx=lastX-startX,velocity=Math.abs(dx)/Math.max(performance.now()-startTime,1);
    if(moved){selectedFromPointer=true;select(current+(Math.abs(dx)>48||velocity>.35?(dx<0?1:-1):0));setTimeout(()=>{selectedFromPointer=false;},0);}
    else {dragOffset=0;layout();if(pressedIndex!==null){const index=Number(pressedIndex);selectedFromPointer=true;if(index===current)openSelected();else select(index);setTimeout(()=>{selectedFromPointer=false;},0);}}
  }
  stage.addEventListener('pointerup',release);
  stage.addEventListener('pointercancel',()=>{dragging=false;moved=false;dragOffset=0;stage.classList.remove('is-dragging');layout();});
  stage.addEventListener('pointerleave',()=>{if(!dragging){tiltX=tiltY=0;layout();}});
  document.addEventListener('motion-change',e=>{motion=e.detail;if(!motion){tiltX=tiltY=0;layout();}});
  new ResizeObserver(layout).observe(stage);
  select(0,false);
})();
