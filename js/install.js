// Install suggestion and browser-specific home screen instructions.
(()=>{
 const byId=id=>document.getElementById(id),d=byId('install62dd'),menu=byId('installMenu62dd'),action=byId('installAction62dd'),browserNote=byId('installBrowserNote62di'),steps=byId('installSteps62dd'),gate=byId('betaGate'),main=document.querySelector('main');
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/i.test(ua),mobile=ios||android;
 const safari=ios&&/Safari/i.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|GSA/i.test(ua);
 const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 let prompt=null,shownDay='',installed=false;
 const key='tl-install-choice62dd',today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'});
 function get(){
    try{
      return localStorage.getItem(key)
    }catch{
      return null
    }
  }
 function save(v){
    try{
      localStorage.setItem(key,v)
    }catch{}
  }
 const eligible=()=>mobile&&!standalone()&&!installed;
 function loggedIn(){
    return !!(window.thirtyBetaPlayer&&gate.hidden&&!main.inert)
  }
 function playable(){
    return loggedIn()&&!main.classList.contains('resting')&&byId('dailyWelcome').hidden
  }
 function row(icon,label,detail=''){
    const li=document.createElement('li'),line=document.createElement('div'),symbol=document.createElement('span'),word=document.createElement('span');
    line.className='installStep62di'+((icon==='menu'||icon==='more')?' menuExample62di':'');
    symbol.className='installIcon62di '+icon;
    symbol.setAttribute('aria-hidden','true');
    if(icon==='share')symbol.append(document.createElement('i'));
    word.textContent=label;
    line.append(symbol,word);
    li.append(line);
    if(detail){
      const small=document.createElement('small');
      small.className='installSub62di';
      small.textContent=detail;
      li.append(small)
    }
    return li
  }
 function show(){
  if(!eligible()||!loggedIn()||d.open)return;
  browserNote.hidden=true;
    action.hidden=ios||!prompt;
  if(ios){
      if(!safari){
        browserNote.textContent='If needed, open this page in Safari first.';
        browserNote.hidden=false
      }
   steps.replaceChildren(row('menu','Tap Menu','If Share is already visible, skip to step 2.'),row('share','Share'),row('plus','Add to Home Screen','Turn on Open as Web App if shown, then tap Add.'));
  }else{
      steps.replaceChildren(row('more','Tap browser menu'),row('plus','Install app or Add to Home Screen'),row('check','Confirm installation'))
    }
  d.showModal();
    shownDay=today();
 }
 function hide(v){
    save(v);
    if(d.open)d.close()
  }
 menu.hidden=!eligible();
  menu.onclick=()=>{
    if(!eligible())return;
    menu.closest('dialog').close();
    show()
  };
 window.addEventListener('beforeinstallprompt',e=>{
    if(!eligible()||ios)return;
    e.preventDefault();
    prompt=e;
    if(d.open)action.hidden=false
  });
 window.addEventListener('appinstalled',()=>{
    installed=true;
    prompt=null;
    menu.hidden=true;
    hide('never')
  });
 action.onclick=async()=>{
    if(!prompt||ios)return;
    const p=prompt;
    prompt=null;
    action.hidden=true;
    try{
      await p.prompt();
      const result=await p.userChoice;
      if(result.outcome==='accepted'){
        installed=true;
        menu.hidden=true;
        hide('never')
      }
    }catch{}
  };
 byId('installClose62di').onclick=byId('installLater62dd').onclick=()=>hide(today());
 byId('installNever62dd').onclick=()=>hide('never');
 d.addEventListener('cancel',e=>{
    e.preventDefault();
    hide(today())
  });
 setInterval(()=>{
    if(!eligible()||!playable()||shownDay===today()||get()==='never'||get()===today()||document.querySelector('dialog[open]'))return;
    show()
  },700);
})();
