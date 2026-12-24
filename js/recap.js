// Daily welcome/recap presentation and DEV preview controls.
(()=>{
  const d=document.getElementById('dailyPreview'),c=document.getElementById('dpContent'),btn=document.getElementById('devDailyPreview');
  if(DEV)btn.hidden=false;
  let actual=false,actualState=null,actualMode='',actualKey='',busy=false,lastTry=0,lastTryKey='';
  const tools=d.querySelector('.dp-tools');
const escapeDP=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const logo='<div style="display:flex;align-items:center;gap:7px;text-align:left;font-weight:800;font-size:12px;line-height:1.05"><svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#2e2e2e"/><rect x="6" y="6" width="13" height="13" rx="3" fill="#579a85"/><rect x="21" y="6" width="13" height="13" rx="3" fill="#f9f6ee"/><rect x="6" y="21" width="13" height="13" rx="3" fill="#f9f6ee"/><rect x="21" y="21" width="13" height="13" rx="3" fill="#579a85"/></svg><span>THIRTY<br><span style="color:#1f6b5b">LETTERS</span></span></div>';
function render(mode){
    const ready=mode==='morning';
    if(mode==='welcome'){
      let hint='Space',target=226;
      try{
        if(sharedPuzzle)hint=puzzleFor(day)[0];
        if(challenge59Data?.date===day)target=challenge59Data.target
      }catch(e){}
      c.innerHTML=`<div class="dp-center"><div class="dp-script"><img class="dp-heading-art" src="images/welcome.png" alt="Welcome to" style="width:190px" width="380" height="64"></div><h2>Thirty Letters</h2><p>We all get the same 30 letters to build words and score points, but how you use them is up to you.</p><p><b>Good Luck!</b></p><p class="dp-muted">Today's game ends at 9 PM Pacific.</p><div class="dp-quests"><b>TODAY'S SIDE QUESTS</b><p>Find three mystery words to earn extra points.</p><div class="dp-muted">Today's hint is</div><h2 style="color:#1f6b5b">– ${escapeDP(hint)} –</h2><hr><p>Reach today's point challenge.</p><h2 style="color:#1f6b5b">– ${escapeDP(target)} –</h2></div><button class="dp-start" data-action="play">START PLAYING</button><button class="dp-link" data-action="help">Learn More About the Game</button></div>`;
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
    c.innerHTML=`<div class="dp-center" style="margin-top:8px"><h2>${ready?"Today's Game Is Ready!":actual?'Next Game Starts in<br>'+Math.floor(Math.max(0,DEV?9*3600000:actualState.next)/3600000)+'hrs '+Math.floor(Math.max(0,DEV?9*3600000:actualState.next)%3600000/60000)+'min':"Next Game Starts in<br>6hrs 45min"}</h2><button class="dp-start" data-action="welcome" ${ready?'':'disabled'}>START NEW DAY</button><hr style="border:0;border-top:2px solid #2e2e2e;margin:24px 0"><div class="dp-script" style="margin-top:0"><img class="dp-heading-art" src="images/wrap.png" alt="That's a Wrap" style="width:220px" width="1174" height="199"></div><h3>${escapeDP(new Date(data.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}))}</h3></div>${row('All Players',mine.global_rank,data.global_winners,'global')}${data.region?row('Region – '+data.region,mine.regional_rank,data.regional_winners,'regional'):''}<div class="dp-center"><h3 style="font-size:16px">Mystery Words Revealed</h3><p class="dp-muted">Hint — ${escapeDP(data.hint||'—')}</p>${(data.mystery_words||[]).map(w=>'<div class="dp-tiles">'+[...w].map(l=>'<span>'+escapeDP(l)+'</span>').join('')+'</div>').join('')}<button class="dp-link" data-action="stats">See My Stats</button><p class="dp-muted">${actual?'':simulated?'Simulated results · not saved':'Finalized DEV results · timing preview'}</p></div>`;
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
          clock();
        }
      }else render('welcome');
    }
    if(a==='play')d.close();
    if(a==='help'){
      d.close();
      document.getElementById('helpDialog').showModal()
    }
    if(a==='stats'){
      renderStats();
      document.getElementById('statsDialog').showModal();
      clock()
    }
    if(a==='global'||a==='regional'){
      const rows=(previewData?.standings||[]).filter(r=>a==='global'||r.region===previewData.region).sort((x,y)=>(a==='global'?x.global_rank-y.global_rank:x.regional_rank-y.regional_rank)||x.username.localeCompare(y.username));
      c.innerHTML='<h2>Official standings</h2>'+rows.map(r=>`<div class="dp-result"><span>#${escapeDP(a==='global'?r.global_rank:r.regional_rank)}</span><div class="dp-line"><span>${escapeDP(r.username)}</span><span>${escapeDP(r.score)}</span></div></div>`).join('')+'<button class="dp-link" data-action="back">Back to results</button>';
    }
    if(a==='back')render(actual?actualMode:'evening');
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
        clock();
      }
      return;
    }
    if(busy||(!actual&&d.open)||document.querySelector('dialog[open]:not(#dailyPreview)'))return;
    const mode=st.open?'morning':'evening',key=st.user+'|'+st.date+'|'+mode;
    actualState=st;
    if(actual&&d.open&&actualKey===key){
      const h=c.querySelector('.dp-center h2');
      if(h&&!st.open)h.innerHTML='Next Game Starts in<br>'+Math.floor(Math.max(0,DEV?9*3600000:st.next)/3600000)+'hrs '+Math.floor(Math.max(0,DEV?9*3600000:st.next)%3600000/60000)+'min';
      return;
    }
    if(lastTryKey===key&&Date.now()-lastTry<3000)return;
    lastTry=Date.now();
    lastTryKey=key;
    busy=true;
    try{
      const data=await window.tlRecapLoad62bz(st.open);
      const now=window.tlRecapState62bz?.();
      if(!now||now.user!==st.user||now.date!==st.date||now.open!==st.open||now.started&&now.open||now.accepted&&now.open)return;
      if(!data||data.date!==(st.open?new Date(Date.parse(st.date+'T12:00:00Z')-86400000).toISOString().slice(0,10):st.date)){
        if(st.open){
          window.tlRecapAccept62bz();
          clock();
        }
        return;
      }
      if(st.open&&data.participated===false){
        // No previous-day participation: keep start/play separate so today's
        // welcome, challenge and help still appear, with no recap to dismiss.
        window.tlRecapAccept62bz();
        clock();
        return;
      }
      actual=true;
      d.setAttribute('data-actual','');
      actualKey=key;
      actualMode=mode;
      previewData=data;
      simulated=false;
      tools.hidden=true;
      render(mode);
      if(!d.open){
        d.tabIndex=-1;
        d.show();
        d.focus({preventScroll:true});
      }
      closing62cs=false;
      clock();
    }catch(e){
      console.warn('Recap:',e.message)
    }finally{
      busy=false
    }
  },250);
})();
