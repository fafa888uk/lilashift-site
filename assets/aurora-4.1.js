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

// Compatibility requires a complete, version-specific match. Never infer entitlement from iOS.
const form=document.querySelector('[data-compat-form]');
if(form){
  const data=JSON.parse(document.querySelector('#compat-data').textContent);
  const result=form.querySelector('[data-compat-result]');
  const device=form.elements.device;
  const normalize=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  const belowMinimum=ios=>{
    if(!data.minimum)return false;
    const a=ios.split('.').map(Number),b=data.minimum.split('.').map(Number);
    for(let i=0;i<3;i++)if((a[i]??0)!==(b[i]??0))return (a[i]??0)<(b[i]??0);
    return false;
  };
  function render(){
    const {device,ios,region,feature}=Object.fromEntries(new FormData(form));
    const item=data.features.find(f=>f.key===feature);
    const match=data.records.find(r=>r.version===data.version&&r.build===data.build&&
      normalize(r.device)===normalize(device)&&r.ios===ios&&r.region===region&&region!=='other'&&
      r.feature===feature&&r.source&&r.date&&r.result);
    const title=document.createElement('strong');
    title.textContent=match?.result??'暂无验证记录';
    const body=document.createElement('p');
    body.textContent=`${device.trim()} · ${ios} · ${form.elements.region.selectedOptions[0].textContent} · ${item.label}`;
    const note=document.createElement('p');
    note.textContent=(belowMinimum(ios)?`低于正式版安装要求 iOS ${data.minimum}。`:'')+
      (match?`${match.date} · ${match.source}`:item.condition+' 暂不能确认这组条件下的使用结果。');
    result.replaceChildren(title,body,note);
    result.hidden=false;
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

const box=document.querySelector('[data-lightbox-dialog]');
if(box){
  const image=box.querySelector('img'),area=box.querySelector('.lightbox-stage'),zoom=box.querySelector('[data-zoom]');
  let opener;
  document.querySelectorAll('[data-lightbox]').forEach(button=>button.addEventListener('click',()=>{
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
const movie=document.querySelector('.movie'),player=document.querySelector('video');
if(movie){
  const trigger=document.querySelector('[data-watch]');
  trigger.addEventListener('click',event=>{
    if(!movie.showModal)return;
    event.preventDefault();movie.showModal();player.play().catch(()=>{});
  });
  movie.querySelector('button').onclick=()=>movie.close();
  movie.addEventListener('close',()=>{player.pause();trigger.focus({preventScroll:true})});
}
if(player){
  const mute=document.querySelector('[data-mute]');
    const soundState=()=>{
      mute.setAttribute('aria-pressed',String(player.muted));
      mute.textContent=player.muted?'取消静音':'静音';
    };
    mute.addEventListener('click',()=>{player.muted=!player.muted});
    player.addEventListener('volumechange',soundState);
    soundState();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause()});
  if(!movie){
    document.querySelector('[data-play]')?.addEventListener('click',()=>player.play().catch(()=>{}));
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)player.pause();
    }).observe(player);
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
    caption.textContent=src?`你的${label}截图 · 仅本机可见`:original.caption;
    image.toggleAttribute('data-local',!!src);
    image.srcset=src?'':original.srcset;image.src=src||original.src;
    image.alt=src?`你选择的${label}截图`:original.alt;
    preview.dataset.full=src||original.full;
    preview.dataset.caption=src?caption.textContent:original.info;
    preview.setAttribute('aria-label','放大'+image.alt);
    pick.textContent=(src?'更换':'选择')+label+'截图';
    clear.hidden=!images.size;
  }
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
