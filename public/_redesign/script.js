'use strict';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion=motionPreference.matches;
function updateClock(){const t=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());$('#toronto-time').textContent=t+' / LOCAL TIME';}updateClock();setInterval(updateClock,60000);

let frameId=null,lastTime=0;
let motionEnabled=!reducedMotion, orbitVisible=false;
let toastTimer;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2600)}
function setMotion(value){motionEnabled=value;document.body.dataset.motion=value?'on':'off';document.documentElement.style.scrollBehavior=value?'smooth':'auto';$('#motion-toggle').textContent=value?'Pause animations':'Enable animations';document.dispatchEvent(new CustomEvent('motion-change',{detail:value}));requestFrame()}
$('#motion-toggle').addEventListener('click',()=>setMotion(!motionEnabled));
motionPreference.addEventListener('change',event=>setMotion(!event.matches));
// The constellation is both a playful physical system and an accessible set of buttons.
const orbit=$('#orbit-field'),orbitCanvas=$('#orbit-canvas'),orbitCtx=orbitCanvas.getContext('2d');let orbitW=0,orbitH=0,draggedNode=null;
const positions=[[.5,.5],[.2,.26],[.72,.19],[.83,.6],[.28,.8],[.13,.57],[.6,.82]];
const mobilePositions=[[.5,.47],[.18,.18],[.77,.17],[.82,.49],[.24,.81],[.17,.5],[.73,.82]];
const nodes=$$('.orbit-node').map((el,i)=>({el,key:el.dataset.node,i,x:0,y:0,vx:0,vy:0,tx:0,ty:0,nx:positions[i][0],ny:positions[i][1],dragging:false}));
const descriptions={mina:'One person. A few different worlds. The same instinct to make something meaningful.',olunix:'Olunix is the company: where ideas about positioning, content, and startup growth become things founders can use.',vantage:'Vantage is a product by Olunix. It turns the hard questions of positioning into a workspace founders can actually work through.',boardy:'As Deal Partner Program Manager at Boardy, I run the program connecting founders with the people who can help them grow.',engineering:'I completed my degree in Automotive Engineering Technology at McMaster University. Systems thinking connects that education to the products I build.',faith:'Faith keeps the work grounded. I serve as a ministry intern at Hope Bible Church in Oakville, and keep asking what all this building is for.',writing:'Writing is where I work through the questions: about marketing, making things, ambition, and the things I’m learning.'};
function selectNode(n){nodes.forEach(other=>{other.el.classList.toggle('active',other===n);other.el.setAttribute('aria-pressed',String(other===n))});$('#orbit-description').textContent=descriptions[n.key];if(!motionEnabled)drawOrbit(0)}
function resizeOrbit(){orbitW=orbit.clientWidth;orbitH=orbit.clientHeight;const dpr=Math.min(devicePixelRatio||1,1.5);orbitCanvas.width=orbitW*dpr;orbitCanvas.height=orbitH*dpr;orbitCtx?.setTransform(dpr,0,0,dpr,0,0);nodes.forEach(n=>{const p=orbitW<600?mobilePositions[n.i]:positions[n.i];n.nx=p[0];n.ny=p[1];n.x=n.tx=p[0]*orbitW;n.y=n.ty=p[1]*orbitH;n.vx=n.vy=0;positionNode(n)});drawOrbit(0)}
function positionNode(n){n.el.style.left=n.x+'px';n.el.style.top=n.y+'px'}
nodes.forEach(n=>{let startX=0,startY=0,moved=false;
n.el.addEventListener('pointerdown',e=>{if(e.button!==0)return;startX=e.clientX;startY=e.clientY;moved=false;n.dragging=true;draggedNode=n;n.el.setPointerCapture(e.pointerId);n.el.classList.add('dragging')});
n.el.addEventListener('pointermove',e=>{if(!n.dragging)return;if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)moved=true;if(!moved)return;const r=orbit.getBoundingClientRect(),pad=n.el.offsetWidth/2+8;n.x=n.tx=Math.max(pad,Math.min(orbitW-pad,e.clientX-r.left));n.y=n.ty=Math.max(pad,Math.min(orbitH-pad-18,e.clientY-r.top));n.nx=n.tx/orbitW;n.ny=n.ty/orbitH;n.vx=n.vy=0;positionNode(n);if(!motionEnabled)drawOrbit(0)});
const release=()=>{if(!n.dragging)return;n.dragging=false;draggedNode=null;n.el.classList.remove('dragging');if(moved)selectNode(n)};n.el.addEventListener('pointerup',release);n.el.addEventListener('pointercancel',release);n.el.addEventListener('lostpointercapture',release);n.el.addEventListener('click',()=>{selectNode(n)});
});
$('#shuffle-orbit').addEventListener('click',()=>{const points=(orbitW<600?mobilePositions:positions).slice(1),shift=1+Math.floor(Math.random()*5);nodes.slice(1).forEach((n,i)=>{const p=points[(i+shift)%points.length];n.tx=p[0]*orbitW;n.ty=p[1]*orbitH;if(!motionEnabled){n.x=n.tx;n.y=n.ty;positionNode(n)}});drawOrbit(0);requestFrame();toast('Same ideas. New connections.')});
function drawOrbit(dt){if(!orbitCtx)return;orbitCtx.clearRect(0,0,orbitW,orbitH);const delta=Math.min(dt/16.67,2);nodes.forEach(n=>{if(!n.dragging&&motionEnabled){n.vx+=(n.tx-n.x)*.017*delta;n.vy+=(n.ty-n.y)*.017*delta;n.vx*=.88;n.vy*=.88;n.x+=n.vx*delta;n.y+=n.vy*delta;positionNode(n)}});const active=nodes.find(n=>n.el.classList.contains('active'))||nodes[0];nodes.forEach((n,i)=>{if(i===0)return;const center=nodes[0];orbitCtx.beginPath();orbitCtx.moveTo(center.x,center.y);orbitCtx.lineTo(n.x,n.y);orbitCtx.strokeStyle=n===active?'#8095ff':'#495372';orbitCtx.lineWidth=n===active?1.5:1;orbitCtx.stroke();const midX=(center.x+n.x)/2,midY=(center.y+n.y)/2;orbitCtx.beginPath();orbitCtx.arc(midX,midY,2,0,Math.PI*2);orbitCtx.fillStyle='#8b9dce';orbitCtx.fill()});orbitCtx.setLineDash([3,8]);orbitCtx.strokeStyle='#384159';orbitCtx.beginPath();nodes.slice(1).forEach((n,i)=>i===0?orbitCtx.moveTo(n.x,n.y):orbitCtx.lineTo(n.x,n.y));orbitCtx.closePath();orbitCtx.stroke();orbitCtx.setLineDash([])}
// Native mobile navigation preserves keyboard, focus, and escape behavior.
const menu=$('#mobile-menu'),menuButton=$('.menu-button');
menuButton.addEventListener('click',()=>{menu.showModal();menuButton.setAttribute('aria-expanded','true');document.body.style.overflow='hidden'});function closeMenu(){menu.close();}$('#close-menu').addEventListener('click',closeMenu);menu.addEventListener('close',()=>{menuButton.setAttribute('aria-expanded','false');document.body.style.overflow=''});$$('a',menu).forEach(a=>a.addEventListener('click',closeMenu));
$('#year').textContent=new Date().getFullYear();
// Motion runs only where it can be seen, and follows the system preference by default.
const visibilityObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.target===orbit)orbitVisible=entry.isIntersecting;}requestFrame()},{threshold:0});visibilityObserver.observe(orbit);
const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');revealObserver.unobserve(e.target)}}),{threshold:.1});$$('.intro h2,.intro-bottom,.work-heading h2,.project-bottom,.about-copy,.notes-header,.note').forEach(el=>{el.classList.add('reveal');revealObserver.observe(el)});
function requestFrame(){if(frameId===null&&!document.hidden)frameId=requestAnimationFrame(animate)}
function animate(timestamp){frameId=null;const dt=lastTime?Math.min(timestamp-lastTime,40):16;lastTime=timestamp;if(orbitVisible)drawOrbit(motionEnabled?dt:0);if(motionEnabled&&orbitVisible)requestFrame()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frameId!==null)cancelAnimationFrame(frameId);frameId=null;}else{lastTime=0;requestFrame()}});
let scrollQueued=false;window.addEventListener('scroll',()=>{if(scrollQueued)return;scrollQueued=true;requestAnimationFrame(()=>{scrollQueued=false;const denominator=document.documentElement.scrollHeight-innerHeight;$('.scroll-progress').style.width=(denominator>0?scrollY/denominator*100:0)+'%'})},{passive:true});
new ResizeObserver(()=>{resizeOrbit();requestFrame()}).observe(document.body);
resizeOrbit();setMotion(motionEnabled);
