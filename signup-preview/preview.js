'use strict';
const $=id=>document.getElementById(id);
const invited=new URLSearchParams(location.search).get('invite')==='demo';
$('invite-state').hidden=!invited;
$('code-group').hidden=invited;$('invite-code').disabled=invited;
$('alternate').href=invited?'./':'?invite=demo';
$('alternate').textContent=invited?'Preview entering an existing code':'Preview a shared invitation link';
$('show-password').addEventListener('click',()=>{
  const field=$('password'),visible=field.type==='password';
  field.type=visible?'text':'password';$('show-password').textContent=visible?'Hide':'Show';
  $('show-password').setAttribute('aria-pressed',String(visible));$('show-password').setAttribute('aria-label',visible?'Hide password':'Show password');
});
$('signup').addEventListener('submit',event=>{
  event.preventDefault();const username=$('username').value.trim(),password=$('password').value;
  $('form-status').textContent='';
  if(!/^[A-Za-z0-9_ -]{3,24}$/.test(username)){$('form-status').textContent='Choose 3–24 letters, numbers, spaces, underscores or hyphens.';$('username').focus();return;}
  if(password.length<8||new TextEncoder().encode(password).length>72){$('form-status').textContent='Choose a sample password of 8 characters or more (up to 72 bytes).';$('password').focus();return;}
  if(!invited&&!$('invite-code').value.trim()){$('form-status').textContent='Enter a sample invitation code.';$('invite-code').focus();return;}
  if(!$('region').value){$('form-status').textContent='Choose a state.';$('region').focus();return;}
  // Preview only: no fetch, no auth calls, no cookies, no persistent storage.
  $('welcome-name').textContent=username;$('password').value='';$('invite-code').value='';
  $('registration').hidden=true;$('success').hidden=false;$('again').focus();
});
$('again').addEventListener('click',()=>{
  $('signup').reset();$('welcome-name').textContent='';$('password').type='password';$('show-password').textContent='Show';
  $('show-password').setAttribute('aria-pressed','false');$('show-password').setAttribute('aria-label','Show password');
  $('form-status').textContent='';$('success').hidden=true;$('registration').hidden=false;$('username').focus();
});
