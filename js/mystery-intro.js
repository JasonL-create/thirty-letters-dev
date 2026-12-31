// V62FD: one-time discovery tutorial, scoped to the player and browser.
// Gameplay explicitly queues this after a genuine new word; cloud restores never queue it.
(()=>{
  const dialog=$('mysteryIntro62fd'),main=document.querySelector('main'),gate=$('betaGate');
  if(!dialog||!main||!gate)return;
  const remembered=new Set();
  const key=()=>liveUser?'tl-mystery-intro62fd:'+liveUser:'';
  const identity=()=>JSON.stringify([liveUser,day,livePuzzle?.id,testMode]);
  let pending=null,owner='';
  function shown(k){
    if(!k)return true;
    if(remembered.has(k))return true;
    try{if(devStorage.getItem(k)==='1'){remembered.add(k);return true}}catch(e){}
    return false
  }
  function mark(k){
    remembered.add(k);
    try{devStorage.setItem(k,'1')}catch(e){}
  }
  function available(){
    return !!liveUser&&!!sharedPuzzle&&liveOpen&&gate.hidden&&!main.inert&&!main.classList.contains('resting')&&$('dailyWelcome').hidden
  }
  function drain(){
    if(dialog.open&&owner&&(!available()||owner!==identity())){owner='';dialog.close()}
    if(!pending)return;
    if(!available()||identity()!==pending.identity||shown(pending.key)){pending=null;return}
    if(Date.now()<pending.after||document.hidden||gesture||picked!==null||showAll||document.querySelector('dialog[open]'))return;
    // Leave a short moment for the discovered letters' existing red flash to appear.
    try{
      dialog.showModal();
      owner=pending.identity;
      mark(pending.key);
      pending=null
    }catch(e){}
  }
  window.tlMysteryIntro62fd=()=>{
    const k=key();
    if(!available()||shown(k)||pending?.identity===identity())return;
    pending={key:k,identity:identity(),after:Date.now()+450}
  };
  $('mysteryIntroDismiss62fd').addEventListener('click',()=>{if(dialog.open)dialog.close()});
  dialog.addEventListener('close',()=>{owner=''});
  // Poll only a pending notification; no additional scoring or network calls.
  setInterval(drain,150);
  if(DEV)$('devPreviewMysteryIntro62fd')?.addEventListener('click',()=>{
    $('devPreviewMysteryIntro62fd').closest('dialog')?.close();
    if(!dialog.open){owner='';dialog.showModal()}
  })
})();
