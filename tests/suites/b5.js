const {chromium,devices}=require('playwright');const U=process.argv[2];
const D={viewport:{width:1366,height:768}},P=devices['iPhone 13'];
const PK='#develop-officer:visible,#develop-officer-quick:visible,#develop-officer-rail:visible';const pickO=async(p,re)=>{const l=p.locator(PK);const o=await l.locator('option').evaluateAll(a=>a.map(e=>[e.value,e.textContent]));const x=o.find(e=>re.test(e[1]));if(!x)throw Error('no officer '+re+' in '+o.map(e=>e[1]));await l.selectOption(x[0])};const LB=/Liu Bei|劉備/;
(async()=>{const b=await chromium.launch({proxy:U.includes('localhost')?undefined:{server:process.env.HTTPS_PROXY}});const res=[],errs=[];
async function run(id,o,f){if(process.env.ONLY&&!process.env.ONLY.split('|').some(x=>id===x))return;const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(id+': '+e.message));p.on('console',m=>m.type()=='error'&&errs.push(id+': '+m.text()));
const phone=!!o.isMobile,ck=[];const hit=s=>phone?p.tap(s):p.click(s);const CV='#develop-commerce:visible,#develop-commerce-quick:visible,#develop-commerce-rail:visible';const DV='#develop-agri:visible,#develop-agri-quick:visible,#develop-agri-rail:visible',ET='#end-turn:visible,#end-turn-quick:visible,#end-turn-rail:visible';
const k={p,hit,phone,ok:(n,v,g)=>ck.push([v?'ok':'BAD',n,v?'':JSON.stringify(g)]),
open:async()=>{await p.goto(U);await p.locator('#new-game').waitFor()},reload:async()=>{await p.reload();await p.locator('#new-game').waitFor()},
pick:re=>pickO(p,re),opts:()=>p.locator(PK).locator('option').allTextContents(),sel:()=>p.locator(PK).evaluate(e=>e.selectedOptions[0].textContent),marks:()=>p.evaluate(()=>[...document.querySelectorAll('#officers [data-acted]')].map(e=>e.innerText.replace(/\s+/g,' '))),dev:()=>hit(DV),com:()=>hit(CV),cbtn:()=>p.locator(CV),anote:()=>p.locator('#develop-agri-note:visible,#develop-quick-note:visible,#develop-rail-note:visible').innerText(),cnote:()=>p.locator('#develop-commerce-note:visible,#develop-quick-note:visible,#develop-rail-note:visible').innerText(),end:()=>hit(ET),btn:()=>p.locator(DV),dlg:()=>p.locator('#new-game-dialog').isVisible(),cont:()=>hit('#continue'),
menu:()=>hit('#menu-open-nav:visible,#menu-open:visible'),title:async()=>{await k.menu();await hit('#menu-title')},
st:()=>p.evaluate(()=>{const c=getCity('xinye');return{y:gameState.year,m:gameState.month,t:gameState.turn,g:gameState.gold,a:c.agriculture,c:c.commerce,f:gameState.food,food:document.querySelector('#status-food').innerText.replace(/,/g,''),pop:c.population,tr:c.troops,scr:ui.screen,bar:document.querySelector('#status').innerText.replace(/\s+/g,' '),log:[...document.querySelectorAll('#log .log-entry')].map(e=>e.textContent)}}),
is:async(n,e)=>{const s=await k.st();k.ok(n+' '+JSON.stringify(e),Object.keys(e).every(q=>s[q]===e[q])&&s.bar.replace(/,/g,'').includes(String(s.g)),s);return s},
mk2:async()=>{await k.open();await hit('#new-game');await k.com();await k.is('develop commerce',T1,true,true);await k.end();return k.is('end turn',T2,false,false)},
mil:async()=>{phone?await hit('#game-nav [data-sheet="military"]'):await hit('#tab-military')},rec:()=>hit('#recruit-btn'),rnote:()=>p.locator('#recruit-note').innerText(),rsel:()=>p.locator('#recruit-officer').evaluate(e=>e.selectedOptions[0].textContent),ropts:()=>p.locator('#recruit-officer option').allTextContents(),amt:()=>p.locator('#recruit-amount').evaluate(e=>[+e.value,Math.max(...[...e.options].map(o=>+o.value))].join('/')),rpick:async re=>{const o=await p.locator('#recruit-officer option').evaluateAll(a=>a.map(e=>[e.value,e.textContent]));await p.locator('#recruit-officer').selectOption(o.find(x=>re.test(x[1]))[0])},warn:async()=>{const l=p.locator('#end-turn-warning:visible,#end-turn-warning-quick:visible,#end-turn-warning-rail:visible');return await l.count()?await l.first().innerText():''},off:()=>p.locator('#recruit-btn').isDisabled(),
};
try{await f(k)}catch(e){ck.push(['BAD','threw',e.message.split('\n')[0]])}
await p.screenshot({path:`shots/${id}.png`});res.push([id,ck.every(x=>x[0]=='ok')?'PASS':'FAIL',ck.map(x=>x.join(' ').trim()).join('; ')]);await c.close()}

const SQ=/Sun Qian|孫乾/,GY=/Guan Yu|關羽/;
const J=JSON.parse(require('fs').readFileSync(process.env.REPO+'/data/officer-stats.json'));
const nu=async(k,zh)=>{await k.open();if(zh)await k.hit('[data-lang="zh-Hant"] >> visible=true');await k.hit('#new-game')};
const shut=async k=>{if(k.phone&&await k.p.locator('#sheet-close').isVisible())await k.hit('#sheet-close')};
const pers=async k=>{await shut(k);await k.hit(k.phone?'#game-nav [data-sheet="personnel"]':'#tab-personnel')};
const card=(k,re)=>k.p.evaluate(s=>{const re=new RegExp(s),c=[...document.querySelectorAll('.officer-card')].find(e=>re.test(e.textContent));if(!c)return null;const q=[...c.querySelectorAll('.officer-stats > *')].filter(e=>!e.classList.contains('bar'));const o=[];for(let i=0;i<q.length;i+=2)o.push(q[i].textContent.trim()+' '+q[i+1].textContent.trim());return{s:o.join(', '),high:[...c.querySelectorAll('.officer-stats .num.high')].map(e=>e.textContent.trim()).join(),r:c.scrollWidth<=c.clientWidth+1}},re.source);
const row=(k,re)=>k.p.evaluate(s=>{const re=new RegExp(s),c=[...document.querySelectorAll('.officer-row')].find(e=>re.test(e.textContent));if(!c)return null;c.scrollIntoView({block:'center'});const b=c.getBoundingClientRect();const sp=[...c.querySelectorAll('.row-stats > span')];return{s:sp.map(e=>e.textContent.trim()).join(', '),fit:sp.every(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect(),z=e.getBoundingClientRect();return q.right<=b.right+.5&&q.right<=z.right+.5&&q.bottom<=b.bottom&&q.right<=innerWidth})&&sp.every((e,i)=>sp.every((f,j)=>{if(i>=j)return true;const a=e.getBoundingClientRect(),c=f.getBoundingClientRect();return a.right<=c.left+.5||c.right<=a.left+.5||a.bottom<=c.top+.5||c.bottom<=a.top+.5}))}},re.source);
const RAW=require('fs').readFileSync(process.env.REPO+'/data/officer-stats.json','utf8');
const i0=RAW.indexOf('"gy"');const gyEdit=(a,b)=>RAW.slice(0,i0)+RAW.slice(i0).replace(a,b);
const BROKEN=gyEdit('"force": 97,','"force": 60'),FIXED=gyEdit('"force": 97,','"force": 60,'),BADV=gyEdit('"defense": 84','"defense": "abc"');
const EN='The officer stats file could not be read. Built-in stats are in use.',ZH='無法讀取武將數值檔，現正使用內建數值。';
const watch=k=>{const w=[];k.p.on('console',m=>/officer-stats/.test(m.text())&&w.push(m.type()+': '+m.text()));return w};
const serve=async(k,o)=>{await k.p.unroute('**/officer-stats.json*').catch(()=>{});await k.p.route('**/officer-stats.json*',r=>o==='abort'?r.abort():r.fulfill(o))};
const js=b=>({contentType:'application/json',body:b});
const load=async(k,o)=>{if(o)await serve(k,o);await k.p.goto(U);await k.p.locator('#new-game').waitFor()};
const note=k=>k.p.evaluate(()=>{const e=document.querySelector('#title-notices');const r=e.getBoundingClientRect();return{t:e.hidden?'':e.innerText.trim(),vis:!e.hidden&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&r.left>=0}});
const shows=async(k,t)=>{const n=await note(k);k.ok('notice: '+n.t,n.t===t&&n.vis,n)};
const none=async k=>{const n=await note(k);k.ok('no notice',n.t==='',n)};
const con=(k,w,...re)=>k.ok('console '+w.join(' / '),w.some(x=>x.startsWith('warning')&&re.every(r=>r.test(x))),w);
const stat=async(k,re,s)=>{await pers(k);const c=await card(k,re);k.ok('card '+(c&&c.s),c&&c.s.includes(s),c)};
await Promise.all([
run('B5-T1',D,async k=>{const w=watch(k);await load(k,js(BROKEN));await shows(k,EN);con(k,w,/data\/officer-stats\.json/,/JSON/);k.ok('one warning',w.length===1,w);await k.p.screenshot({path:'shots/B5-desk.png'})}),
run('B5-T2',D,async k=>{await load(k,js(BROKEN));await k.hit('#new-game');await stat(k,GY,'FOR 97');await stat(k,LB,'CHA 95')}),
run('B5-T3',D,async k=>{const w=watch(k);await load(k,{status:404,body:'x'});await shows(k,EN);con(k,w,/data\/officer-stats\.json/,/404/)}),
run('B5-T4',D,async k=>{const w=watch(k);await load(k,js('[]'));await shows(k,EN);con(k,w,/data\/officer-stats\.json/)}),
run('B5-T5',D,async k=>{await load(k,js(BROKEN));await shows(k,EN);await load(k,js(FIXED));await none(k);await k.hit('#new-game');await stat(k,GY,'FOR 60')}),
run('B5-T6',D,async k=>{const w=watch(k);await load(k,js(BADV));await none(k);con(k,w,/\bgy\b/,/defense/);await k.hit('#new-game');await stat(k,GY,'DEF 84')}),
run('B5-T7',D,async k=>{const w=watch(k);await load(k);await none(k);k.ok('no warnings',!w.length,w)}),
run('B5-T8',D,async k=>{await load(k);await k.hit('#new-game');await k.pick(SQ);await k.com();await load(k,js(BROKEN));await shows(k,EN);await k.cont();await k.is('after',{g:1400,c:34})}),
run('B5-T9',P,async k=>{const w=watch(k);await load(k);await k.hit('[data-lang="zh-Hant"] >> visible=true');await k.hit('#new-game');await k.com();await load(k,js(BROKEN));await shows(k,ZH);con(k,w,/JSON/);k.ok('no sideways',await k.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await k.p.screenshot({path:'shots/B5-ph.png'});await k.cont();k.ok('Continue works',(await k.st()).g===1400);await load(k);await load(k,js(BROKEN));await k.hit('#new-game');k.ok('New Game responds',await k.dlg())}),
run('B5-extra blocked request, language switch',D,async k=>{const w=watch(k);await load(k,'abort');await shows(k,EN);con(k,w,/data\/officer-stats\.json/);await k.hit('[data-lang="zh-Hant"] >> visible=true');await shows(k,ZH)}),
...[[1180,820],[820,1180],[360,640],[568,320],[375,667]].map(([w,h])=>run('B5-extra fit '+w+'x'+h,{viewport:{width:w,height:h},hasTouch:true},async k=>{await load(k,js(BROKEN));await shows(k,EN);const f=await k.p.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,...['#new-game','#continue'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})]);k.ok('fits '+f,f.every(Boolean),f)}))
]);
res.sort((a,b)=>a[0]<b[0]?-1:1).forEach(r=>console.log(r.join(' | ')));console.log('errors',JSON.stringify(errs));await b.close()})()
