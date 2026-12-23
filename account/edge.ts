// Additive endpoint. The existing player-auth function is unchanged.
// The native Auth server handles password verification and session issuance.
import { createClient } from 'npm:@supabase/supabase-js@2.89.0';
const url=Deno.env.get('SUPABASE_URL')!, service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, anon=Deno.env.get('SUPABASE_ANON_KEY')!;
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const admin=createClient(url,service,options);
const headers={'Access-Control-Allow-Origin':'https://jasonl-create.github.io','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json','Vary':'Origin'};
const reply=(status:number,body:object)=>new Response(JSON.stringify(body),{status,headers});
const invalid=()=>reply(401,{error:'Invalid email, username or password.'});
const nameOk=(name:string)=>/^[A-Za-z0-9_ -]{3,24}$/.test(name);
const like=(name:string)=>name.replace(/[_%\\]/g,'\\$&');
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply(405,{error:'Method not allowed.'});
 try{
  const raw=await req.text();if(raw.length>4096)return reply(400,{error:'Invalid request.'});
  const body=JSON.parse(raw);
  const name=typeof body.username==='string'?body.username.trim():'';
  if(body.action==='preflight'){
   const code=typeof body.invite==='string'?body.invite.trim().toUpperCase():'';
   if(!nameOk(name)||code.length!==35)return reply(400,{error:'Check your username and invitation.'});
   const {data:invite,error:ie}=await admin.from('invitation_codes').select('code').eq('code',code).is('used_by',null).is('used_at',null).maybeSingle();
   if(ie||!invite)return reply(400,{error:'This invitation is invalid or already used.'});
   const {data:player,error:pe}=await admin.from('players').select('id').ilike('username',like(name)).maybeSingle();
   if(pe)return reply(503,{error:'Unable to check account. Try again.'});
   if(player)return reply(409,{error:'That username is already taken.'});
   return reply(200,{ok:true});
  }
  if(body.action!=='login')return reply(400,{error:'Unknown action.'});
  const password=body.password;
  if(!nameOk(name)||typeof password!=='string'||password.length<8||new TextEncoder().encode(password).length>72)return invalid();
  const {data:player,error:pe}=await admin.from('players').select('id,active').ilike('username',like(name)).maybeSingle();
  if(pe||!player?.active)return invalid();
  const {data:userData,error:ue}=await admin.auth.admin.getUserById(player.id);
  const email=userData?.user?.email;
  if(ue||!email)return invalid();
  const auth=createClient(url,anon,options);
  const {data,error}=await auth.auth.signInWithPassword({email,password});
  if(error||!data.session||data.user?.id!==player.id)return invalid();
  return reply(200,{access_token:data.session.access_token,refresh_token:data.session.refresh_token});
 }catch{return reply(400,{error:'Unable to process request.'});}
});
