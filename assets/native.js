// Appearance follows iOS/macOS unless the visitor explicitly overrides it.
const root = document.documentElement;
const media = matchMedia('(prefers-color-scheme:dark)');
const mode = document.querySelector('[data-mode]');
const setting = 'lilashift:appearance';
let saved;
try { saved = localStorage.getItem(setting); } catch {}
const appearance = () => {
  const dark = saved === 'dark' || (saved !== 'light' && media.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#131415' : '#f6f6f4';
  mode.setAttribute('aria-label', dark ? '切换到浅色外观' : '切换到深色外观');
  mode.hidden = false;
};
if (mode) {
  appearance();
  media.addEventListener('change',appearance);
  mode.addEventListener('click', () => {
    saved = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if ((saved === 'dark') === media.matches) saved = null;
    try { if (saved) localStorage.setItem(setting,saved); else localStorage.removeItem(setting); } catch {}
    appearance();
  });
}

const more = document.querySelector('.extra-nav');
if (more) {
  document.addEventListener('click', e => {
    if (!more.contains(e.target) || e.target.closest('a')) more.open = false;
  });
  document.addEventListener('focusin', e => {
    if (!more.contains(e.target) && !e.target.contains(more)) more.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && more.open) {
      more.open = false;
      if (!matchMedia('(max-width:960px)').matches) more.querySelector('summary').focus();
    }
  });
}

// Reuse the static catalog. Nothing is requested from a search service.
const search = document.querySelector('[data-lesson-search]');
if (search) {
  const input = search.querySelector('input');
  const panel = search.querySelector('.lookup');
  const out = search.querySelector('[data-lesson-matches]');
  const count = search.querySelector('[role="status"]');
  const clear = search.querySelector('[data-clear-query]');
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s·\-−/()（）_]/g,'');
  const items = [
    ...search.querySelector('template').content.querySelectorAll('a'),
    ...document.querySelectorAll('#list [data-lesson-index]')
  ].map(link => ({
    link, title: normalize(link.firstElementChild.textContent),
    index: normalize(link.dataset.lessonIndex)
  }));
  const render = () => {
    const words = input.value.slice(0,120).split(/\s+/).map(normalize).filter(Boolean);
    out.replaceChildren();
    panel.hidden = !words.length;
    if (panel.hidden) return;
    const q=words.join('');
    const score = item => item.title === q ? 0 : item.title.startsWith(q) ? 1 : item.title.includes(q) ? 2 : 3;
    const results = items.filter(item=>words.every(w=>item.index.includes(w))).sort((a,b)=>score(a)-score(b));
    count.textContent = results.length ? `找到 ${results.length} 项` : '没有匹配项，换个简称或浏览全部功能。';
    for (const {link} of results) out.append(link.cloneNode(true));
    out.scrollTop = 0;
  };
  const dismiss = () => {panel.hidden=true;};
  search.hidden = false;
  input.value = new URLSearchParams(location.search).get('q')?.slice(0,120) || '';
  render();
  input.addEventListener('input',render);
  input.addEventListener('focus',render);
  input.addEventListener('click',render);
  clear.onclick = () => {input.value='';render();input.focus();};
  out.addEventListener('click',e=>{if(e.target.closest('a'))dismiss()});
  search.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){input.focus();dismiss();return;}
    if(panel.hidden)return;
    if(e.key==='Enter' && e.target===input){out.firstElementChild?.click();return;}
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    const current=e.target.closest('a');
    e.preventDefault();
    if(e.key==='ArrowDown')(current?.nextElementSibling||out.firstElementChild)?.focus();
    else (current?.previousElementSibling||input).focus();
  });
  document.addEventListener('pointerdown',e=>{if(!search.contains(e.target))dismiss()});
  // On WebKit a touch can move focus to the containing <main> between
  // mousedown and click. Hiding the results then would swallow the tap.
  document.addEventListener('focusin',e=>{
    if(!search.contains(e.target) && !e.target.contains(search))dismiss();
  });
}

const picker = document.querySelector('[data-chapter-select]');
if (picker) {
  picker.closest('label').hidden=false;
  picker.onchange=()=>{
    if(location.hash==='#'+picker.value)document.getElementById(picker.value).scrollIntoView();
    else location.hash=picker.value;
  };
  const links=[...document.querySelectorAll('.lesson-nav a')];
  const anchors=links.map(a=>document.getElementById(a.hash.slice(1)));
  let queued=false, current=-1;
  const sync=()=>{
    queued=false;
    let index=anchors.findLastIndex(el=>el.getBoundingClientRect().top<=Math.min(190,innerHeight*.35));
    if(index<0)index=0;
    if(current===index)return;
    current=index;
    picker.value=anchors[index].id;
    links.forEach((a,i)=>{
      if(index===i)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  };
  const enqueue=()=>{if(!queued){queued=true;requestAnimationFrame(sync)}};
  for (const event of ['resize','scroll','pageshow']) addEventListener(event,enqueue,{passive:true});
  sync();
}

// /ipa/ 页吸底条智能显隐：观察直装卡内的「立即直装」按钮，它在视口内时吸底条保持隐藏，
// 离开视口后才给吸底条加 .is-on 淡入；无 JS 时吸底条带 hidden 属性不显示，卡内按钮照常可用。
{
  const stickyCta = document.querySelector('.ipa-sticky-cta');
  if (stickyCta) {
    const cardBtn = document.querySelector('[data-page="ipa"] .direct-install .actions .button');
    stickyCta.hidden = false;
    if (cardBtn && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        stickyCta.classList.toggle('is-on', !entry.isIntersecting);
      }, { threshold: 0 }).observe(cardBtn);
    } else {
      stickyCta.classList.add('is-on');
    }
  }
}
