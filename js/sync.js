// Server session, daily state, cloud boards, scoring publication and leaderboard data.
(()=>{
  const gate=document.getElementById('betaGate'),form=document.getElementById('betaForm'),fields=document.getElementById('betaFields'),status=document.getElementById('betaStatus'),join=document.getElementById('betaJoin'),main=document.querySelector('main');
  let client,busy=false,ready=false;
  main.inert=true;
let careerData61c=null, careerOwner61c=null, pending61c=new Map(), busy61c=false,lastAction61c=0,lastPulse61c=0;
window.career61c=function(played){
    let d=careerOwner61c===liveUser?careerData61c:null;
    let counts=played.map(r=>Math.max(Number(r.words)||0,Number(d?.days?.[r.date]?.words)||0));
    return [['Most words found',counts.length?Math.max(...counts):0],['Average words found',counts.length?(counts.reduce((a,b)=>a+b,0)/counts.length).toFixed(1):'0'],['Total words found',counts.reduce((a,b)=>a+b,0)],['Highest scoring word',d?.highest_word?d.highest_word+' pts':'—']];
  };
async function fetchCareer61c(){
    let owner=liveUser;
    try{
      let r=await client.rpc('tl_my_records61c',{p_test:DEV});
      if(r.error)throw r.error;
      if(owner===liveUser){
        careerOwner61c=owner;
        careerData61c=r.data
      }
    }catch(e){
      console.warn('Career records:',e.message)
    }
  }
function eligible61c(){
    return !puzzleTransition&&liveUser&&livePuzzle&&liveOpen&&boardReady&&!boardApplying&&gate.hidden&&hasStarted()&&document.visibilityState==='visible'
  }
window.capture61c=function(words){
    try{
      if(!eligible61c())return;
      let key=liveUser+':'+livePuzzle.id;
      let n=words.length,high=Math.max(0,...words.map(w=>w.p-(w.bonus||0)));
      let old=pending61c.get(key);
      if(!old)old={owner:liveUser,id:livePuzzle.id,words:0,high:0,wordBoard:null,highBoard:null};
      if(n>old.words){
        old.words=n;
        old.wordBoard=b.slice()
      }
      if(high>old.high){
        old.high=high;
        old.highBoard=b.slice()
      }
      pending61c.set(key,old)
    }catch(e){
      console.warn("Analytics capture:",e.message)
    }
  };
async function flush61c(){
    if(busy61c||!eligible61c())return;
    let key=liveUser+':'+livePuzzle.id,old=pending61c.get(key);
    let now=Date.now(),pulse=now-lastAction61c<60000&&now-lastPulse61c>=30000;
    if(!old?.wordBoard&&!old?.highBoard&&!pulse)return;
    busy61c=true;
    pending61c.delete(key);
    try{
      let r=await client.rpc('tl_record61c',{p_id:livePuzzle.id,p_test:DEV,p_words:old?.wordBoard||null,p_high:old?.highBoard||null,p_active:pulse});
      if(r.error)throw r.error;
      if(pulse)lastPulse61c=now;
    }catch(e){
      if(old){
        let next=pending61c.get(key)||old;
        if(old.words>next.words){
          next.words=old.words;
          next.wordBoard=old.wordBoard
        }
        if(old.high>next.high){
          next.high=old.high;
          next.highBoard=old.highBoard
        }
        pending61c.set(key,next)
      }
      console.warn('Analytics:',e.message)
    }finally{
      busy61c=false
    }
  }

for(let type of ['pointerdown','keydown'])document.addEventListener(type,e=>{
    if(eligible61c()&&e.target.closest?.('main'))lastAction61c=Date.now()
  },true);
setInterval(()=>{
    if(eligible61c()){
      window.capture61c(find());
      flush61c()
    }
  },15000);

async function fetchChallenge59(){
    let p=livePuzzle,u=liveUser;
    if(!p||!u)return;
    try{
      let r=await client.rpc('tl_challenge59',{p_id:p.id,p_test:DEV});
      if(r.error)throw r.error;
      if(livePuzzle?.id===p.id&&liveUser===u){
        const prior=challenge59Data;
        challenge59Data=r.data;
        renderChallenge59();
        // Any successful challenge read can be the first to confirm the target.
        // Detect completion here, not just in publish(): a concurrent refresh
        // may have already received the verified score before publish resumes.
        const confirmed=challenge59Data;
        if(prior?.date===day&&confirmed?.date===day&&Number(prior.target)===Number(confirmed.target)&&Number(prior.best_score)<Number(confirmed.target)&&Number(confirmed.best_score)>=Number(confirmed.target)){
          queuePointCongrats59(confirmed);
        }
        // Fetch only when the challenge is complete and no history is cached.
        // The scoreboard and congratulations card share the same history request.
        const d=challenge59Data,target=Number(d?.target);
        if(d?.date===day&&Number.isFinite(target)&&target>0&&Math.max(best||0,Number(d.best_score)||0)>=target&&window.pointChallengeStreak62ef()==null){
          void readStatsHistory62ef().catch(e=>console.warn('Challenge streak:',e.message))
        }
      }
    }catch(e){
      console.warn('Challenge:',e.message)
    }
  }
$('devChallenge59').onclick=async()=>{
    if(!DEV||!livePuzzle)return;
    let raw=prompt('Enter the feasible BASE score from Challenge Lab (no mystery word bonus).');
    if(raw===null)return;
    let n=Number(raw);
    if(!Number.isInteger(n)||n<1||n>10000)return alert('Enter a positive whole score.');
    if(!confirm('Set fixed test target to '+Math.max(170,Math.min(240,Math.ceil(n*52/100)))+'?'))return;
    try{
      let r=await client.rpc('tl_set_test_challenge59',{p_id:livePuzzle.id,p_base:n});
      if(r.error)throw r.error;
      await fetchChallenge59();
      alert('Test target saved.')
    }catch(e){
      alert(e.message)
    }
  };


let careerRecord62cw=null,careerLoading62cw=null,careerPending62cw=null,careerSeen62cw=new Set(),careerRetry62cw=0;
function careerKey62cw(){
    return liveUser&&livePuzzle?liveUser+':'+livePuzzle.id+':'+DEV:null
  }
function careerPaint62cw(){
    let r=careerRecord62cw,el=$('careerGoal62cw');
    el.hidden=!(r&&r.key===careerKey62cw()&&r.high>0);
    if(!el.hidden)$('careerGoalScore62cw').textContent=r.high
  }
async function careerRead62cw(){
    let key=careerKey62cw(),date=livePuzzle?.date;
    if(!key)return null;
    let q=await client.rpc(DEV?'tl_my_test_stats60':'tl_my_official_stats61');
    if(q.error)throw q.error;
    if(key!==careerKey62cw())return null;
    let rows=Array.isArray(q.data)?q.data:[];
    const played=Array.isArray(q.data)?rows.some(r=>r.date<=date&&(r.played===true||Number(r.score)>0||Number(r.words)>0||Number(r.used)>0||r.solved===true||r.all_letters===true||r.point_complete===true)):null;
    return {key,date,high:Math.max(0,...rows.filter(r=>r.date<date).map(r=>Number(r.score)||0)),today:Number(rows.find(r=>r.date===date)?.score)||0,played}
  }
async function careerLoad62cw(){
    let key=careerKey62cw();
    if(!key)return null;
    if(careerRecord62cw?.key===key)return careerRecord62cw;
    if(careerLoading62cw?.key===key)return careerLoading62cw.promise;
    if(Date.now()<careerRetry62cw)return null;
    let promise=careerRead62cw().then(r=>{
      if(r&&r.key===careerKey62cw()){
        careerRecord62cw=r;
        careerPaint62cw()
      }
      return r
    }).catch(e=>{
      careerRetry62cw=Date.now()+10000;
      console.warn('Career record:',e.message);
      return null
    }).finally(()=>{
      if(careerLoading62cw?.promise===promise)careerLoading62cw=null
    });
    careerLoading62cw={key,promise};
    return promise
  }
// Choose once per player/puzzle, using the existing career history request.
let firstWelcomeDecision62er=null,firstWelcomeSeen62er=new Set();
function firstWelcomeKey62er(){return 'thirty-intro-seen62er:'+liveUser}
function markFirstWelcome62er(){
    const key=firstWelcomeKey62er();
    firstWelcomeSeen62er.add(key);
    try{devStorage.setItem(key,'1')}catch(e){}
}
function firstWelcome62er(){
    const key=careerKey62cw();
    if(!key)return false;
    const seen=firstWelcomeKey62er();
    if(firstWelcomeSeen62er.has(seen))return false;
    try{if(devStorage.getItem(seen)==='1')return false}catch(e){}
    if(firstWelcomeDecision62er?.key!==key)firstWelcomeDecision62er={key,until:Date.now()+2500,value:null};
    const d=firstWelcomeDecision62er;
    if(d.value!==null)return d.value;
    if(careerRecord62cw?.key===key){d.value=careerRecord62cw.played===false;return d.value}
    // Do not stall onboarding indefinitely if history is unavailable.
    if(Date.now()>=d.until||Date.now()<careerRetry62cw){d.value=false;return false}
    return null
}
function careerShow62cw(high,score){
    $('careerOld62cw').textContent=high;
    $('careerNew62cw').textContent=score;
    $('careerGain62cw').textContent='+'+(score-high)+' points';
    $('careerCongrats62cw').showModal()
  }
function careerDrain62cw(){
    let p=careerPending62cw;
    if(!p)return;
    if(p.key!==careerKey62cw()||!liveOpen){
      careerPending62cw=null;
      return
    }
    if(document.querySelector('dialog[open]')||!gate.hidden||!hasStarted())return;
    careerPending62cw=null;
    careerShow62cw(p.high,p.score)
  }
async function careerCheck62cw(before){
    if(!before||before.key!==careerKey62cw()||!before.high||before.today>before.high)return;
    try{
      let after=await careerRead62cw();
      if(!after||after.key!==before.key)return;
      careerRecord62cw=after;
      if(after.today<=before.high)return;
      let k='career-congrats62cw:'+after.key;
      try{
        if(devStorage.getItem(k))return
      }catch(e){}
      if(careerSeen62cw.has(k))return;
      careerSeen62cw.add(k);
      try{
        devStorage.setItem(k,'1')
      }catch(e){}
      careerPending62cw={key:after.key,high:before.high,score:after.today};
      careerDrain62cw()
    }catch(e){
      console.warn('Career verification:',e.message)
    }
  }
document.addEventListener('close',()=>queueMicrotask(careerDrain62cw),true);
$('devCareerPreview62cw').onclick=()=>{
    if(!DEV)return;
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    careerShow62cw(289,327)
  };

let pointStreakCache62ef=null,statsHistoryRequest62ef=null;
function pointStreakKey62ef(){
  return JSON.stringify([liveUser,day,livePuzzle?.id,DEV,testMode])
}
window.pointChallengeStreak62ef=()=>pointStreakCache62ef?.key===pointStreakKey62ef()?pointStreakCache62ef.value[0]:null;
function readStatsHistory62ef(){
  const key=pointStreakKey62ef(),date=day;
  if(statsHistoryRequest62ef?.key===key)return statsHistoryRequest62ef.promise;
  const request={key,promise:null};
  request.promise=(async()=>{
    const r=await client.rpc(DEV?'tl_my_test_stats60':'tl_my_official_stats61');
    if(r.error||!Array.isArray(r.data))throw Error(r.error?.message||'Missing challenge history');
    if(key===pointStreakKey62ef()){
      // Prior completed days + today, if the scoreboard or popup confirms
      // completion. Including today once tolerates delayed stats publication.
      const dates=[...r.data.filter(row=>row.date<date&&row.point_complete===true).map(row=>row.date),date];
      pointStreakCache62ef={key,value:streak60a(dates,date)};
      renderChallenge59()
    }
    return r.data
  })().finally(()=>{
    if(statsHistoryRequest62ef===request)statsHistoryRequest62ef=null
  });
  statsHistoryRequest62ef=request;
  return request.promise
}
let pointCongratsPending59=null,pointCongratsSeen59=new Set(),pointCongratsView59=0;
const pointTips62dt=[
  'Have you tried moving your lines using the arrows?',
  'Try Start Fresh in Hints. Today’s best board stays saved.',
  'Use today’s hint to find all 3 Mystery Words for bonus points.',
  'Try connecting multiple words with a single letter.',
  'Make the game your own. Try Dark Mode or Original in Settings → Appearance.',
  'Can you find a place for all 30 letters?',
  'Turn on Smart Selection or Show Available Moves in Settings for a little extra help.'
];
function pointTip62dt(date){
  const n=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
  return pointTips62dt[Number.isFinite(n)?((n%pointTips62dt.length)+pointTips62dt.length)%pointTips62dt.length:0]
}
function paintPointStreak62dt(current,best){
  $('pointStreakCurrent62dt').textContent=current===1?'1 Day':current+' Days';
  $('pointStreakBest62dt').textContent=current===1&&best===1?'Your first challenge streak!':'Your Best Streak: '+best+' '+(best===1?'Day':'Days');
  $('pointStreak62dt').hidden=false
}
function showPointCard62dt(score,target,date,preview=false){
  const view=++pointCongratsView59;
  $('pointCongratsScore59').textContent=score+' / '+target;
  $('pointTip62dt').textContent=preview?pointTips62dt[0]:pointTip62dt(date);
  $('pointStreak62dt').hidden=true;
  if(preview)paintPointStreak62dt(7,16);
  $('pointCongrats59').showModal();
  return view
}
async function loadPointStreak62dt(p,view){
  try{
    const key=pointStreakKey62ef();
    if(pointStreakCache62ef?.key!==key)await readStatsHistory62ef();
    if(key!==pointStreakKey62ef()||view!==pointCongratsView59||p.user!==liveUser||p.date!==day||!$('pointCongrats59').open||pointStreakCache62ef?.key!==key)return;
    paintPointStreak62dt(...pointStreakCache62ef.value)
  }catch(e){console.warn('Challenge streak:',e.message)}
}
function queuePointCongrats59(d){
    if(!d||!Number.isFinite(Number(d.target))||Number(d.target)<=0||Number(d.best_score)<Number(d.target))return;
    let k='point-congrats59:'+liveUser+':'+d.date;
    try{
      if(devStorage.getItem(k))return
    }catch(e){}
    if(pointCongratsSeen59.has(k)||pointCongratsPending59?.key===k)return;
    pointCongratsPending59={key:k,user:liveUser,date:d.date,score:d.best_score,target:d.target};
    showPendingPoint59()
  }
function showPendingPoint59(){
    let p=pointCongratsPending59;
    if(!p)return;
    if(p.user!==liveUser||p.date!==day||!liveOpen){
      pointCongratsPending59=null;
      return
    }
    if(!gate.hidden||!hasStarted()||document.hidden||gesture||picked!==null||document.querySelector('dialog[open]'))return;
    const view=showPointCard62dt(p.score,p.target,p.date);
    pointCongratsPending59=null;
    pointCongratsSeen59.add(p.key);
    try{devStorage.setItem(p.key,'1')}catch(e){}
    void loadPointStreak62dt(p,view)
  }
document.addEventListener('close',()=>queueMicrotask(showPendingPoint59),true);
function previewAchievements59(point,theme){
    if(!DEV)return;
    let host=$('previewCards59');
    host.replaceChildren();
    for(let [id,done] of [['challenge59',point],['dailyTheme',theme]]){
      let c=$(id).cloneNode(true);
      c.hidden=false;
      c.classList.add('previewCard59');
      for(let el of [c,...c.querySelectorAll('[id]')])el.removeAttribute('id');
      c.querySelector('.check59').hidden=!done;
      if(id==='challenge59'){
        let t=challenge59Data?.target||218;
        c.querySelector('strong').textContent=t
      }else{
        let tiles=c.querySelectorAll('.theme51tile');
        let chars=(puzzleFor(day)[1]||[]).slice().sort((a,b)=>a.length-b.length).join('');
        tiles.forEach((el,i)=>{
          el.textContent=done?(chars[i]||'?'):'?';
          el.classList.toggle('hit',done);
          el.classList.remove('discovered62dm')
        });
        c.querySelectorAll('.theme51row b').forEach(el=>{el.textContent=el.textContent.replace(/[✓○]/g,done?'✓':'○');el.classList.toggle('earned62eb',done)});
        c.querySelectorAll('button').forEach(el=>el.remove())
      }
      host.append(c)
    }
  }
$('devPreview59').onclick=()=>{
    if(!DEV)return;
    previewAchievements59(true,true);
    $('preview59').showModal()
  };
  $('previewPoint59').onclick=()=>previewAchievements59(true,false);
  $('previewTheme59').onclick=()=>previewAchievements59(false,true);
  $('previewBoth59').onclick=()=>previewAchievements59(true,true);
  $('previewPopup59').onclick=()=>{
    if(!DEV)return;
    let t=challenge59Data?.target||218;
    $('preview59').close();
    showPointCard62dt(t+18,t,day,true)
  };
$('simulate60a').onclick=()=>{
    if(!DEV)return;
    $('simStatus60a').textContent='';
    $('settingsDialog').close();
    $('simulateDialog60a').showModal()
  };
  $('record60a').onclick=async()=>{
    if(!DEV||!livePuzzle||!liveUser)return;
    let btn=$('record60a'),status=$('simStatus60a');
    btn.disabled=true;
    try{
      let [played,all,theme,point]=[0,1,2,3].map(i=>$('sim60a'+i).checked);
      let r=await client.rpc('tl_simulate_achievements60a',{p_id:livePuzzle.id,p_played:played,p_all:all,p_theme:theme,p_point:point});
      if(r.error)throw r.error;
      await fetchOfficialStats();
      $('simulateDialog60a').close();
      $('statsDialog').showModal()
    }catch(e){
      status.textContent=e.message||'Could not record test achievements.'
    }finally{
      btn.disabled=false
    }
  };
$('devControls57').hidden=true;
let devAdminAccess=false;
function setDevScoreboardPreview62fo(enabled){
    const active=DEV&&devAdminAccess&&enabled;
    window.devScoreboardPreview62fo=!!active;
    const button=$('devScoreboardPreview62fo');
    button.textContent=active?'End Completed Scoreboard Preview':'Preview Completed Scoreboard';
    button.setAttribute('aria-pressed',String(!!active));
    $('testBanner').textContent=active?'BETA TEST MODE · Scoreboard preview only':'BETA TEST MODE · Practice results only';
    renderChallenge59();
  }
$('devScoreboardPreview62fo').onclick=()=>{
    if(!DEV||!devAdminAccess)return;
    if(!window.devScoreboardPreview62fo&&(!liveOpen||!hasStarted())){
      alert('Open the test game and start the board first.');
      return;
    }
    setDevScoreboardPreview62fo(!window.devScoreboardPreview62fo);
    $('settingsDialog').close();
  };
  let refreshing=false,publishing=false,dirty=false,lastSent='',lastFetch=0,finalReady=false,rankBusy=false;
async function fetchOfficialStats(){
    if(!liveUser)return;
    try{
      const owner=liveUser,rows=await readStatsHistory62ef();
      if(owner!==liveUser)return;
      cloudStats=rows;
      {
        let d=await client.rpc(DEV?'tl_dev_discovery_stats62cn':'tl_live_discovery_stats62cr');
        if(d.error)throw d.error;
        discoveryCounts62cn=d.data||{};
      }
      cloudStatsError=false
    }catch(e){
      cloudStatsError=true;
      console.warn('Official stats:',e.message)
    }
    await fetchCareer61c();
    if($('statsDialog').open)renderStats()
  }
new MutationObserver(()=>{
    if($('statsDialog').open){
      fetchOfficialStats();
      fetchRanks().catch(console.warn)
    }
  }).observe($('statsDialog'),{attributes:true,attributeFilter:['open']});

function groupPreference53(){
    return 'tl-region56-'+liveUser
  }
function renderGroupSelector53(){
    let el=$('groupRankLabel');
    el.hidden=groups53.length<2;
    $('groupRankTitle').textContent='Today’s Leaderboards';
    $('rankDetailName53').textContent=groups53.find(g=>g.id===group53)?.name||'Leaderboard';
    el.replaceChildren(...groups53.map(g=>{
      let btn=document.createElement('button'),name=document.createElement('span'),rank=document.createElement('span');
      btn.type='button';
      name.textContent=g.name;
      let v=rankSummaries53.get(g.id);
      rank.textContent=v?(v.rank?'#'+v.rank+' of '+v.total:'Unranked · '+v.total):'—';
      btn.append(name,rank);
      btn.setAttribute('aria-pressed',String(g.id===group53));
      btn.onclick=()=>selectGroup53(g.id);
      return btn
    }))
  }
function rememberRank53(id,rows){
    let me=rows.find(e=>e.player_id===liveUser);
    rankSummaries53.set(id,{rank:me?1+rows.filter(e=>e.best_score>me.best_score).length:null,total:rows.length});
    renderGroupSelector53()
  }
window.openRace53=function openRace53(){
    let d=$('raceDialog');
    renderGroupSelector53();
    if(!d.open)d.showModal();
    positionRace53();
    fetchRanks().catch(e=>{
      $('raceFooter').textContent=e.message
    })
  };
function positionRace53(){
    let d=$('raceDialog');
    if(!d.open)return;
    let r=document.querySelector('.race-panel').getBoundingClientRect(),b=$('board').getBoundingClientRect();
    let v=window.visualViewport, bottom=v?v.offsetTop+v.height:window.innerHeight;
    let top=Math.max(0,r.top);
    if(!b.width||!r.height){
      let h=document.querySelector('main>header').getBoundingClientRect();
      b=h;
      top=Math.max(0,h.bottom+8)
    }
    d.style.width=b.width+'px';
    d.style.left=b.left+'px';
    d.style.top=top+'px';
    d.style.height=Math.max(0,bottom-top-16)+'px';
    d.style.maxHeight='none'
  }
$('raceDialog').addEventListener('click',e=>{
    if(e.target===$('raceDialog')){
      let r=e.target.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
    }
  });
  window.addEventListener('resize',positionRace53);
async function loadGroups53(){
    let r=await client.rpc(DEV?'tl_dev_regions56':'tl_regions58');
    if(r.error)throw r.error;
    groups53=r.data||[];
    savedRegion61b=groups53.find(g=>g.id===1)?.name.replace('Region – ','')||'Oregon';
    if(!editingRegion61b)$('region56').value=savedRegion61b;
    let preferred=group53;
    try{
      let stored=devStorage.getItem(groupPreference53());
      if(stored!==null)preferred=Number(stored)
    }catch(e){}
    group53=groups53.some(g=>g.id===preferred)?preferred:(groups53[0]?.id??0);
    renderGroupSelector53()
  }
async function selectGroup53(id){
    if(id===group53||!groups53.some(g=>g.id===id))return;
    group53=id;
    try{
      devStorage.setItem(groupPreference53(),String(id))
    }catch(e){}
    renderGroupSelector53();
    liveRows=[];
    renderRace();
    $('raceFooter').textContent='Loading leaderboard…';
    try{
      while(rankBusy)await new Promise(resolve=>setTimeout(resolve,50));
      if(group53===id)await fetchRanks()
    }catch(e){
      $('raceFooter').textContent=e.message
    }
  }
let editingRegion61b=false,savedRegion61b='Oregon',savingRegion61b=false;
function regionEdit61b(edit){
    editingRegion61b=edit;
    $('region56').disabled=!edit;
    $('changeRegion61b').hidden=edit;
    $('saveRegion56').hidden=!edit;
    if(!edit)$('region56').value=savedRegion61b;
  }
$('changeRegion61b').onclick=()=>{
    $('groupStatus53').textContent='';
    regionEdit61b(true);
  };
$('settingsDialog').addEventListener('close',()=>{
    if(!savingRegion61b){
      regionEdit61b(false);
      $('groupStatus53').textContent='';
    }
  });
$('saveRegion56').onclick=async function(){
    if(savingRegion61b)return;
    savingRegion61b=true;
    this.disabled=true;
    let chosen=$('region56').value;
    $('region56').disabled=true;
    try{
      while(rankBusy)await new Promise(r=>setTimeout(r,50));
      let r=await client.rpc(DEV?'tl_dev_set_region56':'tl_set_region58',{p_region:chosen});
      if(r.error)throw r.error;
      savedRegion61b=chosen;
      regionEdit61b(false);
      rankSummaries53.clear();
      $('groupStatus53').textContent=DEV?'Test region saved.':'Region saved.';
      await fetchRanks()
    }catch(e){
      $('groupStatus53').textContent=e.message;
      if(editingRegion61b)$('region56').disabled=false;
    }finally{
      savingRegion61b=false;
      this.disabled=false;
    }
  };

async function fetchRanks(){
    if(!livePuzzle||rankBusy)return;
    rankBusy=true;
    let id=livePuzzle.id,mode=testMode;
    try{
      await loadGroups53();
      let selected=group53;
      let r=await client.rpc(DEV?'tl_dev_region_rank56':'tl_region_rank58',{p_id:id,p_group:selected});
      if(r.error)throw r.error;
      if(livePuzzle.id!==id||testMode!==mode||selected!==group53)return;
      liveRows=r.data.rows;
      if(rankSummaryPuzzle53!==id){
        rankSummaries53.clear();
        rankSummaryPuzzle53=id
      }
      rememberRank53(selected,liveRows);
      rankUpdated=Date.parse(r.data.as_of);
      lastFetch=rankUpdated;
      finalReady=r.data.closed;
      renderRace();
      if($('raceDialog').open||$('statsDialog').open){
        await Promise.all(groups53.filter(g=>g.id!==selected).map(async g=>{
          let other=await client.rpc(DEV?'tl_dev_region_rank56':'tl_region_rank58',{p_id:id,p_group:g.id});
          if(!other.error&&livePuzzle?.id===id&&testMode===mode)rememberRank53(g.id,other.data.rows)
        }));
        if($('statsDialog').open)renderStats()
      }
    }finally{
      rankBusy=false
    }
  }
let startedMemory=new Set();
  function startKey(){
    return 'thirty-started-'+liveUser+'-'+(testMode?'test-':'')+livePuzzle.date
  }
  function hasStarted(){
    try{
      return startedMemory.has(startKey())||devStorage.getItem(startKey())==='1'||b.some(x=>x!=null)||best>0||!!solveRecords[day]
    }catch(e){
      return startedMemory.has(startKey())
    }
  }
  $('startToday').onclick=()=>{
    if(puzzleTransition||!boardReady||!liveOpen||!recapAccepted62ch())return;
    window.tlRecapAccept62bz();
    markFirstWelcome62er();
    welcomeSeenMemory.add(welcomeKey());
    try{
      devStorage.setItem(welcomeKey(),'1')
    }catch(e){}
    startedMemory.add(startKey());
    try{
      devStorage.setItem(startKey(),'1')
    }catch(e){}
    window.tlBoardDirty?.();
    clock();
    requestAnimationFrame(fitBoard)
  };
$('firstWelcomeHelp62er').onclick=$('welcomeHelpLive').onclick=()=>{
    $('helpDialog').showModal()
  };
let previousWinnerData=null, winnerFetchAt=0;
let welcomeSeenMemory=new Set();
  function welcomeKey(){
    return startKey()+'-welcome-seen'
  }
  function welcomeSeen(){
    try{
      return welcomeSeenMemory.has(welcomeKey())||devStorage.getItem(welcomeKey())==='1'
    }catch(e){
      return welcomeSeenMemory.has(welcomeKey())
    }
  }
async function fetchPreviousWinner(){
    winnerFetchAt=Date.now();
    try{
      let r=await client.rpc('tl_dev_previous_winner');
      if(r.error)throw r.error;
      previousWinnerData=r.data;
      renderPreviousWinner()
    }catch(e){
      console.warn('Previous winner:',e.message)
    }
  }
function renderPreviousWinner(){
    let w=$('previousWinner'),p=previousWinnerData;
    w.hidden=!(p?.date===livePuzzle?.date&&p.winners?.length);
    if(w.hidden)return;
    let key=JSON.stringify(p);
    if(w.dataset.rendered===key)return;
    w.dataset.rendered=key;
    w.replaceChildren();
    function add(tag,cls,t,parent=w){
      let e=document.createElement(tag);
      e.className=cls;
      e.textContent=t;
      parent.append(e);
      return e
    }
    add('div','winner-trophy','🏆');
    add('div','winner-label',p.winners.length>1?'YESTERDAY’S WINNERS':'YESTERDAY’S WINNER');
    for(let x of p.winners){
      let group=add('div','winner-group','');
      add('div','winner-name',x.username,group);
      add('div','winner-score',x.score+' points',group);
      if(x.theme_bonus>0){
        add('div','winner-bonus','Includes '+x.theme_bonus+' mystery word bonus points',group);
        add('div','winner-detail',(x.theme_bonus===15||x.theme_bonus===25)?'✓ Mystery Words Found':(x.theme_bonus/5)+' of 3 mystery words found',group)
      }
    }
  }
let recapAccepted62bz=new Set();
  function recapAccepted62ch(){
    const key=welcomeKey()+'-recap';
    try{
      return recapAccepted62bz.has(key)||devStorage.getItem(key)==='1'
    }catch(e){
      return recapAccepted62bz.has(key)
    }
  }
  window.tlRecapState62bz=()=>{
    if(!livePuzzle||!liveUser||!gate.hidden||puzzleTransition||!boardReady)return null;
    const key=welcomeKey()+'-recap';
    return {date:livePuzzle.date,open:liveOpen,started:hasStarted(),accepted:recapAccepted62ch(),next:Date.parse(livePuzzle.next_open)-Date.now()-serverOffset,user:liveUser}
  };
  window.tlRecapAccept62bz=()=>{
    if(!liveOpen||!boardReady||puzzleTransition)return false;
    const key=welcomeKey()+'-recap';
    recapAccepted62bz.add(key);
    try{
      devStorage.setItem(key,'1')
    }catch(e){}
    return true
  };
  // Only a player who participated should receive an automatic recap.
  // A score/rank is sufficient, but a zero-score player may have a played achievement.
  async function playedRecapDay(data){
    if(data.my_result!=null)return true;
    const key='thirty-started-'+liveUser+'-'+(testMode?'test-':'')+data.date;
    try{if(startedMemory.has(key)||devStorage.getItem(key)==='1')return true;}catch(e){}
    try{
      const r=await client.rpc(DEV?'tl_my_test_stats60':'tl_my_official_stats61');
      if(r.error||!Array.isArray(r.data))return null;
      return r.data.some(row=>row.date===data.date&&(
        row.played===true||Number(row.score)>0||Number(row.words)>0||Number(row.used)>0||
        row.solved===true||row.all_letters===true||row.point_complete===true
      ));
    }catch(e){return null;}
  }
  window.tlRecapLoad62bz=async(checkParticipation=true)=>{
    const r=await client.rpc(DEV?'tl_dev_latest_transition62bx':'tl_live_recap62bz');
    if(r.error)throw r.error;
    if(!r.data||!checkParticipation)return r.data;
    const participated=await playedRecapDay(r.data);
    return {...r.data,participated};
  };
  let wasOpen62cb=true,observedOpen62cs=false,closing62cs=false;
  function clock(){
    if(puzzleTransition||!livePuzzle)return;
    let now=Date.now()+serverOffset;
    liveOpen=livePuzzle.open&&now<Date.parse(livePuzzle.closes_at);
    if(liveOpen&&gate.hidden)observedOpen62cs=true;
    if(!liveOpen&&wasOpen62cb&&gate.hidden){
      cancelBoardGesture(false);
      closeHints62ey();
      closing62cs=observedOpen62cs;
      observedOpen62cs=false;
      document.querySelectorAll('dialog[open]:not(#dailyPreview)').forEach(d=>d.close());
      finalReady=false;
      fetchRanks().catch(console.warn)
    }
    wasOpen62cb=liveOpen;
    let welcome=liveOpen&&gate.hidden&&!hasStarted();
    let resting=gate.hidden&&(!liveOpen||welcome);
    let wasResting=main.classList.contains('resting');
    const recapReady=recapAccepted62ch();
    let first=false;
    if(welcome){
      void careerLoad62cw();
      if(recapReady)first=firstWelcome62er()
    }
    if(first!==null)document.querySelector('#dailyWelcome .daily-goal62dt').toggleAttribute('data-first-welcome',first);
    $('dailyWelcome').hidden=!welcome||!recapReady||first===null||!!document.querySelector('#dailyPreview[open][data-actual]');
    $('overnight').hidden=true;
    const waiting=resting&&$('dailyWelcome').hidden&&!document.querySelector('dialog[open]');
    // Keep the same branded gate visible after authentication until the first
    // destination is ready. The hidden flag still represents auth state.
    const calculating=waiting&&closing62cs&&!liveOpen;
    const opening=waiting&&!calculating;
    gate.classList.toggle('routing',opening);
    $('recapWaiting62ci').hidden=!calculating;
    main.classList.toggle('resting',resting);
    main.inert=!gate.hidden||!boardReady||opening;
    if(welcome&&DEV)renderPreviousWinner();
    if(welcome){
      careerPaint62cw();
      $('welcomeHintLive').textContent=livePuzzle.theme||'—';
      const target=challenge59Data?.date===livePuzzle.date?challenge59Data.target:null;
      $('welcomeTargetLive').textContent=target??'—';
      $('welcomeTargetLive').setAttribute('aria-label',target==null?'Point challenge unavailable':String(target));
    }
    $('welcomeDate').textContent=new Date(livePuzzle.date+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
    $('leaderboardDate62bs').textContent=new Date(livePuzzle.date+'T12:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
    if(wasResting&&!resting)requestAnimationFrame(fitBoard);
    if(!resting)showPendingPoint59();
    if(!liveOpen){
      if(!finalReady){
        $('overnightWinner').textContent='Finalizing today’s results…';
        $('overnightResult').textContent='';
      }
      let top=Math.max(0,...liveRows.map(x=>x.best_score));
      if(finalReady)$('overnightWinner').textContent=liveRows.length?'Winner: '+liveRows.filter(x=>x.best_score===top).map(x=>x.players?.username||'Player').join(' & ')+' · '+top+' pts'+(liveRows.filter(x=>x.best_score===top).length===1&&liveRows.find(x=>x.best_score===top).theme_bonus?' · includes '+liveRows.find(x=>x.best_score===top).theme_bonus+' mystery word bonus points':''):'No scores yet';
      let me=liveRows.find(x=>x.player_id===liveUser);
      if(finalReady)$('overnightResult').textContent=me?'Your final score: '+me.best_score+' · #'+(1+liveRows.filter(x=>x.best_score>me.best_score).length)+(me.solved?' · Puzzle solved ✓':''):'No recorded score';
      let n=Math.max(0,Math.ceil((Date.parse(livePuzzle.next_open)-now)/1000));
      $('overnightClock').textContent=testMode?'Test paused':n===0?'Opening…':[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':');
    }
  }
  // Called by recap.js as soon as a destination has been rendered.
  window.tlRecapPaint62ds=(finalized=false)=>{
    if(finalized)closing62cs=false;
    clock();
  };
function scoreSubmission62ct(){
    let solve=solveRecords[day]?.board||null,full=b.filter(x=>x!=null).length===30?b.slice():null,board=bestBoard.slice();
    return {solve,full,board,key:JSON.stringify([livePuzzle.id,board,solve,full])}
  }
  async function publish(){
    if(puzzleTransition||boardBusy||!boardReady||(DEV&&$('devRestart62br').disabled))return;
    if(!liveOpen||!livePuzzle||publishing||!liveUser||!gate.hidden||!hasStarted())return;
    let {solve,full,board,key}=scoreSubmission62ct();
    publishing=true;
    try{
      {
        let loadKey=discoveryKey62cn();
        if(DEV&&discoveryLoaded62cu!==loadKey){
          try{
            let q=await client.rpc('tl_dev_discovery_words62cu',{p_id:livePuzzle.id});
            if(q.error)throw q.error;
            discoveryCloud62cu[loadKey]=q.data||[];
            discoveryLoaded62cu=loadKey;
            renderDiscovery62cu()
          }catch(e){
            console.warn('Discovery restore:',e.message)
          }
        }
        let boards=Object.values(discoveryBoards62cn()),dk=JSON.stringify([liveUser,livePuzzle.id,boards]);
        if(boards.length&&dk!==discoverySent62cr){
          try{
            let d=await client.rpc(DEV?'tl_dev_discover62cn':'tl_live_discover62cr',{p_id:livePuzzle.id,p_boards:boards});
            if(d.error)throw d.error;
            discoveryCounts62cn[day]=d.data;
            discoverySent62cr=dk;
            renderDiscovery62cu();
          }catch(e){
            console.warn('Discovery sync:',e.message)
          }
        }
      }
      if(key===lastSent)return;
      let careerBefore=await careerLoad62cw();
      let r=await client.rpc(DEV?'tl_dev_publish60':'tl_publish61',{p_id:livePuzzle.id,p_board:board,p_solve:solve,p_test:testMode,p_full:full});
      if(r.error)throw r.error;
      lastSent=key;
      await fetchChallenge59();
      await careerCheck62cw(careerBefore);
      if($('statsDialog').open)fetchOfficialStats();
    }catch(e){
      console.warn('Score sync:',e.message);
      $('rankText').textContent='Sync pending';
    }finally{
      publishing=false;
    }
  }
let puzzleTransition=false;
  let boardReady=false,boardBusy=false,boardRevision=0,boardBase='',boardTimer=null,boardApplying=false,boardPending=false,boardEditSeq=0;
function boardPayload(){
    return {best,board:bestBoard.slice(),current:b.slice(),order:order.slice(),...JSON.parse(JSON.stringify(archiveFields62cx())),hintUsed,solve:solveRecords[day]||null,started:hasStarted()}
  }

function validCloud(x){
    return !!(x&&validLayout62cx(x.current)&&validLayout62cx(x.board)&&validOrder62cx(x.order)&&Array.isArray(x.checkpoints)&&x.checkpoints.length===2&&x.checkpoints.every(c=>!c||validLayout62cx(c.board)&&validOrder62cx(c.order))&&(!x.solve||validLayout62cx(x.solve.board)&&validOrder62cx(x.solve.order))&&(x.savedBoards===undefined||Array.isArray(x.savedBoards)&&x.savedBoards.length<=BOARD_LIMIT62CX&&x.savedBoards.every(c=>c&&validId62cx(c.id)&&validLayout62cx(c.board)&&validOrder62cx(c.order)))&&(x.bestOrder===undefined||validOrder62cx(x.bestOrder))&&(x.activeBoardId==null||validId62cx(x.activeBoardId)))
  }
function upgradePayload62cx(x){
    if(!validCloud(x))return x;
    return {...x,...archiveFrom62cx(x),checkpoints:[null,null],activeCheckpoint:null}
  }
function applyCloud(x,animate=false){
    if(!validCloud(x))throw Error('Invalid cloud board');
    boardApplying=true;
    try{
      cancelBoardGesture(false);
      b=x.current.slice();
      bestBoard=x.board.slice();
      best=boardScore(find(bestBoard));
      order=x.order.slice();
      loadArchive62cx(x);
      rescore();
      hintUsed=!!x.hintUsed;
      if(x.solve){
        solveRecords[day]=x.solve;
        saveSolves()
      }
      if(x.started){
        startedMemory.add(startKey());
        devStorage.setItem(startKey(),'1')
      }
      history=[];
      redo=[];
      picked=null;
      sel={r:0,c:0,single:true};
      resetDirection();
      if(!animate){
        previous=new Set(find().map(w=>w.key));
        flash.clear();
        solveFlash.clear();
      }
      update(!animate,false);
      paintHintBoards62ey();
      if($('menuDialog').open)renderMenuTheme();
      clock()
    }finally{
      boardApplying=false
    }
  }
function syncStatus(t){
    const el=$('boardSyncStatus');
    if(t.startsWith('Sync error:')){
      el.hidden=false;
      el.textContent='Board synchronization is temporarily unavailable. Your local progress is retained; the game will retry automatically.';
    }else if(t.startsWith('Synced')){
      el.hidden=true;
      el.textContent='';
    }
  }
function meaningful(x){
    return x&&(x.current.some(v=>v!==null)||x.board.some(v=>v!==null)||x.checkpoints.some(Boolean)||x.savedBoards?.length||x.solve)
  }
function sameBoard(a,b){
    const norm=x=>Array.isArray(x)?x.map(norm):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,norm(x[k])])):x;
    return JSON.stringify(norm(a))===JSON.stringify(norm(b))
  }
function syncMetaKey(){
    return 'tl-sync-meta:'+liveUser+':'+testMode+':'+livePuzzle.id
  }
function rememberSync(){
    try{
      devStorage.setItem(syncMetaKey(),JSON.stringify({revision:boardRevision,base:boardBase,pending:boardPending,pendingPayload:boardPending?boardPayload():null,version:3}))
    }catch(e){
      console.warn('Sync metadata:',e)
    }
  }
let lastDirtyTrace="none", startupPending="unknown";
async function boardSync(initial=false,transitionInit=false){
 if((puzzleTransition&&!transitionInit)||!livePuzzle||!liveUser||testMode!==DEV||boardBusy|| (DEV&&$('devRestart62br').disabled))return;
 initial=initial||!boardReady;
    boardBusy=true;
    let id=livePuzzle.id,mode=testMode;
 try{
 if(initial){
        boardReady=false;
        boardPending=false;
        boardRevision=0;
        boardBase='';
        try{
          let m=JSON.parse(devStorage.getItem(syncMetaKey())||'null');
          if(m&&Number.isInteger(m.revision)&&typeof m.base==='string'&&validCloud(JSON.parse(m.base))){
            boardRevision=m.revision;
            boardBase=m.base;
            boardPending=m.version===3&&m.pending===true&&validCloud(m.pendingPayload)&&sameBoard(upgradePayload62cx(m.pendingPayload),boardPayload())&&!sameBoard(m.pendingPayload,JSON.parse(m.base));
          }
        }catch(e){
          console.warn('Sync metadata:',e)
        }
      }
 if(initial)startupPending=String(boardPending);
 let local=boardPayload(),serialized=JSON.stringify(local);
      if(boardPending&&boardBase&&sameBoard(local,JSON.parse(boardBase)))boardPending=false;
      let changed=(initial||boardReady)&&boardPending,editSeq=boardEditSeq;
 syncStatus('Checking cloud board…');
 let r=await client.rpc('tl_board_exchange',{p_id:id,p_test:mode,p_revision:changed?boardRevision:null,p_payload:changed?local:null});
 if(r.error)throw r.error;
      let remote=r.data;
      if(!remote)throw Error('Missing cloud response');
 if(remote.accepted){
        boardRevision=remote.revision;
        boardBase=serialized;
        boardReady=true;
        if(editSeq===boardEditSeq)boardPending=false;
      }
 else if(remote.payload){
 if(!validCloud(remote.payload))throw Error('Invalid cloud board');
 if(initial||!boardReady||remote.revision!==boardRevision||changed){
 let current=boardPayload(),edited=editSeq!==boardEditSeq,divergent=(edited||changed)&&(!boardBase||!sameBoard(current,JSON.parse(boardBase))); 
 if(!divergent&&meaningful(current)&&!sameBoard(current,remote.payload)){
            devStorage.setItem(saveKey()+'-conflict-'+Date.now(),JSON.stringify(current));
          }
 let keep=divergent&&!sameBoard(current,remote.payload)&&!meaningful(remote.payload)&&meaningful(current);
 if(divergent&&!sameBoard(current,remote.payload)&&!keep){
 devStorage.setItem(saveKey()+'-conflict-'+Date.now(),JSON.stringify(current));
 let base=boardBase?JSON.parse(boardBase):{};
            let fields=(a,b)=>Object.keys(a).filter(k=>!sameBoard(a[k],b[k])).join(', ')||'none';
 let diagnostic='V52D sync diagnostic\nInitial: '+initial+' | startup pending: '+startupPending+'\nLocal revision: '+boardRevision+' | cloud: '+remote.revision+'\nPending: '+boardPending+' | sent edit: '+changed+' | edited during request: '+edited+'\nLocal vs base: '+fields(current,base)+'\nLocal vs cloud: '+fields(current,remote.payload)+'\nLast dirty call: '+lastDirtyTrace;
 console.warn(diagnostic);
            keep=confirm(diagnostic+'\n\nBoards differ across devices. OK keeps this device’s board; Cancel loads the cloud board. Your local board is backed up.');
 }
 if(keep){
            boardRevision=remote.revision;
            boardBase=JSON.stringify(remote.payload);
            boardReady=true;
          }
 else{
            applyCloud(remote.payload,!initial&&boardReady&&!divergent&&!document.hidden);
            boardRevision=remote.revision;
            boardBase=JSON.stringify(boardPayload());
            boardReady=true;
            boardPending=false;
          }
 }
 }else{
        boardRevision=0;
        boardBase='';
        boardReady=true;
        boardPending=true;
      }
 rememberSync();
      if(boardPending){
        syncStatus('Board changes pending');
        clearTimeout(boardTimer);
        boardTimer=setTimeout(wakeBoard,100);
      }else syncStatus('Synced · revision '+boardRevision+' · '+new Date().toLocaleTimeString());
 }catch(e){
      if(initial)boardReady=false;
      console.warn('Board sync:',e);
      syncStatus('Sync error: '+(e.message||String(e)));
    }finally{
      boardBusy=false;
      if(boardWakePending){
        boardWakePending=false;
        queueMicrotask(wakeBoard)
      }
    }
}
let boardChannel=null,boardChannelKey='',boardWakePending=false;
function wakeBoard(){
    if(!liveUser||!livePuzzle||signingOut)return;
    if(boardBusy){
      boardWakePending=true;
      return;
    }
    boardSync();
  }
function subscribeBoard(){
    let key=liveUser+':'+livePuzzle.id;
    if(boardChannelKey===key)return;
    if(boardChannel)client.removeChannel(boardChannel);
    boardChannelKey=key;
    boardChannel=client.channel((DEV?'dev':'live')+'-board-'+key).on('postgres_changes',{event:'*',schema:'public',table:'tl_board_sync',filter:'player_id=eq.'+liveUser},event=>{
      let row=event.new;
      if(row?.test_mode===DEV&&String(row.puzzle_id)===String(livePuzzle?.id)&&Number(row.revision)>boardRevision)wakeBoard()
    }).subscribe(status=>{
      if(status==='SUBSCRIBED')wakeBoard()
    });
  }
window.addEventListener('online',wakeBoard);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)wakeBoard()
  });
window.tlBoardDirty=()=>{
    if(puzzleTransition||boardApplying||!boardReady)return;
    if(boardBase&&sameBoard(boardPayload(),JSON.parse(boardBase))){
      boardPending=false;
      rememberSync();
      return;
    }
    lastDirtyTrace=(new Error().stack||"unavailable").split("\n").slice(1,5).map(x=>x.trim().split("@")[0].split(" (")[0]).join(" > ");
    boardPending=true;
    boardEditSeq++;
    rememberSync();
    clearTimeout(boardTimer);
    boardTimer=setTimeout(wakeBoard,100)
  };
setInterval(()=>{
    if(!signingOut&&livePuzzle&&liveUser&&!document.hidden&&!boardBusy)boardSync()
  },10000);

window.tlQueue=()=>{
    dirty=true;
  };
  setInterval(()=>{
    if(dirty&&!signingOut){
      dirty=false;
      publish()
    }
  },1000);
  setInterval(()=>{
    if(signingOut)return;
    publish();
    clock();
    if(livePuzzle&&!refreshing&&((liveOpen&&Math.floor((Date.now()+serverOffset)/60000)>Math.floor(lastFetch/60000))||(!liveOpen&&(!finalReady||Date.now()+serverOffset>=Date.parse(livePuzzle.next_open)))))refreshPuzzle().catch(console.warn)
  },1000);
async function refreshPuzzle(){
    if(!liveUser||refreshing||(DEV&&$('devRestart62br').disabled))return;
    refreshing=true;
    try{
      let r=await client.rpc(DEV?'tl_dev_puzzle':'current_puzzle');
      if(r.error)throw r.error;
      let p=r.data;
      if(!p||!Array.isArray(p.letters)||p.letters.length!==30||!Array.isArray(p.words))throw Error('Invalid daily puzzle');
      if(!!p.test_mode!==DEV)throw Error('Incorrect puzzle environment');
      let modeChanged=testMode!==!!p.test_mode;
      let changed=!livePuzzle||livePuzzle.id!==p.id||modeChanged,wasOpen=liveOpen;
      if(changed){
        puzzleTransition=true;
        cancelBoardGesture(false);
        $('dailyWelcome').hidden=true;
        const recap=document.querySelector('#dailyPreview[open][data-actual]');
        if(recap)recap.close();
        main.inert=true;
        $('startToday').disabled=true;
        clearTimeout(boardTimer);
        const deadline=Date.now()+15000;
        while(boardBusy||publishing){
          if(Date.now()>deadline)throw Error('Daily transition waiting for synchronization. Retry connection.');
          await new Promise(resolve=>setTimeout(resolve,50));
        }
      }
      if(modeChanged){
        testMode=!!p.test_mode;
        statsKey=(testMode?'test-':'')+'thirty-v39-stats';
        try{
          records=JSON.parse(devStorage.getItem(statsKey)||'{}');
          solveRecords=JSON.parse(devStorage.getItem((testMode?'test-':'')+'thirty-v39-solve-history')||'{}')
        }catch(e){
          records={};
          solveRecords={}
        }
      }
      document.getElementById('testBanner').hidden=!testMode;
      if(changed){
        boardReady=false;
        boardPending=false;
        clearTimeout(boardTimer);
      }
      if(changed){
        challenge59Data=null;
        if(DEV&&window.devScoreboardPreview62fo)setDevScoreboardPreview62fo(false);
        else renderChallenge59()
      }
      livePuzzle=p;
      serverOffset=Date.parse(p.server_now)-Date.now();
      liveOpen=p.open;
      if(changed){
        liveRows=[];
        lastSent='';
        rankUpdated=0;
        finalReady=false;
        bonusEnabled=!!p.bonus_enabled;
        sharedPuzzle=[p.theme,p.words,p.letters.join('')];
        boardApplying=true;
        try{
          resetDay(p.date)
        }finally{
          boardApplying=false
        }
        await boardSync(true,true);
        if(!boardReady)throw Error("Could not restore the new daily board. Retry connection.");
        subscribeBoard();
        fitBoard()
      }
      if(!changed)await boardSync();
      await fetchChallenge59();
      if(DEV&&(changed||!previousWinnerData||previousWinnerData.date!==p.date||(!welcomeSeen()&&Date.now()-winnerFetchAt>=10000)))await fetchPreviousWinner();
      puzzleTransition=false;
      $('startToday').disabled=false;
      if(liveOpen)finalReady=false;
      if(changed||wasOpen!==liveOpen||(!liveOpen&&!finalReady)||(liveOpen&&Math.floor((Date.now()+serverOffset)/60000)>Math.floor(lastFetch/60000)))await fetchRanks();
      clock();
      await publish();
    }finally{
      puzzleTransition=false;
      $('startToday').disabled=!boardReady;
      refreshing=false
    }
  }
$('feedbackForm').addEventListener('submit',async e=>{
    e.preventDefault();
    let btn=e.target.querySelector('button'),status=$('feedbackStatus');
    btn.disabled=true;
    try{
      let r=await client.rpc('tl_send_feedback',{p_category:$('feedbackCategory').value,p_message:$('feedbackMessage').value});
      if(r.error)throw r.error;
      $('feedbackMessage').value='';
      status.textContent='Thank you for your feedback!'
    }catch(err){
      status.textContent='Could not send. Please try again.'
    }finally{
      btn.disabled=false
    }
  });
  function message(t){
    status.textContent=t
  }
  async function unlock(name){
    let session=await client.auth.getSession();
    if(DEV){
      const access=await client.rpc('tl_can_play_dev');
      if(access.error)throw access.error;
      if(access.data!==true){
        await client.auth.signOut({scope:'local'});
        throw Error('Private development site: test player access required.');
      }
      const adminAccess=await client.rpc('tl_is_admin');
      devAdminAccess=!adminAccess.error&&adminAccess.data===true;
      $('devControls57').hidden=!devAdminAccess;
    }
    liveUser=session.data.session.user.id;
    await refreshPuzzle();
    if(!boardReady)throw Error('Could not restore cloud board. Retry connection.');
    fetchOfficialStats();
    window.thirtyRefresh=()=>{
      if(signingOut)return;
      return refreshPuzzle().catch(e=>{
        gate.hidden=false;
        main.inert=true;
        retry(e.message)
      });
    };
    $('secureAccount').hidden=!!session.data.session.user.email;
    $('statsUsername').textContent=name;
    $('settingsUsername').textContent=name;
    message('Welcome, '+name);
    gate.hidden=true;
    clock();
    window.thirtyBetaPlayer=name;
    requestAnimationFrame(()=>{
      if(typeof fitBoard==='function')fitBoard()
    })
  }
// DEV has one public-facing account screen. The in-game gate is only
// retained for initial session checks and connection retry.
function openDevSignIn(reason=''){
    const query=new URLSearchParams({mode:'login',v:'62dr'});
    if(reason==='signedout')query.set('signedout','1');
    else if(reason)query.set('reason',reason);
    location.replace('account/?'+query.toString());
  }
function retry(t){
    gate.classList.remove('checking','routing');
    message(t);
    join.disabled=false;
    join.textContent='Retry connection';
    ready=false;
    fields.hidden=true;
    fields.querySelectorAll('input').forEach(x=>x.disabled=true)
  }
async function check(){
    gate.classList.add('checking');
    join.disabled=true;
    message('Connecting…');
    try{
      if(!window.supabase)throw Error('Connection library unavailable.');
      client=client||window.supabase.createClient('https://ssktawhcaxhjqyrzggqo.supabase.co','sb_publishable_9BfTDwqc0C0WN4zCHfZNOg_ks_aUk1w',{auth:{persistSession:true,autoRefreshToken:true,...(DEV?{storageKey:"thirty-private-dev-auth"}:{})}});
      let {data,error}=await client.auth.getSession();
      if(error)throw error;
      if(data.session){
        let r=await client.from('players').select('username,active').eq('id',data.session.user.id).maybeSingle();
        if(r.error)throw r.error;
        if(r.data?.active){
          await unlock(r.data.username);
          return
        }
      }
      if(DEV){
        if(data.session){
          const result=await client.auth.signOut({scope:'local'});
          if(result.error)throw result.error;
        }
        openDevSignIn();
        return;
      }
      gate.classList.remove('checking');
      ready=true;
      fields.hidden=false;
      fields.querySelectorAll('input').forEach(x=>x.disabled=false);
      syncMode();
      join.disabled=false
    }catch(e){
      if(DEV&&e.message==='Private development site: test player access required.'){
        openDevSignIn('dev-access');
        return;
      }
      retry(e.message||'Could not connect.')
    }
  }
function syncMode(){
    if(DEV)$('authMode').value='login';
    let fresh=$('authMode').value==='new';
    $('inviteFields').hidden=!fresh;
    $('betaRegion').required=fresh;
    $('betaRegion').disabled=!fresh;
    $('betaCode').required=fresh;
    $('betaCode').disabled=!fresh;
    $('betaPassword').autocomplete=fresh?'new-password':'current-password';
    $('betaPasswordLabel').textContent=fresh?'Create Password':'Password';
    $('betaName').placeholder=fresh?'Choose a username (3–24 characters)':DEV?'Enter your email or username':'Enter your username';
    $('betaPassword').placeholder=fresh?'At least 8 characters':'Enter your password';
    join.textContent=fresh?'Create Account':'Sign In';
    message(fresh?'Enter your invitation to join.':DEV?'Sign in with your email or username and password.':'Sign in with your username and password.');
  }
$('authMode').onchange=syncMode;
let signingOut=false;
$('authMode').value='login';
  $('authMode').disabled=DEV;
async function devControl(open){
    if(!DEV)return;
    try{
      if(open===false){
        await boardSync();
        await publish();
      }
      let r=await client.rpc('tl_dev_control',{p_open:open});
      if(r.error)throw r.error;
      $('settingsDialog').close();
      await refreshPuzzle()
    }catch(e){
      alert(e.message)
    }
  }
$('devNextDay').onclick=async()=>{
    if(!DEV)return;
    if(!confirm('Finish this test day and start the next puzzle? Official results will not change.'))return;
    const btn=$('devNextDay');
    btn.disabled=true;
    try{
      if(liveOpen){
        await boardSync();
        await publish();
        if(publishing||boardBusy)throw Error('Synchronization in progress. Try again in a moment.');
      }
      let r=await client.rpc('tl_dev_next_day');
      if(r.error)throw r.error; 
      $('settingsDialog').close();
      location.reload();
    }catch(e){
      alert(e.message)
    }finally{
      btn.disabled=false
    }
  };
$('devOneDay').onclick=async()=>{
    if(!DEV)return;
    if(!confirm('Finish this test day and advance exactly one calendar day? Official results will not change.'))return;
    const btn=$('devOneDay');
    btn.disabled=true;
    try{
      if(liveOpen){
        await boardSync();
        await publish();
        if(publishing||boardBusy)throw Error('Synchronization in progress. Try again in a moment.');
      }
      let r=await client.rpc('tl_dev_one_day60b');
      if(r.error)throw r.error; 
      $('settingsDialog').close();
      location.reload();
    }catch(e){
      alert(e.message)
    }finally{
      btn.disabled=false
    }
  };
window.tlLoadDevTransition62=async function(){
    if(!DEV||!client||!liveUser||!livePuzzle)throw Error('DEV connection not ready.');
    const id=livePuzzle.id,owner=liveUser;
    const r=await client.rpc('tl_dev_latest_transition62bx');
    if(r.error)throw r.error;
    if(liveUser!==owner||livePuzzle?.id!==id)throw Error('Puzzle changed. Reopen preview.');
    return r.data;
  };
$('devFinalize62').onclick=async()=>{
    if(!DEV||!livePuzzle)return;
    if(liveOpen)return alert('Close the test game first.');
    const btn=$('devFinalize62');
    btn.disabled=true;
    try{
      const id=livePuzzle.id;
      const r=await client.rpc('tl_dev_finalize62',{p_id:id});
      if(r.error)throw r.error;
      const f=await client.rpc('tl_dev_final_results62',{p_id:id});
      if(f.error)throw f.error;
      alert(JSON.stringify({finalization:r.data,results:f.data},null,2));
    }catch(e){
      alert(e.message||String(e));
    }finally{
      btn.disabled=false
    }
  };
$('devRestart62br').onclick=async()=>{
    if(!DEV||!testMode||!livePuzzle||signingOut)return;
    if(!confirm('Restart this DEV day? All test players’ progress and final results for this date will be erased. Close all other DEV tabs and devices before continuing. LIVE is unaffected.'))return;
    const btn=$('devRestart62br');
    btn.disabled=true;
    signingOut=true;
    clearTimeout(boardTimer);
    try{
      const deadline=Date.now()+15000;
      while(boardBusy||publishing||refreshing){
        if(Date.now()>deadline)throw Error('Connection busy. Try again.');
        await new Promise(r=>setTimeout(r,100));
      }
      const id=livePuzzle.id,date=livePuzzle.date;
      const r=await client.rpc('tl_dev_restart62cu',{p_id:id});
      if(r.error)throw r.error;
      for(const k of [discoveryKey62cn(),startKey(),welcomeKey(),welcomeKey()+'-recap','point-congrats59:'+liveUser+':'+date,syncMetaKey(),saveKey(),'test-thirty-v39-'+date,'test-thirty-v39-loading-'+date,'wordshift-race-'+date])devStorage.removeItem(k);
      for(const k of ['test-thirty-v39-stats','test-thirty-v39-solve-history','thirty-v39-stats','thirty-v39-solve-history']){
        let x=JSON.parse(devStorage.getItem(k)||'{}');
        delete x[date];
        devStorage.setItem(k,JSON.stringify(x));
      }
      location.reload();
    }catch(e){
      alert(e.message||String(e));
      signingOut=false;
      btn.disabled=false;
    }
  };
$('devOpen').onclick=()=>devControl(true);
  $('devClose').onclick=()=>devControl(false);
  $('devReset').onclick=()=>{
    if(!DEV)return;
    if(!liveOpen)return alert('Open the test game first.');
    if(confirm('Clear the current test board? Saved boards and best score remain.')){
      $('settingsDialog').close();
      changeBoard62cx(null)
    }
  };

$('signOutCancel').onclick=()=>$('signOutDialog').close();
$('signOutButton').onclick=()=>{
 if(signingOut)return;
 const btn=$('signOutButton'),note=$('signOutStatus');
 note.hidden=true;
 if(!$('secureAccount').hidden){
      note.textContent='Set a password using Secure My Account before signing out.';
      note.hidden=false;
      return;
    }
 $('signOutDialog').showModal();
};
$('signOutConfirm').onclick=async()=>{
 if(signingOut)return;
 $('signOutDialog').close();
 const btn=$('signOutButton'),note=$('signOutStatus');
 signingOut=true;
    btn.disabled=true;
    note.hidden=false;
    note.textContent='Saving your progress…';
 try{
  const deadline=Date.now()+15000;
  while(boardBusy||refreshing||publishing){
        if(Date.now()>deadline)throw Error('Connection is busy. Please try again.');
        await new Promise(r=>setTimeout(r,100));
      }
  clearTimeout(boardTimer);
  await boardSync();
  if(!boardReady||boardPending||!boardBase||!sameBoard(boardPayload(),JSON.parse(boardBase))||$('boardSyncStatus').hidden===false)throw Error('Your board has not synchronized. Please try again when connected.');
  await publish();
  if(liveOpen&&hasStarted()&&lastSent!==scoreSubmission62ct().key)throw Error('Your score has not synchronized. Please try again.');
  const result=await client.auth.signOut({scope:'local'});
      if(result.error)throw result.error;
  if(boardChannel)client.removeChannel(boardChannel);
      boardChannel=null;
      boardChannelKey='';
      boardWakePending=false;
      liveUser=null;
      livePuzzle=null;
      window.thirtyRefresh=null;
      clearTimeout(boardTimer);
  // Remove only game progress caches, never unrelated site data or preferences.
  for(let i=devStorage.length-1;i>=0;i--){
        let k=devStorage.key(i);
        if(k&&(/^(test-)?thirty-v39-/.test(k)||(/^tl-sync-meta:/.test(k))||/^thirty-started-/.test(k)||/^wordshift-race-/.test(k)||k==='thirty-v31-demo-day'))devStorage.removeItem(k);
      }
  if(DEV){
    // Clear only the temporary account-page session, not LIVE auth.
    try{localStorage.removeItem('thirty-email-account-test-auth');}catch(e){}
    openDevSignIn('signedout');
  }else location.reload();
 }catch(e){
      note.textContent=e.message||'Could not sign out. Please try again.';
      btn.disabled=false;
      signingOut=false;
    }
};

async function authCall(action,password,username){
    let {data,error}=await client.functions.invoke(DEV&&action==='login'?'player-email-auth':'player-auth',{body:{action,password,username}});
    if(error){
      let detail;
      try{
        detail=await error.context.json()
      }catch(e){}
      throw Error(detail?.error||'Authentication request failed. Try again.')
    }
    if(data?.error)throw Error(data.error);
    return data;
  }
async function upgrade(password){
    await authCall('upgrade',password);
    let r=await client.auth.refreshSession();
    if(r.error){
      let verified=await authCall('login',password,window.thirtyBetaPlayer||$('betaName').value);
      if(!verified.access_token)throw Error('Password setup could not be verified.');
      let session=await client.auth.setSession({access_token:verified.access_token,refresh_token:verified.refresh_token});
      if(session.error)throw Error('Password verified, but session refresh failed.');
    }
    $('secureAccount').hidden=true;
  }
$('accountForm').onsubmit=async e=>{
    e.preventDefault();
    let btn=e.target.querySelector('button'),p=$('accountPassword'),status=$('accountStatus');
    btn.disabled=true;
    try{
      await upgrade(p.value);
      status.textContent='Password set. You can now sign in on another device.';
      p.value='';
    }catch(err){
      status.textContent=err.message
    }finally{
      btn.disabled=false
    }
  };
form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy)return;
    if(!ready){
      await check();
      return
    }
    busy=true;
    join.disabled=true;
    message('Connecting…');
    let password=$('betaPassword').value;
    try{
      if(DEV||$('authMode').value==='login'){
        const identifier=$('betaName').value.trim();
        let r;
        if(DEV&&identifier.includes('@')){
          r=await client.auth.signInWithPassword({email:identifier.toLowerCase(),password});
        }else{
          const d=await authCall('login',password,identifier);
          r=await client.auth.setSession({access_token:d.access_token,refresh_token:d.refresh_token});
        }
        if(r.error)throw r.error;
      }else{
        let {data,error}=await client.auth.getSession();
        if(error)throw error;
        if(!data.session){
          let r=await client.auth.signInAnonymously();
          if(r.error)throw r.error
        }
        let r=await client.rpc('tl_register_region58',{p_username:$('betaName').value,p_code:$('betaCode').value,p_region:$('betaRegion').value});
        if(r.error)throw r.error;
        try{
          await upgrade(password)
        }catch(err){
          await check();
          $('accountDialog').showModal();
          $('accountStatus').textContent='Account registered. Finish setting your password here. '+err.message;
          return
        }
      }
      $('betaPassword').value='';
      await check()
    }catch(e){
      message(e.message||'Could not sign in.');
      join.disabled=false
    }finally{
      busy=false
    }
  });
  fields.querySelectorAll('input').forEach(x=>x.disabled=true);
  document.addEventListener('visibilitychange',()=>{
    if(signingOut)return;
    if(!document.hidden){
      refreshPuzzle().catch(console.warn)
    }else {
      boardSync();
      publish()
    }
  });
  check();
})();
