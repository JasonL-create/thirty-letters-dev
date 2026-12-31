const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname+'/../',source=fs.readFileSync(root+'js/mystery-intro.js','utf8'),game=fs.readFileSync(root+'js/game.js','utf8'),sync=fs.readFileSync(root+'js/sync.js','utf8'),html=fs.readFileSync(root+'index.html','utf8');
function setup({storage=new Map(),user='one',DEV=true}={}){
 const elements=new Map();let now=0,showed=0,tick,otherDialog=false;
 function element(){const methods=new Map(),classes=new Set();return {hidden:true,open:false,inert:false,classList:{add:s=>classes.add(s),remove:s=>classes.delete(s),contains:s=>classes.has(s)},addEventListener(n,f){methods.set(n,f)},fire(n,e={}){methods.get(n)?.(e)},showModal(){assert(!this.open);this.open=true;showed++},close(){if(this.open){this.open=false;this.fire('close')}},closest:()=>({close(){otherDialog=false}})}}
 const $=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)};
 const main=element(),document={hidden:false,querySelector:s=>s==='main'?main:s==='dialog[open]'?(otherDialog||$('mysteryIntro62fd').open?{}:null):null};
 const window={};
 const ctx=vm.createContext({$,document,window,DEV,Date:{now:()=>now},liveUser:user,liveOpen:true,sharedPuzzle:['Forest',['ELM','PINE','TREES'],''],livePuzzle:{id:1},day:'2026-12-30',testMode:true,gesture:null,picked:null,showAll:false,devStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setInterval:f=>tick=f});
 vm.runInContext(source,ctx);
 function advance(ms){const end=now+ms;while(now+150<=end){now+=150;tick()}if(now<end){now=end;tick()}}
 return {ctx,$,main,document,storage,advance,queue:window.tlMysteryIntro62fd,block:v=>otherDialog=v,get count(){return showed}};
}
let t=setup();t.queue();t.advance(300);assert.equal(t.count,0);t.advance(150);assert.equal(t.count,1);
t.queue();t.$('mysteryIntroDismiss62fd').fire('click');assert(!t.$('mysteryIntro62fd').open);t.advance(5000);assert.equal(t.count,1);
t.ctx.day='2026-12-31';t.ctx.livePuzzle.id=2;t.queue();t.advance(1000);assert.equal(t.count,1);
let again=setup({storage:t.storage});again.queue();again.advance(1000);assert.equal(again.count,0);
let other=setup({storage:t.storage,user:'two'});other.queue();other.advance(450);assert.equal(other.count,1);
t=setup();t.block(true);t.queue();t.advance(1000);assert.equal(t.count,0);t.block(false);t.advance(150);assert.equal(t.count,1);
for(const gate of ['closed','auth','welcome','resting','inert','hidden','picked','gesture','tracing']){
 t=setup();
 if(gate==='closed')t.ctx.liveOpen=false;
 if(gate==='auth')t.$('betaGate').hidden=false;
 if(gate==='welcome')t.$('dailyWelcome').hidden=false;
 if(gate==='resting')t.main.classList.add('resting');
 if(gate==='inert')t.main.inert=true;
 if(gate==='hidden')t.document.hidden=true;
 if(gate==='picked')t.ctx.picked=0;
 if(gate==='gesture')t.ctx.gesture={};
 if(gate==='tracing')t.ctx.showAll=true;
 t.queue();t.advance(2000);assert.equal(t.count,0,gate)
}
t=setup();t.queue();t.ctx.day='2026-12-31';t.advance(1000);assert.equal(t.count,0);
t=setup();t.queue();t.ctx.liveUser='different';t.advance(1000);assert.equal(t.count,0);
t=setup();t.queue();t.advance(450);assert(t.$('mysteryIntro62fd').open);t.ctx.liveOpen=false;t.advance(150);assert(!t.$('mysteryIntro62fd').open);
t=setup();t.block(true);t.$('devPreviewMysteryIntro62fd').fire('click');assert.equal(t.count,1);assert(!t.storage.has('tl-mystery-intro62fd:one'));t.$('mysteryIntroDismiss62fd').fire('click');t.queue();t.advance(450);assert.equal(t.count,2);
t=setup({DEV:false});t.$('devPreviewMysteryIntro62fd').fire('click');assert.equal(t.count,0);
// Actual scoring hook tests distinguish active new discoveries from restores and known words.
let queued=0,found={},cloud=new Set();const nodes=new Map();
const $=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',hidden:false,showModal(){}});return nodes.get(id)};
const c=vm.createContext({$,window:{tlMysteryIntro62fd:()=>queued++},day:'today',liveUser:'me',bonusEnabled:true,b:[0,1,2],order:[0,1,2],L:['E','L','M'],puzzleFor:()=>['Forest',['ELM','PINE','TREES']],discoveryBoards62cn:()=>({...found}),discovered62cu:()=>new Set([...Object.keys(found),...cloud]),discoveryKey62cn:()=> 'test',devStorage:{setItem:(k,v)=>{found=JSON.parse(v)}},solveRecords:{},discoveryCounts62cn:{},solveFlash:new Map(),renderMenuTheme(){},Date,boardScore:()=>10,saveSolves(){},hintUsed:false});
vm.runInContext(game.slice(game.indexOf('function dailyUpdate('),game.indexOf('function renderMenuTheme(')),c);
const elm={w:'ELM',ids:[0,1,2]},pine={w:'PINE',ids:[0,1,2,3]},tree={w:'TREES',ids:[0,1,2,3,4]},cat={w:'CAT',ids:[0,1,2]};
c.dailyUpdate([cat],[cat],true);assert.equal(queued,0);
c.dailyUpdate([elm],[elm],false);assert.equal(queued,0);assert(found.ELM); // restored board
c.dailyUpdate([elm],[elm],true);assert.equal(queued,0); // rediscovery
cloud.add('PINE');c.dailyUpdate([pine],[pine],true);assert.equal(queued,0);
c.dailyUpdate([tree],[tree],true);assert.equal(queued,1);assert(found.TREES);assert(c.solveFlash.has(0));
c.dailyUpdate([tree],[tree],true);assert.equal(queued,1);
found={};cloud.clear();c.bonusEnabled=false;c.dailyUpdate([elm],[elm],true);assert.equal(queued,1);
assert.match(game,/function update\(quiet=false,playerMove=!quiet\)/);
assert.match(game,/dailyUpdate\(words,fresh,playerMove\)/);
assert.match(sync,/update\(!animate,false\)/);
assert.match(html,/Nice work!<\/h2><h3>Mystery Word Found!<\/h3>/);
assert.match(html,/Mystery words flash red when discovered\. Check out <strong>Hints<\/strong> to see your found words\./);
console.log('PASS: first genuine new discovery, same-device player persistence across sessions/days, cloud and local restore guard, rediscovery guard, dialog/gesture/session gating, and nonconsuming DEV preview.');
