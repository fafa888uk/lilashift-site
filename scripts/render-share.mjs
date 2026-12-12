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
    .top,.hero-actions,.watch,.lead,main>:not(.hero),footer{display:none}
    .hero-grid{height:630px;min-height:0;grid-template-columns:50% 50%}
    .hero-copy .brand{font-size:28px;margin-bottom:42px;gap:14px}
    .hero-copy .brand img{width:52px;height:52px}
    .brand small{font-size:26px}
    .hero h1{font-size:82px}
    .hero-copy{display:flex;flex-direction:column}
    .hero .kicker{font-size:22px;order:3;margin:35px 0 0}
    .hero-media{justify-content:center}
    .pair{width:98%}
  `});
  await page.evaluate(async()=>{
    document.querySelector('.hero-copy').prepend(document.querySelector('.brand'));
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('.hero img')].map(i=>i.decode()));
  });
  await page.screenshot({path:fileURLToPath(new URL('../assets/lila-share.jpg',import.meta.url)),quality:94});
}finally{
  await browser.close();await server.close();
}
