const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sync=read('js/sync.js');
const challengeCode=sync.slice(sync.indexOf('let pointStreakCache62ef='),sync.indexOf('function previewAchievements59'));
const stub=`const gate=$('betaGate');const main=document.querySelector('main');
const hasStarted=()=>true;const client={rpc:async()=>({data:[{date:'2026-12-23',point_complete:true},{date:'2026-12-24',point_complete:true},{date:'2026-12-25',point_complete:true},{date:'2026-12-22',point_complete:false}]})};
`+challengeCode+`
gate.hidden=true;gate.classList.remove('routing','checking');main.inert=false;liveUser='test-player';liveOpen=true;day='2026-12-26';sharedPuzzle=['Picnic',['CAT','BAT','DOG'],'ABCDEFGHIJKLMNOPQRSTUVWXYZABCD'];L=makeBank(day);order=L.map((_,i)=>i);update(true);
`;
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.hostname!=='tl.test')return route.fulfill({status:200,contentType:'application/javascript',body:''});
  const p=u.pathname.replace(/^\/thirty-letters-dev\//,'')||'index.html';
  if(p==='js/words.js')return route.fulfill({contentType:'application/javascript',body:"const dict=new Set(['CAT','BAT','DOG','CAB']);"});
  if(p==='js/sync.js')return route.fulfill({contentType:'application/javascript',body:stub});
  if(p==='js/install.js')return route.fulfill({contentType:'application/javascript',body:''});
  const f=path.join(root,p);if(!fs.existsSync(f))return route.fulfill({status:404,body:''});
  return route.fulfill({path:f});
 });
 await page.goto('https://tl.test/thirty-letters-dev/');
 await page.evaluate(()=>{b=Array(36).fill(null);b[0]=2;b[1]=0;b[2]=19;sel={r:0,c:0,single:true};update(true);document.querySelector('main').classList.remove('resting');fitBoard()});
 await page.waitForTimeout(100);
 // Current and challenge numerals share centered geometry with no pts suffixes.
 await page.evaluate(()=>{best=228;challenge59Data={date:day,target:240,best_score:228};$('score').textContent='202';liveRows=[{player_id:'other',best_score:299,players:{username:'SallyM'}},{player_id:liveUser,best_score:228,players:{username:'JasonL'}}];renderChallenge59();renderRace()});
 const bounds=async sel=>{const r=await page.locator(sel).boundingBox();assert(r);return r};
 const center=r=>r.x+r.width/2;
 const current=await bounds('#score'),target=await bounds('#scoreTarget62dv'),panel=await bounds('#myScore61a'),challengePanel=await bounds('#challengeScoreboard62ee'),card=await bounds('.race-panel');
 assert(Math.abs(center(current)-center(panel))<1);assert(Math.abs(center(target)-center(challengePanel))<1);assert(Math.abs(current.y+current.height/2-target.y-target.height/2)<2);assert.equal(await page.locator('.race-panel .score-unit62eu').count(),0);assert(await page.locator('#score').evaluate(e=>parseFloat(getComputedStyle(e).fontSize))>await page.locator('#scoreTarget62dv').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)));assert.equal(await page.locator('#scoreTarget62dv').evaluate(e=>getComputedStyle(e).fontWeight),'400');assert(!(await page.locator('#leaderScore').isVisible()));assert(await page.locator('#leaderboardLink62eu').isVisible());
 await page.locator('#myScore61a').tap();
 assert(await page.locator('#todayBestLabel62eo').isVisible());assert.equal(await page.locator('#todayBest62bm').textContent(),'228');assert(!(await page.locator('#score').isVisible()));assert(await page.locator('#rankText').isVisible());
 const bestBounds=await bounds('#todayBest62bm');assert(Math.abs(center(bestBounds)-center(panel))<1);assert(Math.abs(bestBounds.y-current.y)<1);assert.equal((await bounds('.race-panel')).height,card.height);
 await page.locator('#myScore61a').tap();assert(await page.locator('#score').isVisible());
 await page.locator('#myScore61a').focus();await page.keyboard.press('Enter');assert(await page.locator('#todayBest62bm').isVisible());
 await page.locator('#board [data-index="0"]').tap();assert(await page.locator('#score').isVisible());
 await page.evaluate(()=>{best=0;liveRows=[];update(true)});
 const cdp=await context.newCDPSession(page);
 const pt=async i=>{let r=await page.locator('#board [data-index="'+i+'"]').boundingBox();assert(r);return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),id:1}};
 const touch=async(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
 const state=()=>page.evaluate(()=>({b:b.slice(),picked,gesture:!!gesture,ghost:!!document.querySelector('.drag-ghost'),sel:{...sel},arrows:document.querySelectorAll('.move-available62cj').length}));
 let a=await pt(0),d=await pt(6);
 // Ordinary occupied tap after capture.
 await touch('touchStart',a);await touch('touchEnd');let x=await state();assert.equal(x.sel.r,0);assert.equal(x.sel.c,0);assert(!x.gesture&&!x.ghost);
 // Blank selection changes only hint, actual row movement remains available.
 await page.locator('#board [data-index="4"]').tap();x=await state();assert.equal(x.sel.c,4);assert.equal(x.arrows,0);assert(await page.evaluate(()=>canMove62cj('right')));
 // Real touch drag across a board redraw.
 await touch('touchStart',a);await touch('touchMove',{...a,x:a.x+10});await page.waitForTimeout(30);assert((await state()).ghost);
 await page.evaluate(()=>render());await touch('touchMove',d);await touch('touchEnd');x=await state();assert.equal(x.b[6],2);assert.equal(x.b[0],null);assert(!x.gesture&&!x.ghost);assert.equal(x.picked,null);
 // Interrupted touch: cancel, preserve board, interact immediately afterwards.
 await touch('touchStart',d);await page.waitForTimeout(220);assert((await state()).ghost);await touch('touchCancel');x=await state();assert.equal(x.b[6],2);assert(!x.gesture&&!x.ghost);assert.equal(x.picked,null);
 await page.locator('#board [data-index="1"]').tap();assert.equal((await state()).sel.c,1);
 // Stationary hold retains intentional tap-to-drop.
 await touch('touchStart',d);await page.waitForTimeout(220);await touch('touchEnd');x=await state();assert.equal(x.picked,6);assert(!x.ghost&&!x.gesture);
 await page.locator('#board [data-index="0"]').tap();x=await state();assert.equal(x.b[0],2);assert.equal(x.b[6],null);assert.equal(x.picked,null);
 // Capture loss and page hide must clean state with no board mutation.
 await touch('touchStart',a);await page.waitForTimeout(220);await page.evaluate(()=>grid.releasePointerCapture(gesture.pointerId));await touch('touchMove',{...a,x:a.x+3});await page.waitForTimeout(30);x=await state();assert(!x.ghost&&!x.gesture);assert.equal(x.b[0],2);await touch('touchEnd');
 await touch('touchStart',a);await page.waitForTimeout(220);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));x=await state();assert(!x.ghost&&!x.gesture);await touch('touchEnd');
 // Server-confirmed score, streak and duplicate suppression.
 await page.evaluate(()=>{challenge59Data={date:day,target:202,best_score:208};renderChallenge59();queuePointCongrats59(challenge59Data)});
 await page.waitForFunction(()=>!$('pointStreak62dt').hidden);
 assert.equal(await page.locator('#pointCongratsScore59').textContent(),'208 / 202');
 assert.equal(await page.locator('#pointStreakCurrent62dt').textContent(),'4 Days');
 assert.equal(await page.locator('#challengeStreak62ef').textContent(),'4 Day Streak');
 assert(await page.locator('#challengeComplete62ef').isVisible());
 assert(!(await page.locator('#challengeTarget62ef').isVisible()));
 await page.locator('#pointCongrats59 footer button').tap();
 await page.evaluate(()=>queuePointCongrats59({date:day,target:202,best_score:245}));
 assert.equal(await page.locator('#pointCongrats59').evaluate(e=>e.open),false);
 // Layout (actual welcome and congrats) in each existing theme.
 for(const look of ['classic','night','original']){
  await page.evaluate(look=>{if(look==='original')delete document.documentElement.dataset.tlLook;else document.documentElement.dataset.tlLook=look;document.querySelector('main').classList.add('resting');$('dailyWelcome').hidden=false;$('welcomeDate').textContent='Saturday, December 26, 2026';$('welcomeTargetLive').textContent='202';$('welcomeHintLive').textContent='Picnic';$('careerGoal62cw').hidden=false;$('careerGoalScore62cw').textContent='289'},look);
  assert(await page.locator('#startToday').isVisible());assert(await page.locator('#welcomeTargetLive').isVisible());
  assert(await page.evaluate(()=>{const e=$('dailyWelcome');return e.scrollWidth<=e.clientWidth+1}));
  if(process.env.TL_SCREENSHOTS)await page.screenshot({path:'/tmp/tl-welcome-'+look+'.png'});
  await page.evaluate(()=>showPointCard62dt(208,202,day,true));
  assert(await page.locator('#pointStreakCurrent62dt').isVisible());
  assert(await page.evaluate(()=>{const e=$('pointCongrats59');return e.scrollWidth<=e.clientWidth+1}));
  if(process.env.TL_SCREENSHOTS)await page.screenshot({path:'/tmp/tl-point-'+look+'.png'});
  await page.evaluate(()=>$('pointCongrats59').close());
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: real Chromium touch capture, redraw drag, cancel, hold/drop, capture loss, pagehide, blank-square hint, verified streak, once-per-day popup, 3 theme layouts.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
