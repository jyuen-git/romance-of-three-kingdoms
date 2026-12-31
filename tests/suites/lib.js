// Shared helpers. For a new feature, copy suites/f6b.js or another script that uses this file.
process.env.KEEP_PROMPT='1'; // these scripts answer the End Turn reminder themselves
const {chromium,devices}=require('playwright'),fs=require('fs');
const U=process.argv[2]||'https://jyuen-git.github.io/romance-of-three-kingdoms/',REPO=process.env.REPO;
const D={viewport:{width:1366,height:768}},P=devices['iPhone 13'],T={viewport:{width:1180,height:820},hasTouch:true};
const data=f=>JSON.parse(fs.readFileSync(REPO+'/data/'+f));
const OFF='#develop-officer:visible,#develop-officer-quick:visible,#develop-officer-rail:visible';
const three=s=>`${s}:visible,${s}-quick:visible,${s}-rail:visible`;
async function suite(make){
 const b=await chromium.launch({proxy:U.includes('localhost')?undefined:{server:process.env.HTTPS_PROXY}}),res=[],errs=[];
 fs.mkdirSync('shots',{recursive:true});
 const run=async(id,o,f)=>{
  if(process.env.ONLY&&!process.env.ONLY.split('|').includes(id))return;
  const c=await b.newContext(o),p=await c.newPage(),ck=[],phone=!!o.isMobile;p.setDefaultTimeout(8000);
  p.on('pageerror',e=>errs.push(id+': '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(id+': '+m.text()));
  const hit=s=>phone?p.tap(s):p.click(s),ev=(f,a)=>p.evaluate(f,a);
  const warns=[];p.on('console',m=>m.type()==='warning'&&warns.push(m.text()));
  const k={p,phone,hit,ev,warns,
   ok:(name,pass,got)=>ck.push([pass?'ok':'BAD',name,pass?'':JSON.stringify(got)]),
   eq:(name,got,want)=>k.ok(`${name} ${JSON.stringify(got)}`,JSON.stringify(got)===JSON.stringify(want),{got,want}),
   open:async()=>{await p.goto(U);await p.locator('#new-game').waitFor()},
   zh:()=>hit('[data-lang="zh-Hant"] >> visible=true'),
   start:async zh=>{await k.open();if(zh)await k.zh();await hit('#new-game')},      // title screen, language, New Game
   reload:async()=>{await p.reload();await p.locator('#new-game').waitFor()},cont:()=>hit('#continue'),
   shut:async()=>{if(await p.locator('#sheet-close').isVisible())await hit('#sheet-close')},
   tab:async t=>{await k.shut();const n=`#game-nav [data-sheet="${t}"]`;await hit(await p.locator(n).isVisible()?n:'#tab-'+t)}, // domestic military personnel diplomacy
   officer:async re=>{const l=p.locator(OFF),o=await l.locator('option').evaluateAll(a=>a.map(e=>[e.value,e.textContent])),x=o.find(e=>re.test(e[1]));if(!x)throw Error('no officer '+re);await l.selectOption(x[0])},
   agri:()=>hit(three('#develop-agri')),commerce:()=>hit(three('#develop-commerce')),
   press:async()=>{await k.shut();if(!await p.locator(three('#end-turn')).first().isVisible())await k.tab('domestic');await hit(three('#end-turn'))}, // End Turn button only
   prompt:()=>ev(()=>{const d=document.querySelector('#unused-actions-dialog');return d.open?[...d.querySelectorAll('li')].map(e=>e.textContent):null}), // lines of the F17 prompt, null when closed
   end:async()=>{await k.press();if(await k.prompt())await hit('#unused-actions-end')}, // End Turn, also in the prompt
   recruit:async(n,type,re)=>{await k.tab('military');if(re){const x=(await p.locator('#recruit-officer option').evaluateAll(a=>a.map(e=>[e.value,e.textContent]))).find(e=>re.test(e[1]));if(!x)throw Error('no recruiter '+re);await p.locator('#recruit-officer').selectOption(x[0])}if(type)await p.locator('#recruit-type').selectOption(type);await p.locator('#recruit-amount').selectOption(String(n));await hit('#recruit-btn')},
   units:id=>ev(id=>{const u=getCity(id).units;return[u.spearmen,u.cavalry,u.archers]},id),
   details:async id=>{if(id&&await ev(()=>ui.selectedCityId)!==id){try{await k.city(id)}catch(e){await k.shut();await ev(id=>selectCity(id),id)}}if(!await p.locator('#city-details').isVisible())await hit('#city-details-open');return k.text('#city-details')}, // opens the city panel
   title:async()=>{await hit('#menu-open-nav:visible,#menu-open:visible');await hit('#menu-title')},
   city:async id=>{await k.shut();const q=await ev(id=>{for(const el of document.querySelectorAll('#map [data-city],#map [data-select],#map [data-id]')){if((el.dataset.city||el.dataset.select||el.dataset.id)!==id)continue;const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(el.contains(document.elementFromPoint(x,y)))return{x,y}}},id);if(!q)throw Error('city marker not reachable: '+id);phone?await p.touchscreen.tap(q.x,q.y):await p.mouse.click(q.x,q.y);if(await ev(()=>ui.selectedCityId)!==id)throw Error('could not select '+id)},
   get:id=>ev(id=>{const c=getCity(id);return{owner:c.owner,troops:c.troops,agri:c.agriculture,comm:c.commerce,pop:c.population}},id), // one city
   game:()=>ev(()=>({y:gameState.year,m:gameState.month,turn:gameState.turn,gold:gameState.gold,food:gameState.food})),
   log:()=>ev(()=>[...document.querySelectorAll('#log .log-entry')].map(e=>e.textContent)),
   text:s=>p.locator(s).innerText().then(t=>t.replace(/\s+/g,' ')),
   save:f=>ev(s=>{const d=JSON.parse(localStorage.getItem('rotk.save'));(0,eval)('('+s+')')(d);localStorage.setItem('rotk.save',JSON.stringify(d))},f.toString()), // change the saved game
   edit:async(file,f)=>{const u='**/'+file+'*';let body=f;if(typeof f==='function'){const d=data(file);f(d);body=JSON.stringify(d)}await p.unroute(u).catch(()=>{});await p.route(u,r=>r.fulfill({contentType:'application/json',body}))}, // serve a changed data file, then reload
   fits:async()=>k.ok('no sideways scroll',await ev(()=>document.documentElement.scrollWidth<=innerWidth)),
   shot:n=>p.screenshot({path:`shots/${n}.png`})};
  try{await f(k)}catch(e){ck.push(['BAD','threw',e.message.split('\n')[0]])}
  if(!ck.length)ck.push(['BAD','nothing was checked','']);
  const pass=ck.every(x=>x[0]==='ok');if(!pass)await k.shot(id.replace(/\W+/g,'-')).catch(()=>{});
  res.push([id,pass?'PASS':'FAIL',ck.map(x=>x.join(' ').trim()).join('; ')]);await c.close()};
 await Promise.all(make(run));
 res.sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true})).forEach(r=>console.log(r.join(' | ')));console.log('errors',JSON.stringify(errs));await b.close()}
module.exports={suite,D,P,T,data};
