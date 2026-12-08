// Aurora Web 4.0. Scroll is native; only in-view enhancements subscribe to it.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const storyMedia=matchMedia('(min-width: 960px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)');
function inView(el,callback,options){
  if(!('IntersectionObserver' in window)){callback(true);return;}
  const io=new IntersectionObserver(([e])=>callback(e.isIntersecting),options);
  io.observe(el);
}
function raf(fn){
  let id=0;
  const schedule=()=>{if(!id)id=requestAnimationFrame(()=>{id=0;fn();});};
  schedule.cancel=()=>{cancelAnimationFrame(id);id=0;};
  return schedule;
}

const story=document.querySelector('[data-story]');
if(story){
  const stage=story.querySelector('[data-story-stage]');
  const scroller=stage.querySelector('.story-scenes');
  const scenes=[...stage.querySelectorAll('[data-scene]')], nav=stage.querySelector('.story-nav');
  const controls=[...nav.querySelectorAll('a')], counter=nav.querySelector('[data-story-progress]');
  let active=-1, listening=false, stageVisible=false, stickyTop=0, range=0;
  function commit(i) {
    if(i===active)return;
    if(active>=0&&scenes[active].contains(document.activeElement))stage.focus({preventScroll:true});
    active=i;story.dataset.scene=scenes[i].dataset.scene;
    for(const [j,s] of scenes.entries()){
      s.toggleAttribute('data-active',i===j);s.inert=i!==j;
      if(i===j)controls[j].setAttribute('aria-current','step');else controls[j].removeAttribute('aria-current');
    }
    counter.textContent=String(i+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');
  }
  function measure(){
    stickyTop=parseFloat(getComputedStyle(stage).top)||0;
    range=Math.max(1,story.offsetHeight-stage.offsetHeight);
  }
  function sync(){
    if(!storyMedia.matches)return;
    const p=Math.max(0,Math.min(1,(stickyTop-story.getBoundingClientRect().top)/range));
    commit(Math.min(scenes.length-1,Math.floor(p*scenes.length)));
  }
  const onScroll=raf(sync);
  function change(){
    story.toggleAttribute('data-sticky',storyMedia.matches);
    nav.hidden=!storyMedia.matches;
    listen();
    if(storyMedia.matches){measure();sync();}
    else{
      onScroll.cancel();active=-1;delete story.dataset.scene;
      for(const scene of scenes){scene.inert=false;scene.removeAttribute('data-active');}
    }
  }
  function listen(){
    const visible=stageVisible&&storyMedia.matches;
    if(visible&&!listening){listening=true;window.addEventListener('scroll',onScroll,{passive:true});if(storyMedia.matches){measure();sync();}}
    else if(!visible&&listening){listening=false;window.removeEventListener('scroll',onScroll);onScroll.cancel();}
  }
  // Resize reads are outside the scroll path. The complete stage comes and goes as one box.
  inView(story,on=>{stageVisible=on;listen();},{rootMargin:'120px 0px'});
  const onResize=raf(()=>{if(storyMedia.matches){measure();sync();}});
  if('ResizeObserver' in window)new ResizeObserver(onResize).observe(story);
  storyMedia.addEventListener('change',change);change();
  const indexForHash=()=>scenes.findIndex(s=>'#'+s.id===location.hash);
  function go(i){
    if(i<0)return;
    if(storyMedia.matches){
      measure();
      const y=story.getBoundingClientRect().top+scrollY-stickyTop+range*(i+.5)/scenes.length;
      scrollTo({top:y,behavior:'instant'});commit(i);
    }else{
      scenes[i].scrollIntoView({block:'start',inline:'center',behavior:'instant'});
    }
  }
  nav.addEventListener('click',event=>{
    const anchor=event.target.closest('a');
    if(!anchor||event.ctrlKey||event.altKey||event.shiftKey||event.metaKey)return;
    const i=controls.indexOf(anchor);
    if(i<0)return;
    event.preventDefault();history.replaceState(history.state,'',anchor.hash);go(i);
  });
  addEventListener('hashchange',()=>go(indexForHash()));
  if(indexForHash()>=0)requestAnimationFrame(()=>go(indexForHash()));
  scroller.addEventListener('keydown',e=>{
    if(!storyMedia.matches||e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();go(Math.max(0,Math.min(scenes.length-1,active+(e.key==='ArrowRight'?1:-1))));
  });
}

const hero=document.querySelector('[data-hero-devices]');
if(hero){
  const layers=[...hero.querySelectorAll('[data-depth]')];
  const wide=matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
  let shown=false;
  const tick=raf(()=>{
    if(!shown||!wide.matches||document.hidden)return;
    const r=hero.getBoundingClientRect(),progress=Math.min(1,Math.max(0,-r.top/(r.height||1)));
    layers.forEach(el=>{el.style.translate='0 '+(progress*-Number(el.dataset.depth)).toFixed(1)+'px';});
  });
  const update=()=>{
    removeEventListener('scroll',tick);tick.cancel();
    if(shown&&wide.matches&&!document.hidden){addEventListener('scroll',tick,{passive:true});tick();}
    else layers.forEach(el=>el.style.removeProperty('translate'));
  };
  inView(hero,on=>{shown=on;update();});
  wide.addEventListener('change',update);document.addEventListener('visibilitychange',update);
}

function selectKeys(buttons,activate){
  buttons.forEach((b,i)=>b.addEventListener('keydown',e=>{
    const next=e.key==='ArrowRight'?(i+1)%buttons.length:e.key==='ArrowLeft'?(i+buttons.length-1)%buttons.length:e.key==='Home'?0:e.key==='End'?buttons.length-1:null;
    if(next===null)return;
    e.preventDefault();buttons[next].focus();activate(buttons[next]);
  }));
}
function panelTabs(kind,attribute='selected',extra=()=>{}){
  const buttons=[...document.querySelectorAll('[data-'+kind+'-tab]')];
  if(!buttons.length)return;
  const panels=[...document.querySelectorAll('[data-'+kind+'-panel]')];
  const insert=panels[0].parentElement;
  const stack=document.createElement('div');stack.className='panel-stack';insert.insertBefore(stack,panels[0]);stack.append(...panels);
  const select=b=>{
    for(const [i,btn] of buttons.entries()){
      btn.setAttribute('aria-'+attribute,String(btn===b));if(attribute==='selected')btn.tabIndex=btn===b?0:-1;
      panels[i].hidden=btn!==b;panels[i].inert=btn!==b;
    }
    extra(b);
  };
  buttons.forEach((b,i)=>{
    if(attribute==='selected'){
      b.id=kind+'-tab-'+i;panels[i].id=kind+'-panel-'+i;
      b.setAttribute('aria-controls',panels[i].id);panels[i].setAttribute('aria-labelledby',b.id);panels[i].setAttribute('role','tabpanel');
    }
    b.addEventListener('click',()=>select(b));
  });
  selectKeys(buttons,select);select(buttons[0]);
}
if(document.querySelector('[data-ai-visual]')){
  const root=document.querySelector('[data-ai-visual]');
  const media=root.querySelector('.ai-media'),caption=root.querySelector('[data-ai-caption]');
  const art=root.querySelector('[data-ai-illustration]'),heading=art.querySelector('[data-ai-visual-title]');
  const note=art.querySelector('[data-ai-visual-note]');
  const shots=new Map([...root.querySelectorAll('[data-ai-shot]')].map(x=>[x.dataset.aiShot,x]));
  let current=shots.get('0'),sequence=0,fade;
  current.dataset.front='';
  const prepare=img=>{img.loading='eager';return img.decode();};
  inView(root,on=>{if(on)for(const img of shots.values())prepare(img).catch(()=>{});},{rootMargin:'120px'});
  panelTabs('ai','selected',async btn=>{
    const key=btn.dataset.aiTab,id=++sequence,incoming=shots.get(key);
    fade?.cancel();
    heading.textContent=btn.textContent;
    function showIllustration(label){media.hidden=true;caption.hidden=true;art.hidden=false;note.textContent=label;}
    if(!incoming){showIllustration('功能示意 · 无对应真机截图，不代表开启结果');return;}
    if(!incoming.complete||!incoming.naturalWidth){
      const ready=prepare(incoming);
      showIllustration('正在读取真机截图');
      try{await ready;}catch{if(id===sequence)showIllustration('截图暂时不可用，以下为功能说明');return;}
    }
    if(id!==sequence)return;
    const old=current;
    current=incoming;
    media.hidden=false;caption.hidden=false;art.hidden=true;
    for(const img of shots.values()){
      img.toggleAttribute('data-front',img===incoming);
      img.removeAttribute('data-outgoing');
      if(img===incoming)img.removeAttribute('aria-hidden');else img.setAttribute('aria-hidden','true');
    }
    caption.textContent=key==='0'?'真机实拍 · Build 55000020 首页的智能状态概览':'既有真机实拍 · 仅 AI 与就绪检查，构建未单独标定';
    if(old!==incoming&&!reduced.matches){
      old.dataset.outgoing='';
      fade=incoming.animate([{opacity:0},{opacity:1}],{duration:170,easing:'ease-out'});
      const clean=()=>{if(id===sequence)old.removeAttribute('data-outgoing');};fade.finished.then(clean,clean);
    }
  });
}
panelTabs('esim','selected');
// Retain existing flow controls and attribute names.
{
  const group=document.querySelector('[data-flow]');
  if(group){
    const buttons=[...group.querySelectorAll('[data-flow-step]')];
    buttons.forEach(b=>{b.dataset.flowTab=b.dataset.flowStep;});
    panelTabs('flow','pressed');
  }
}

const netPanel=document.querySelector('[data-net-panel]');
if(netPanel){
  const title=netPanel.querySelector('h3'),desc=netPanel.querySelector('p:not(.net-example)'),example=netPanel.querySelector('.net-example');
  const data=new Map([...document.querySelectorAll('[data-net-data]')].map(d=>[d.dataset.netData,d.dataset]));
  const buttons=[...document.querySelectorAll('[data-net-node]')];
  buttons.forEach(b=>b.addEventListener('click',()=>{
    buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    const d=data.get(b.dataset.netNode);if(!d)return;
    title.textContent=d.title;desc.textContent=d.desc;example.textContent=d.example;
  }));
}

const rail=document.querySelector('[data-rail]');
if(rail){
  const step=()=>Math.min(rail.clientWidth*.85,640);
  const move=n=>rail.scrollBy({left:n*step(),behavior:reduced.matches?'instant':'smooth'});
  document.querySelector('[data-rail-prev]')?.addEventListener('click',()=>move(-1));
  document.querySelector('[data-rail-next]')?.addEventListener('click',()=>move(1));
  rail.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}
  });
  let press=null,suppress=false,target=0;
  const paint=raf(()=>{rail.scrollLeft=target;});
  rail.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button'))return;
    suppress=false;press={id:e.pointerId,x:e.clientX,y:e.clientY,left:rail.scrollLeft,drag:false};
  });
  rail.addEventListener('dragstart',e=>{if(press)e.preventDefault();});
  addEventListener('pointermove',e=>{
    if(!press||e.pointerId!==press.id)return;
    const dx=e.clientX-press.x,dy=e.clientY-press.y;
    if(!press.drag){
      if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)){press=null;return;}
      if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;
      press.drag=true;rail.setPointerCapture(e.pointerId);rail.classList.add('dragging');
    }
    target=press.left-dx;paint();
  },{passive:true});
  const end=e=>{
    if(!press||e.pointerId!==press.id)return;
    suppress=press.drag;press=null;
    if(suppress){paint.cancel();rail.scrollLeft=target;setTimeout(()=>{suppress=false;},0);}
    rail.classList.remove('dragging');
  };
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  rail.addEventListener('lostpointercapture',end);
  rail.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopPropagation();}},true);
}

const day=document.querySelector('[data-daynight]');
day?.querySelector('[data-dn-toggle]')?.addEventListener('click',e=>{
  const night=day.toggleAttribute('data-night');e.currentTarget.setAttribute('aria-pressed',String(night));
  e.currentTarget.textContent=night?'切换到昼景':'切换到夜景';
});
const tilt=document.querySelector('[data-tilt]');
if(tilt){
  const fine=matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
  const layers=[...tilt.querySelectorAll('.tilt-layer')];let point;
  const render=raf(()=>{
    if(!point||!fine.matches||document.hidden)return;
    const r=tilt.getBoundingClientRect(),x=(point[0]-r.left)/r.width-.5,y=(point[1]-r.top)/r.height-.5;
    layers.forEach((l,i)=>{l.style.transform='rotateY('+(x*(6+i*5)).toFixed(1)+'deg) rotateX('+(-y*(6+i*5)).toFixed(1)+'deg) translateZ('+i*8+'px)';});
  });
  const reset=()=>{render.cancel();point=null;layers.forEach(l=>l.style.removeProperty('transform'));};
  tilt.addEventListener('pointermove',e=>{if(fine.matches){point=[e.clientX,e.clientY];render();}},{passive:true});
  tilt.addEventListener('pointerleave',reset);tilt.addEventListener('pointercancel',reset);fine.addEventListener('change',reset);
}
for(const visual of document.querySelectorAll('.esim-visual,.g-particles')){
  let visible=false;
  const sync=()=>visual.toggleAttribute('data-playing',visible&&!reduced.matches&&!document.hidden);
  inView(visual,on=>{visible=on;sync();});
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
}

for(const tour of document.querySelectorAll('[data-app-tour]')){
  const section=tour.closest('section');
  const buttons=[...tour.querySelectorAll('[data-preview-tab]')];
  const panels=[...tour.querySelectorAll('[data-preview-panel]')];
  const screen=tour.querySelector('.device-screen');
  const img=screen.querySelector('.device-shot');
  const dialog=section.querySelector('[data-preview-dialog]');
  const open=section.querySelector('[data-preview-zoom]');
  const status=document.createElement('small');status.className='preview-status';status.setAttribute('role','status');tour.querySelector('.preview-side').append(status);
  let version=0,active=buttons[0],desired=active,front=img,touch=null,fade=null;
  front.dataset.front='';
  const flights=new Map();
  const load=src=>{
    if(!flights.has(src)){
      const image=new Image();image.decoding='async';image.src=src;
      flights.set(src,image.decode().then(()=>image).catch(e=>{flights.delete(src);throw e;}));
    }
    return flights.get(src);
  };
  const alt=b=>'紫序「'+b.textContent+'」真机截图 · iPhone Air · Build 55000020';
  function reflect(){
    tour.dataset.active=active.dataset.previewTab;
    buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(b===active));b.tabIndex=b===active?0:-1;panels[i].hidden=b!==active;panels[i].inert=b!==active;});
  }
  async function select(b){
    const requested=++version;desired=b;status.textContent='';
    if(b===active)return;
    let decoded;
    try{decoded=await load(b.dataset.shot);}catch{if(requested===version){desired=active;status.textContent='截图暂时无法加载；可以再次选择重试。';}return;}
    if(requested!==version)return;
    fade?.cancel();
    screen.querySelector('.device-shot:not([data-front])')?.remove();
    const next=decoded.cloneNode();next.className='device-shot';next.alt=alt(b);next.width=720;next.height=1564;
    const back=front;back.removeAttribute('data-front');back.setAttribute('aria-hidden','true');
    next.dataset.front='';screen.insertBefore(next,back);front=next;active=b;reflect();
    if(reduced.matches){back.remove();return;}
    fade=next.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});
    fade.finished.then(()=>back.remove(),()=>back.remove());
  }
  buttons.forEach((b,i)=>{
    b.id='app-tab-'+i;panels[i].id='app-panel-'+i;
    b.setAttribute('aria-controls',panels[i].id);panels[i].setAttribute('aria-labelledby',b.id);panels[i].setAttribute('role','tabpanel');
    b.addEventListener('click',()=>select(b));
  });
  reflect();selectKeys(buttons,select);
  let warmed=false;
  inView(tour,on=>{if(on&&!warmed){warmed=true;for(const b of buttons)if(b!==active)load(b.dataset.shot).catch(()=>{});}},{rootMargin:'120px'});
  screen.addEventListener('touchstart',e=>{touch=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
  screen.addEventListener('touchcancel',()=>{touch=null;},{passive:true});
  screen.addEventListener('touchend',e=>{
    if(!touch||!e.changedTouches.length)return;
    const {clientX:x,clientY:y}=e.changedTouches[0],dx=x-touch[0],dy=y-touch[1];touch=null;
    if(Math.abs(dx)<42||Math.abs(dx)<Math.abs(dy)*1.35)return;
    const i=buttons.indexOf(desired)+(dx<0?1:-1);if(buttons[i])select(buttons[i]);
  },{passive:true});
  if(dialog&&open&&typeof dialog.showModal==='function'){
    const body=dialog.querySelector('[data-preview-dialog-body]');
    const openDialog=()=>{
      if(dialog.open)return;
      const big=front.cloneNode();big.removeAttribute('data-front');big.className='';big.loading='eager';body.replaceChildren(big);
      dialog.querySelector('[data-preview-dialog-title]').textContent=alt(active);dialog.showModal();
    };
    let tap=null;
    open.addEventListener('pointerdown',e=>{
      if(e.pointerType==='touch'&&e.isPrimary)tap={id:e.pointerId,x:e.clientX,y:e.clientY};
    },{passive:true});
    const stopTap=()=>{tap=null;};
    open.addEventListener('pointercancel',stopTap);open.addEventListener('pointerleave',stopTap);
    open.addEventListener('pointerup',e=>{
      const start=tap;stopTap();
      if(start?.id===e.pointerId&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<10)openDialog();
    },{passive:true});
    open.addEventListener('click',openDialog);
    dialog.querySelector('[data-preview-close]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
    dialog.addEventListener('close',()=>{body.replaceChildren();open.focus({preventScroll:true});});
  }else if(open){open.hidden=true;}
}

for(const video of document.querySelectorAll('[data-lazy-video]')){
  let visible=false,loaded=false,wasPlaying=false,started=false;
  function sync(){
    if(visible&&!document.hidden){
      if(!loaded){loaded=true;video.querySelectorAll('source[data-src]').forEach(s=>{s.src=s.dataset.src;});video.load();}
      if(!reduced.matches&&(!started||wasPlaying)){started=true;video.play().catch(()=>{});}
    }else if(!video.paused){wasPlaying=true;video.pause();}
  }
  video.addEventListener('pause',()=>{if(visible&&!document.hidden)wasPlaying=false;});
  inView(video,on=>{visible=on;sync();},{threshold:.25});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{if(reduced.matches)video.pause();});
}

/* FAQ search + category filter (help page) */
{
  const input = document.querySelector('#faq-query');
  const items = [...document.querySelectorAll('[data-faq-item]')];
  if (input && items.length) {
    const chips = [...document.querySelectorAll('[data-faq-cat]')];
    let cat = '';
    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      for (const it of items) {
        const ok = (!cat || it.dataset.faqItem === cat) && (!q || it.textContent.toLowerCase().includes(q));
        it.hidden = !ok; if (ok) shown++;
      }
      const empty = document.querySelector('#faq-empty');
      if (empty) empty.hidden = shown > 0;
      const count = document.querySelector('#faq-count');
      if (count) count.textContent = `共 ${shown} 条`;
    };
    input.addEventListener('input', apply);
    chips.forEach(c => c.addEventListener('click', () => {
      cat = c.dataset.faqCat;
      chips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
      apply();
    }));
    apply();
  }
}
