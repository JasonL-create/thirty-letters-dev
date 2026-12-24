import { createClient } from 'npm:@supabase/supabase-js@2.89.0';
import { pilotEmailHash, pilotCode } from './pilot-config.ts';
const url=Deno.env.get('SUPABASE_URL')!, service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, anon=Deno.env.get('SUPABASE_ANON_KEY')!;
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const admin=createClient(url,service,options);
const headers={'Access-Control-Allow-Origin':'https://jasonl-create.github.io','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json','Vary':'Origin'};
const reply=(status:number,body:object)=>new Response(JSON.stringify(body),{status,headers});
const permitted=async(email:unknown)=>{
 if(typeof email!=='string'||email.length>254)return false;
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email.trim().toLowerCase()));
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')===pilotEmailHash;
};
const invalid=()=>reply(403,{error:'DEV email signup is limited to the designated test account.'});
const like=(name:string)=>name.replace(/[_%\\]/g,'\\$&');
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply(405,{error:'Method not allowed.'});
 try{
  const raw=await req.text();if(raw.length>4096)return reply(400,{error:'Invalid request.'});
  const body=JSON.parse(raw),name=typeof body.username==='string'?body.username.trim():'';
  if(!/^[A-Za-z0-9_ -]{3,24}$/.test(name)||typeof body.region!=='string'||!body.region.trim()||body.region.length>30)
   return reply(400,{error:'Check your username and state.'});
  if(body.action==='preflight'){
   if(!await permitted(body.email))return invalid();
   const {data:invite,error:ie}=await admin.from('invitation_codes').select('code').eq('code',pilotCode).is('used_by',null).is('used_at',null).maybeSingle();
   if(ie)return reply(503,{error:'Unable to check pilot availability. Try again.'});
   if(!invite)return reply(409,{error:'The test account has already been registered. Sign in instead.'});
   const {data:player,error:pe}=await admin.from('players').select('id').ilike('username',like(name)).maybeSingle();
   if(pe)return reply(503,{error:'Unable to check account. Try again.'});
   if(player)return reply(409,{error:'That username is already taken.'});
   return reply(200,{ok:true});
  }
  if(body.action==='finish'){
   const token=req.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
   if(!token)return reply(401,{error:'Sign in with your confirmed email first.'});
   const {data:{user},error}=await admin.auth.getUser(token);
   if(error||!user||user.is_anonymous||!user.email_confirmed_at||!await permitted(user.email))return invalid();
   // The existing registration RPC uses auth.uid() and consumes the single pilot slot transactionally.
   const client=createClient(url,anon,{...options,global:{headers:{Authorization:'Bearer '+token}}});
   const {error:reg}=await client.rpc('tl_register_region58',{p_username:name,p_code:pilotCode,p_region:body.region});
   if(reg){
    if(reg.code==='23505')return reply(409,{error:'That username is already taken or the account has been created. Try signing in.'});
    if(/invitation/i.test(reg.message))return reply(409,{error:'The test account has already been registered. Sign in instead.'});
    return reply(400,{error:'Could not finish registration. Check your username and state and try again.'});
   }
   return reply(200,{ok:true});
  }
  return reply(400,{error:'Unknown action.'});
 }catch{return reply(400,{error:'Unable to process request.'});}
});