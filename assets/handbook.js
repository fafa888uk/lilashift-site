// Optional reading aids. No device data, account or subscription information is requested.
for (const panel of document.querySelectorAll('[data-practice]')) {
  const bar=panel.querySelector('.reader-meter');
  const rows=[...panel.querySelectorAll('.step-list li')];
  const key='lilashift:read:58000054:'+panel.dataset.practice;
  let marks=[];
  try {const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))marks=saved;} catch {}
  const boxes=rows.map((row,i)=>{
    const label=document.createElement('label');
    const text=document.createElement('span');
    const box=document.createElement('input');
    box.type='checkbox';
    box.checked=marks[i]===true;
    text.append(...row.childNodes);
    label.append(text,box);
    row.append(label);
    return box;
  });
  const paint=save=>{
    const values=boxes.map(b=>b.checked);
    const n=values.filter(Boolean).length;
    bar.querySelector('[role=status]').textContent=`已读 ${n} / ${boxes.length}${n?'':' · 可勾选'}`;
    bar.querySelector('progress').value=n;
    bar.querySelector('button').disabled=n===0;
    if(save)try {if(n)localStorage.setItem(key,JSON.stringify(values));else localStorage.removeItem(key);} catch {}
  };
  panel.addEventListener('change',()=>paint(true));
  bar.querySelector('button').onclick=()=>{boxes.forEach(b=>b.checked=false);paint(true)};
  paint(false);bar.hidden=false;
}
