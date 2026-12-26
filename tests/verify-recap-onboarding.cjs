const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const sync=fs.readFileSync(__dirname+'/../js/sync.js','utf8');
const recap=fs.readFileSync(__dirname+'/../js/recap.js','utf8');
const helper=sync.slice(sync.indexOf('  async function playedRecapDay('),sync.indexOf('  let wasOpen62cb='));
const prev={date:'2026-12-07',my_result:null,global_winners:[{username:'Other',score:190}],mystery_words:['EGG'],hint:'Breakfast'};
async function participation({data=prev,rows=[],local=false,statsError=false}={}){
 const calls=[],ctx=vm.createContext({DEV:true,testMode:true,liveUser:'pilot',startedMemory:new Set(),devStorage:{getItem:key=>local&&key==='thirty-started-pilot-test-2026-12-07'?'1':null},window:{},client:{rpc:async name=>{calls.push(name);return name==='tl_dev_latest_transition62bx'?{data}:{data:rows,error:statsError?new Error('offline'):null}}}});
 vm.runInContext(helper,ctx);
 const result=await ctx.window.tlRecapLoad62bz(true);
 return {result,calls};
}
async function display({data=prev,started=false,accepted=false,open=true}={}){
 let timer,accepts=0,loads=0,clocks=0;
 const state={user:'pilot',date:'2026-12-08',open,started,accepted,next:10000};
 const tools={hidden:false},dialog={open:false,querySelector:()=>tools,querySelectorAll:()=>[],removeAttribute(){},setAttribute(){},addEventListener(){},show(){this.open=true},close(){this.open=false},focus(){}};
 const content={innerHTML:'',textContent:'',querySelector:()=>null};
 const other={};
 const ctx=vm.createContext({DEV:true,document:{getElementById:id=>id==='dailyPreview'?dialog:id==='dpContent'?content:other,querySelector:()=>null},window:{tlRecapState62bz:()=>state,tlRecapLoad62bz:async check=>{assert.equal(check,true);loads++;return data},tlRecapAccept62bz:()=>{state.accepted=true;accepts++;return true},tlRecapPaint62ds:()=>{clocks++}},setInterval:fn=>{timer=fn},console});
 vm.runInContext(recap,ctx);
 await timer();
 return {dialog,content,accepts,loads,clocks};
}
(async()=>{
 let x=await participation();assert.equal(x.result.participated,false);assert.equal(x.calls.length,2);
 x=await participation({data:{...prev,my_result:{score:10}}});assert.equal(x.result.participated,true);assert.equal(x.calls.length,1);
 x=await participation({rows:[{date:prev.date,played:true,score:0}]});assert.equal(x.result.participated,true);
 x=await participation({rows:[{date:'2026-12-06',played:true,score:80}]});assert.equal(x.result.participated,false);
 x=await participation({local:true});assert.equal(x.result.participated,true);
 x=await participation({statsError:true});assert.equal(x.result.participated,null);
 let r=await display({data:{...prev,participated:false}});assert.equal(r.accepts,1);assert.equal(r.dialog.open,false);assert.equal(r.clocks,1);
 r=await display({data:{...prev,participated:true}});assert.equal(r.accepts,0);assert.equal(r.dialog.open,true);assert.match(r.content.innerHTML,/START NEW DAY/);
 r=await display({data:{...prev,participated:null}});assert.equal(r.dialog.open,true);assert.equal(r.accepts,0);
 r=await display({started:true});assert.equal(r.loads,0);assert.equal(r.dialog.open,false);
 r=await display({accepted:true});assert.equal(r.loads,0);assert.equal(r.dialog.open,false);
 r=await display({open:false,data:{...prev,date:'2026-12-08',participated:true}});assert.equal(r.dialog.open,true);assert.match(r.content.innerHTML,/Next Game Starts/);assert.match(r.content.innerHTML,/START NEW DAY/);
 r=await display({open:false,data:{...prev,date:'2026-12-08',participated:false}});assert.equal(r.dialog.open,true);assert.match(r.content.innerHTML,/Welcome to Thirty Letters/);assert.match(r.content.innerHTML,/How to Play/);assert.match(r.content.innerHTML,/See latest results/);assert.doesNotMatch(r.content.innerHTML,/Mystery Words Revealed/);
 r.content.onclick({target:{closest:()=>({dataset:{action:'review'}})}});assert.match(r.content.innerHTML,/Mystery Words Revealed/);assert.match(r.content.innerHTML,/Back to welcome/);
 r.content.onclick({target:{closest:()=>({dataset:{action:'waiting'}})}});assert.match(r.content.innerHTML,/Welcome to Thirty Letters/);
 r=await display({open:false,started:true,data:null});assert.equal(r.dialog.open,false);
 r=await display({open:false,data:null});assert.equal(r.dialog.open,true);assert.match(r.content.innerHTML,/Welcome to Thirty Letters/);assert.doesNotMatch(r.content.innerHTML,/See latest results/);
 r=await display({open:false,data:{...prev,date:'2026-12-08',participated:null}});assert.match(r.content.innerHTML,/START NEW DAY/);
 console.log('PASS: first-time and missed-day skip, ranked and zero-score previous-day player recap, same-day resume, offline fallback, closed-day welcome, opt-in results, return to welcome, and unchanged participating-player evening recap.');
})().catch(e=>{console.error(e);process.exit(1)});
