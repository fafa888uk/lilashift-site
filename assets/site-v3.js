const menu = document.querySelector('.toggle');
const nav = document.querySelector('#main-nav');
const mobile = matchMedia('(max-width: 1019px)');
function setMenu(open, focus=false){
  nav.toggleAttribute('data-open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'关闭导航':'打开导航');
  if(focus)menu.focus();
}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',e=>{if(e.target.closest('a')&&mobile.matches)setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true')setMenu(false,true);});
document.addEventListener('pointerdown',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!menu.contains(e.target)&&!nav.contains(e.target))setMenu(false);});
mobile.addEventListener('change',()=>setMenu(false));

const theme=document.querySelector('[data-theme-toggle]');
const themes=['system','light','dark'], names=['跟随系统','浅色','深色'];
function themeStatus(){
  const index=themes.indexOf(document.documentElement.dataset.theme||'system');
  theme.setAttribute('aria-label','切换主题，当前'+names[index]);
  theme.title='主题：'+names[index];
}
themeStatus();
theme.addEventListener('click',()=>{
  const i=themes.indexOf(document.documentElement.dataset.theme||'system');
  const next=themes[(i+1)%themes.length];
  if(next==='system')delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme=next;
  try{localStorage.setItem('lilashift-theme',next);}catch{}
  themeStatus();
});

const live=document.querySelector('.toast');
let timer=0;
function announce(msg){clearTimeout(timer);live.textContent=msg;timer=setTimeout(()=>{live.textContent='';},3500);}
document.addEventListener('click',async e=>{
  const copy=e.target.closest('[data-copy]');
  if(!copy)return;
  try{await navigator.clipboard.writeText(copy.dataset.copy);announce('已复制到剪贴板');}
  catch{
    const box=document.createElement('input');
    box.value=copy.dataset.copy;box.readOnly=true;
    box.setAttribute('aria-label','复制内容');
    copy.after(box);box.select();announce('请长按或按 Ctrl+C 复制');
    box.addEventListener('blur',()=>box.remove(),{once:true});
  }
});

const filterBtns=[...document.querySelectorAll('[data-filter]')];
for(const btn of filterBtns)btn.addEventListener('click',()=>{
  const choice=btn.dataset.filter;
  for(const b of filterBtns)b.setAttribute('aria-pressed',String(b===btn));
  for(const row of document.querySelectorAll('[data-release]'))row.hidden=choice!=='all'&&row.dataset.release!==choice;
});

const query=document.querySelector('#guide-query'),cat=document.querySelector('#guide-category');
if(query&&cat){
 const features=[...document.querySelectorAll('[data-feature]')];
 const count=document.querySelector('#guide-count');
 const update=()=>{
   const terms=query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
   let n=0;
   for(const detail of features){
     detail.hidden=(cat.value&&cat.value!==detail.dataset.category)||!terms.every(t=>detail.dataset.feature.includes(t));
     if(!detail.hidden)n++;
   }
   count.textContent=n?n+' 项':'没有匹配结果。请换一个关键词或选择全部分类。';
 };
 query.addEventListener('input',update);cat.addEventListener('change',update);
}
const target=()=>{try{return document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{return null;}};
function reveal(){
 const anchor=target();
 if(anchor?.tagName==='DETAILS')anchor.open=true;
}
addEventListener('hashchange',reveal);reveal();

const desktop=matchMedia('(min-width:1020px) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
const transparency=matchMedia('(prefers-reduced-transparency:reduce)');
const art=document.querySelector('.hero-art');
if(art&&desktop.matches&&!transparency.matches){
 let frame=0,latest;
 art.addEventListener('pointermove',ev=>{
   latest=[ev.clientX,ev.clientY];
   if(frame)return;
   frame=requestAnimationFrame(()=>{
     frame=0;const r=art.getBoundingClientRect();
     art.style.setProperty('--shine-x',(latest[0]-r.left)+'px');
     art.style.setProperty('--shine-y',(latest[1]-r.top)+'px');
   });
 },{passive:true});
 art.addEventListener('pointerleave',()=>{
   cancelAnimationFrame(frame);frame=0;
   art.style.removeProperty('--shine-x');art.style.removeProperty('--shine-y');
 });
}

// Only the one product CTA loads the original bilalgursen renderer.
// Content, keyboard navigation, and the mobile site never depend on canvas.
const targetButton=document.querySelector('[data-liquid-wrapper]');
if(targetButton&&desktop.matches&&!transparency.matches){
 const upgrade=async()=>{
   if(!desktop.matches||transparency.matches)return;
   try{(await import('/assets/vendor/liquid-bridge.js')).enhance(targetButton);}
   catch{ /* The original static anchor remains usable. */ }
 };
 if('requestIdleCallback' in window)requestIdleCallback(upgrade,{timeout:1800});
 else setTimeout(upgrade,1000);
}
