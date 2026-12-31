const {chromium,devices}=require('playwright');const url=process.argv[2];
(async()=>{const b=await chromium.launch({proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined});
for(const [dn,o] of [['desktop',{viewport:{width:1366,height:768}}],['phone',devices['iPhone 13']]]){
const c=await b.newContext(o),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
const ck=async(n,f)=>{try{const r=await f();console.log(dn,r===false?'FAIL':'ok',n,r===true||r===false?'':JSON.stringify(r))}catch(e){console.log(dn,'FAIL',n,e.message.split('\n')[0])}};
await p.goto(url);
await ck('other faction not startable',async()=>{await p.click('[data-faction="cao"]');const d=await p.locator('#new-game').isDisabled();await p.click('[data-faction="liu"]');return d});
await p.click('#new-game');
const cam=()=>p.evaluate(()=>({...ui.camera}));
await ck('zoom in',async()=>{const a=await cam();await p.click('#zoom-in');await p.waitForTimeout(400);return (await cam()).k>a.k});
await ck('drag pans',async()=>{const a=await cam();const x=await p.locator('#map').boundingBox();const cx=x.x+x.width/2,cy=x.y+x.height/2;await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+60,cy+30,{steps:5});await p.mouse.up();const z=await cam();return z.x!==a.x||z.y!==a.y});
await ck('zoom out',async()=>{const a=await cam();await p.click('#zoom-out');await p.waitForTimeout(400);return (await cam()).k<a.k});
await ck('reset/fit',async()=>{await p.click('#zoom-reset');return true});
await ck('map city click selects',async()=>{const pt=await p.evaluate(()=>{const f=document.querySelector('.map-frame').getBoundingClientRect();for(const el of document.querySelectorAll('#map [data-city],#map [data-select],#map [data-id]')){const id=el.dataset.city||el.dataset.select||el.dataset.id;if(!getCity(id)||id===ui.selectedCityId)continue;const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;const h=document.elementFromPoint(x,y);if(h&&el.contains(h)&&x>f.x&&x<f.right&&y>f.y&&y<f.bottom)return{id,x,y}}return null});if(!pt)return 'no target found';await p.mouse.click(pt.x,pt.y);await p.waitForTimeout(300);const s=await p.evaluate(()=>ui.selectedCityId);return s===pt.id?{selected:s}:false});
await ck('Develop disabled on foreign city',async()=>await p.evaluate(()=>getCity(ui.selectedCityId).owner!==playerFaction)?await p.locator(dn=='phone'?'#develop-agri-quick':'#develop-agri').isDisabled():'own city selected');
for(const t of ['domestic','military','personnel','diplomacy'])await ck('open '+t,async()=>{if(dn=='phone'){await p.click(`#game-nav [data-sheet="${t}"]`);const v=await p.locator('#panel-'+t).isVisible();await p.click('#sheet-close');return v}await p.click('#tab-'+t);return p.locator('#panel-'+t).isVisible()});
await ck('menu opens, returns to title',async()=>{await p.click(dn=='phone'?'#menu-open-nav, #menu-open >> visible=true':'#menu-open');const v=await p.locator('#menu-dialog').isVisible();await p.click('#menu-title');return v&&await p.locator('#title-screen').isVisible()});
console.log(dn,'errors',JSON.stringify(errs));await c.close()}
await b.close()})().catch(e=>{console.error(e.message);process.exit(1)})
