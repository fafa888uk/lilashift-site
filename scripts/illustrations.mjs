const series=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i)).join('\n');
const svg=(box,content)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="none" fill="none">\n${content}\n</svg>\n`;
export function illustrations(){
 const wave=svg('0 0 1100 640',`<defs>
 <linearGradient id="ink" x1="0" y1=".5" x2="1" y2=".35"><stop stop-color="#155EEF" stop-opacity="0"/>
 <stop offset=".25" stop-color="#155EEF" stop-opacity=".42"/><stop offset=".56" stop-color="#3A78FF" stop-opacity=".92"/>
 <stop offset=".85" stop-color="#155EEF" stop-opacity=".86"/><stop offset="1" stop-color="#88AFFF" stop-opacity=".75"/></linearGradient>
 </defs><g stroke="url(#ink)" stroke-width="1">
 ${series(48,(t)=>`<path d="M0 ${445+Math.round(170*t)} C250 ${670-Math.round(260*t)} 310 ${125+Math.round(505*t)} 645 ${290+Math.round(140*t)} S1060 ${-100+Math.round(320*t)} 1160 ${25+Math.round(380*t)}"/>`)}
 </g>`);
 const halo=svg('0 0 720 640',`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="#54e6ff"/><stop offset=".5" stop-color="#2155ff"/><stop offset="1" stop-color="#be99ff"/></linearGradient></defs>
 <g stroke="url(#g)" stroke-width="1" opacity=".64">
 ${series(80,(_,i)=>`<ellipse cx="360" cy="328" rx="${294-i}" ry="${130+i}" transform="rotate(${i*2-55} 360 328)"/>`)}
 </g>`);
 const signal=svg('0 0 640 640',`<g stroke="#155EEF" stroke-opacity=".25" transform="rotate(-24 320 320)">
 ${series(9,(_,i)=>`<circle cx="320" cy="320" r="${100+i*26}" ${i%2?'stroke-dasharray="2 5"':''}/>`)}
 </g><g fill="#155EEF"><circle cx="211" cy="43" r="5"/><circle cx="539" cy="448" r="6"/><circle cx="97" cy="334" r="4"/></g>`);
 return {wave,halo,signal};
}
