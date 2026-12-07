const scrollTour=matchMedia('(min-width:900px) and (min-height:620px) and (prefers-reduced-motion:no-preference)');

for(const tour of document.querySelectorAll('[data-showroom]')){
 const chapters=[...tour.querySelectorAll('[data-chapter]')];
 const screens=[...tour.querySelectorAll('[data-screen]')];
 const picker=[...tour.querySelectorAll('[data-jump]')];
 const display=tour.querySelector('[data-showroom-index]');
 const caption=tour.querySelector('[data-showroom-caption]');
 const learn=tour.querySelector('[data-showroom-link]');
 const visual=tour.querySelector('[data-visual]');
 const swipe=tour.querySelector('[data-swipe-area]');
 const dialog=tour.querySelector('dialog'), zoom=tour.querySelector('[data-showroom-zoom]');
 if(!chapters.length||chapters.length!==screens.length||chapters.length!==picker.length)continue;
 let current=-1,frame=0,inView=false,lockedUntil=0,pointer=null;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const setScene=n=>{
   const idx=(n+chapters.length)%chapters.length;
   if(idx===current)return;
   current=idx;
   tour.dataset.scene=String(idx);
   display.textContent=(idx+1)+' / '+chapters.length;
   caption.textContent=chapters[idx].dataset.chapterLabel;
   learn.href=chapters[idx].querySelector('.text-link').getAttribute('href');
   for(let i=0;i<chapters.length;i++){
      screens[i].hidden=i!==idx;
      chapters[i].toggleAttribute('data-active',i===idx);
      if(i===idx)picker[i].setAttribute('aria-current','step');else picker[i].removeAttribute('aria-current');
   }
 };
 const follow=()=>{
   frame=0;
   if(!inView||!scrollTour.matches||performance.now()<lockedUntil)return;
   const line=innerHeight*.49;
   let at=0,phase=0;
   for(let i=0;i<chapters.length;i++){
      const b=chapters[i].getBoundingClientRect();
      if(b.top<=line||i===0){
        at=i;phase=Math.max(0,Math.min(1,(line-b.top)/b.height));
      }else break;
   }
   setScene(at);
   visual.style.setProperty('--model-y',((phase-.5)*9).toFixed(2)+'deg');
   visual.style.setProperty('--model-shift',((.5-phase)*9).toFixed(2)+'px');
   visual.style.setProperty('--model-scale',(1+.022*Math.sin(phase*Math.PI)).toFixed(3));
 };
 const queue=()=>{if(inView&&scrollTour.matches&&!frame)frame=requestAnimationFrame(follow);};
 const observe=new IntersectionObserver(entries=>{
    inView=entries[0].isIntersecting;
    if(inView)queue();
 });
 observe.observe(tour);
 function go(n,move=false){
   const idx=(n+chapters.length)%chapters.length;
   if(scrollTour.matches)lockedUntil=performance.now()+550;
   setScene(idx);
   if(move&&scrollTour.matches){
     chapters[idx].scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
   }
 }
 const hashScene=()=>{
   const idx=chapters.findIndex(chapter=>location.hash==='#'+chapter.id);
   if(idx>=0)go(idx);
 };
 tour.dataset.enhanced='';
 setScene(0);hashScene();
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',queue,{passive:true});
 addEventListener('hashchange',hashScene);
 scrollTour.addEventListener('change',()=>{
    if(!scrollTour.matches){
       for(const k of ['--model-y','--model-shift','--model-scale'])visual.style.removeProperty(k);
    }else queue();
 });
 for(const [idx,link] of picker.entries())link.addEventListener('click',()=>go(idx));
 tour.querySelector('[data-showroom-prev]').addEventListener('click',()=>go(current-1,true));
 tour.querySelector('[data-showroom-next]').addEventListener('click',()=>go(current+1,true));
 tour.querySelector('.showroom-nav').addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();go(current+(event.key==='ArrowRight'?1:-1),true);
 });
 swipe.addEventListener('pointerdown',event=>{
    pointer=event.pointerType==='touch'?{id:event.pointerId,x:event.clientX,y:event.clientY}:null;
 },{passive:true});
 swipe.addEventListener('pointercancel',()=>{pointer=null;},{passive:true});
 swipe.addEventListener('pointerup',event=>{
    if(!pointer||event.pointerId!==pointer.id)return;
    const x=event.clientX-pointer.x,y=event.clientY-pointer.y;
    pointer=null;
    if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.45)go(current+(x<0?1:-1),true);
 },{passive:true});
 if(typeof dialog.showModal!=='function')zoom.hidden=true;
 else {
    zoom.addEventListener('click',()=>{
       dialog.querySelector('[data-showroom-dialog-body]').replaceChildren(screens[current].firstElementChild.cloneNode(true));
       dialog.showModal();
    });
    dialog.querySelector('[data-showroom-close]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{dialog.querySelector('[data-showroom-dialog-body]').replaceChildren();zoom.focus({preventScroll:true});});
 }
}
