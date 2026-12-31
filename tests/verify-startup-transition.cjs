const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const sync=fs.readFileSync(__dirname+'/../js/sync.js','utf8');
const css=fs.readFileSync(__dirname+'/../css/base.css','utf8');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const clockCode=sync.slice(sync.indexOf('  let wasOpen62cb='),sync.indexOf('function scoreSubmission62ct()'));
function classes(){
 const set=new Set();
 return {contains:x=>set.has(x),toggle:(x,on)=>on?set.add(x):set.delete(x),remove:(...names)=>names.forEach(x=>set.delete(x))};
}
function setup({open,started=false,accepted=false,hidden=true}){
 const map=new Map(),get=id=>{if(!map.has(id))map.set(id,{setAttribute(){}});return map.get(id)};
 const gate={hidden,classList:classes()},main={classList:classes(),inert:true},dialog={open:false,close(){this.open=false}};
 const context=vm.createContext({DEV:false,window:{},gate,main,livePuzzle:{open,date:'2026-12-08',closes_at:new Date(Date.now()+600000).toISOString(),next_open:new Date(Date.now()+900000).toISOString()},serverOffset:0,puzzleTransition:false,boardReady:true,liveOpen:open,liveUser:'player',liveRows:[],finalReady:true,testMode:false,challenge59Data:null,$:get,hasStarted:()=>started,recapAccepted62ch:()=>accepted,careerPaint62cw(){},careerLoad62cw(){},firstWelcome62er(){return false},closeHints62ey(){},cancelBoardGesture(){},showPendingPoint59(){},fetchRanks:async()=>{},fitBoard(){},requestAnimationFrame(){},document:{querySelector:selector=>selector==='#dailyWelcome .daily-goal62dt'?{toggleAttribute(){}}:dialog.open?dialog:null,querySelectorAll:()=>[]}});
 vm.runInContext(clockCode,context);
 const paint=context.window.tlRecapPaint62ds;
 return {context,gate,main,dialog,get,paint,accept:()=>{accepted=true}};
}
function expect(s,{logo=false,calculating=false,welcome=false,inert=logo}={}){
 assert.equal(s.gate.classList.contains('routing'),logo,'same gate remains visible while waiting');
 assert.equal(!s.get('recapWaiting62ci').hidden,calculating,'calculating only appears on actual close');
 assert.equal(!s.get('dailyWelcome').hidden,welcome,'welcome visibility');
 assert.equal(s.main.inert,inert,'underlying gameplay inert only while loading');
}
let s=setup({open:true,hidden:false});s.paint();expect(s,{inert:true});
s.gate.hidden=true;s.paint();expect(s,{logo:true});
s.dialog.open=true;s.paint(true);expect(s);
s.dialog.open=false;s.accept();s.paint();expect(s,{welcome:true});
s=setup({open:true,started:true});s.paint();expect(s);
s=setup({open:true});s.paint();expect(s,{logo:true});
s.accept();s.paint();expect(s,{welcome:true});
s=setup({open:false,started:true});s.paint();expect(s,{logo:true});
s.dialog.open=true;s.paint(true);expect(s);
s=setup({open:false});s.paint();expect(s,{logo:true});
s.dialog.open=true;s.paint(true);expect(s);
s=setup({open:true,started:true});s.paint();expect(s);
s.context.livePuzzle.open=false;s.paint();expect(s,{calculating:true});
s.dialog.open=true;s.paint(true);expect(s);
s.dialog.open=false;s.paint();expect(s,{logo:true});
assert.match(css,/#betaGate\.routing\[hidden\]\{display:grid\}/);
assert.match(css,/#betaGate:is\(\.checking,\.routing\) img\{width:100px;height:100px\}/);
assert.match(html,/id="recapWaitingText62dr"[^>]*>Calculating today’s results…/);
assert.doesNotMatch(html,/Opening Thirty Letters…/);
console.log('PASS: auth, open-day recap, missed-day welcome, returning board, closed-day recap/welcome, observed close, same branded gate, and immediate release on rendered destination.');
