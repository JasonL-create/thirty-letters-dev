const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../js/contextual-hint.js','utf8');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const css=fs.readFileSync(__dirname+'/../css/dialogs.css','utf8');
function setup({tiles=15,scored=[0,1,2],storage=new Map(),user='one',opened=true,blocked=false,DEV=true}={}){
 const elements=new Map(),handlers=new Map();let now=0,showed=0,tick,otherDialog=blocked,reads=0;
 function element(){const methods=new Map(),classes=new Set();return {hidden:true,open:false,inert:false,classList:{add:s=>classes.add(s),remove:s=>classes.delete(s),contains:s=>classes.has(s)},addEventListener(n,f){methods.set(n,f)},fire(n,e={}){methods.get(n)?.(e)},showModal(){assert(!this.open);this.open=true;showed++},close(){if(this.open){this.open=false;this.fire('close')}},closest:()=>({close(){otherDialog=false}})}}
 const $=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)};
 const main=element();
 const document={hidden:false,querySelector:s=>s==='main'?main:s==='dialog[open]'?(otherDialog||$('wordsHint62ew').open||$('wordDialog').open?{}:null):null,addEventListener(n,f){handlers.set('d:'+n,f)}};
 const window={addEventListener(n,f){handlers.set('w:'+n,f)}};
 const ctx=vm.createContext({$,main,document,window,DEV,Date:{now:()=>now},liveUser:user,liveOpen:opened,sharedPuzzle:['a',[],[]],livePuzzle:{id:1},day:'2026-12-29',testMode:true,b:Array.from({length:36},(_,i)=>i<tiles?i:null),find:()=>{reads++;return [{ids:scored}]},gesture:null,picked:null,showAll:false,devStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setInterval:f=>tick=f});
 vm.runInContext(source,ctx);
 function advance(ms){const end=now+ms;while(now+250<=end){now+=250;tick()}if(now<end){now=end;tick()}}
 tick();
 return {ctx,$,main,document,storage,advance,fire:(where,n,e={})=>handlers.get(where+':'+n)?.(e),block:v=>otherDialog=v,get count(){return showed},get reads(){return reads},get highlight(){return $('summary').classList.contains('words-hint62ew')}};
}
let t=setup({tiles:14});t.advance(30000);assert.equal(t.count,0);assert.equal(t.reads,0);
t=setup({scored:Array.from({length:15},(_,i)=>i)});t.advance(20000);assert.equal(t.count,0);
t=setup({scored:[]});t.advance(9750);assert.equal(t.count,0);t.advance(250);assert.equal(t.count,1);assert(t.highlight);
t.advance(20000);assert(t.highlight);assert.equal(t.count,1);
t.$('wordsHintDismiss62ew').fire('click');assert(!t.$('wordsHint62ew').open);assert(t.highlight);t.advance(14750);assert(t.highlight);t.advance(250);assert(!t.highlight);t.advance(60000);assert.equal(t.count,1);
let again=setup({storage:t.storage});again.advance(20000);assert.equal(again.count,0);
let other=setup({storage:t.storage,user:'two'});other.advance(10000);assert.equal(other.count,1);
t=setup();t.advance(8000);t.ctx.b[15]=15;t.advance(250);t.advance(9750);assert.equal(t.count,0);t.advance(250);assert.equal(t.count,1);t.$('wordsHintDismiss62ew').fire('click');t.$('summary').fire('click');assert(!t.highlight);
t=setup();t.advance(6000);t.$('showAll').fire('click');t.advance(20000);assert.equal(t.count,0);
t=setup({blocked:true});t.advance(30000);assert.equal(t.count,0);t.block(false);t.advance(10000);assert.equal(t.count,1);
for(const gate of ['closed','auth','welcome','resting','inert','hidden','picked','gesture','boards','tracing']){
 t=setup();
 if(gate==='closed')t.ctx.liveOpen=false;
 if(gate==='auth')t.$('betaGate').hidden=false;
 if(gate==='welcome')t.$('dailyWelcome').hidden=false;
 if(gate==='resting')t.main.classList.add('resting');
 if(gate==='inert')t.main.inert=true;
 if(gate==='hidden')t.document.hidden=true;
 if(gate==='picked')t.ctx.picked=0;
 if(gate==='gesture')t.ctx.gesture={};
 if(gate==='boards')t.$('myBoards62cx').hidden=false;
 if(gate==='tracing')t.ctx.showAll=true;
 t.advance(20000);assert.equal(t.count,0,gate)
}
t=setup();t.advance(9000);t.fire('d','pointerdown',{pointerId:1});t.advance(20000);assert.equal(t.count,0);t.fire('w','pointerup',{pointerId:1});t.advance(9750);assert.equal(t.count,0);t.advance(250);assert.equal(t.count,1);
t=setup();t.advance(10000);assert(t.highlight);t.ctx.liveOpen=false;t.advance(250);assert(!t.highlight);assert(!t.$('wordsHint62ew').open);
t=setup();t.advance(10000);assert(t.highlight);t.ctx.liveUser='new';t.advance(250);assert(!t.highlight);assert(!t.$('wordsHint62ew').open);t.advance(10000);assert.equal(t.count,2);
t=setup();t.advance(10000);t.$('wordsHintDismiss62ew').fire('click');t.$('devResetWordsHint62ew').fire('click');t.advance(250);t.advance(10000);assert.equal(t.count,2);
t=setup({DEV:false});t.advance(10000);t.$('wordsHintDismiss62ew').fire('click');t.$('devResetWordsHint62ew').fire('click');t.advance(20000);assert.equal(t.count,1);
assert.match(html,/id="wordsHint62ew"/);
assert.match(html,/id="showAll"[^>]*><span[^>]*>See Outlined Words on Board/);
assert.match(css,/#summary\.words-hint62ew\{outline:3px solid #287b58!important/);
console.log('PASS: exact threshold and idle delay, all-scoring board exclusion, overlapping word coverage, one-time persistence and player isolation, prior outlines usage, dialog and session gating, active pointer protection, 15-second cue after dismissal, early click dismissal, DEV reset and LIVE-reset exclusion.');
