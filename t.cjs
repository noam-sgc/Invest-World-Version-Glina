const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1500);
await p.evaluate(()=>{const g=window.__iw.useGame.getState();g.newWorld&&g.newWorld();g.setTutorialDone&&g.setTutorialDone(true);window.__iw.useUI.getState().go('world');});
await p.waitForTimeout(3000);
await p.getByText('Agora não, quero ver a cidade').click().catch(()=>console.log('no pretest'));
await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='Correr')?.click());
await p.evaluate(()=>window.__iw.useUI.getState().requestWalk({place:'escape1'}));
let got='';
for(let k=0;k<30;k++){await p.waitForTimeout(4000);got=await p.evaluate(()=>document.querySelector('.enter-card .enter-title')?.textContent||'');if(got.includes('Toca'))break}
console.log('got:',got);
await p.screenshot({path:'/tmp/street_escape1.png'});
await p.keyboard.press('j');await p.waitForTimeout(250);
await p.screenshot({path:'/tmp/street_jump.png'});
console.log(errs.slice(0,3));
await b.close()})()
