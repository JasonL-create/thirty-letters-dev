const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=__dirname+'/../',html=fs.readFileSync(root+'index.html','utf8'),game=fs.readFileSync(root+'js/game.js','utf8'),css=fs.readFileSync(root+'css/base.css','utf8');
const challenge=game.slice(game.indexOf('function renderChallenge59('),game.indexOf('var discoveryCounts62cn'));
const race=game.slice(game.indexOf('function renderRace(){'),game.indexOf('function update('));
const elements=new Map(),$=id=>{if(!elements.has(id))elements.set(id,{textContent:'',hidden:false,replaceChildren(){},setAttribute(name,value){this[name]=value},classList:{classes:new Set(),toggle(c,on){if(on)this.classes.add(c);else this.classes.delete(c)},contains(c){return this.classes.has(c)}}});return elements.get(id)};
let calls=[];
const ctx=vm.createContext({$,window:{pointChallengeStreak62ef:()=>3},day:'2026-12-27',best:222,challenge59Data:{date:'2026-12-27',target:209,best_score:222},liveUser:'me',liveRows:[{player_id:'other',best_score:299,players:{username:'SallyM'}},{player_id:'me',best_score:222,players:{username:'Jason'}}],groups53:[],group53:0,rankUpdated:0,recordStats:r=>calls.push(r),renderStats:()=>{},document:{createElement:()=>({insertCell:()=>({})})}});
vm.runInContext(challenge+race,ctx);ctx.renderChallenge59();ctx.renderRace();
assert.equal($('scoreTarget62dv').textContent,209);assert.equal($('challengeScore59').textContent,209);assert.equal($('challengeCheck59').hidden,false);assert.equal($('challengeTarget62ef').hidden,true);assert.equal($('challengeComplete62ef').hidden,false);assert.equal($('challengeStreak62ef').textContent,'3 Day Streak');assert.equal($('challengeStreak62ef').hidden,false);
assert.equal($('leaderName').textContent,'SallyM');assert.equal($('leaderScore').textContent,299);assert.equal($('rankText').textContent,'My Rank #2');assert.equal($('raceLabel62df').textContent,'All Players');
ctx.best=222;ctx.window.pointChallengeStreak62ef=()=>null;ctx.renderChallenge59();assert.equal($('challengeStreak62ef').hidden,true);assert.equal($('challengeComplete62ef').hidden,false);ctx.window.pointChallengeStreak62ef=()=>3;ctx.renderChallenge59();assert.equal($('challengeTarget62ef').hidden,true);assert.equal($('challengeComplete62ef').hidden,false);assert.equal($('challengeStreak62ef').textContent,'3 Day Streak');assert.equal($('challengeStreak62ef').hidden,false);
ctx.best=100;ctx.challenge59Data.best_score=0;ctx.renderChallenge59();assert.equal($('challengeTarget62ef').hidden,false);assert.equal($('challengeComplete62ef').hidden,true);assert.equal($('challengeStreak62ef').hidden,true);
ctx.challenge59Data.date='2026-12-26';ctx.renderChallenge59();assert.equal($('scoreTarget62dv').textContent,'—');assert.equal($('challengeTarget62ef').hidden,false);assert.equal($('challengeComplete62ef').hidden,true);assert.equal($('challengeStreak62ef').hidden,true);
ctx.groups53=[{id:1,name:'Region – Oregon'},{id:7,name:"Jason’s Friends"}];ctx.group53=1;ctx.renderRace();assert.equal($('raceLabel62df').textContent,'Oregon');ctx.group53=7;ctx.renderRace();assert.equal($('raceLabel62df').textContent,'Jason’s Friends');assert.deepEqual(calls,[2]);
assert.equal($('leaderScore').classList.contains('my-lead62dw'),false);
ctx.liveRows[1].best_score=310;ctx.renderRace();assert.equal($('leaderScore').textContent,310);assert.equal($('leaderScore').classList.contains('my-lead62dw'),true);
ctx.liveRows[1].best_score=299;ctx.renderRace();assert.equal($('leaderScore').classList.contains('my-lead62dw'),true); // tied first
ctx.liveRows[1].best_score=222;ctx.renderRace();assert.equal($('leaderScore').classList.contains('my-lead62dw'),false);
ctx.liveRows=[];ctx.renderRace();assert.equal($('rankText').textContent,'My Rank —');assert.equal($('leaderScore').classList.contains('my-lead62dw'),false);
assert.match(css,/#score\{color:var\(--tl-accent,#1f6b5b\)\}/);assert.match(css,/#scoreTarget62dv\{color:var\(--tl-ink,#2e2e2e\)\}/);
assert.match(html,/<strong id="leaderScore" hidden>0<\/strong>/);
assert.match(html,/<div class="own-score" id="myScore61a" role="group" aria-labelledby="currentScoreLabel62eu">/);assert.match(html,/id="race" type="button" onclick="renderRace\(\);openRace53\(\)"/);
assert.doesNotMatch(html,/showBest62eo|todayBestLabel62eo|todayBest62bm/);assert.match(css,/#leaderName\)\[hidden\]\{display:none!important\}/);
assert.match(css,/main\[data-installed-phone\] .race-panel/);
console.log('PASS: daily target, completion and streak based on best, date reset, rank and region, lead/tie/loss colors, existing click targets and preserved leaderboard data.');

// V62EE: exactly three targets, preserving the existing stats/leaderboard handlers.
assert.match(css,/\.race-panel\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,1.08fr\) minmax\(0,1fr\)/);
assert.match(html,/<small id="currentScoreLabel62eu" class="score-panel-label62ee"[^>]*>MY SCORE<\/small><span class="number" id="scoreProgress62dv"><span id="score">0<\/span>/);
assert.match(html,/<button id="challengeScoreboard62ee"[^>]*onclick="openWords62ee\(\)"><span[^>]*>Challenge<\/span>/);
assert.match(html,/<button id="race"[^>]*><small id="raceLabel62df"[^>]*>All Players<\/small><small id="rankText"[^>]*>My Rank —<\/small><span id="leaderboardLink62eu">See Leaderboard<\/span><strong id="leaderScore" hidden/);
assert.doesNotMatch(html,/class="score-slash62dv"/);
assert.match(game,/function openWords62ee\(\)\{[\s\S]*?if\(!dialog.open\)dialog.showModal\(\)/);
assert.match(html,/<div class="leftcontrols">[\s\S]*?<button id="summary"[^>]*>Hints<\/button>/);
assert.doesNotMatch(html,/id="manageBoards"|id="myBoards62cx"|id="redo"/);
assert.match(html,/<dialog id="wordDialog" aria-labelledby="wordTitle62eb"><header><b id="wordTitle62eb">Hints<\/b>/);
console.log('PASS: three-column scoreboard with separate daily challenge, separate saved boards and words found, and per-board mystery counts.');

const wordPanel={open:false,showModal(){this.open=true;actions.push('open')}};
const actions=[];const openCtx=vm.createContext({$:()=>wordPanel,showAll:true,exitWords(){actions.push('exit');openCtx.showAll=false},calls:actions,paintHintBoards62ey(){}});
vm.runInContext(game.slice(game.indexOf('function openWords62ee(){'),game.indexOf('function canMove62cj(')),openCtx);
openCtx.openWords62ee();assert.deepEqual(actions,['exit','open']);openCtx.openWords62ee();assert.deepEqual(actions,['exit','open']);
wordPanel.open=false;openCtx.openWords62ee();assert.deepEqual(actions,['exit','open','open']);
console.log('PASS: challenge panel opens in normal and traced modes without duplicate dialogs.');

assert.doesNotMatch(css,/#challengeScoreboard62ee:has\(#challengeComplete62ef:not\(\[hidden\]\) #challengeStreak62ef:not\(\[hidden\]\)\)\{display:flex/);
assert.match(css,/#challengeComplete62ef:has\(#challengeStreak62ef:not\(\[hidden\]\)\)\{display:contents\}/);
assert.doesNotMatch(css,/#challengeComplete62ef small\{[^}]*position:absolute/);
console.log('PASS: challenge completion and streak use aligned scoreboard rows, with streak row left empty until available.');

assert.match(html,/<span id="score">0<\/span><\/span><small id="todayBestScore62fe">Today’s Best <span id="todayBestValue62fe">0<\/span><\/small><\/div>/);
assert.match(css,/grid-template-rows:16px clamp\(32px,8.2vw,38px\) 15px;gap:2px/);
assert.match(css,/#scoreProgress62dv,#challengeTarget62ef\)\{position:relative;display:inline-flex;align-items:baseline;justify-content:center;width:max-content/);
ctx.day='2026-12-29';ctx.best=228;ctx.challenge59Data={date:ctx.day,target:193,best_score:228};
$('score').textContent='134';ctx.renderChallenge59();
assert.equal($('score').textContent,'134');
assert.equal($('challengeComplete62ef').hidden,false);
assert.equal($('challengeCheck59').hidden,false);
ctx.best=0;ctx.day='2026-12-30';$('score').textContent='0';ctx.renderChallenge59();
assert.equal($('score').textContent,'0');
assert.equal($('challengeComplete62ef').hidden,true);
assert.doesNotMatch(game,/showBest62eo|todayBest62bm|data-best-available/);
assert.doesNotMatch(css,/data-best-available|todayBest62bm/);
assert.match(game,/\$\('score'\)\.textContent=score;\s*dailyUpdate\(words,fresh,playerMove\)/);
console.log('PASS: static current board score, no underline or toggle, daily best still determines challenge completion.');
// Rank remains in the leaderboard column even with four-digit ranks.
ctx.liveRows=Array.from({length:2344},(_,i)=>({player_id:'p'+i,best_score:300,players:{username:'Player'}}));ctx.liveRows.push({player_id:'me',best_score:200,players:{username:'Jason'}});ctx.renderRace();
assert.equal($('rankText').textContent,'My Rank #2,345');
const card=html.slice(html.indexOf('<div class="scores race-panel">'),html.indexOf('<div id="feedback"'));
assert(card.indexOf('id="myScore61a"')<card.indexOf('id="challengeScoreboard62ee"'));assert(card.indexOf('id="challengeScoreboard62ee"')<card.indexOf('id="race"'));
assert.doesNotMatch(card,/score-unit62eu|>pts<\/span>/);
assert.match(css,/#race\{grid-column:3;grid-row:1[^}]*border-inline-start:1px solid/);assert.match(css,/#myScore61a\{grid-column:1;grid-row:1;cursor:default/);assert.match(css,/#challengeScoreboard62ee\{grid-column:2;grid-row:1;border-inline-start:1px solid/);
console.log('PASS: explicit leaderboard panel, rank remains visible, 4-digit comma formatting, and both centered number wrappers without units.');

assert.match(css,/#currentScoreLabel62eu\)\{color:var\(--tl-ink,#2e2e2e\)\}/);
assert.match(css,/\.number\{font-size:clamp\(26px,8.2vw,38px\);line-height:1;font-weight:700/);
assert.match(css,/#challengeScoreboard62ee \.number\{font-size:clamp\(22px,6.7vw,31px\);font-weight:500\}/);
console.log('PASS: charcoal heading, larger bold green score, smaller medium-weight challenge, no points suffix.');
assert.match(css,/\.race-panel #race\{grid-column:3;grid-row:1;text-align:center;[^}]*padding-inline:5px/);
console.log('PASS: right column group name, rank and leaderboard link centered with symmetric padding.');

// V62FE: today's best always reflects the greater of local best and this day's server-confirmed best.
ctx.day='2026-12-31';ctx.best=222;ctx.challenge59Data={date:ctx.day,target:240,best_score:210};
$('score').textContent='215';ctx.renderChallenge59();
assert.equal($('score').textContent,'215');assert.equal($('todayBestValue62fe').textContent,222);
ctx.best=230;ctx.renderChallenge59();assert.equal($('todayBestValue62fe').textContent,230);
ctx.challenge59Data.best_score=260;ctx.renderChallenge59();assert.equal($('todayBestValue62fe').textContent,260);
ctx.day='2027-01-01';ctx.best=0;$('score').textContent='0';ctx.renderChallenge59();
assert.equal($('todayBestValue62fe').textContent,0);
assert.match(css,/#todayBestScore62fe\{[^}]*font-size:clamp\(9px,2.7vw,11.5px\);font-weight:400;[^}]*color:var\(--tl-muted,#77776e\)/);
console.log('PASS: visible daily best beneath current score, local and official scores, reset on new day, small muted styling.');

// V62FF: narrow browser and installed-phone scoreboard retain breathing room.
assert.match(css,/@media\(max-width:600px\)\{\.race-panel,main\[data-installed-phone\] \.race-panel\{padding-block:8px\}\}/);
const fit=game.slice(game.indexOf('function fitBoard(){'),game.indexOf("window.addEventListener('resize',fitBoard)"));
function testFit(phone,installed,room=750){
  const main={classList:{contains:()=>false},clientHeight:room,clientWidth:390,children:[],toggleAttribute(){},style:{setProperty(){},removeProperty(){}}};
  const board={style:{}},cs={display:'flex',paddingLeft:'14px',paddingRight:'14px',paddingTop:'10px',paddingBottom:'10px'};
  const child={tagName:'DIV',getBoundingClientRect:()=>({height:330})};
  main.children=[child,board];
  const ctx=vm.createContext({document:{querySelector:()=>main},$:id=>id==='board'?board:null,matchMedia:q=>({matches:q.includes('standalone')?installed:phone}),navigator:{standalone:installed},getComputedStyle:()=>cs});
  vm.runInContext(fit+';fitBoard();',ctx);return board.style;
}
const browser=testFit(true,false),installed=testFit(true,true),desktop=testFit(false,false);
assert.equal(browser.height,installed.height);assert.equal(browser.height,desktop.height);
assert.equal(parseFloat(browser.padding),7); assert(parseFloat(installed.padding)>=7);
assert.equal(installed.padding,desktop.padding);
console.log('PASS: 8px mobile scoreboard padding and 7px browser grid inset without increasing board frame height.');

// V62FG: the three columns share identical row sizing and explicit row placements.
assert.match(css,/\.race-panel :is\(#myScore61a,#challengeScoreboard62ee,#race\)\{display:grid;grid-template-columns:minmax\(0,1fr\);grid-template-rows:16px clamp\(32px,8.2vw,38px\) 15px;gap:2px;align-content:center;align-items:center;justify-items:center/);
assert.match(css,/main\[data-installed-phone\] \.race-panel :is\(#myScore61a,#challengeScoreboard62ee,#race\)\{grid-template-rows:18px clamp\(34px,8.2vw,38px\) 15px\}/);
assert.match(css,/#currentScoreLabel62eu,\.challenge-label62ee,#raceLabel62df\)\{grid-row:1;grid-column:1\}/);
assert.match(css,/#scoreProgress62dv,#challengeTarget62ef,#challengeComplete62ef,#challengeComplete62ef strong,#rankText\)\{grid-row:2;grid-column:1\}/);
assert.match(css,/#todayBestScore62fe,#challengeStreak62ef,#leaderboardLink62eu\)\{grid-row:3;grid-column:1\}/);
assert.doesNotMatch(css,/#myScore61a\{grid-template-rows:/);
console.log('PASS: shared three-row grid, aligned headings, scores/rank, secondary labels, including installed phone.');

// V62FH: remove the visible line movement label and its spacing, not the accessible controls.
assert.match(html,/<div class="movecontrols" role="group" aria-label="Move Line"><div class="dpad"><button data-dir="up" aria-label="Move line up">↑<\/button><button data-dir="down" aria-label="Move line down">↓<\/button><button data-dir="left" aria-label="Move line left">←<\/button><button data-dir="right" aria-label="Move line right">→<\/button><\/div><\/div>/);
assert.match(css,/\.compact-controls62ey \.movecontrols\{position:static;min-width:0;display:block\}/);
assert.doesNotMatch(css,/\.compact-controls62ey \.movecontrols>small/);
assert.match(css,/html \.dpad button\.move-available62cj/);
console.log('PASS: single-row directional controls with accessible names and availability indicators, without a visual label.');

// V62FJ: progress follows the daily best and disappears on completion or before the puzzle loads.
ctx.day='2026-12-31';ctx.best=20;ctx.challenge59Data={date:ctx.day,target:193,best_score:0};
$('score').textContent='20';ctx.renderChallenge59();
let progress=$('challengeProgress62fj');
assert.equal(progress.hidden,false);assert.equal(progress.max,193);assert.equal(progress.value,20);assert.equal(progress.title,'20 of 193 points');
ctx.best=90;ctx.challenge59Data.best_score=121;$('score').textContent='10';ctx.renderChallenge59();
assert.equal(progress.value,121);assert.equal(progress.title,'121 of 193 points');
ctx.best=220;ctx.renderChallenge59();assert.equal(progress.hidden,true);assert.equal(progress.value,193);assert.equal($('challengeComplete62ef').hidden,false);
ctx.day='2027-01-01';ctx.best=0;ctx.renderChallenge59();assert.equal(progress.hidden,true);assert.equal(progress.value,0);
ctx.challenge59Data={date:ctx.day,target:200,best_score:0};ctx.renderChallenge59();assert.equal(progress.hidden,false);assert.equal(progress.value,0);assert.equal(progress.max,200);
assert.match(html,/<progress id="challengeProgress62fj" max="1" value="0" aria-label="Today’s Point Challenge progress" hidden><\/progress>/);
assert.match(css,/#challengeProgress62fj\{grid-row:3;grid-column:1;display:block;width:70%;max-width:100px;height:5px/);
assert.match(css,/#challengeProgress62fj\[hidden\]\{display:none!important\}/);
console.log('PASS: compact third-row daily-best progress, capped at target, hides on completion, resets with next puzzle.');
