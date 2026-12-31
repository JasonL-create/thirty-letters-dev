const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=__dirname+'/../',html=fs.readFileSync(root+'index.html','utf8'),game=fs.readFileSync(root+'js/game.js','utf8'),css=fs.readFileSync(root+'css/base.css','utf8');
const challenge=game.slice(game.indexOf('function showBest62eo('),game.indexOf('var discoveryCounts62cn'));
const race=game.slice(game.indexOf('function renderRace(){'),game.indexOf('function update('));
const elements=new Map(),$=id=>{if(!elements.has(id))elements.set(id,{textContent:'',hidden:false,replaceChildren(){},setAttribute(name,value){this[name]=value},classList:{classes:new Set(),toggle(c,on){if(on)this.classes.add(c);else this.classes.delete(c)},contains(c){return this.classes.has(c)}}});return elements.get(id)};
let calls=[];
const ctx=vm.createContext({$,window:{pointChallengeStreak62ef:()=>3},day:'2026-12-27',best:222,challenge59Data:{date:'2026-12-27',target:209,best_score:222},liveUser:'me',liveRows:[{player_id:'other',best_score:299,players:{username:'SallyM'}},{player_id:'me',best_score:222,players:{username:'Jason'}}],groups53:[],group53:0,rankUpdated:0,recordStats:r=>calls.push(r),renderStats:()=>{},document:{createElement:()=>({insertCell:()=>({})})}});
vm.runInContext(challenge+race,ctx);ctx.renderChallenge59();ctx.renderRace();
assert.equal($('scoreTarget62dv').textContent,209);assert.equal($('challengeScore59').textContent,209);assert.equal($('challengeCheck59').hidden,false);assert.equal($('todayBest62bm').textContent,'222');assert.equal($('challengeTarget62ef').hidden,true);assert.equal($('challengeComplete62ef').hidden,false);assert.equal($('challengeStreak62ef').textContent,'3 Day Streak');assert.equal($('challengeStreak62ef').hidden,false);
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
assert.match(html,/id="myScore61a" aria-label="Show today’s best score" aria-pressed="false"/);assert.match(html,/id="race" type="button" onclick="renderRace\(\);openRace53\(\)"/);
assert.match(html,/\$\('myScore61a'\)\.addEventListener\('click',\(\)=>showBest62eo/);assert.match(css,/#leaderName,#todayBest62bm\)\[hidden\]\{display:none!important\}/);
assert.match(css,/main\[data-installed-phone\] .race-panel/);
console.log('PASS: daily target, completion and streak based on best, date reset, rank and region, lead/tie/loss colors, existing click targets and preserved leaderboard data.');

// V62EE: exactly three targets, preserving the existing stats/leaderboard handlers.
assert.match(css,/\.race-panel\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,1.08fr\) minmax\(0,.94fr\)/);
assert.match(html,/<small id="currentScoreLabel62eu" class="score-panel-label62ee"[^>]*>MY SCORE<\/small><small id="todayBestLabel62eo"[^>]*>Today’s Best<\/small><span class="number" id="scoreProgress62dv"><span id="score">0<\/span>/);
assert.match(html,/<button id="challengeScoreboard62ee"[^>]*onclick="openWords62ee\(\)"><span[^>]*>Challenge<\/span>/);
assert.match(html,/<button id="race"[^>]*><small id="raceLabel62df"[^>]*>All Players<\/small><small id="rankText"[^>]*>My Rank —<\/small><span id="leaderboardLink62eu">See Leaderboard<\/span><strong id="leaderScore" hidden/);
assert.doesNotMatch(html,/class="score-slash62dv"/);
assert.match(game,/function openWords62ee\(\)\{[\s\S]*?if\(!dialog.open\)dialog.showModal\(\)/);
assert.match(html,/<div class="leftcontrols">[\s\S]*?<button id="manageBoards"[^>]*>Manage Boards<\/button>[\s\S]*?<button id="summary"[^>]*>Words<\/button>/);
assert.match(html,/<section id="myBoards62cx"[^>]*hidden>/);
assert.match(html,/<dialog id="wordDialog" aria-labelledby="wordTitle62eb"><header><b id="wordTitle62eb">Words<\/b>/);
assert.match(game,/function positionBoards62cx\(/);
assert.match(game,/function boardMysteryCount62dm\(/);
console.log('PASS: three-column scoreboard with separate daily challenge, separate saved boards and words found, and per-board mystery counts.');

const wordPanel={open:false,showModal(){this.open=true;actions.push('open')}};
const actions=[];const openCtx=vm.createContext({$:()=>wordPanel,showAll:true,exitWords(){actions.push('exit');openCtx.showAll=false},calls:actions});
vm.runInContext(game.slice(game.indexOf('function openWords62ee(){'),game.indexOf('function canMove62cj(')),openCtx);
openCtx.openWords62ee();assert.deepEqual(actions,['exit','open']);openCtx.openWords62ee();assert.deepEqual(actions,['exit','open']);
wordPanel.open=false;openCtx.openWords62ee();assert.deepEqual(actions,['exit','open','open']);
console.log('PASS: challenge panel opens in normal and traced modes without duplicate dialogs.');

assert.match(css,/#challengeScoreboard62ee:has\(#challengeComplete62ef:not\(\[hidden\]\) #challengeStreak62ef:not\(\[hidden\]\)\)\{display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:0\}/);
assert.match(css,/#challengeComplete62ef:has\(#challengeStreak62ef:not\(\[hidden\]\)\)\{display:contents\}/);
assert.doesNotMatch(css,/#challengeComplete62ef small\{[^}]*position:absolute/);
console.log('PASS: evenly spaced completed challenge lines with regular two-row layout before completion or while streak loads.');

assert.match(html,/<span id="score">0<\/span><span id="todayBest62bm"[^>]*hidden>0<\/span><\/span>/);
assert.match(css,/grid-template-rows:16px minmax\(32px,auto\);gap:3px/);
assert.match(css,/#scoreProgress62dv,#challengeTarget62ef\)\{position:relative;display:inline-flex;align-items:baseline;justify-content:center;width:max-content/);
assert.match(css,/#todayBest62bm\{[^}]*color:var\(--tl-accent,#1f6b5b\)/);
ctx.day='2026-12-28';ctx.challenge59Data={date:ctx.day,target:190,best_score:228};ctx.best=228;
$('score').textContent=134;ctx.renderChallenge59();
assert.equal($('todayBest62bm').textContent,'228');assert.equal($('todayBest62bm')['aria-label'],'Today’s Best 228');assert.equal($('score').textContent,134);
ctx.best=243;ctx.renderChallenge59();assert.equal($('todayBest62bm').textContent,'243');
ctx.day='2026-12-29';ctx.best=0;ctx.renderChallenge59();assert.equal($('todayBest62bm').textContent,'0');
ctx.showBest62eo(false);
assert.equal($('todayBest62bm').hidden,true);assert.equal($('score').hidden,false);
ctx.showBest62eo(true);
assert.equal($('todayBest62bm').hidden,false);assert.equal($('score').hidden,true);assert.equal($('rankText').hidden,false);assert.equal($('currentScoreLabel62eu').hidden,true);assert.equal($('todayBestLabel62eo').hidden,false);
assert.equal($('myScore61a')['aria-pressed'],'true');
ctx.showBest62eo(false);assert.equal($('score').hidden,false);assert.equal($('rankText').hidden,false);assert.equal($('currentScoreLabel62eu').hidden,false);assert.equal($('todayBestLabel62eo').hidden,true);assert.equal($('myScore61a')['aria-pressed'],'false');
assert.match(game,/function update\(quiet=false\)\{\s*showBest62eo\(false\)/);
console.log('PASS: centered daily best toggle, highest score retained, accessible label, current score unaffected, new day reset.');

// The muted cue tracks the same best score used by the toggle (including server data).
ctx.day='2026-12-29';ctx.best=202;ctx.challenge59Data={date:ctx.day,target:193,best_score:202};
$('score').textContent='202';ctx.renderChallenge59();assert.equal($('score')['data-best-available'],'false');
$('score').textContent='190';ctx.renderChallenge59();assert.equal($('score')['data-best-available'],'true');
$('score').textContent='0';ctx.renderChallenge59();assert.equal($('score')['data-best-available'],'true');
$('score').textContent='202';ctx.renderChallenge59();assert.equal($('score')['data-best-available'],'false');
ctx.challenge59Data.best_score=228;ctx.renderChallenge59();assert.equal($('score')['data-best-available'],'true');
ctx.best=240;$('score').textContent='240';ctx.renderChallenge59();assert.equal($('score')['data-best-available'],'false');
ctx.day='2026-12-30';ctx.best=0;$('score').textContent='0';ctx.renderChallenge59();assert.equal($('score')['data-best-available'],'false');
assert.match(game,/\$\('score'\)\.textContent=score;\s*dailyUpdate\(words,fresh\)/);
assert.match(css,/#score\[data-best-available="true"\]\{text-decoration-line:underline;text-decoration-color:var\(--tl-muted,#77776e\);text-decoration-thickness:1px;text-underline-offset:2px\}/);
console.log('PASS: understated underline shown only for lower current scores; restored best, fresh board, server best, new record, and new day.');

// Rank remains in the leaderboard column even with four-digit ranks and while inspecting best.
ctx.liveRows=Array.from({length:2344},(_,i)=>({player_id:'p'+i,best_score:300,players:{username:'Player'}}));ctx.liveRows.push({player_id:'me',best_score:200,players:{username:'Jason'}});ctx.renderRace();
assert.equal($('rankText').textContent,'My Rank #2,345');
ctx.showBest62eo(true);assert.equal($('rankText').hidden,false);assert.equal($('myScore61a')['aria-describedby'],'todayBestLabel62eo scoreProgress62dv');
ctx.showBest62eo(false);assert.equal($('myScore61a')['aria-describedby'],'currentScoreLabel62eu scoreProgress62dv');
const card=html.slice(html.indexOf('<div class="scores race-panel">'),html.indexOf('<div id="feedback"'));
assert(card.indexOf('id="race"')<card.indexOf('id="myScore61a"'));assert(card.indexOf('id="myScore61a"')<card.indexOf('id="challengeScoreboard62ee"'));
assert.doesNotMatch(card,/score-unit62eu|>pts<\/span>/);
assert.match(css,/#race\{grid-column:1;grid-row:1/);assert.match(css,/#myScore61a\{grid-column:2;grid-row:1/);assert.match(css,/#challengeScoreboard62ee\{grid-column:3;grid-row:1/);
console.log('PASS: explicit leaderboard panel, rank remains visible, 4-digit comma formatting, and both centered number wrappers without units.');

assert.match(css,/#currentScoreLabel62eu,#todayBestLabel62eo\)\{color:var\(--tl-ink,#2e2e2e\)\}/);
assert.match(css,/\.number\{font-size:clamp\(26px,8.2vw,38px\);line-height:1;font-weight:700/);
assert.match(css,/#challengeScoreboard62ee \.number\{font-size:clamp\(19px,5.6vw,26px\);font-weight:400\}/);
console.log('PASS: charcoal heading, larger bold green score, smaller regular-weight challenge, no points suffix.');
