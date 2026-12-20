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

// Compatibility: minimum iOS 26.0; core features best on iOS 27.0-27.2.1.
const form=document.querySelector('[data-compat-form]');
if(form){
  const data=JSON.parse(document.querySelector('#compat-data').textContent);
  const result=form.querySelector('[data-compat-result]');
  const device=form.elements.device;
  const normalize=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  const below=(ios,min)=>{
    if(!min)return false;
    const a=ios.split('.').map(Number),b=String(min).split('.').map(Number);
    for(let i=0;i<3;i++)if((a[i]??0)!==(b[i]??0))return (a[i]??0)<(b[i]??0);
    return false;
  };
  const belowMinimum=ios=>below(ios,data.minimum);
  function render(){
    const {device,ios,region,feature}=Object.fromEntries(new FormData(form));
    const keys=feature==='all'?['apple','esim','launch']:[feature];
    const intro=document.createElement('p');
    intro.textContent=`${device.trim()} · iOS ${ios} · ${form.elements.region.selectedOptions[0].textContent} · ${data.version}`;
    result.replaceChildren(intro);
    const tested=!below(ios,data.testedMinimum||'27.0');
    if(belowMinimum(ios)){
      const warning=document.createElement('p');
      warning.textContent=`低于正式版安装要求 iOS ${data.minimum}。`;
      result.append(warning);
    }else if(tested){
      const ok=document.createElement('p');
      ok.textContent='已达到核心功能最佳范围起点。单项功能仍受机型硬件、地区、账号、证书与运营商资格影响；iOS 27.3 正式版封全部 MobileGestalt 核心新写入，原有修改可能被重置；已装 eSIM 可能继续用但不能新增，其余按机型、签名与真机状态判断。';
      result.append(ok);
    }else{
      const warning=document.createElement('p');
      warning.textContent='可安装正式版，但核心功能最佳范围为 iOS 27.0–27.2.1。';
      result.append(warning);
    }
    for(const key of keys){
      const item=data.features.find(f=>f.key===key);
      if(!item)continue;
      const row=document.createElement('div');
      const title=document.createElement('strong'), label=document.createElement('b'), note=document.createElement('p');
      label.textContent=item.label;
      title.textContent=tested?'最佳范围内 · 仍需核对条件':'可安装 · 核心功能待核对';
      note.textContent=item.condition;
      row.append(label,title,note);
      result.append(row);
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
if(gallery){
  const group=document.querySelector('[data-previews]');
  group.removeAttribute('inert');
  const options=[...group.querySelectorAll('button')];
  function choose(button){
    gallery.dataset.selected=button.dataset.preview;
    for(const b of options)b.setAttribute('aria-pressed',String(b===button));
    document.querySelector('[data-current-screen]').textContent=button.textContent;
  }
  options.forEach((button,i)=>{
    button.addEventListener('click',()=>choose(button));
    button.addEventListener('keydown',event=>{
      const next={ArrowLeft:i+2,ArrowRight:i+1,Home:0,End:2}[event.key];
      if(next===undefined)return;
      event.preventDefault();
      const target=options[next%options.length];
      choose(target);target.focus();
    });
  });
}
const box=document.querySelector('[data-lightbox-dialog]');
if(box){
  const image=box.querySelector('img'),area=box.querySelector('.lightbox-stage'),zoom=box.querySelector('[data-zoom]');
  let opener;
  document.querySelectorAll('[data-lightbox]').forEach(button=>button.addEventListener('click',()=>{
    if(!box.showModal){location.href=button.dataset.full;return;}
    opener=button;
    image.alt=button.querySelector('img').alt;
    image.src=button.dataset.full;
    box.querySelector('[data-lightbox-caption]').textContent=button.dataset.caption;
    zoom.setAttribute('aria-pressed','false');
    box.showModal();area.scrollTo(0,0);
  }));
  zoom.addEventListener('click',()=>{
    const on=zoom.getAttribute('aria-pressed')!=='true';
    zoom.setAttribute('aria-pressed',String(on));
    area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;
  });
  box.querySelector('[data-lightbox-close]').onclick=()=>box.close();
  box.addEventListener('close',()=>{image.removeAttribute('src');opener?.focus({preventScroll:true})});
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
  const mute=frame.querySelector('[data-mute]'), control=frame.querySelector('[data-toggle-play]');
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
  const sound=()=>{
    mute.setAttribute('aria-pressed',String(player.muted));
    mute.textContent=player.muted?'取消静音':'静音';
  };
  mute.onclick=()=>{player.muted=!player.muted};
  player.addEventListener('volumechange',sound);
  sound();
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
