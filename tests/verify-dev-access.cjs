const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../js/sync.js','utf8');
const unlock=source.slice(source.indexOf('  async function unlock(name)'),source.indexOf('function retry(t)'));
const login=source.slice(source.indexOf('async function authCall('),source.indexOf('async function upgrade('));
async function run(role){
 const requests=[],status=[],els={devControls57:{hidden:true},secureAccount:{},statsUsername:{},settingsUsername:{}};
 let signedOut=false,refreshes=0;
 const ctx=vm.createContext({DEV:true,client:{
  auth:{getSession:async()=>({data:{session:{user:{id:'test',email:'test@example.invalid'}}}}),signOut:async()=>{signedOut=true}},
  rpc:async(name)=>{requests.push(name);return {data:name==='tl_can_play_dev'?role!=='ordinary':role==='admin',error:null}},
  functions:{invoke:async(name,args)=>{requests.push(name);return {data:{access_token:'mock',refresh_token:'mock'},error:null}}}
 },gate:{hidden:false},main:{inert:true},devAdminAccess:false,boardReady:true,liveUser:null,
 window:{},$:id=>els[id],refreshPuzzle:async()=>{refreshes++},fetchOfficialStats:()=>{},message:s=>status.push(s),clock:()=>{},requestAnimationFrame:()=>{}});
 vm.runInContext(unlock+login,ctx);
 if(role==='ordinary'){
  await assert.rejects(ctx.unlock('Test'),/test player access required/);
  assert(signedOut);assert.equal(refreshes,0);assert(els.devControls57.hidden);
 }else{
  await ctx.unlock('Test');
  assert(!signedOut);assert.equal(refreshes,1);assert(ctx.gate.hidden);
  assert.equal(els.devControls57.hidden,role!=='admin');
  assert.equal(ctx.window.thirtyBetaPlayer,'Test');
 }
 await ctx.authCall('login','dummy-password','Tester');
 assert.equal(requests.at(-1),'player-email-auth');
 await ctx.authCall('upgrade','dummy-password');
 assert.equal(requests.at(-1),'player-auth');
 console.log('PASS',role);
}
(async()=>{for(const role of ['pilot','admin','ordinary'])await run(role)})().catch(e=>{console.error(e);process.exit(1)});
