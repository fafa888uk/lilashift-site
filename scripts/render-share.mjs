// Regenerate the social preview after changing the homepage masthead or photography.
import { serve } from './serve-local.mjs';
import { pathToFileURL,fileURLToPath } from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright-core');
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE,args:['--disable-gpu']});
const server=await serve();
try{
  const page=await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});
  await page.goto(server.url);
  await page.addStyleTag({content:`
    .top,.hero-actions,.native-tabs,.source,main>:not(.hero),footer{display:none!important}
    .hero{padding:0;margin:0}
    .hero-grid{height:630px;padding-block:0}
    .hero:before{mask-image:none}
    .hero-copy{padding-left:36px}
    .product strong{font-size:28px}
    .hero h1{font-size:64px}
    .gallery{width:252px}
    .phone-frame i:after{right:-254px}
    .hero-media{justify-content:center}
  `});
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('.hero img')].filter(i=>i.getClientRects().length).map(i=>i.decode()));
  });
  await page.screenshot({path:fileURLToPath(new URL('../assets/lila-share.jpg',import.meta.url)),quality:94});
}finally{
  await browser.close();await server.close();
}
