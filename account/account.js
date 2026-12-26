'use strict';
const $=id=>document.getElementById(id);
const API='https://ssktawhcaxhjqyrzggqo.supabase.co', KEY='sb_publishable_9BfTDwqc0C0WN4zCHfZNOg_ks_aUk1w';
const SESSION_KEY='thirty-email-account-test-auth', PENDING_KEY='thirty-email-account-test-pending';
const callback=location.origin+location.pathname;
const params=new URLSearchParams(location.hash.slice(1));
const query=new URLSearchParams(location.search);
const signedOut=query.get('signedout')==='1'&&!params.has('access_token');
if(signedOut){
 // Explicit sign-out must never recover a stale temporary DEV account session.
 try{localStorage.removeItem(SESSION_KEY);}catch{}
 history.replaceState(null,'',location.pathname+'?mode=login&v=62dr');
}
const legacyLink=params.has('invite')||query.has('invite');
if(legacyLink)history.replaceState(null,'',location.pathname+'?mode=signup');
sessionStorage.removeItem('thirty-test-invite');
let mode=!signedOut&&(legacyLink||query.get('mode')==='signup')?'signup':'login', busy=false, client, currentUser=null, resendEmail='', pending=null;
try{pending=JSON.parse(localStorage.getItem(PENDING_KEY)||'null')}catch{}
function savePending(value){pending=value;if(value)localStorage.setItem(PENDING_KEY,JSON.stringify(value));else localStorage.removeItem(PENDING_KEY);}
function field(name,shown,required=shown){$(name+'-field').hidden=!shown;$(name).disabled=!shown;$(name).required=required;}
function status(s){$('status').textContent=s;}
function clearPassword(){$('password').value='';$('password').type='password';$('show-password').setAttribute('aria-pressed','false');$('show-password').setAttribute('aria-label','Show password');$('show-password').firstElementChild.textContent='Show';}
function show(next){
 mode=next;status('');$('message-panel').hidden=true;$('account-form').hidden=false;$('switch-row').hidden=false;
 const signup=next==='signup', login=next==='login', reset=next==='reset', finish=next==='finish', recovery=next==='recovery';
 $('heading').textContent=signup?'Create Your Account':login?'Sign In':reset?'Reset Password':finish?'Finish Your Account':'Choose a New Password';
 $('switch-row').hidden=finish||recovery;
 $('switch-mode').textContent=login?'Create Your Account':'Sign In';
 field('email',signup||reset);
 field('username',signup||finish);
 field('identifier',login);
 field('password',signup||login||recovery);
 field('region',signup||finish);
 $('password').autocomplete=login?'current-password':'new-password';
 $('password').placeholder=login?'Enter your password':'At least 8 characters';
 $('submit').textContent=signup?'Create Account':login?'Sign In':reset?'Send Reset Email':finish?'Create Account':'Save Password';
 $('forgot').hidden=!login;
 clearPassword();
}
function message(title,body,button,action,allowResend=false){
 $('heading').textContent=title;$('switch-row').hidden=true;$('account-form').hidden=true;$('message-panel').hidden=false;
 $('message-text').textContent=body;$('message-action').textContent=button;$('message-action').onclick=action;
 $('resend').hidden=!allowResend;$('message-status').textContent='';
}
function readable(error){
 const msg=String(error?.message||'');
 if(/not authorized|not permitted|error sending|smtp/i.test(msg))return 'Email could not be delivered. During this test, use a Supabase team email or configure a mail sender.';
 if(/rate limit|too many/i.test(msg))return 'Too many attempts. Please wait a little and try again.';
 if(/confirmation is disabled/i.test(msg))return msg;
 if(/email not confirmed|email address not confirmed/i.test(msg))return 'Check your inbox and confirm your email before signing in.';
 if(/invalid login credentials/i.test(msg))return 'Invalid email, username or password.';
 return msg||'Something went wrong. Please try again.';
}
async function edge(action,body,endpoint='player-email-auth'){
 const {data,error}=await client.functions.invoke(endpoint,{body:{action,...body}});
 if(error){let detail;try{detail=await error.context.json()}catch{}throw new Error(detail?.error||'Unable to connect. Please try again.');}
 if(data?.error)throw new Error(data.error);return data;
}
function validEmail(email){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&!email.endsWith('@players.thirtyletters.invalid');}
function profile(){
 const username=$('username').value.trim(),region=$('region').value;
 if(!/^[A-Za-z0-9_ -]{3,24}$/.test(username))throw Error('Choose a username with 3–24 letters, numbers, spaces, underscores or hyphens.');
 if(!region)throw Error('Select your state.');
 return {username,region};
}
function password(){const p=$('password').value;if(p.length<8||new TextEncoder().encode(p).length>72)throw Error('Use at least 8 characters, up to 72 bytes.');return p;}
async function checkActive(){
 const {data,error}=await client.from('players').select('username,active').eq('id',currentUser.id).maybeSingle();
 if(error)throw error;return data;
}
async function play(){
 $('message-action').disabled=true;
 try{
  const {data:{session},error}=await client.auth.getSession();if(error||!session)throw Error('Sign in again.');
  await client.auth.stopAutoRefresh();
  const game=window.supabase.createClient(API,KEY,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'thirty-private-dev-auth'}});
  const result=await game.auth.setSession({access_token:session.access_token,refresh_token:session.refresh_token});if(result.error)throw result.error;
  // Transfer ownership of this local session to the DEV game. Do not revoke it.
  localStorage.removeItem(SESSION_KEY);
  location.replace('../?v=62dr');
 }catch(e){try{await client.auth.startAutoRefresh();}catch{}$('message-status').textContent=readable(e);$('message-action').disabled=false;}
}
async function signOut(){
 await client.auth.signOut({scope:'local'});currentUser=null;show('login');
}
async function ready(user){
 currentUser=user;
 const player=await checkActive();
 if(player?.active){
  const access=await client.rpc('tl_can_play_dev');
  if(access.error)throw access.error;
  if(access.data!==true){
   await signOut();
   status('This account does not have access to private DEV testing.');
   return;
  }
  if(pending?.email===user.email)savePending(null);
  message('Welcome, '+player.username+'!','Opening today’s game…','Play Thirty Letters',play);
  await play();
  return;
 }
 if(player&&!player.active){await signOut();status('This player account is not active.');return;}
 if(!user.email||user.email.endsWith('@players.thirtyletters.invalid')){await signOut();status('No player account was found.');return;}
 if(!user.email_confirmed_at){await signOut();status('Confirm your email before finishing registration.');return;}
 if(pending?.email===user.email&&pending.confirmationDisabled){await signOut();status('Email confirmation was disabled for this test account. Enable confirmation and use a fresh test email.');return;}
 // The confirmation link can open in a different email/browser app. The
 // verified Auth user's signup details are sufficient to populate the form;
 // the backend still independently checks eligibility and the requested profile.
 const details=pending?.email===user.email?pending:user.user_metadata||{};
 $('username').value=String(details.username||'').slice(0,24);
 $('region').value=details.region||'';
 show('finish');
 if(/^[A-Za-z0-9_ -]{3,24}$/.test($('username').value.trim())&&$('region').value){
  try{await finish();}catch(e){status(readable(e));}
 }
}
async function finish(){
 const info=profile();await edge('finish',info,'player-email-pilot');
 savePending(null);await ready(currentUser);
}
async function submit(){
 if(busy)return;busy=true;$('submit').disabled=true;status('Connecting…');
 try{
  if(mode==='signup'){
   const email=$('email').value.trim().toLowerCase(),info=profile(),pass=password();if(!validEmail(email))throw Error('Enter a valid email address.');
   await edge('preflight',{...info,email},'player-email-pilot');
   const {data,error}=await client.auth.signUp({email,password:pass,options:{emailRedirectTo:callback,data:{username:info.username,region:info.region}}});
   clearPassword();if(error)throw error;savePending({email,...info});resendEmail=email;
   if(data.session){savePending({email,...info,confirmationDisabled:true});await client.auth.signOut({scope:'local'});throw Error('Email confirmation is disabled on the backend. Enable Confirm email before continuing the pilot. The test slot was not used.');}
   message('Check Your Email','Open the confirmation email to verify your account and start playing. If you don’t see it, check your junk or spam folder.','Sign In',()=>{show('login');$('identifier').value=email;},true);
   $('resend').textContent='Resend confirmation';$('resend').onclick=async()=>{
    $('resend').disabled=true;$('message-status').textContent='Sending…';
    try{const {error}=await client.auth.resend({type:'signup',email:resendEmail,options:{emailRedirectTo:callback}});if(error)throw error;$('message-status').textContent='If another email can be sent, check your inbox.';}catch(e){$('message-status').textContent=readable(e);}finally{$('resend').disabled=false;}
   };
  }else if(mode==='login'){
   const identifier=$('identifier').value.trim(),pass=$('password').value;
   if(!identifier||!pass)throw Error('Enter your email or username and password.');
   let result;
   if(identifier.includes('@')){if(!validEmail(identifier.toLowerCase()))throw Error('Enter a valid email address.');result=await client.auth.signInWithPassword({email:identifier.toLowerCase(),password:pass});}
   else{let tokens=await edge('login',{username:identifier,password:pass});result=await client.auth.setSession({access_token:tokens.access_token,refresh_token:tokens.refresh_token});}
   clearPassword();if(result.error)throw result.error;await ready(result.data.user||result.data.session.user);
  }else if(mode==='finish'){await finish();}
  else if(mode==='reset'){
   const email=$('email').value.trim().toLowerCase();if(!validEmail(email))throw Error('Enter the email on your account.');
   const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:callback});if(error)throw error;
   message('Check Your Email','If that email has an account, you will receive a password reset link.','Sign In',()=>show('login'));
  }else if(mode==='recovery'){
   const {data,error}=await client.auth.updateUser({password:password()});clearPassword();if(error)throw error;await ready(data.user);
  }
  if(!$('account-form').hidden&&mode!=='finish'&&$('status').textContent==='Connecting…')status('');
 }catch(e){status(readable(e));}
 finally{busy=false;$('submit').disabled=false;}
}
$('account-form').addEventListener('submit',e=>{e.preventDefault();submit();});
$('switch-mode').onclick=()=>{if(!busy)show(mode==='login'?'signup':'login');};
$('forgot').onclick=()=>{if(!busy){const id=$('identifier').value.trim();show('reset');if(validEmail(id))$('email').value=id;}};
$('show-password').onclick=()=>{const visible=$('password').type==='password';$('password').type=visible?'text':'password';$('show-password').firstElementChild.textContent=visible?'Hide':'Show';$('show-password').setAttribute('aria-pressed',String(visible));$('show-password').setAttribute('aria-label',visible?'Hide password':'Show password');};
(async()=>{
 show(mode);
 if(!window.supabase){status('Connection library could not load. Reload this page.');$('submit').disabled=true;return;}
 client=window.supabase.createClient(API,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:SESSION_KEY,flowType:'implicit'}});
 $('submit').disabled=true;
 try{
  let recovery=params.get('type')==='recovery';
  client.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY'){recovery=true;show('recovery');}});
  const {data,error}=await client.auth.getSession();if(error)throw error;
  if(params.get('error'))throw Error('That email link is expired or invalid. Sign in or request a new link.');
  if(recovery&&data.session){currentUser=data.session.user;show('recovery');}
  else if(data.session&&!signedOut){await ready(data.session.user);}
  else if(query.get('reason')==='dev-access')status('This account does not have access to private DEV testing.');
 }catch(e){status(readable(e));}finally{$('submit').disabled=false;}
})();
