const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8'),js=fs.readFileSync(__dirname+'/account.js','utf8');
const tick=()=>new Promise(r=>setImmediate(r));
async function setup({hash='',search='',initial=null,signupSession=null,active=true,preflightError=false}={}){
 const elements=new Map(),storage=new Map(),calls=[];
 for(const match of html.matchAll(/id="([^"]+)"/g)){const id=match[1];elements.set(id,{id,value:'',hidden:false,disabled:false,required:false,textContent:'',type:id==='password'?'password':'text',firstElementChild:{textContent:'Show'},setAttribute(){},addEventListener(name,fn){this[name]=fn;}});}
 const $=id=>{assert(elements.has(id),id);return elements.get(id);};
 let registered=active;
 const session={access_token:'test-token',refresh_token:'test-refresh',user:{id:'player-1',email:'trial@example.test',email_confirmed_at:'now',user_metadata:{username:'Trial',region:'Oregon'}}};
 const auth={
  getSession:async()=>({data:{session:initial}}),onAuthStateChange:()=>{},
  signUp:async args=>{calls.push(['signup',args]);return {data:{session:signupSession}};},
  signInWithPassword:async args=>{calls.push(['email login',args]);return {data:{user:session.user,session}};},
  setSession:async args=>{calls.push(['session',args]);return {data:{user:session.user,session}};},
  signOut:async()=>{calls.push(['signout']);return {}},
  resetPasswordForEmail:async (email,opts)=>{calls.push(['reset',email,opts]);return {}},
  updateUser:async()=>({data:{user:session.user}}),resend:async()=>({})
 };
 const client={auth,functions:{invoke:async(name,args)=>{calls.push(['edge',name,args]);if(preflightError&&args.body.action==='preflight')return {data:{error:'DEV email signup is limited to the designated test account.'}};if(args.body.action==='finish')registered=true;return {data:{ok:true,access_token:'test-token',refresh_token:'test-refresh'}}}},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:registered?{username:'Trial',active:true}:null})})})}),rpc:async(...args)=>{calls.push(['rpc',...args]);return {}}};
 const store={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const ctx={document:{getElementById:$},window:{supabase:{createClient:()=>client}},location:{origin:'https://jasonl-create.github.io',pathname:'/thirty-letters-dev/account/',hash,search,assign(){}},history:{replaceState(){}},sessionStorage:store,localStorage:store,URLSearchParams,TextEncoder,console};
 vm.createContext(ctx);vm.runInContext(js,ctx);await tick();return {$,calls,ctx};
}
(async()=>{
 let t=await setup({search:'?mode=signup'});
 assert.equal(t.$('heading').textContent,'Create Your Account');assert.equal(html.includes('id="invite-field"'),false);
 t.$('email').value='trial@example.test';t.$('username').value='Trial';t.$('password').value='Sample-only-password';t.$('region').value='Oregon';
 await vm.runInContext('submit()',t.ctx);
 assert.equal(t.calls[0][1],'player-email-pilot');assert.equal(t.calls[0][2].body.action,'preflight');assert.equal('invite' in t.calls[0][2].body,false);assert.equal(t.calls[1][0],'signup');assert.equal(t.$('heading').textContent,'Check Your Email');assert.equal(t.$('password').value,'');assert.equal(t.calls.some(x=>x[0]==='rpc'),false);
 t=await setup();assert.equal(t.$('heading').textContent,'Sign In');assert.equal(t.$('identifier-field').hidden,false);assert.equal(t.$('email-field').hidden,true);
 t.$('identifier').value='Trial';t.$('password').value='Sample-only-password';await vm.runInContext('submit()',t.ctx);assert.equal(t.calls[0][2].body.action,'login');assert.equal(t.$('heading').textContent,'Welcome, Trial!');
 t=await setup();t.$('identifier').value='trial@example.test';t.$('password').value='Sample-only-password';await vm.runInContext('submit()',t.ctx);assert.equal(t.calls[0][0],'email login');
 t=await setup();t.$('identifier').value='trial@example.test';t.$('forgot').onclick();assert.equal(t.$('heading').textContent,'Reset Password');await vm.runInContext('submit()',t.ctx);assert.equal(t.calls[0][0],'reset');assert.equal(t.$('heading').textContent,'Check Your Email');
 t=await setup({hash:'#invite='+('A'.repeat(35)),signupSession:{user:{id:'test'}}});t.$('email').value='trial@example.test';t.$('username').value='Trial';t.$('password').value='Sample-only-password';t.$('region').value='Oregon';await vm.runInContext('submit()',t.ctx);assert.match(t.$('status').textContent,/confirmation is disabled/);assert.equal(t.calls.some(x=>x[0]==='rpc'),false);
 t=await setup({search:'?mode=signup',preflightError:true});t.$('email').value='other@example.test';t.$('username').value='Trial';t.$('password').value='Sample-only-password';t.$('region').value='Oregon';await vm.runInContext('submit()',t.ctx);assert.equal(t.calls.some(x=>x[0]==='signup'),false);assert.match(t.$('status').textContent,/limited to the designated test account/);
 t=await setup({active:false});t.$('identifier').value='trial@example.test';t.$('password').value='Sample-only-password';await vm.runInContext('submit()',t.ctx);assert.equal(t.$('heading').textContent,'Finish Your Account');await vm.runInContext('submit()',t.ctx);assert.equal(t.calls[1][1],'player-email-pilot');assert.equal(t.calls[1][2].body.action,'finish');assert.equal(t.$('heading').textContent,'Welcome, Trial!');
 console.log('PASS: no-code signup, pilot guard, confirmation pending, verified completion, legacy login, email login, reset, confirmation-disabled guard.');
})().catch(e=>{console.error(e);process.exitCode=1});
