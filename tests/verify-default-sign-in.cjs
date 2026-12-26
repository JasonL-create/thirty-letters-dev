const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(__dirname+'/../js/sync.js','utf8');
const redirect=s.slice(s.indexOf('function openDevSignIn('),s.indexOf('function retry(t)'));
const check=s.slice(s.indexOf('async function check(){'),s.indexOf('function syncMode(){'));
const logout=s.slice(s.indexOf("$('signOutCancel').onclick"),s.indexOf('async function authCall'));
async function entry({dev=true,session=null,active=true,denied=false,authError=null}={}){
 const calls=[],gate={classList:{add(){},remove(){}},hidden:false},join={disabled:false},fields={hidden:true,querySelectorAll:()=>[]};
 const ctx=vm.createContext({DEV:dev,client:{
  auth:{getSession:async()=>({data:{session},error:authError}),signOut:async()=>{calls.push('local-signout');return {}}},
  from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:active?{username:'Tester',active:true}:null})})})})
 },gate,join,fields,ready:false,window:{supabase:{}},location:{replace:url=>calls.push(['redirect',url])},URLSearchParams,
 message:()=>{},unlock:async()=>{calls.push('unlock');if(denied)throw Error('Private development site: test player access required.')},retry:msg=>calls.push(['retry',msg]),syncMode:()=>calls.push('legacy')});
 vm.runInContext(redirect+check,ctx);await ctx.check();return calls;
}
async function out({dev=true,syncFails=false}={}){
 const calls=[],els={signOutButton:{},signOutStatus:{},secureAccount:{hidden:true},boardSyncStatus:{hidden:true},signOutCancel:{},signOutConfirm:{},signOutDialog:{open:false,showModal(){this.open=true},close(){this.open=false}}};
 const ctx=vm.createContext({DEV:dev,signingOut:false,boardBusy:false,refreshing:false,publishing:false,boardReady:true,boardPending:syncFails,boardBase:'{}',liveOpen:true,lastSent:'match',scoreSubmission62ct:()=>({key:'match'}),hasStarted:()=>true,
 boardTimer:null,boardChannel:null,boardChannelKey:'',boardWakePending:false,liveUser:'tester',livePuzzle:{},window:{},devStorage:{length:0},localStorage:{removeItem:key=>calls.push(['clear',key])},
 $:id=>els[id],clearTimeout:()=>{},boardSync:async()=>calls.push('sync'),publish:async()=>calls.push('publish'),sameBoard:()=>true,boardPayload:()=>({}),
 client:{auth:{signOut:async args=>{calls.push(['signout',args.scope]);return {}}}},location:{replace:url=>calls.push(['redirect',url]),reload:()=>calls.push('reload')},URLSearchParams});
 vm.runInContext(redirect+logout,ctx);els.signOutButton.onclick();assert.equal(els.signOutDialog.open,true);assert.equal(calls.length,0);els.signOutCancel.onclick();assert.equal(els.signOutDialog.open,false);assert.equal(calls.length,0);els.signOutButton.onclick();await els.signOutConfirm.onclick();assert.equal(els.signOutDialog.open,false);return {calls,els};
}
(async()=>{
 const anon=await entry();assert.deepEqual(anon,[['redirect','account/?mode=login&v=62dr']]);
 const signedIn=await entry({session:{user:{id:'test'}}});assert.deepEqual(signedIn,['unlock']);
 const inactive=await entry({session:{user:{id:'test'}},active:false});assert.deepEqual(inactive,['local-signout',['redirect','account/?mode=login&v=62dr']]);
 const denied=await entry({session:{user:{id:'test'}},denied:true});assert.deepEqual(denied,['unlock',['redirect','account/?mode=login&v=62dr&reason=dev-access']]);
 const error=await entry({authError:new Error('Network unavailable')});assert.deepEqual(error,[['retry','Network unavailable']]);
 assert.deepEqual(await entry({dev:false}),['legacy']);
 const result=await out();assert.deepEqual(result.calls,['sync','publish',['signout','local'],['clear','thirty-email-account-test-auth'],['redirect','account/?mode=login&v=62dr&signedout=1']]);
 const failed=await out({syncFails:true});assert.deepEqual(failed.calls,['sync']);assert.match(failed.els.signOutStatus.textContent,/has not synchronized/);
 const live=await out({dev:false});assert.deepEqual(live.calls,['sync','publish',['signout','local'],'reload']);
 console.log('PASS: signed-out entry, existing session, denial, network retry, save-before-sign-out, and unchanged LIVE fallbacks.');
})().catch(e=>{console.error(e);process.exit(1)});
