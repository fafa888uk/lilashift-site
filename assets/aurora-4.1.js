/* Searchable FAQ */
{
  const input = document.querySelector('#faq-query');
  const items = [...document.querySelectorAll('[data-faq-item]')];
  if (input && items.length) {
    const chips = [...document.querySelectorAll('[data-faq-cat]')];
    const norm = v => v.normalize('NFKC').toLowerCase();
    const texts = new Map(items.map(it => [it, norm(it.textContent)]));
    let cat = '';
    const apply = () => {
      const terms = norm(input.value.trim()).split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const it of items) {
        const ok = (!cat || it.dataset.faqItem === cat) && terms.every(t => texts.get(it).includes(t));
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

// Keep the 5.8 handbook's boundaries separate from the current compatibility matrix.
const form=document.querySelector('[data-compat-form]');
if(form){
  const data=JSON.parse(document.querySelector('#compat-data').textContent);
  const result=form.querySelector('[data-compat-result]');
  const device=form.elements.device;
  // Compare whole components. For example 27.2.10 is later than 27.2.1.
  const number=v=>String(v).split(' ')[0].split('.').reduce((n,k,i)=>n+Number(k)*100**(2-i),0);
  // The support range covers release lines, including patch releases on the upper line.
  const line=version=>Math.floor(number(version)/100);
  const {from,through}=data.fullSupport;
  function render(){
    const {device,ios,feature}=Object.fromEntries(new FormData(form));
    const keys=feature==='all'?['apple','esim','launch']:[feature];
    const intro=document.createElement('p');
    intro.textContent=`${device.trim()} · iOS ${ios} · ${form.elements.region.selectedOptions[0].textContent} · ${data.version}`;
    result.replaceChildren(intro);
    const v=number(ios),beta=Number(ios.split(' ')[2]||0);
    const below=data.minimum&&v<number(data.minimum);
    const supported=!beta&&line(ios)>=line(from)&&line(ios)<=line(through);
    const reported=!beta&&(v===number('27.3')||v===number('27.3.1'));
    const context=document.createElement('p');
    context.dataset.systemSupport='';
    if(below)context.textContent=`低于正式版安装要求 iOS ${data.minimum}。请勿按此版本的安装教程操作。`;
    else if(!data.minimum)context.textContent='暂无当前版本已确认的最低系统要求，请核对下载页。';
    else {
      const status=document.createElement('b');
      status.textContent=supported?`当前版紫序全面支持 iOS ${ios}。`
        :beta&&v===number('27.4')?'iOS 27.4 Beta 在支持范围内，具体功能以本机运行结果为准。'
        :beta?'这是 Beta 系统，请按具体构建号核对功能。'
        :`此版本不在当前公布的全面支持范围（iOS ${from}–${through}）内。`;
      context.append(status,`已达到安装门槛（最低 iOS ${data.minimum}）。`);
      if(reported)context.append('此系统版本已有核心读写实测记录。');
    }
    result.append(context);
    for(const key of keys){
      const item=data.features.find(f=>f.key===key);
      if(!item)continue;
      const row=document.createElement('div');
      const title=document.createElement('strong'), label=document.createElement('b'), note=document.createElement('p');
      label.textContent=item.label;
      const core=item.scope==='core';
      title.textContent=below?'未达到安装要求'
        :!data.minimum?'安装门槛待核对'
        :item.scope==='carrier'?'由运营商确认'
        :!core?'单项条件另查'
        :reported?'有系统版本记录 · 机型待核对'
        :beta?'Beta · 需本机验证':'需核对本机条件';
      note.textContent=below?'当前系统低于此版最低要求。':item.condition;
      if(!below&&['apple','siri','ai'].includes(key))note.textContent+=' 系统原生服务需另行确认。';
      if(!below&&key==='esim')note.textContent+=' 配置记录不代表套餐已激活。';
      row.append(label,title,note);
      result.append(row);
    }
    const source=document.createElement('small');
    source.textContent='结果依据公开条件整理，不代表此机型和地区已有实测记录。';
    result.append(source);
    if(data.minimum&&!below&&keys.some(key=>data.features.find(item=>item.key===key)?.scope==='core')){
      const special=v===number('27.3')&&beta===1;
      const usual=!beta&&v>=number('27.0')&&v<=number('27.2.1');
      const legacy=document.createElement('details');
      const summary=document.createElement('summary'),reference=document.createElement('p');
      summary.textContent='旧版教程说明（仅适用于紫序 5.8）';
      reference.textContent=special?'27.3 仅单独列出 beta 1，需核对构建。'
        :v>=number('27.3')?'从 27.3 beta 2 起不支持核心新写入。'
        :usual?'处于核心预设主要适用范围 iOS 27.0–27.2.1。':'不在核心预设主要适用范围内。';
      legacy.append(summary,reference);
      result.append(legacy);
    }
    result.hidden=false;
  }
  for(const a of document.querySelectorAll('[data-target]')){
    a.addEventListener('click',()=>{
      form.elements.feature.value=a.dataset.target;
      result.hidden=true;
    });
  }
  function loadQuery(){
    const url=new URL(location.href);
    form.reset();result.hidden=true;
    for(const field of ['device','ios','region','feature']){
      if(url.searchParams.has(field))form.elements[field].value=url.searchParams.get(field).slice(0,60);
    }
    if(form.checkValidity()&&device.value.trim())render();
  }
  form.addEventListener('input',()=>{device.setCustomValidity('');result.hidden=true});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!device.value.trim()){device.setCustomValidity('请输入完整型号');device.reportValidity();return;}
    render();
    if(location.protocol!=='file:'){
      const url=new URL(location.href);
      for(const [k,v] of new FormData(form))url.searchParams.set(k,v.trim());
      url.hash=form.closest('#compatibility')?'compatibility':'checker';
      history.replaceState(null,'',url);
    }
    if(result.getBoundingClientRect().bottom>innerHeight)result.scrollIntoView({block:'nearest'});
  });
  addEventListener('popstate',loadQuery);
  loadQuery();
}

const gallery=document.querySelector('.gallery');
// Galleries marked data-embla are driven by assets/showcase.js (embla carousel,
// with its own tab sync and a legacy fallback); keep the switcher below for
// any gallery that has not been converted.
if(gallery&&!gallery.hasAttribute('data-embla')){
  const group=document.querySelector('[data-previews]');
  group.removeAttribute('inert');
  const options=[...group.querySelectorAll('button')];
  function choose(button){
    gallery.dataset.selected=button.dataset.preview;
    for(const shot of gallery.querySelectorAll('[data-screen]'))shot.hidden=shot.dataset.screen!==button.dataset.preview;
    for(const b of options)b.setAttribute('aria-pressed',String(b===button));
    document.querySelector('[data-current-screen]').textContent=button.querySelector('span').textContent;
  }
  choose(options[0]);
  let origin;
  gallery.addEventListener('touchstart',event=>{origin=event.touches.length===1?event.touches[0]:null},{passive:true});
  gallery.addEventListener('touchend',event=>{
    if(!origin||event.touches.length)return;
    const dx=event.changedTouches[0].clientX-origin.clientX,dy=event.changedTouches[0].clientY-origin.clientY;
    origin=null;
    if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.8)return;
    const i=options.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    choose(options[(i+(dx<0?1:-1)+options.length)%options.length]);
  },{passive:true});
  options.forEach((button,i)=>{
    button.addEventListener('click',()=>choose(button));
    button.addEventListener('keydown',event=>{
      const next={ArrowLeft:i+options.length-1,ArrowRight:i+1,Home:0,End:options.length-1}[event.key];
      if(next===undefined)return;
      event.preventDefault();
      const target=options[next%options.length];
      choose(target);target.focus();
    });
  });
}
function selectFigure(walk,n){
  for(const el of walk.querySelectorAll('[data-frame]'))el.hidden=+el.dataset.frame!==n;
  for(const b of walk.querySelectorAll('[data-frame-index]'))b.setAttribute('aria-pressed',String(+b.dataset.frameIndex===n));
}
for(const group of document.querySelectorAll('[data-walk]')){
  const pager=group.querySelector('.walk-pager');
  if(!pager)continue;
  selectFigure(group,0);
  pager.hidden=false;
  pager.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(btn)selectFigure(group,+btn.dataset.frameIndex);
  });
}
const box=document.querySelector('[data-lightbox-dialog]');
if(box){
  const image=box.querySelector('img'),area=box.querySelector('.lightbox-stage'),zoom=box.querySelector('[data-zoom]');
  const next=box.querySelector('[data-next-image]');
  let opener, sequence=[];
  // An object-fit image may have empty margins. Attach the guide to the
  // fitted content, not to the bounds of the button or the dialog.
  const overlay=document.createElement('span');
  overlay.className='lightbox-overlay';
  overlay.setAttribute('aria-hidden','true');
  zoom.append(overlay);
  function align(){
    if(!box.open||!image.naturalWidth||!overlay.childElementCount)return;
    const a=image.getBoundingClientRect(),b=zoom.getBoundingClientRect();
    const scale=Math.min(a.width/image.naturalWidth,a.height/image.naturalHeight);
    const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
    Object.assign(overlay.style,{width:w+'px',height:h+'px',top:(a.y-b.y+(a.height-h)/2)+'px',left:(a.x-b.x+(a.width-w)/2)+'px'});
    overlay.hidden=false;
  }
  image.addEventListener('load',align);
  if(window.ResizeObserver)new ResizeObserver(align).observe(image);
  function display(button){
    opener=button;
    const walk=button.closest('[data-walk]');
    sequence=walk?[...walk.querySelectorAll('[data-lightbox]')]:[button];
    const position=sequence.indexOf(button);
    if(walk)selectFigure(walk,position);
    next.hidden=sequence.length<2;
    next.textContent=position===sequence.length-1?'第一张':'下一张';
    const marker=button.querySelector('.reticle');
    overlay.hidden=true;
    overlay.replaceChildren(...(marker?[marker.cloneNode(true)]:[]));
    image.alt=button.querySelector('img').alt;
    image.src=button.dataset.full;
    box.querySelector('[data-lightbox-caption]').textContent=(sequence.length>1?`${position+1}/${sequence.length} · `:'')+button.dataset.caption;
    zoom.setAttribute('aria-pressed','false');
    if(!box.open)box.showModal();
    area.scrollTo(0,0);
    if(image.complete)requestAnimationFrame(align);
  }
  document.querySelectorAll('[data-lightbox]').forEach(button=>button.addEventListener('click',()=>{
    if(!box.showModal){location.href=button.dataset.full;return;}
    display(button);
  }));
  const advance=step=>display(sequence[(sequence.indexOf(opener)+step+sequence.length)%sequence.length]);
  next.onclick=()=>advance(1);
  box.addEventListener('keydown',e=>{
    if(sequence.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      advance(e.key==='ArrowLeft'?-1:1);
    }
  });
  zoom.addEventListener('click',()=>{
    const on=zoom.getAttribute('aria-pressed')!=='true';
    zoom.setAttribute('aria-pressed',String(on));
    area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;
    align();
    const rect=overlay.firstElementChild?.getBoundingClientRect();
    if(on&&rect){
      const bounds=area.getBoundingClientRect();
      area.scrollTop+=rect.top-bounds.top+(rect.height-bounds.height)/2;
      area.scrollLeft+=rect.left-bounds.left+(rect.width-bounds.width)/2;
    }else area.scrollTop=0;
  });
  box.querySelector('[data-lightbox-close]').onclick=()=>box.close();
  box.addEventListener('close',()=>{
    image.removeAttribute('src');overlay.replaceChildren();
    opener?.focus({preventScroll:true});
  });
}
for(const dialog of document.querySelectorAll('.lightbox,.movie')){
  dialog.addEventListener('click',event=>{
    const r=dialog.getBoundingClientRect();
    if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))dialog.close();
  });
}
// A single native player keeps the time and source when it moves in or out of the dialog.
const movie=document.querySelector('.movie'), player=document.querySelector('video');
if(player){
  const frame=player.closest('[data-player]'), inline=frame.parentElement;
  const captions=frame.querySelector('[data-captions]'), control=frame.querySelector('[data-toggle-play]');
  const recovery=frame.querySelector('.media-recovery');
  const trigger=document.querySelector('[data-watch]');
  let timer,attempt=0;
  function trouble(message){
    clearTimeout(timer);
    recovery.hidden=false;
    recovery.querySelector('p').textContent=message;
    frame.toggleAttribute('data-failed',true);
    control.textContent='播放';
  }
  const failed=()=>trouble('视频未能载入，请重试或直接打开原片。');
  function pending(){
    clearTimeout(timer);
    timer=setTimeout(()=>{if(!player.paused&&player.readyState<3)trouble('网络较慢，可稍候或重试。')},10000);
  }
  function ready(){
    clearTimeout(timer);recovery.hidden=true;frame.removeAttribute('data-failed');
  }
  async function start(retry=false){
    const id=++attempt;
    ready();
    if(retry&&(player.error||player.networkState===HTMLMediaElement.NETWORK_NO_SOURCE||player.readyState<2))player.load();
    pending();
    try{await player.play()}
    catch(err){
      if(id!==attempt||err.name==='AbortError')return;
      trouble(err.name==='NotAllowedError'?'浏览器已暂停播放，请点按重试。':'无法播放，请重试或打开原片。');
    }
  }
  const toggle=()=>{if(player.paused||player.ended)start(!recovery.hidden);else player.pause()};
  const track=player.textTracks?.[0];
  if(track){
    const reflect=()=>{
      captions.setAttribute('aria-pressed',String(track.mode==='showing'));
      captions.textContent=track.mode==='showing'?'隐藏字幕':'显示字幕';
    };
    track.mode='showing';
    captions.onclick=()=>{track.mode=track.mode==='showing'?'disabled':'showing';reflect()};
    player.textTracks.addEventListener('change',reflect);
    reflect();
  }else captions.hidden=true;
  const chapters=[...document.querySelectorAll('[data-jump-time]')];
  let jumpTo=null;
  const seek=()=>{
    if(jumpTo===null||!player.readyState)return;
    player.currentTime=jumpTo;
    jumpTo=null;
  };
  player.addEventListener('loadedmetadata',seek);
  for(const button of chapters)button.addEventListener('click',()=>{
    jumpTo=Number(button.dataset.jumpTime);
    start(!recovery.hidden);
    seek();
    frame.scrollIntoView({block:'nearest'});
  });
  player.addEventListener('timeupdate',()=>{
    const current=chapters.filter(b=>Number(b.dataset.jumpTime)<=player.currentTime).at(-1);
    for(const button of chapters){
      if(button===current)button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    }
  });
  control.onclick=toggle;
  frame.querySelector('[data-retry]').onclick=()=>start(true);
  player.addEventListener('error',failed);
  player.querySelector('source:last-of-type')?.addEventListener('error',failed);
  player.addEventListener('waiting',pending);
  player.addEventListener('playing',()=>{ready();control.textContent='暂停'});
  player.addEventListener('pause',()=>{clearTimeout(timer);control.textContent='播放'});
  player.addEventListener('ended',()=>{control.textContent='重播'});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause()});
  for(const a of document.querySelectorAll('[data-play],[data-jump-film]')){
    a.onclick=event=>{
      event.preventDefault();
      frame.scrollIntoView({block:'center'});
      control.focus({preventScroll:true});
      start(!recovery.hidden);
    };
  }
  if(trigger&&movie?.showModal){
    trigger.onclick=event=>{
      event.preventDefault();
      movie.querySelector('[data-screening]').append(frame);
      movie.showModal();start(!recovery.hidden);
    };
    movie.querySelector('.icon').onclick=()=>movie.close();
    movie.addEventListener('close',()=>{
      attempt++;clearTimeout(timer);player.pause();inline.append(frame);
      trigger.focus({preventScroll:true});
    });
  }
}

// Local object URLs only. Keep the labelled capture in place until the visitor provides each image.
const compare=document.querySelector('[data-art]');
if(compare){
  const preview=document.querySelector('#create [data-lightbox]'),image=preview.querySelector('img');
  const caption=document.querySelector('#create figcaption'),pick=compare.querySelector('[data-pick]');
  const input=compare.querySelector('input'),clear=compare.querySelector('[data-clear]');
  const hint=compare.querySelector('[data-side-text]'),buttons=compare.querySelectorAll('[data-side]');
  const original={src:image.getAttribute('src'),srcset:image.srcset,alt:image.alt,caption:caption.textContent,full:preview.dataset.full,info:preview.dataset.caption};
  const images=new Map();
  let side='before',revision=0;
  function show(){
    const src=images.get(side),label=side==='before'?'修改前':'修改后';
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(side===b.dataset.side)));
    hint.textContent=side==='before'?'先保存目标 App 的原始启动画面。':'重新打开同一 App，截取第一帧与原图比较。';
    compare.querySelector('[data-sample]').hidden=images.size>0;
    compare.querySelector('[data-sample-note]').hidden=images.size>0;
    compare.dataset.sideSelected=side;
    caption.textContent=src?`你的${label}截图 · 仅本机可见`:original.caption;
    image.toggleAttribute('data-local',!!src);
    image.srcset=src?'':original.srcset;image.src=src||original.src;
    image.alt=src?`你选择的${label}截图`:original.alt;
    preview.dataset.full=src||original.full;
    preview.dataset.caption=src?caption.textContent:original.info;
    preview.setAttribute('aria-label','放大'+image.alt);
    if(!images.size)hint.textContent=side==='before'?'浅色背景 · 先保存目标 App 的原图。':'浅紫背景 · 应用后重新打开同一个 App 核对。';
    pick.textContent=(src?'更换':'选择')+label+'截图';
    clear.hidden=!images.size;
  }
  show();
  buttons.forEach(button=>button.addEventListener('click',()=>{side=button.dataset.side;show()}));
  pick.addEventListener('click',()=>input.click());
  input.addEventListener('change',async()=>{
    const file=input.files[0],key=side,seq=++revision;
    input.value='';
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16*1024*1024){
      hint.textContent='请选择 16 MB 以内的 PNG、JPEG 或 WebP 图片。';return;
    }
    const url=URL.createObjectURL(file);
    const probe=new Image();probe.src=url;
    try{await probe.decode()}catch{
      URL.revokeObjectURL(url);hint.textContent='这张图片无法打开，请重新选择。';return;
    }
    if(seq!==revision){URL.revokeObjectURL(url);return;}
    if(images.has(key))URL.revokeObjectURL(images.get(key));
    images.set(key,url);show();
  });
  clear.addEventListener('click',()=>{
    revision++;for(const url of images.values())URL.revokeObjectURL(url);
    images.clear();side='before';show();pick.focus();
  });
}
