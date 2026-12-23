const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('path').join(__dirname,'index.html'),'utf8'),src=fs.readFileSync(require('path').join(__dirname,'preview.js'),'utf8');
assert.match(html,/connect-src 'none'/);assert.match(html,/form-action 'none'/);assert.doesNotMatch(src,/\bfetch\s*\(|localStorage|sessionStorage|XMLHttpRequest/);
function test(query){
 const ids=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],{hidden:false,value:'',type:'password',disabled:false,textContent:'',listeners:{},attrs:{},addEventListener(e,f){this.listeners[e]=f},setAttribute(k,v){this.attrs[k]=v},focus(){},reset(){for(const id of ['username','password','invite-code','region'])ids.get(id).value=''}}]));
 const $=id=>ids.get(id);const context={document:{getElementById:$},location:{search:query},URLSearchParams,TextEncoder};
 vm.runInNewContext(src,context);
 const invited=query==='?invite=demo';assert.equal($('invite-state').hidden,!invited);assert.equal($('invite-code').disabled,invited);
 $('show-password').listeners.click();assert.equal($('password').type,'text');$('show-password').listeners.click();assert.equal($('password').type,'password');
 const submit=()=>$('signup').listeners.submit({preventDefault(){}});
 $('username').value='X';$('password').value='sample-password';$('region').value='Oregon';submit();assert.match($('form-status').textContent,/3–24/);
 $('username').value='SamplePlayer';$('password').value='short';submit();assert.match($('form-status').textContent,/8 characters/);
 $('password').value='sample-password';if(!invited){submit();assert.match($('form-status').textContent,/invitation code/);$('invite-code').value='SAMPLE';}
 $('region').value='';submit();assert.match($('form-status').textContent,/state/);
 $('region').value='Oregon';submit();assert.equal($('success').hidden,false);assert.equal($('registration').hidden,true);assert.equal($('welcome-name').textContent,'SamplePlayer');assert.equal($('password').value,'');
 $('again').listeners.click();assert.equal($('registration').hidden,false);assert.equal($('success').hidden,true);assert.equal($('username').value,'');
}
test('?invite=demo');test('');test('?invite=not-a-real-token');console.log('Signup preview: link, manual code, validation, show/hide, success/reset and no-network checks passed.');
