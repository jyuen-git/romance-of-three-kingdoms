const {chromium,devices}=require('playwright');const U=process.argv[2];
const D={viewport:{width:1366,height:768}},P=devices['iPhone 13'];
const PK='#develop-officer:visible,#develop-officer-quick:visible,#develop-officer-rail:visible';const pickO=async(p,re)=>{const l=p.locator(PK);const o=await l.locator('option').evaluateAll(a=>a.map(e=>[e.value,e.textContent]));const x=o.find(e=>re.test(e[1]));if(!x)throw Error('no officer '+re+' in '+o.map(e=>e[1]));await l.selectOption(x[0])};const LB=/Liu Bei|劉備/;
(async()=>{const b=await chromium.launch({proxy:!U.includes('localhost')?{server:process.env.HTTPS_PROXY}:undefined});
const res=[];const errs=[];
async function run(id,o,zh,f){if(process.env.ONLY&&!process.env.ONLY.split('|').some(x=>id===x))return;const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(id+': '+e.message));p.on('console',m=>m.type()=='error'&&errs.push(id+': '+m.text()));
 const phone=!!o.isMobile,checks=[];const ok=(n,v,got)=>checks.push([v?'ok':'BAD',n,v?'':JSON.stringify(got)]);
 const hit=s=>phone?p.tap(s):p.click(s);
 const k={p,ok,hit,phone,
  start:async()=>{await p.goto(U);await p.locator('#new-game').waitFor();if(zh)await hit('[data-lang="zh-Hant"] >> visible=true')},
  dev:async n=>{for(let i=0;i<n;i++){await pickO(p,LB);await hit(phone?'#develop-agri-quick':'#develop-agri');await hit(phone?'#end-turn-quick':'#end-turn')}},
  title:async()=>{await hit('#menu-open-nav:visible, #menu-open:visible');await hit('#menu-title')},
  st:()=>p.evaluate(()=>{const c=getCity('xinye');return{y:gameState.year,s:gameState.month,t:gameState.turn,g:gameState.gold,a:c.agriculture,pop:c.population,log:[...document.querySelectorAll('#log .log-entry')].map(e=>e.textContent),screen:ui.screen,ver:document.querySelector('meta[name=app-version]').content}}),
  shown:()=>p.evaluate(()=>({status:document.querySelector('#status').innerText,xin:document.querySelector('#city-details').textContent.replace(/\s+/g,' ')})),
  foc:()=>p.evaluate(()=>{const e=document.activeElement;return{tag:e.tagName,sheet:e.dataset.sheet||null,text:e.textContent.trim().slice(0,30),open:ui.sheet}})};
 try{await f(k)}catch(e){checks.push(['BAD','threw',e.message.split('\n')[0]])}
 const pass=checks.every(x=>x[0]=='ok');if(!pass)await p.screenshot({path:'shots/'+id+'.png'});
 res.push([id,pass?'PASS':'FAIL',checks.map(x=>x.join(' ').trim()).join('; ')]);await c.close()}
const TG=s=>s.y==201&&s.s==10&&s.t==4&&s.g==1470&&s.a==49&&s.pop==25376;
const FRESH=s=>s.y==201&&s.s==7&&s.t==1&&s.g==1500&&s.a==40&&s.pop==25000;
const dlg=p=>p.locator('#new-game-dialog').isVisible();
const b1={
 T2:async k=>{await k.start();await k.hit('#new-game');await k.dev(3);const a=await k.st(),sa=await k.shown();k.ok('test game values',TG(a),a);await k.title();k.ok('continue enabled',await k.p.locator('#continue').isEnabled());k.ok('note hidden',!await k.p.locator('.title-save-note').isVisible());await k.hit('#continue');const z=await k.st(),sz=await k.shown();k.ok('same state+chronicle order',JSON.stringify(a)==JSON.stringify(z),{a,z});k.ok('same on-screen values',JSON.stringify(sa)==JSON.stringify(sz),{sa,sz});k.ok('8 log lines',z.log.length==8,z.log)},
 T3:async k=>{await k.start();await k.hit('#new-game');await k.dev(3);const a=await k.st();await k.title();await k.hit('#new-game');k.ok('dialog shown',await dlg(k.p));const tx=await k.p.locator('#new-game-dialog').innerText();k.ok('dialog language '+tx.replace(/\n+/g,' / '),k.phone?/要開始新遊戲嗎/.test(tx)&&/取消/.test(tx)&&!/[A-Za-z]/.test(tx):/Your current progress will be lost/.test(tx),tx);if(k.phone)await k.p.screenshot({path:'shots/b1-dialog-zh.png'});await k.hit('#new-game-cancel');k.ok('closed on title',!await dlg(k.p)&&(await k.st()).screen=='title');await k.hit('#continue');const z=await k.st();k.ok('unchanged',TG(z)&&JSON.stringify(z)==JSON.stringify(a),z)},
 T4:async k=>{await k.start();await k.hit('#new-game');await k.dev(3);await k.title();await k.hit('#new-game');await k.hit('#new-game-confirm');const z=await k.st();k.ok('fresh game',FRESH(z)&&z.screen=='game',z);k.ok('chronicle reset',z.log.length==2,z.log)}};
const cost=(t,zh)=>zh?t.includes('花費 100 金'):t.includes('Cost 100 gold');const need=(t,zh)=>zh?t.includes('金不足')&&t.includes('100'):/Not enough gold/.test(t)&&t.includes('100');
const btn=k=>k.phone?'#develop-agri-quick':'#develop-agri',note=k=>k.phone?'#develop-quick-note':'#develop-agri-note';
const b2seq=async(k,zh)=>{const p=k.p;await k.start();await k.hit('#new-game');await k.dev(14);let s=await k.st(),t=await p.locator(note(k)).textContent();k.ok('T1 gold 100, enabled, cost text',s.g==100&&await p.locator(btn(k)).isEnabled()&&cost(t,zh),{s,t})};
const b2none=async(k,zh)=>{await b2seq(k,zh);await k.dev(1);const s=await k.st(),t=await k.p.locator(note(k)).textContent();k.ok('T2 summer 205 t16 gold 0 disabled, "'+t+'"',s.y==205&&s.s=='summer'&&s.t==16&&s.g==0&&await k.p.locator(btn(k)).isDisabled()&&need(t,zh),{s,t})};
const b2click=async k=>{const a=await k.st();const x=await k.p.locator(btn(k)).boundingBox();for(let i=0;i<3;i++)k.phone?await k.p.touchscreen.tap(x.x+x.width/2,x.y+x.height/2):await k.p.mouse.click(x.x+x.width/2,x.y+x.height/2);const z=await k.st();k.ok('T3 no change after 3 tries',JSON.stringify(a)==JSON.stringify(z),z)};
const open=(k,s)=>k.hit(`#game-nav [data-sheet="${s}"]`);
const g1=async()=>{
 await run('B1-T1',D,0,async k=>{await k.start();k.ok('continue disabled',await k.p.locator('#continue').isDisabled());k.ok('old save note gone',!/until saves exist/i.test(await k.p.locator('#title-screen').innerText()));await k.hit('#new-game');k.ok('starts at once',!await dlg(k.p)&&FRESH(await k.st())&&(await k.st()).screen=='game');console.log('version',(await k.st()).ver)});
 for(const t of ['T2','T3','T4'])await run('B1-'+t,D,0,b1[t]);
 for(const t of ['T2','T3','T4'])await run('B1-T5/'+t,P,1,b1[t]);
 await run('extra Esc cancels dialog, language switch on title',D,0,async k=>{await k.start();await k.hit('#new-game');await k.dev(3);await k.title();await k.hit('#new-game');await k.p.keyboard.press('Escape');k.ok('closed',!await dlg(k.p));await k.hit('[data-lang="zh-Hant"] >> visible=true');await k.hit('#continue');const z=await k.st();k.ok('state kept, zh log',TG(z)&&/[一-龥]/.test(z.log[0])&&!/[A-Za-z]/.test(z.log[0]),z)});
 await run('extra pick other faction then Continue',D,0,async k=>{await k.start();await k.hit('#new-game');await k.dev(3);await k.title();await k.hit('[data-faction="cao"]');k.ok('continue still enabled',await k.p.locator('#continue').isEnabled());await k.hit('#continue');const z=await k.st();k.ok('still Liu Bei game',TG(z)&&await k.p.evaluate(()=>playerFaction)=='liu',z)})};
const g2=async()=>{
 await run('B2-T1',D,0,k=>b2seq(k,0));await run('B2-T2',D,0,k=>b2none(k,0));
 await run('B2-T3',D,0,async k=>{await b2none(k,0);await b2click(k)});
 await run('B2-T4',D,0,async k=>{await k.start();await k.hit('#new-game');await k.p.evaluate(()=>{gameState.gold=99;render()});let t=await k.p.locator('#develop-agri-note').textContent();k.ok('99 disabled',await k.p.locator('#develop-agri').isDisabled()&&need(t,0),t);await k.p.evaluate(()=>{gameState.gold=100;render()});t=await k.p.locator('#develop-agri-note').textContent();k.ok('100 enabled',await k.p.locator('#develop-agri').isEnabled()&&cost(t,0),t)})};
const g3=async()=>{
 await run('B2-T5',D,0,async k=>{await b2none(k,0);const pt=await k.p.evaluate(()=>{for(const el of document.querySelectorAll('#map [data-city],#map [data-select],#map [data-id]')){if((el.dataset.city||el.dataset.select||el.dataset.id)!=='xuchang')continue;const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(el.contains(document.elementFromPoint(x,y)))return{x,y}}});await k.p.mouse.click(pt.x,pt.y);const t=await k.p.locator('#develop-agri-note').textContent();k.ok('Xuchang view only "'+t+'"',await k.p.evaluate(()=>ui.selectedCityId)=='xuchang'&&await k.p.locator('#develop-agri').isDisabled()&&/View only/.test(t),t)});
 await run('B2-T6',D,0,async k=>{await b2none(k,0);await k.title();await k.hit('#new-game');if(await dlg(k.p))await k.hit('#new-game-confirm');const s=await k.st();k.ok('gold 1500 enabled',s.g==1500&&await k.p.locator('#develop-agri').isEnabled(),s)});
 await run('B2-T7',P,1,async k=>{await b2none(k,1);await b2click(k);await open(k,'domestic');const t=await k.p.locator('#develop-agri-note').textContent();k.ok('panel Develop disabled "'+t+'"',await k.p.locator('#develop-agri').isVisible()&&await k.p.locator('#develop-agri').isDisabled()&&await k.p.locator('#develop-agri-quick').isDisabled()&&need(t,1),t);await k.p.screenshot({path:'shots/b2-panel-zh.png'})})};
const g4=async()=>{const foc=(k,s,tx)=>async n=>{const f=await k.foc();k.ok(n+' focus on '+f.text,f.open==null&&f.tag=='BUTTON'&&f.sheet==s&&(!tx||f.text.includes(tx)),f)};
 const card='#panel-personnel .officer >> nth=0';
 await run('B4-T1',P,0,async k=>{await k.start();await k.hit('#new-game');await open(k,'personnel');await k.hit('#sheet-close');await foc(k,'personnel','Personnel')('closed')});
 await run('B4-T2',P,0,async k=>{await k.start();await k.hit('#new-game');await open(k,'personnel');await k.hit(card);await k.hit('#sheet-close');await foc(k,'personnel','Personnel')('closed')});
 await run('B4-T3',P,0,async k=>{await k.start();await k.hit('#new-game');await open(k,'personnel');await k.hit(card);await k.p.keyboard.press('Escape');await foc(k,'personnel','Personnel')('Esc')});
 await run('B4-T4',P,0,async k=>{await k.start();await k.hit('#new-game');await open(k,'diplomacy');await k.hit('#panel-diplomacy');await k.hit('#sheet-close');await foc(k,'diplomacy','Diplomacy')('closed')});
 await run('B4-T5',P,0,async k=>{await k.start();await k.hit('#new-game');await open(k,'domestic');await k.hit('#develop-agri');const s=await k.st();k.ok('developed once, panel closed',s.t==1&&s.g==1400&&s.a==44&&(await k.foc()).open==null,s)});
 await run('B4-T6',P,1,async k=>{await k.start();await k.hit('#new-game');await open(k,'personnel');await k.hit(card);await k.hit('#sheet-close');await foc(k,'personnel','人事')('closed')})};
await Promise.all([g1(),g4()]);res.sort((a,b)=>a[0]<b[0]?-1:1).forEach(r=>console.log(r.join(' | ')));console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.error(e);process.exit(1)})
