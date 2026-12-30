// Daily welcome/recap presentation and DEV preview controls.
(()=>{
  const d=document.getElementById('dailyPreview'),c=document.getElementById('dpContent'),btn=document.getElementById('devDailyPreview');
  if(DEV)btn.hidden=false;
  let actual=false,actualState=null,actualMode='',actualKey='',busy=false,lastTry=0,lastTryKey='';
  const tools=d.querySelector('.dp-tools');
const escapeDP=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const logo='<div style="display:flex;align-items:center;gap:7px;text-align:left;font-weight:800;font-size:12px;line-height:1.05"><svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#2e2e2e"/><rect x="6" y="6" width="13" height="13" rx="3" fill="#579a85"/><rect x="21" y="6" width="13" height="13" rx="3" fill="#f9f6ee"/><rect x="6" y="21" width="13" height="13" rx="3" fill="#f9f6ee"/><rect x="21" y="21" width="13" height="13" rx="3" fill="#579a85"/></svg><span>THIRTY<br><span style="color:#1f6b5b">LETTERS</span></span></div>';
function countdownText(st){
    const ms=actual&&st?Math.max(0,DEV?9*3600000:st.next):6*3600000+45*60000;
    const total=Math.max(0,Math.floor(ms/60000));
    return total===0?'Opening…':Math.floor(total/60)+'hrs '+total%60+'min';
}
function render(mode){
    const ready=mode==='morning';
    if(mode==='waiting'){
      c.innerHTML=`<div class="dp-waiting"><h2>Welcome to Thirty Letters!</h2><p class="dp-wait-confirm">You're ready for the next puzzle.</p><p>A new game begins every morning at 6 AM Pacific.</p><hr class="dp-divider"><div class="dp-next-label">Next Game Starts in</div><div class="dp-countdown" data-next-game>${escapeDP(countdownText(actualState))}</div><button class="dp-start" data-action="help">How to Play</button>${previewData?'<button class="dp-link" data-action="review">See latest results</button>':''}</div>`;
      return;
    }
    if(mode==='welcome'||mode==='first-welcome'){
      let hint='Space',target=226;
      try{
        if(sharedPuzzle)hint=puzzleFor(day)[0];
        if(challenge59Data?.date===day)target=challenge59Data.target
      }catch(e){}
      // Reuse the real welcome markup so the DEV preview stays visually identical.
      const welcome=document.querySelector('#dailyWelcome .daily-goal62dt').cloneNode(true);
      welcome.toggleAttribute('data-first-welcome',mode==='first-welcome');
      welcome.querySelector('#welcomeDate').textContent=new Date(day+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
      welcome.querySelector('#welcomeTargetLive').textContent=target??'Unavailable';
      welcome.querySelector('#welcomeHintLive').textContent=hint;
      welcome.querySelector('#startToday').dataset.action='play';
      welcome.querySelector('#welcomeHelpLive').dataset.action='help';
      welcome.querySelector('#firstWelcomeHelp62er').dataset.action='help';
      for(const el of welcome.querySelectorAll('[id]')){
        el.dataset.welcomePart=el.id;
        el.removeAttribute('id');
      }
      c.replaceChildren(welcome);
      return;
    }
const data=previewData;
    if(!data){
      c.textContent='No finalized DEV results loaded.';
      return;
    }
const row=(label,rank,winners,kind)=>{
      const won=rank===1;
      const winner=winners?.length>1?'Multiple':winners?.[0]?.username||'No winner';
      const score=winners?.[0]?.score??'—';
      return `<div class="dp-result"><div class="dp-rank"><span class="dp-rank-label">My Rank</span>${won?'🏆 ':''}${rank==null?'—':'#'+Number(rank).toLocaleString()}</div><div><div class="dp-line"><span>${escapeDP(label)}</span>${won?`<span>${escapeDP(score)}</span>`:''}</div>${won?'':`<div class="dp-line" style="font-size:13px;margin-top:5px"><span>Winner – ${escapeDP(winner)}</span><span>${escapeDP(score)}</span></div>`}<button class="dp-link" data-action="${kind}">See official standings</button></div></div>`
    };
const mine=data.my_result||{};
    c.innerHTML=`<div class="dp-center" style="margin-top:8px"><h2>${ready?"Today's Game Is Ready!":'Next Game Starts in<br><span data-next-game>'+escapeDP(countdownText(actualState))+'</span>'}</h2><button class="dp-start" data-action="welcome" ${ready?'':'disabled'}>START NEW DAY</button><hr class="dp-divider"><div class="dp-script" style="margin-top:0"><img class="dp-heading-art" src="images/wrap.png" alt="That's a Wrap" style="width:220px" width="1174" height="199"></div><h3>${escapeDP(new Date(data.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}))}</h3></div>${row('All Players',mine.global_rank,data.global_winners,'global')}${data.region?row('Region – '+data.region,mine.regional_rank,data.regional_winners,'regional'):''}<div class="dp-center"><h3 style="font-size:16px">Mystery Words Revealed</h3><p class="dp-muted">Hint — ${escapeDP(data.hint||'—')}</p>${(data.mystery_words||[]).map(w=>'<div class="dp-tiles">'+[...w].map(l=>'<span>'+escapeDP(l)+'</span>').join('')+'</div>').join('')}<button class="dp-link" data-action="stats">See My Stats</button>${actual&&actualMode==='waiting'?'<button class="dp-link" data-action="waiting">Back to welcome</button>':''}<p class="dp-muted">${actual?'':simulated?'Simulated results · not saved':'Finalized DEV results · timing preview'}</p></div>`;
  }
let previewData=null,simulated=false;
function simulation(){
    const rows=[['Sample A','Oregon',392],['Sample B','California',392],['Sample C','Oregon',374],['Sample D','Oregon',374],['Sample E','California',286]].map(([username,region,score])=>({username,region,score}));
    for(const r of rows){
      r.global_rank=1+rows.filter(x=>x.score>r.score).length;
      r.regional_rank=1+rows.filter(x=>x.region===r.region&&x.score>r.score).length;
    }
    const mine=rows[2];
    return {date:'2026-12-24',region:mine.region,my_result:mine,global_winners:rows.filter(r=>r.global_rank===1),regional_winners:rows.filter(r=>r.region===mine.region&&r.regional_rank===1),standings:rows,hint:'Soccer',mystery_words:['NET','PASS','GOALS']};
  }

btn.onclick=async()=>{
    if(!DEV||document.getElementById('devControls57').hidden)return;
    if(d.open)d.close();
    d.removeAttribute('data-actual');
    actual=false;
    tools.hidden=false;
    document.getElementById('settingsDialog').close();
    simulated=false;
    previewData=null;
    d.showModal();
    c.textContent="Loading finalized results…";
    try{
      const data=await window.tlLoadDevTransition62();
      if(!d.open||simulated)return;
      previewData=data;
      render("evening")
    }catch(e){
      c.textContent=e.message||String(e)
    }
  };
  d.querySelectorAll('[data-dp]').forEach(b=>b.onclick=()=>render(b.dataset.dp));
  document.getElementById('dpSim').onclick=()=>{
    simulated=true;
    previewData=simulation();
    render('evening')
  };
  document.getElementById('dpClose').onclick=()=>d.close();
  c.onclick=e=>{
    const a=e.target.closest('[data-action]')?.dataset.action;
    if(a==='welcome'){
      if(actual){
        if(window.tlRecapAccept62bz()){
          actual=false;
          d.close();
          d.removeAttribute('data-actual');
          tools.hidden=false;
          window.tlRecapPaint62ds();
        }
      }else render('welcome');
    }
    if(a==='play')d.close();
    if(a==='help'){
      if(!actual)d.close();
      document.getElementById('helpDialog').showModal();
    }
    if(a==='review'&&previewData)render('evening');
    if(a==='waiting')render('waiting');
    if(a==='stats'){
      renderStats();
      document.getElementById('statsDialog').showModal();
      window.tlRecapPaint62ds()
    }
    if(a==='global'||a==='regional'){
      const rows=(previewData?.standings||[]).filter(r=>a==='global'||r.region===previewData.region).sort((x,y)=>(a==='global'?x.global_rank-y.global_rank:x.regional_rank-y.regional_rank)||x.username.localeCompare(y.username));
      c.innerHTML='<h2>Official standings</h2>'+rows.map(r=>`<div class="dp-result"><span>#${escapeDP(a==='global'?r.global_rank:r.regional_rank)}</span><div class="dp-line"><span>${escapeDP(r.username)}</span><span>${escapeDP(r.score)}</span></div></div>`).join('')+'<button class="dp-link" data-action="back">Back to results</button>';
    }
    if(a==='back')render(actual&&actualMode==='morning'?'morning':'evening');
  };
  d.addEventListener('cancel',e=>{
    if(actual)e.preventDefault()
  });
  setInterval(async()=>{
    const st=window.tlRecapState62bz?.();
    if(!st){
      return;
    }
    if(st.open&&(st.started||st.accepted)){
      if(actual){
        if(d.open)d.close();
        d.removeAttribute('data-actual');
        actual=false;
        tools.hidden=false;
        window.tlRecapPaint62ds();
      }
      return;
    }
    if(busy||(!actual&&d.open)||document.querySelector('dialog[open]:not(#dailyPreview)'))return;
    const mode=st.open?'morning':'evening',key=st.user+'|'+st.date+'|'+mode;
    actualState=st;
    if(actual&&d.open&&actualKey===key){
      const h=c.querySelector('[data-next-game]');
      if(h&&!st.open){
        const text=countdownText(st);
        if(h.textContent!==text)h.textContent=text;
      }
      // A not-yet-finalized closed day may become available shortly.
      if(actualMode!=='waiting'||previewData||st.open)return;
    }
    if(lastTryKey===key&&Date.now()-lastTry<3000)return;
    lastTry=Date.now();
    lastTryKey=key;
    busy=true;
    try{
      const data=await window.tlRecapLoad62bz(true);
      const now=window.tlRecapState62bz?.();
      if(!now||now.user!==st.user||now.date!==st.date||now.open!==st.open||now.started&&now.open||now.accepted&&now.open)return;
      const expectedDate=st.open?new Date(Date.parse(st.date+'T12:00:00Z')-86400000).toISOString().slice(0,10):st.date;
      const matching=data?.date===expectedDate;
      if(!matching&&!st.open&&st.started)return;
      if(!matching&&!st.open&&actual&&actualMode==='waiting'&&actualKey===key&&d.open)return;
      if(st.open&&(!matching||data.participated===false)){
        // No previous-day participation: keep start/play separate so today's
        // welcome, challenge and help still appear, with no recap to dismiss.
        window.tlRecapAccept62bz();
        if(actual){
          if(d.open)d.close();
          d.removeAttribute('data-actual');
          actual=false;
          tools.hidden=false;
        }
        window.tlRecapPaint62ds();
        return;
      }
      actual=true;
      d.setAttribute('data-actual','');
      actualKey=key;
      // A closed game with no participation has a useful landing screen,
      // while a completed player's recap remains automatic.
      actualMode=!st.open&&(!matching||data.participated===false)?'waiting':mode;
      previewData=matching?data:null;
      simulated=false;
      tools.hidden=true;
      render(actualMode);
      if(!d.open){
        d.tabIndex=-1;
        d.show();
        d.focus({preventScroll:true});
      }
      window.tlRecapPaint62ds(true);
    }catch(e){
      console.warn('Recap:',e.message)
    }finally{
      busy=false
    }
  },250);
})();
