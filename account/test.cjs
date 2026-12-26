const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8'),js=fs.readFileSync(__dirname+'/account.js','utf8');
const tick=()=>new Promise(r=>setImmediate(r));
async function setup({hash='',search='',initial=null,signupSession=null,active=true,preflightError=false,transferError=false,pendingData=null,devAccess=true}={}){
 const elements=new Map(),storage=new Map(),calls=[];
 for(const match of html.matchAll(/id="([^"]+)"/g)){const id=match[1];elements.set(id,{id,value:'',hidden:false,disabled:false,required:false,textContent:'',type:id==='password'?'password':'text',firstElementChild:{textContent:'Show'},setAttribute(){},addEventListener(name,fn){this[name]=fn;}});}
 const $=id=>{assert(elements.has(id),id);return elements.get(id);};
 let registered=active,authSession=initial;if(pendingData)storage.set('thirty-email-account-test-pending',JSON.stringify(pendingData));
 const session={access_token:'test-token',refresh_token:'test-refresh',user:{id:'player-1',email:'trial@example.test',email_confirmed_at:'now',user_metadata:{username:'Trial',region:'Oregon'}}};
 const auth={
  getSession:async()=>({data:{session:authSession}}),onAuthStateChange:()=>{},
  signUp:async args=>{calls.push(['signup',args]);return {data:{session:signupSession}};},
  signInWithPassword:async args=>{calls.push(['email login',args]);authSession=session;return {data:{user:session.user,session}};},
  setSession:async args=>{calls.push(['session',args]);authSession=session;return {data:{user:session.user,session}};},
  signOut:async()=>{calls.push(['signout']);authSession=null;return {}},
  stopAutoRefresh:async()=>{calls.push(['stop refresh'])},startAutoRefresh:async()=>{calls.push(['start refresh'])},
  resetPasswordForEmail:async (email,opts)=>{calls.push(['reset',email,opts]);return {}},
  updateUser:async()=>({data:{user:session.user}}),resend:async()=>({})
 };
 const client={auth,functions:{invoke:async(name,args)=>{calls.push(['edge',name,args]);if(preflightError&&args.body.action==='preflight')return {data:{error:'DEV email signup is limited to the designated test account.'}};if(args.body.action==='finish')registered=true;return {data:{ok:true,access_token:'test-token',refresh_token:'test-refresh'}}}},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:registered?{username:'Trial',active:true}:null})})})}),rpc:async(...args)=>{calls.push(['rpc',...args]);return {data:devAccess}}};
 const store={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const ctx={document:{getElementById:$},window:{supabase:{createClient:(url,key,options)=>options.auth.storageKey==='thirty-private-dev-auth'?{auth:{setSession:async args=>{calls.push(['game session',args]);return transferError?{error:new Error('Test transfer failure')}:{data:{session}}}}}:client}},location:{origin:'https://jasonl-create.github.io',pathname:'/thirty-letters-dev/account/',hash,search,replace(url){calls.push(['navigate',url])}},history:{replaceState(){}},sessionStorage:store,localStorage:store,URLSearchParams,TextEncoder,console};
 vm.createContext(ctx);vm.runInContext(js,ctx);await tick();return {$,calls,ctx};
}
(async()=>{
 let t=await setup({search:'?mode=signup'});
 assert.equal(t.$('heading').textContent,'Create Your Account');assert.equal(html.includes('id="invite-field"'),false);
 t.$('email').value='trial@example.test';t.$('username').value='Trial';t.$('password').value='Sample-only-password';t.$('region').value='Oregon';
 await vm.runInContext('submit()',t.ctx);
 assert.equal(t.calls[0][1],'player-email-pilot');assert.equal(t.calls[0][2].body.action,'preflight');assert.equal('invite' in t.calls[0][2].body,false);assert.equal(t.calls[1][0],'signup');assert.equal(t.$('heading').textContent,'Check Your Email');assert.match(t.$('message-text').textContent,/junk or spam/);assert.equal(t.$('password').value,'');assert.equal(t.calls.some(x=>x[0]==='rpc'),false);
 t=await setup();assert.equal(t.$('heading').textContent,'Sign In');assert.equal(t.$('identifier-field').hidden,false);assert.equal(t.$('email-field').hidden,true);
 t.$('identifier').value='Trial';t.$('password').value='Sample-only-password';await vm.runInContext('submit()',t.ctx);assert.equal(t.calls[0][2].body.action,'login');assert.equal(t.$('heading').textContent,'Welcome, Trial!');assert.deepEqual(t.calls.find(x=>x[0]==='navigate'),['navigate','../?v=62dr']);
 t=await setup();t.$('identifier').value='trial@example.test';t.$('password').value='Sample-only-password';await vm.runInContext('submit()',t.ctx);assert.equal(t.calls[0][0],'email login');assert(t.calls.some(x=>x[0]==='navigate'));
 t=await setup();t.$('identifier').value='trial@example.test';t.$('forgot').onclick();assert.equal(t.$('heading').textContent,'Reset Password');await vm.runInContext('submit()',t.ctx);assert.equal(t.calls[0][0],'reset');assert.equal(t.$('heading').textContent,'Check Your Email');
 t=await setup({hash:'#invite='+('A'.repeat(35)),signupSession:{user:{id:'test'}}});t.$('email').value='trial@example.test';t.$('username').value='Trial';t.$('password').value='Sample-only-password';t.$('region').value='Oregon';await vm.runInContext('submit()',t.ctx);assert.match(t.$('status').textContent,/confirmation is disabled/);assert.equal(t.calls.some(x=>x[0]==='rpc'),false);
 t=await setup({search:'?mode=signup',preflightError:true});t.$('email').value='other@example.test';t.$('username').value='Trial';t.$('password').value='Sample-only-password';t.$('region').value='Oregon';await vm.runInContext('submit()',t.ctx);assert.equal(t.calls.some(x=>x[0]==='signup'),false);assert.match(t.$('status').textContent,/limited to the designated test account/);
 t=await setup({active:false});t.$('identifier').value='trial@example.test';t.$('password').value='Sample-only-password';await vm.runInContext('submit()',t.ctx);assert.equal(t.calls[1][1],'player-email-pilot');assert.equal(t.calls[1][2].body.action,'finish');assert.equal(t.$('heading').textContent,'Welcome, Trial!');assert(t.calls.some(x=>x[0]==='navigate'));
 const verifiedSession={access_token:'verified-token',refresh_token:'verified-refresh',user:{id:'player-1',email:'trial@example.test',email_confirmed_at:'now',user_metadata:{username:'Trial',region:'Oregon'}}};
 // Email links opened in a different browser still finish registration and enter gameplay.
 t=await setup({hash:'#type=signup',initial:verifiedSession,active:false});
 assert.equal(t.calls[0][1],'player-email-pilot');assert.equal(t.calls[0][2].body.action,'finish');assert.deepEqual(t.calls.find(x=>x[0]==='game session')[1].access_token,'verified-token');assert(t.calls.some(x=>x[0]==='navigate'));
 t=await setup({hash:'#type=signup',initial:verifiedSession,active:false,pendingData:{email:'trial@example.test',username:'Trial',region:'Oregon'}});
 assert(t.calls.some(x=>x[0]==='navigate'));assert.equal(t.calls.filter(x=>x[0]==='edge'&&x[2].body.action==='finish').length,1);
 // A transfer failure keeps the retry button and account session available.
 t=await setup({initial:verifiedSession,transferError:true});
 assert.equal(t.calls.some(x=>x[0]==='navigate'),false);assert.equal(t.$('message-action').disabled,false);assert.match(t.$('message-status').textContent,/Test transfer failure/);assert(t.calls.some(x=>x[0]==='start refresh'));
 // Opening the signed-out account page cannot automatically hand off a stale session.
 t=await setup({search:'?mode=login&v=4&signedout=1',initial:verifiedSession});
 assert.equal(t.$('heading').textContent,'Sign In');assert.equal(t.calls.some(x=>x[0]==='navigate'),false);
 // Normal active player login still needs the existing DEV access check.
 t=await setup({devAccess:false});t.$('identifier').value='trial@example.test';t.$('password').value='Sample-only-password';await vm.runInContext('submit()',t.ctx);
 assert.match(t.$('status').textContent,/does not have access/);assert.equal(t.calls.some(x=>x[0]==='navigate'),false);assert(t.calls.some(x=>x[0]==='signout'));
 console.log('PASS: signup, verified handoff, email/username sign-in, reset, transfer retry, explicit sign-out and private DEV access guard.');
})().catch(e=>{console.error(e);process.exitCode=1});
