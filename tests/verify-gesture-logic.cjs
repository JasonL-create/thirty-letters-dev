const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync(__dirname+'/../js/game.js','utf8'),sync=fs.readFileSync(__dirname+'/../js/sync.js','utf8'),html=fs.readFileSync(__dirname+'/../index.html','utf8');
const drag=game.slice(game.indexOf("const grid=$('board');"),game.indexOf('let smart=true;'));
const point=sync.slice(sync.indexOf('let pointStreakCache62ef='),sync.indexOf('function previewAchievements59'));
const streak=game.slice(game.indexOf('function streak60a('),game.indexOf('function rows60a('));
const listeners=(o={})=>Object.assign(o,{handlers:{},addEventListener(t,f){(this.handlers[t]??=[]).push(f)},emit(t,e={}){for(const f of this.handlers[t]||[])f(e)}});
const tile=i=>({dataset:{index:String(i)},getBoundingClientRect:()=>({left:i*50,right:i*50+40,top:0,bottom:40,width:40,height:40}),classList:{remove(){}}});
const tiles=Array.from({length:36},(_,i)=>tile(i));
let capture=null,ghosts=0,timers=new Map(),sequence=0,rendered=0;
const grid=listeners({querySelectorAll:s=>s==='.picked'?[]:tiles,setPointerCapture(id){capture=id},hasPointerCapture:id=>capture===id,releasePointerCapture(id){assert.equal(capture,id);capture=null;grid.emit('lostpointercapture',{target:grid,pointerId:id})}});
const doc=listeners({body:{append(){ghosts++}},hidden:false,elementFromPoint:(x,y)=>y<0?null:{closest:()=>tiles[Math.floor(x/50)]},createElement:()=>({style:{},remove(){ghosts--}}),querySelector:()=>null});
const ctx=vm.createContext({console,window:listeners(),document:doc,$:()=>grid,L:['A','B','C'],b:[0,1,2,...Array(33).fill(null)],gesture:null,ghost:null,picked:null,suppressClick:false,showAll:false,sel:null,exitWords(){},render(){rendered++},drop(i){[ctx.b[ctx.picked],ctx.b[i]]=[ctx.b[i],ctx.b[ctx.picked]];ctx.picked=null},selectBoardSquare(r,c){ctx.sel={r,c}},setTimeout(f){timers.set(++sequence,f);return sequence},clearTimeout(i){timers.delete(i)}});
vm.runInContext(drag,ctx);
const evt=(i,id=1)=>({isPrimary:true,button:0,pointerId:id,pointerType:'touch',clientX:i*50+15,clientY:15,target:{closest:()=>tiles[i]}});
function down(i,id){const e=evt(i,id);doc.emit('pointerdown',e);grid.emit('pointerdown',e)}
function move(i,id){ctx.window.emit('pointermove',evt(i,id))}
function up(i,id){ctx.window.emit('pointerup',evt(i,id))}
function hold(){for(const f of [...timers.values()])f()}
function clean(){assert.equal(ctx.gesture,null);assert.equal(ghosts,0);assert.equal(capture,null);assert.equal(timers.size,0)}
down(0);up(0);clean();assert.equal(ctx.sel.c,0);
down(0);move(3);assert.equal(ghosts,1);assert.equal(capture,1);ctx.render();up(3);clean();assert.equal(ctx.b[3],0);assert.equal(ctx.b[0],null);
down(3);hold();up(3);clean();assert.equal(ctx.picked,3);ctx.picked=null;
for(const event of ['pointercancel','blur','pagehide','orientationchange']){
 down(3);hold();assert.equal(ghosts,1);ctx.window.emit(event,evt(3));clean();assert.equal(ctx.picked,null);assert.equal(ctx.b[3],0)
}
down(3);hold();doc.hidden=true;doc.emit('visibilitychange');clean();doc.hidden=false;
down(3);hold();grid.releasePointerCapture(1);clean();assert.equal(ctx.picked,null);
down(3);hold();down(1,2);assert.equal(ghosts,0);assert.equal(capture,2);up(1,2);clean();
down(3);hold();ctx.cancelBoardGesture(false);clean();assert.equal(ctx.b[3],0);
down(3);hold();ctx.window.emit('pointerup',{...evt(3),clientX:-100,clientY:-100});clean();assert.equal(ctx.b[3],0);
assert.match(game,/\.checked&&!!sel&&b\[sel\.r\*6\+sel\.c\]!=null&&canMove62cj/);
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,{hidden:true,open:false,showModal(){this.open=true}});return els.get(id)},memory=new Map();
let statsCalls=0;
const pc=vm.createContext({console,window:{},livePuzzle:{id:31},testMode:true,renderChallenge59(){},document:listeners({hidden:false,querySelector:()=>null}),$:el,liveUser:'p',liveOpen:true,day:'2026-12-26',gate:{hidden:true},hasStarted:()=>true,gesture:null,picked:null,DEV:true,devStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},client:{rpc:async()=>{statsCalls++;return {data:[{date:'2026-12-23',point_complete:true},{date:'2026-12-24',point_complete:true},{date:'2026-12-25',point_complete:true},{date:'2026-12-22',point_complete:false}]} }},queueMicrotask});
vm.runInContext(streak+'\n'+point,pc);
(async()=>{
 pc.queuePointCongrats59({date:pc.day,target:202,best_score:201});assert(!el('pointCongrats59').open);
 pc.gesture={};pc.queuePointCongrats59({date:pc.day,target:202,best_score:208});assert(!el('pointCongrats59').open);pc.gesture=null;pc.showPendingPoint59();assert(el('pointCongrats59').open);await new Promise(r=>setImmediate(r));
 assert.equal(el('pointCongratsScore59').textContent,'208 / 202');assert.equal(el('pointStreakCurrent62dt').textContent,'4 Days');assert.equal(el('pointStreak62dt').hidden,false);assert.equal(pc.window.pointChallengeStreak62ef(),4);assert.equal(statsCalls,1);
 el('pointCongrats59').open=false;pc.queuePointCongrats59({date:pc.day,target:202,best_score:260});assert(!el('pointCongrats59').open);
 pc.showPointCard62dt(208,202,pc.day,true);assert.equal(el('pointStreakCurrent62dt').textContent,'7 Days');assert.equal(el('pointStreakBest62dt').textContent,'Your Best Streak: 16 Days');
 assert.equal(new Set(Array.from({length:7},(_,i)=>pc.pointTip62dt('2026-12-'+(20+i)))).size,7);
 assert.match(html,/Find 3 Mystery Words to earn extra points/);assert(html.indexOf('id="welcomeTargetLive"')<html.indexOf('id="welcomeHintLive"'));
 console.log('PASS: simulated touch capture, interrupted gesture recovery, stationary pick, next touch, streak calculation, pending/duplicate achievement, and seven rotating tips.')
})().catch(e=>{console.error(e);process.exitCode=1});
