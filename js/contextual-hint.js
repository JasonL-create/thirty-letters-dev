// V62EW: teach outlined words only when the player is likely to benefit.
(()=>{
  const d=$('wordsHint62ew'),words=$('summary'),trace=$('showAll'),main=document.querySelector('main'),gate=$('betaGate');
  if(!d||!words||!trace||!main||!gate)return;
  const idleDelay=10000,highlightDuration=15000,highlightClass='words-hint62ew';
  const remembered=new Set(),pointers=new Set();
  let identity='',boardSignature='',idleSince=Date.now(),highlightUntil=0,hintOwner='';
  const playerKey=()=>liveUser?'tl-contextual-words62ew:'+liveUser:'';
  const context=()=>playerKey()+'|'+day+'|'+(livePuzzle?.id??'')+'|'+testMode;
  function taught(key){
    if(!key)return true;
    if(remembered.has(key))return true;
    try{if(devStorage.getItem(key)==='1'){remembered.add(key);return true}}catch(e){}
    return false
  }
  function remember(key){
    if(!key)return;
    remembered.add(key);
    try{devStorage.setItem(key,'1')}catch(e){}
  }
  function activity(){idleSince=Date.now()}
  function clearHighlight(){highlightUntil=0;words.classList.remove(highlightClass)}
  function basePlayable(){
    return !!liveUser&&!!sharedPuzzle&&liveOpen&&!document.hidden&&gate.hidden&&!main.inert&&!main.classList.contains('resting')&&$('dailyWelcome').hidden
  }
  function canHint(){
    return basePlayable()&&!gesture&&picked===null&&!showAll&&pointers.size===0&&$('myBoards62cx').hidden&&!document.querySelector('dialog[open]')
  }
  function hasUnusedScoringLetter(board,scoredWords){
    let placed=0;
    const scored=new Set(scoredWords.flatMap(w=>w.ids));
    for(let i=0;i<board.length;i++)if(board[i]!=null){placed++;if(placed>=15)break}
    if(placed<15)return false;
    return board.some((tile,i)=>tile!=null&&!scored.has(i))
  }
  function tick(){
    const now=Date.now(),key=playerKey(),nextIdentity=context();
    if(nextIdentity!==identity){
      identity=nextIdentity;
      boardSignature='';
      activity();
      clearHighlight();
      hintOwner='';
      if(d.open)d.close()
    }
    if(!basePlayable()){
      activity();
      clearHighlight();
      if(d.open){hintOwner='';d.close()}
      return
    }
    if(highlightUntil&&(now>=highlightUntil||$('wordDialog').open))clearHighlight();
    // Preserve the cue while the modal is visible, and allow 15 seconds after dismissal.
    if(d.open)return;
    if(taught(key))return;
    const signature=b.join(',');
    if(signature!==boardSignature){boardSignature=signature;activity()}
    if(!canHint()){activity();return}
    // Wait until 10 seconds have elapsed since a gameplay change or interaction.
    if(now-idleSince<idleDelay)return;
    // Read the actual scoring engine, including subwords, diagonals and overlaps.
    // Below the threshold, avoid repeated dictionary scans.
    if(b.filter(id=>id!=null).length<15){activity();return}
    if(!hasUnusedScoringLetter(b,find())){activity();return}
    try{
      d.showModal();
      hintOwner=identity;
      words.classList.add(highlightClass);
      remember(key)
    }catch(e){activity()}
  }
  function dismiss(){if(d.open)d.close()}
  $('wordsHintDismiss62ew').addEventListener('click',dismiss);
  d.addEventListener('close',()=>{
    // A clock/logout/context transition must not leave an old player's cue behind.
    if(hintOwner&&hintOwner===context()&&basePlayable()){
      highlightUntil=Date.now()+highlightDuration;
    }else clearHighlight();
    hintOwner='';
    activity()
  });
  words.addEventListener('click',clearHighlight);
  trace.addEventListener('click',()=>{remember(playerKey());clearHighlight()});
  document.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);activity()},true);
  function pointerEnd(e){pointers.delete(e.pointerId);activity()}
  window.addEventListener('pointerup',pointerEnd,true);
  window.addEventListener('pointercancel',pointerEnd,true);
  document.addEventListener('lostpointercapture',pointerEnd,true);
  document.addEventListener('keydown',activity,true);
  function resetActivity(){pointers.clear();activity()}
  window.addEventListener('blur',resetActivity);
  document.addEventListener('visibilitychange',resetActivity);
  if(DEV)$('devResetWordsHint62ew')?.addEventListener('click',()=>{
    const key=playerKey();
    if(!key)return;
    remembered.delete(key);
    try{devStorage.removeItem(key)}catch(e){}
    clearHighlight();
    hintOwner='';
    if(d.open)d.close();
    boardSignature='';
    activity();
    $('devResetWordsHint62ew').closest('dialog')?.close()
  });
  setInterval(tick,250);
})();
