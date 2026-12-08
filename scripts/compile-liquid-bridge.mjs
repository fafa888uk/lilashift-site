import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const source = new URL('../assets/index-C6eJ102Q.js',import.meta.url);
const code=(await readFile(source,'utf8')).replace(/\r\n/g,'\n');
const bytes=code.trimEnd();
const q=String.fromCharCode(96);
const marker='(0,y.createRoot)(document.getElementById('+q+'root'+q+')).render';
const index=bytes.lastIndexOf(marker);
if(index<0||!bytes.includes('getContext('+q+'webgl2'))throw Error('Unexpected original bundle');
const bridge=[
 '// V4 adapter for the existing React 19 / bilalgursen Liquid Glass bundle.',
 '// Source SHA-256 (normalized LF): '+createHash('sha256').update(code).digest('hex'),
 '// MIT notice: LICENSE-LiquidGlass.txt. The original renderer is unchanged.',
 'export function enhance(host){',
 '  const link=host?.querySelector("a");',
 '  if(!link||host.dataset.enhanced||!link.href.startsWith(location.origin+"/")||host.contains(document.activeElement))return false;',
 '  if(typeof WebGL2RenderingContext==="undefined")return false;',
 '  host.dataset.enhanced="true";',
 '  const label=link.textContent.trim(), href=link.getAttribute("href");',
 '  const root=(0,y.createRoot)(host);',
 '  root.render((0,K.jsx)(ul,{asChild:true,material:"tinted",size:"lg",pull:false,children:(0,K.jsx)("a",{href,className:"button primary v3-glass",children:label})}));',
  '  return ()=>{',
 '    const hasFocus=host.contains(document.activeElement);',
 '    root.unmount();',
 '    host.replaceChildren(link);',
 '    delete host.dataset.enhanced;',
 '    if(hasFocus)link.focus({preventScroll:true});',
 '  };',
 '}',
 ''
].join('\n');
await writeFile(new URL('../assets/vendor/liquid-bridge.js',import.meta.url),bytes.slice(0,index)+';\n'+bridge);
console.log('Prepared existing Liquid Glass engine and primary-action adapter.');
