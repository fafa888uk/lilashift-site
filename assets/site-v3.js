import { channelGroup } from './release-policy.js';
const menu = document.querySelector('.toggle');
const nav = document.querySelector('#main-nav');
const mobile = matchMedia('(max-width: 1019px)');
function setMenu(open, focus=false){
  if(!nav||!menu)return;
  nav.toggleAttribute('data-open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'关闭导航':'打开导航');
  if(focus)menu.focus();
}
if(menu&&nav){
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',e=>{if(e.target.closest('a')&&mobile.matches)setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true')setMenu(false,true);});
document.addEventListener('pointerdown',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!menu.contains(e.target)&&!nav.contains(e.target))setMenu(false,nav.contains(document.activeElement));});
mobile.addEventListener('change',()=>setMenu(false,nav.contains(document.activeElement)&&mobile.matches));
}

const theme=document.querySelector('[data-theme-toggle]');
const themes=['system','light','dark'], names=['跟随系统','浅色','深色'];
function themeStatus(){
  const index=themes.indexOf(document.documentElement.dataset.theme||'system');
  theme.setAttribute('aria-label','切换主题，当前'+names[index]);
  theme.title='主题：'+names[index];
}
if(theme){themeStatus();
theme.addEventListener('click',()=>{
  const i=themes.indexOf(document.documentElement.dataset.theme||'system');
  const next=themes[(i+1)%themes.length];
  if(next==='system')delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme=next;
  try{localStorage.setItem('lilashift-theme',next);}catch{}
  themeStatus();
});}

const live=document.querySelector('.toast');
let timer=0;
function announce(msg){if(!live)return;clearTimeout(timer);live.textContent=msg;timer=setTimeout(()=>{live.textContent='';},3500);}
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
const hashTarget=()=>{
  const raw=location.hash.slice(1);
  try{return document.getElementById(raw)||document.getElementById(decodeURIComponent(raw));}catch{return null;}
};
if(filterBtns.length){
  const valid=new Set(filterBtns.map(b=>b.dataset.filter));
  const releaseRows=[...document.querySelectorAll('[data-release]')];
  const archive=document.querySelector('.release-archive');
  function drawChoice(checkHash=true){
    const url=new URL(location.href);
    const track=url.searchParams.get('track');
    let choice=valid.has(track)?track:'all';
    const linkTarget=checkHash?hashTarget():null;
    const rowTarget=linkTarget?.closest('[data-release]');
    if(choice!=='all'&&valid.has(rowTarget?.dataset.release)&&rowTarget.dataset.release!==choice){
      choice=rowTarget.dataset.release;
      const fix=new URL(location.href);
      if(choice==='all')fix.searchParams.delete('track');else fix.searchParams.set('track',choice);
      history.replaceState(null,'',fix);
    }
    for(const b of filterBtns)b.setAttribute('aria-pressed',String(b.dataset.filter===choice));
    for(const row of releaseRows){
      const group=row.dataset.channel?channelGroup(row.dataset.channel):row.dataset.release;
      row.hidden=choice!=='all'&&group!==choice&&group!=='unknown';
    }
    if(archive&&(choice!=='all'||archive.contains(linkTarget)))archive.open=true;
    if(linkTarget&&archive?.contains(linkTarget)){
      requestAnimationFrame(()=>{if(hashTarget()===linkTarget)linkTarget.scrollIntoView({block:'start',behavior:'instant'});});
    }
    for(const link of document.querySelectorAll('header a[href="/ota/"],header a[href="/downloads/"],header a[data-channel-nav]')){
      const to=new URL(link.href);link.dataset.channelNav='';
      if(choice==='all'||(choice==='nightly'&&to.pathname!=='/ota/'))to.searchParams.delete('track');
      else to.searchParams.set('track',choice);
      link.href=to.pathname+to.search+to.hash;
    }
  }
  for(const btn of filterBtns)btn.addEventListener('click',()=>{
    const url=new URL(location.href);
    if(btn.dataset.filter==='all')url.searchParams.delete('track');else url.searchParams.set('track',btn.dataset.filter);
    url.hash='';
    if(url.href!==location.href)history.pushState(null,'',url);
    drawChoice(false);
  });
  addEventListener('popstate',()=>drawChoice());addEventListener('hashchange',()=>drawChoice());drawChoice();
}

const query=document.querySelector('#guide-query'),cat=document.querySelector('#guide-category');
if(query&&cat){
 const layout=document.querySelector('.guide-layout');
 const toolbar=document.querySelector('.guide-toolbar');
 const rail=document.querySelector('.guide-rail');
 const categories=document.querySelector('.guide-categories');
 const statusSelect=document.querySelector('#guide-status');
 const chips=[...categories.querySelectorAll('[data-guide-category]')];
 const options=[...cat.options].map(option=>[option,option.textContent.replace(/（\d+）$/u,'')]);
 const list=layout.querySelector('.feature-list');
 const sections=[...list.querySelectorAll('[data-guide-group]')];
 const rows=[...list.querySelectorAll('[data-feature]')];
 const normalize=value=>value.normalize('NFKC').toLowerCase();
 const searchable=new Map(rows.map(row=>[row,normalize(row.dataset.feature)]));
 const count=document.querySelector('#guide-count');
 const clear=document.querySelector('#guide-clear');
 const empty=document.querySelector('#guide-empty');
 const emptyClear=document.querySelector('#guide-empty-clear');
 const reader=document.querySelector('#guide-reader');
 const readerTitle=document.querySelector('#guide-reader-title');
 const readerCategory=document.querySelector('#guide-reader-category');
 const readerHint=document.querySelector('#guide-reader-hint');
 const readerBody=document.querySelector('#guide-reader-body');
 const returnButton=document.querySelector('#guide-reader-return');
 const sheet=document.querySelector('#guide-sheet');
 const sheetBody=document.querySelector('#guide-sheet-body');
 const sheetTitle=document.querySelector('#guide-sheet-title');
 const sheetClose=document.querySelector('#guide-sheet-close');
 const wide=matchMedia('(min-width: 1000px)');
 const canSheet=!!sheet&&typeof sheet.showModal==='function';
 const storeKey='lilashift-guide-state:'+location.pathname;
 let reading=null,keyboardRow=null,sheetRow=null,closingForResize=false;
 const valid=select=>value=>[...select.options].some(opt=>opt.value===value);
 function onStorage(){
   try{sessionStorage.setItem(storeKey,JSON.stringify({query:query.value.slice(0,140),category:cat.value,support:statusSelect.value,active:selected()?.id??null}));}catch{}
 }
 let saved={};
 try{saved=JSON.parse(sessionStorage.getItem(storeKey)??'{}')??{};}catch{}
 const params=new URLSearchParams(location.search);
 const linkedCategory=params.get('category');
 const linkedQuery=params.get('q'),linkedStatus=params.get('status');
 const hasUrlState=params.has('category')||params.has('q')||params.has('status');
 if(valid(cat)(linkedCategory))cat.value=linkedCategory;
 else if(!hasUrlState&&valid(cat)(saved.category))cat.value=saved.category;
 if(linkedQuery)query.value=linkedQuery.slice(0,140);
 else if(!hasUrlState&&typeof saved.query==='string')query.value=saved.query.slice(0,140);
 if(valid(statusSelect)(linkedStatus))statusSelect.value=linkedStatus;
 else if(!hasUrlState&&valid(statusSelect)(saved.support))statusSelect.value=saved.support;
 let urlReady=false;
 function syncUrl(){
   if(!urlReady)return;
   const url=new URL(location.href);
   const set=(k,v)=>{if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);};
   set('q',query.value.trim());set('category',cat.value);set('status',statusSelect.value);
   if(url.href!==location.href)history.replaceState(null,'',url);
 }

 function selected(){
   return rows.find(row=>row.open&&!row.hidden)??null;
 }
 function reflect(){
   const hideReader=!wide.matches||!rows.some(row=>!row.hidden);
   if(hideReader&&reader.contains(document.activeElement))selected()?.querySelector('summary').focus({preventScroll:true});
   layout.toggleAttribute('data-reader',!hideReader);
   reader.hidden=hideReader;
   const row=!hideReader?selected():null;
   if(row===reading)return;
   reading=row;
   reader.toggleAttribute('data-selection',Boolean(row));
   readerHint.hidden=Boolean(row);
   readerCategory.hidden=!row;
   returnButton.hidden=!row;
   if(!row){
     readerTitle.textContent='选择一项功能';
     readerCategory.textContent='';
     readerBody.replaceChildren();
     return;
   }
   readerTitle.textContent=row.querySelector('.feature-title').textContent;
   readerCategory.textContent=row.dataset.category.split(' · ').at(-1);
   const body=row.querySelector('.feature-body');
   readerBody.replaceChildren(...Array.from(body.childNodes,node=>node.cloneNode(true)));
 }
 function sheetFor(row){
   if(!canSheet||wide.matches||!row||row.hidden||!row.open)return;
   sheetRow=row;
   sheetTitle.textContent=row.querySelector('.feature-title').textContent;
   sheetBody.replaceChildren(...[...row.querySelector('.feature-body').childNodes].map(node=>node.cloneNode(true)));
   if(!sheet.open)sheet.showModal();
 }
 if(canSheet){
   sheetClose.addEventListener('click',()=>sheet.close());
   sheet.addEventListener('close',()=>{
      const row=sheetRow;sheetRow=null;sheetBody.replaceChildren();
      if(row&&!closingForResize){row.open=false;row.querySelector('summary').focus({preventScroll:true});}
      closingForResize=false;
   });
 }
 function switchLayout(){
   const focusToChip=wide.matches&&document.activeElement===cat;
   const focusToSelect=!wide.matches&&categories.contains(document.activeElement);
   categories.hidden=!wide.matches;
   rail.hidden=!wide.matches;
   toolbar.toggleAttribute('data-chips',wide.matches);
   layout.toggleAttribute('data-catalog',wide.matches);
   if(focusToChip)chips.find(chip=>chip.dataset.guideCategory===cat.value)?.focus();
   if(focusToSelect)cat.focus();
   for(const row of rows){
     const summary=row.querySelector('summary');
     if(wide.matches)summary.setAttribute('aria-controls',reader.id);
     else summary.removeAttribute('aria-controls');
   }
   if(wide.matches&&sheet?.open){closingForResize=true;sheet.close();}
   reflect();
 }
 function update(){
   const terms=normalize(query.value.trim()).split(/\s+/).filter(Boolean);
   const filtered=Boolean(terms.length||cat.value||statusSelect.value);
   let n=0,matches=0;
   const matchedByCategory=new Map(),visibleByCategory=new Map();
   for(const row of rows){
     const category=row.dataset.category;
     const match=terms.every(t=>searchable.get(row).includes(t))&&(!statusSelect.value||row.dataset.support===statusSelect.value);
     if(match){
       matches++;
       matchedByCategory.set(category,(matchedByCategory.get(category)??0)+1);
     }
     row.hidden=!match||Boolean(cat.value&&cat.value!==category);
     if(row.hidden&&row.open)row.open=false;
     if(!row.hidden){
       n++;
       visibleByCategory.set(category,(visibleByCategory.get(category)??0)+1);
     }
   }
   for(const group of sections){
     const total=visibleByCategory.get(group.dataset.guideGroup)??0;
     group.hidden=total===0;
     group.querySelector('[data-guide-group-count]').textContent=total+' 项';
   }
   const countFor=category=>category?(matchedByCategory.get(category)??0):matches;
   for(const chip of chips){
     chip.setAttribute('aria-pressed',String(chip.dataset.guideCategory===cat.value));
     chip.querySelector('span').textContent=countFor(chip.dataset.guideCategory);
   }
   for(const [option,label] of options){
     option.textContent=label+'（'+countFor(option.value)+'）';
   }
   count.textContent=filtered?'显示 '+n+' / '+rows.length+' 项功能':'共 '+rows.length+' 项功能';
   clear.hidden=!filtered;
   empty.hidden=n!==0;
   reflect();
   onStorage();
   syncUrl();
 }
 function reset(focus=false){
   query.value='';
   cat.value='';
   statusSelect.value='';
   update();
   if(focus)query.focus();
 }
 query.addEventListener('input',update);
 cat.addEventListener('change',update);
 statusSelect.addEventListener('change',update);
 for(const chip of chips)chip.addEventListener('click',()=>{
   cat.value=chip.dataset.guideCategory;
   update();
 });
 clear.addEventListener('click',()=>reset(true));
 document.querySelector('#guide-copy-view')?.addEventListener('click',async()=>{
   syncUrl();
   try{await navigator.clipboard.writeText(location.href);announce('已复制当前视图链接');}
   catch{announce('复制失败，请直接复制地址栏链接');}
 });
 emptyClear.addEventListener('click',()=>reset(true));
 wide.addEventListener('change',switchLayout);
 list.addEventListener('click',event=>{
   const summary=event.target.closest('summary');
   const row=summary?.parentElement;
   if(wide.matches&&rows.includes(row)&&!row.open&&event.isTrusted&&event.detail===0)keyboardRow=row;
 });
 let userToggle=null;
 list.addEventListener('pointerdown',event=>{
   const row=event.target.closest('summary')?.parentElement;
   if(rows.includes(row))userToggle=row;
 },true);
 list.addEventListener('keydown',event=>{
   if(event.key!=='Enter'&&event.key!==' ')return;
   const row=event.target.closest?.('summary')?.parentElement;
   if(rows.includes(row))userToggle=row;
 },true);
 list.addEventListener('toggle',event=>{
   const row=event.target;
   if(!rows.includes(row))return;
   if(row.open&&!row.hidden){
     for(const other of rows)if(other!==row&&other.open)other.open=false;
     if(userToggle===row)sheetFor(row);
   }
   if(userToggle===row)userToggle=null;
   reflect();
   onStorage();
   if(row===keyboardRow){
     keyboardRow=null;
     if(row.open&&wide.matches&&!reader.hidden)reader.focus();
   }
 },true);
 returnButton.addEventListener('click',()=>selected()?.querySelector('summary').focus());
 reader.addEventListener('keydown',event=>{
   if(event.key!=='Escape')return;
   const row=selected();
   if(row){
     row.open=false;
     row.querySelector('summary').focus();
   }
 });
 addEventListener('hashchange',()=>{
   const row=target();
   if(rows.includes(row)&&row.hidden){
     reset();
     requestAnimationFrame(()=>row.scrollIntoView({block:'start'}));
   }
 });
 addEventListener('popstate',()=>{
   const p=new URLSearchParams(location.search);
   query.value=(p.get('q')??'').slice(0,140);
   cat.value=valid(cat)(p.get('category'))?p.get('category'):'';
   statusSelect.value=valid(statusSelect)(p.get('status'))?p.get('status'):'';
   update();
 });
 switchLayout();
 update();
 urlReady=true;syncUrl();
 const linked=rows.find(x=>'#'+x.id===location.hash);
 if(linked?.hidden)reset();
 if(!linked&&!linkedCategory){
   const last=rows.find(x=>x.id===saved.active&&!x.hidden);
   if(last){last.open=true;reflect();}
 }
}
const target=()=>{try{return document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{return null;}};
function reveal(){
 const anchor=target();
 if(anchor?.tagName==='DETAILS'){
   anchor.open=true;
   if(anchor.matches('[data-feature]')&&matchMedia('(min-width:1000px)').matches)
     requestAnimationFrame(()=>{if(target()===anchor&&!anchor.hidden)anchor.scrollIntoView({block:'center'});});
 }
}
addEventListener('hashchange',reveal);reveal();

const desktop=matchMedia('(min-width:1020px) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
const transparency=matchMedia('(prefers-reduced-transparency:reduce)');
const art=document.querySelector('.launch-hero,.hero-art');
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

/* Back-to-top: appears after two viewports, IO sentinel, no scroll math. */
const toTop=document.querySelector('[data-to-top]');
if(toTop){
 const gate=document.createElement('div');
 gate.setAttribute('aria-hidden','true');
 gate.style.cssText='position:absolute;top:0;left:0;width:1px;height:200vh;pointer-events:none';
 document.body.prepend(gate);
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{toTop.hidden=entry.isIntersecting;}).observe(gate);
 else toTop.hidden=false;
 toTop.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
}

// Opt-in only. Chrome tracing showed the original shader initialization
// synchronously blocked input for >2s. Keep the installed engine out of all ordinary flows.
const targetButton=document.querySelector('[data-liquid-wrapper]');
const activateGlass=document.querySelector('[data-glass-preview]');
if(targetButton&&activateGlass){
 let cleanup=null,visible=false,loading=false;
 const eligible=()=>desktop.matches&&!transparency.matches&&!document.hidden;
 function syncGlass(){
   activateGlass.hidden=!eligible();
   if(!visible||!eligible()){cleanup?.();cleanup=null;activateGlass.setAttribute('aria-pressed','false');}
 }
 activateGlass.addEventListener('click',async()=>{
   if(!eligible()||!visible||loading)return;
   if(cleanup){cleanup();cleanup=null;activateGlass.setAttribute('aria-pressed','false');return;}
   loading=true;activateGlass.setAttribute('aria-busy','true');
   const prior=activateGlass.textContent;activateGlass.textContent='正在准备折射…';
   // Present the loading state before waiting on the unchanged vendor shader.
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   try{
     if(eligible()&&visible){
       const {enhance}=await import('/assets/vendor/liquid-bridge.js');
       if(eligible()&&visible)cleanup=enhance(targetButton)||null;
     }
   }catch{/* The ordinary anchor remains available. */}finally{
     activateGlass.removeAttribute('aria-busy');activateGlass.setAttribute('aria-pressed',String(!!cleanup));
     activateGlass.textContent=prior;loading=false;
   }
 });
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncGlass();}).observe(targetButton);
 else visible=true;
 desktop.addEventListener('change',syncGlass);transparency.addEventListener('change',syncGlass);
 document.addEventListener('visibilitychange',syncGlass);syncGlass();
}
