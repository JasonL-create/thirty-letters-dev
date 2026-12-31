// Game state, scoring, puzzle rendering, controls and saved boards.
const legacyBank="AAABCDDEEEFGHIIKLLMNOOPRRSTTUW".split('');
let L=legacyBank.slice();
const V={D:2,G:2,B:3,C:3,M:3,P:3,F:4,H:4,V:4,W:4,Y:4,K:5,J:8,X:8,Q:10,Z:10};
dict.add("MEGA");
dict.delete("MEG");
const val=l=>V[l]||1,$=id=>document.getElementById(id);
let b=Array(36).fill(null),order=L.map((_,i)=>i),sel={r:0,c:0,single:true},history=[],redo=[],best=0,bestBoard=b.slice(),previous=new Set(),seen=new Set(),flash=new Map(),lastFeedback=0,highMilestone=0,feedbackTimer;
function puzzleDay(){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));
  return new Date(Date.UTC(+v.year,+v.month-1,+v.day-(+v.hour<9?1:0))).toISOString().slice(0,10)
}
let demoDay;
try{
  demoDay=devStorage.getItem("thirty-v31-demo-day")
}catch(e){}
let day=puzzleDay();
let testMode=false;
const saveKey=()=> (testMode?'test-':'')+(sharedPuzzle?'thirty-v39-':'thirty-v39-loading-')+day;
var challenge59Data=null;
let bonusEnabled=false;
let sharedPuzzle=null;
function puzzleFor(date){
  return sharedPuzzle||['Loading', ['ZZZZZZ'], 'ABCDEFGHIJKLMNOPQRSTUVWXYZABCD']
}
function makeBank(date){
  return [...puzzleFor(date)[2]]
}
let solveRecords={};
try{
  solveRecords=JSON.parse(devStorage.getItem('thirty-v39-solve-history')||'{}')||{}
}catch(e){}
let solveFlash=new Map(),hintUsed=false;
function saveSolves(){
  try{
    devStorage.setItem((testMode?'test-':'')+'thirty-v39-solve-history',JSON.stringify(solveRecords))
  }catch(e){}
}
function showBest62eo(show=false){
  if($('todayBest62bm').hidden===!show)return;
  $('todayBest62bm').hidden=!show;
  $('todayBestLabel62eo').hidden=!show;
  $('score').hidden=show;
  $('currentScoreLabel62eu').hidden=show;
  $('myScore61a').setAttribute('aria-pressed',String(show));
  $('myScore61a').setAttribute('aria-describedby',(show?'todayBestLabel62eo':'currentScoreLabel62eu')+' scoreProgress62dv');
}
function renderChallenge59(){
  let d=challenge59Data;
  let ok=!!d&&d.date===day;
  const target=ok&&Number.isFinite(Number(d.target))&&Number(d.target)>0?Number(d.target):null;
  const score=Math.max(best||0,ok?Number(d.best_score)||0:0);
  $('scoreTarget62dv').textContent=target??'—';
  $('todayBest62bm').textContent=String(score);
  $('todayBest62bm').setAttribute('aria-label','Today’s Best '+score);
  $('score').setAttribute('data-best-available',String(score>Number($('score').textContent)));
  const completed=target!==null&&score>=target;
  $('challengeTarget62ef').hidden=completed;
  $('challengeComplete62ef').hidden=!completed;
  const streak=completed?window.pointChallengeStreak62ef?.():null;
  const streakLabel=Number.isInteger(streak)&&streak>0?streak+' Day Streak':'';
  $('challengeStreak62ef').hidden=!streakLabel;
  if($('challengeStreak62ef').textContent!==streakLabel)$('challengeStreak62ef').textContent=streakLabel;
  $('challenge59').hidden=!ok;
  $('menuChallenge59').hidden=!ok;
  if(!ok)return;
  $('menuTarget59').textContent=d.target;
  $('challengeScore59').textContent=target??'—';
  $('challengeCheck59').hidden=target===null||score<target;
}
var discoveryCounts62cn={},discoverySent62cr='',discoveryCloud62cu={},discoveryLoaded62cu='';
function discovered62cu(){
  return new Set([...Object.keys(discoveryBoards62cn()),...(discoveryCloud62cu[discoveryKey62cn()]||[])].filter(w=>puzzleFor(day)[1].includes(w)))
}
function renderDiscovery62cu(words){
 const targets=puzzleFor(day)[1],known=discovered62cu(),current=new Set();
 if(bonusEnabled){
    for(const w of (words||find()))if(targets.includes(w.w)){
      current.add(w.w);
      known.add(w.w)
    }
  }
 const n=Math.max(known.size,discoveryCounts62cn[day]||0,solveRecords[day]?3:0);
 $('solveProgress').textContent=n+' / '+targets.length+' found';
  $('themeCheck59').hidden=n!==3;
  $('solveProgress').hidden=false;
 // A verified full discovery count establishes every identity; partial counts alone do not.
 if(n>=targets.length&&targets.length===3)for(const target of targets)known.add(target);
 const tiles=$('themeTiles');
  tiles.hidden=!bonusEnabled;
  tiles.replaceChildren();
  if(!bonusEnabled)return;
 for(const target of targets.slice().sort((a,b)=>a.length-b.length)){
  const onBoard=current.has(target),revealed=known.has(target),row=document.createElement('div');
    row.className='theme51row';
  for(const ch of target){
      const t=document.createElement('span');
      t.className='theme51tile'+(onBoard?' hit':revealed?' discovered62dm':'');
      t.textContent=revealed?ch:'?';
      row.append(t)
    }
  const pts=document.createElement('b');
    pts.textContent='+5 '+(onBoard?'✓':'○');
    pts.className='word-bonus62eb'+(onBoard?' earned62eb':'');
    pts.title=onBoard?'Bonus on current board':revealed?'Discovered — not on current board':'Not on current board';
    row.append(pts);
    tiles.append(row);
 }
 const completion=document.createElement('div');
  completion.className='theme51row';
  const label=document.createElement('span'),award=document.createElement('b');
  label.textContent='All 3 Bonus';
  award.textContent='+10 '+(current.size===3?'✓':'○');
  award.className='word-bonus62eb'+(current.size===3?' earned62eb':'');
  completion.classList.add('completion62eb');
  completion.append(label,award);
  tiles.append(completion);
 const note=document.createElement('small');
  note.className='theme51bonusNote62dm';
  note.textContent='Found words stay revealed. Bonuses apply to this board.';
  tiles.append(note);
}
function discoveryKey62cn(){
  return 'tl-discovery62cn:'+liveUser+':'+day
}
function discoveryBoards62cn(){
  try{
    return JSON.parse(devStorage.getItem(discoveryKey62cn())||'{}')
  }catch(e){
    return {}
  }
}
function dailyUpdate(words,fresh){
  let [theme,targets]=puzzleFor(day),found=new Set(words.map(w=>w.w));
  let count=targets.filter(w=>found.has(w)).length;
  if(bonusEnabled&&liveUser){
    let d=discoveryBoards62cn(),changed=false;
    for(let w of targets)if(found.has(w)&&!d[w]){
      d[w]=b.slice();
      changed=true
    }
    if(changed)try{
      devStorage.setItem(discoveryKey62cn(),JSON.stringify(d))
    }catch(e){}
  }
  for(let w of fresh)if(targets.includes(w.w))for(let i of w.ids)solveFlash.set(i,{id:b[i],until:Date.now()+3000});
  $('themeName').textContent=theme;
  $('hintButton').hidden=bonusEnabled;
  $('solveProgress').textContent=solveRecords[day]?'Solved ✓':Math.max(count,Object.keys(discoveryBoards62cn()).length,discoveryCounts62cn[day]||0)+' / '+targets.length+' found';
  if(count===targets.length&&!solveRecords[day]){
    solveRecords[day]={theme,board:b.slice(),order:order.slice(),score:boardScore(words),bank:L.slice(),hint:hintUsed};
    saveSolves();
    $('solveTheme').textContent=theme;
    $('solveWords').textContent=targets.join(' · ');
    $('solveDialog').showModal();
    $('solveProgress').textContent='Solved ✓'
  }
  renderMenuTheme(words)
}
function renderMenuTheme(words){
  $('menuThemeName').textContent=puzzleFor(day)[0];
  renderDiscovery62cu(words);
  renderChallenge59()
}
function showHint(){
  hintUsed=true;
  savePuzzle();
  let targets=puzzleFor(day)[1];
  $('hintContent').replaceChildren(...[6,5,4,3].filter(n=>targets.some(w=>w.length===n)).map(n=>{
    let p=document.createElement('p');
    p.textContent=n+'-letter words — '+targets.filter(w=>w.length===n).length;
    return p
  }));
  $('hintDialog').showModal()
}
$('hintButton').onclick=showHint;
function menuInfo61a(which){
  for(const [button,info] of [['menuTheme','themeInfo61a'],['menuChallenge59','challengeInfo61a']]){
    const open=button===which&&$(info).hidden;
    $(info).hidden=!open;
    $(button).setAttribute('aria-expanded',String(open))
  }
}
$('menuTheme').onclick=()=>menuInfo61a('menuTheme');
$('menuChallenge59').onclick=()=>menuInfo61a('menuChallenge59');
function solveStats(){
  if(!$("solveStats"))return;
  let dates=Object.keys(solveRecords).sort(),set=new Set(dates),prev=d=>new Date(Date.parse(d+'T12:00:00Z')-86400000).toISOString().slice(0,10),run=d=>{
    let n=0;
    while(set.has(d)){
      n++;
      d=prev(d)
    }
    return n
  };
  metrics('solveStats',[[dates.length,'Puzzles solved'],[run(set.has(day)?day:prev(day)),'Solve streak'],[Math.max(0,...dates.map(run)),'Longest solve streak']]);
  $('solveHistory').replaceChildren(...dates.slice().reverse().map(d=>{
    let p=document.createElement('p');
    p.textContent=fmtDate(d)+' · '+solveRecords[d].theme+' ✓';
    return p
  }))
}
const BOARD_LIMIT62CX=25;
let savedBoards62cx=[],activeBoard62cx=null,bestOrder62cx=[];
function validLayout62cx(a){
  return Array.isArray(a)&&a.length===36&&a.every(v=>v===null||Number.isInteger(v)&&v>=0&&v<30)&&new Set(a.filter(v=>v!==null)).size===a.filter(v=>v!==null).length
}
function validOrder62cx(a){
  return Array.isArray(a)&&a.length===30&&new Set(a).size===30&&a.every(v=>Number.isInteger(v)&&v>=0&&v<30)
}
function validId62cx(id){
  return typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id)
}
function layoutKey62cx(a){
  return a.map(v=>v===null?'_':L[v]).join('')
}
function sameLayout62cx(a,c){
  return layoutKey62cx(a)===layoutKey62cx(c)
}
function boardId62cx(){
  return 'board-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)
}
function cleanArchive62cx(entries,protectedBoard){
 const taken=new Set([layoutKey62cx(protectedBoard)]),ids=new Set();
 return entries.filter(c=>c&&validLayout62cx(c.board)&&validOrder62cx(c.order)&&validId62cx(c.id)&&c.board.some(x=>x!==null))
  .map(c=>({id:c.id,board:c.board.slice(),order:c.order.slice(),score:boardScore(find(c.board))}))
  .sort((a,c)=>c.score-a.score).filter(c=>{
    const key=layoutKey62cx(c.board);
    if(taken.has(key)||ids.has(c.id))return false;
    taken.add(key);
    ids.add(c.id);
    return true
  }).slice(0,BOARD_LIMIT62CX);
}
function archiveFrom62cx(x){
 const entries=Array.isArray(x.savedBoards)?x.savedBoards:[];
 const legacy=Array.isArray(x.checkpoints)?x.checkpoints.map((c,i)=>c?{...c,id:'legacy-'+i}:null):[];
 const list=cleanArchive62cx([...entries,...legacy],x.board);
 const active=validId62cx(x.activeBoardId)?x.activeBoardId:null;
 return {savedBoards:list,activeBoardId:active,bestOrder:validOrder62cx(x.bestOrder)?x.bestOrder.slice():x.order.slice()};
}
function loadArchive62cx(x){
  const a=archiveFrom62cx(x);
  savedBoards62cx=a.savedBoards;
  activeBoard62cx=a.activeBoardId;
  bestOrder62cx=a.bestOrder
}
function archiveFields62cx(){
  return {checkpoints:[null,null],activeCheckpoint:null,savedBoards:savedBoards62cx,activeBoardId:activeBoard62cx,bestOrder:bestOrder62cx}
}
function loadPuzzle(){
 savedBoards62cx=[];
  activeBoard62cx=null;
  hintUsed=false;
  L=makeBank(day);
  order=L.map((_,i)=>i);
  bestOrder62cx=order.slice();
 try{
    let saved=JSON.parse(devStorage.getItem(saveKey()));
    if(saved&&validLayout62cx(saved.board)){
  best=saved.best;
      bestBoard=saved.board.slice();
      b=validLayout62cx(saved.current)?saved.current.slice():b;
      order=validOrder62cx(saved.order)?saved.order.slice():order;
  loadArchive62cx({...saved,order});
      hintUsed=!!saved.hintUsed;
 }
  }catch(e){
    console.warn('Local board restore:',e)
  }
}
function savePuzzle(){
  try{
    devStorage.setItem(saveKey(),JSON.stringify({best,board:bestBoard,current:b,order,...archiveFields62cx(),hintUsed}))
  }catch(e){
    console.warn('Local board save:',e)
  }
  window.tlBoardDirty?.();
}
loadPuzzle();
function find(board=b,bank=L){
  let out=[];
  function add(ids,dir){
    let w=ids.map(i=>bank[board[i]]).join('');
    if(ids.length>=3&&dict.has(w))out.push({w,ids,dir,key:dir+':'+ids.join(',')+':'+w,p:[...w].reduce((s,l)=>s+val(l)+1,0)})
  }
  for(let [dr,dc,dir] of [[0,1,'H'],[1,0,'V'],[1,1,'D'],[1,-1,'D2']])for(let r=0;r<6;r++)for(let c=0;c<6;c++){
    let ids=[];
    for(let k=0;k<6;k++){
      let y=r+dr*k,x=c+dc*k;
      if(y>=6||x<0||x>=6)break;
      let i=y*6+x;
      if(board[i]==null)break;
      ids.push(i);
      if(ids.length>=3)add(ids.slice(),dir)
    }
  }
  if(bonusEnabled){
    let awarded=new Set();
    for(let w of out)if(puzzleFor(day)[1].includes(w.w)&&!awarded.has(w.w)){
      awarded.add(w.w);
      w.bonus=5;
      w.p+=5
    }
  }
  return out
}
function boardScore(words){
  return words.reduce((n,w)=>n+w.p,0)+(bonusEnabled&&new Set(words.filter(w=>w.bonus).map(w=>w.w)).size===3?10:0)
}
function rescore(){
  best=boardScore(find(bestBoard));
  for(let c of savedBoards62cx){
    c.score=boardScore(find(c.board));
    if(c.score>best){
      best=c.score;
      bestBoard=c.board.slice();
      bestOrder62cx=c.order.slice()
    }
  }
  savedBoards62cx=cleanArchive62cx(savedBoards62cx,bestBoard)
}
rescore();
function feedback(msg){
  lastFeedback=Date.now();
  positionBubble();
  $('feedback').textContent=msg;
  $('feedback').style.opacity=1;
  clearTimeout(feedbackTimer);
  feedbackTimer=setTimeout(()=>{
    $('feedback').style.opacity=0
  },3000)
}
const rivals=[];
let raceTick=0;
const initialRivals=rivals.map(r=>r[2]);
function loadRace(){
  try{
    let r=JSON.parse(devStorage.getItem("wordshift-race-"+day));
    if(r&&r.points.length===rivals.length){
      raceTick=r.tick;
      rivals.forEach((x,i)=>x[2]=r.points[i])
    }
  }catch(e){}
}
loadRace();

let statsKey='thirty-v39-stats';
let records={};
try{
  records=JSON.parse(devStorage.getItem(statsKey))||{}
}catch(e){}
;
if(records[day]&&!records[day].bank){
  day=new Date(Date.parse(day+'T12:00:00Z')+86400000).toISOString().slice(0,10);
  try{
    devStorage.setItem('thirty-v31-demo-day',day)
  }catch(e){}
  b=Array(36).fill(null);
  best=0;
  bestBoard=b.slice();
  loadPuzzle();
  raceTick=0;
  rivals.forEach((r,i)=>r[2]=initialRivals[i]);
  loadRace()
}
function persistStats(){
  try{
    devStorage.setItem(statsKey,JSON.stringify(records))
  }catch(e){}
}
function recordStats(rank){
  if(!best||records[day]?.submitted)return;
  const words=find(bestBoard),used=bestBoard.filter(x=>x!=null).length;
  records[day]={date:day,score:best,board:bestBoard.slice(),words:words.length,used,rank,bank:L.slice(),wordDetails:words.map(w=>({w:w.w,p:w.p}))};
  persistStats()
}
function fmtDate(d){
  return new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
}
function percent(n){
  return Math.round(n/30*100)+'%'
}
function metrics(id,items){
  $(id).replaceChildren(...items.map(([v,l])=>{
    let d=document.createElement('div'),n=document.createElement('strong'),t=document.createElement('small');
    n.textContent=v;
    t.textContent=l;
    d.append(n,t);
    return d
  }))
}
function showSaved(rec){
  $('savedTitle').textContent=fmtDate(rec.date)+' · '+rec.score+' points';
  $('savedBoard').replaceChildren(...rec.board.map(i=>{
    let t=document.createElement('span');
    t.textContent=i==null?'':(rec.bank||legacyBank)[i];
    if(i==null)t.className='empty';
    return t
  }));
  $('savedWords').textContent=(rec.wordDetails||find(rec.board,rec.bank||legacyBank)).map(w=>w.w+' +'+w.p).join(' · ');
  $('statsDialog').close();
  $('savedDialog').showModal()
}
let cloudStats=null,cloudStatsError=false;
function streak60a(dates,asOf){
  const set=new Set(dates.filter(d=>d<=asOf));
  const prev=d=>new Date(Date.parse(d+'T12:00:00Z')-86400000).toISOString().slice(0,10);
  const run=d=>{
    let n=0;
    while(set.has(d)){
      n++;
      d=prev(d)
    }
    return n
  };
  return [run(set.has(asOf)?asOf:prev(asOf)),Math.max(0,...Array.from(set,run)),set.size]
}
function rows60a(id,rows){
  $(id).replaceChildren(...rows.map(values=>{
    let tr=document.createElement('tr');
    for(const v of values){
      const cell=tr.insertCell();
      cell.textContent=v;
      if(id==='dailyStats'&&String(v).includes('✓'))cell.style.color='#1F6B5B';
    }
    return tr
  }))
}
function renderStats(){
  const all=(cloudStats||[]).filter(r=>r.date<=day).sort((a,b)=>b.date.localeCompare(a.date)),today=all.find(r=>r.date===day),played=all.filter(r=>r.score>0),past=played.filter(r=>r.date<day),avg=k=>played.length?Math.round(played.reduce((a,r)=>a+(Number(r[k])||0),0)/played.length):0,mark=v=>v?'✓':'—';
  $('statsDate').textContent='Today’s Results · '+fmtDate(day)+(DEV?' · Test':'');
  rows60a('dailyStats',[['Personal best',today?.score||0],['Words found',today?.words||0],['Letters used',(today?.used||0)+' of 30'],['Mystery Words',(Math.max(discoveryCounts62cn[day]||0,today?.solved?3:0)+'/3')],['Daily Point Challenge',challenge59Data?.date===day?(today?.score||0)+' of '+challenge59Data.target+(today?.point_complete?' ✓':''):mark(today?.point_complete)]]);
  rows60a('rankStats60a',groups53.map(g=>{
    let v=rankSummaryPuzzle53===livePuzzle?.id?rankSummaries53.get(g.id):null;
    return [g.name,v?.rank?'#'+v.rank+' of '+v.total:'—']
  }));
  let achievements=[['Days Played',r=>r.played??r.score>0],['All Letters Used',r=>r.all_letters??r.used===30],['Mystery Words Found',r=>r.solved],['Daily Point Challenge',r=>r.point_complete]];
  rows60a('streakStats60a',achievements.map(([name,test])=>[name,...streak60a(all.filter(test).map(r=>r.date),day)]));
  rows60a('careerStats',[['Highest score',Math.max(0,...played.map(r=>r.score))],['Average score',avg('score')],...(window.career61c?.(played)||[]),['Average letter use',percent(played.length?played.reduce((a,r)=>a+r.used,0)/played.length:0)],['Best All Players rank',past.some(r=>r.rank>0)?'#'+Math.min(...past.filter(r=>r.rank>0).map(r=>r.rank)):'—']]);
  $('statsHistory').replaceChildren(...played.map(r=>{
    let tr=document.createElement('tr');
    for(const v of [r.date.slice(5).replace('-','/')+(r.date===day?' *':''),r.score,r.words,percent(r.used),r.rank?'#'+r.rank:'—'])tr.insertCell().textContent=v;
    return tr
  }));
  $('historyEmpty').textContent=cloudStatsError?'Could not refresh results. Reopen My Stats to retry.':!cloudStats?'Loading results…':played.some(r=>r.date===day)?'* Today, provisional.':played.length?'':'No scoring boards yet.'
}


let groups53=[],group53=0,rankSummaries53=new Map(),rankSummaryPuzzle53=null;
let rankUpdated=0;
let liveRows=[],liveUser=null,livePuzzle=null,serverOffset=0,liveOpen=false;
function renderRace(){
  let entries=liveRows.slice().sort((a,b)=>b.best_score-a.best_score),top=entries[0],you=entries.find(e=>e.player_id===liveUser);
  let rank=e=>1+entries.filter(x=>x.best_score>e.best_score).length;
  $('leaderName').textContent=top?.players?.username||'—';
  $('leaderName').title=$('leaderName').textContent;
  $('leaderScore').textContent=top?.best_score??0;
  $('leaderScore').classList.toggle('my-lead62dw',!!you&&rank(you)===1);
  const groupName=groups53.find(g=>g.id===group53)?.name||'All Players';
  $('raceLabel62df').textContent=group53===1?groupName.replace(/^Region\s*[–—-]\s*/i,''):groupName;
  $('raceLabel62df').title=$('raceLabel62df').textContent;
  $('rankText').textContent=you?'My Rank #'+rank(you).toLocaleString('en-US'):'My Rank —';
  $('rankings').replaceChildren(...entries.map(e=>{
    let tr=document.createElement('tr');
    if(e.player_id===liveUser)tr.className='you';
    tr.insertCell().textContent=(rank(e)===1?'🏆 ':'')+'#'+rank(e);
    tr.insertCell().textContent=(e.players?.username||'Player')+(e.solved?' ✓':'');
    tr.insertCell().textContent=e.best_score+(top.best_score>e.best_score?" (−"+(top.best_score-e.best_score)+")":"");
    return tr
  }));
  $('raceFooter').textContent=rankUpdated?'Last updated: '+new Date(rankUpdated).toLocaleTimeString('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit'}):'Not yet updated';
  if(you&&group53===0)recordStats(rank(you));
  if($('statsDialog').open)renderStats();
}
function update(quiet=false){
  showBest62eo(false);
  showAll=false;
  let words=find(),score=boardScore(words),fresh=words.filter(w=>!previous.has(w.key));
  let oldBest=best,promoted=null;
  window.capture61c?.(words);
  if(score>best){
    best=score;
    bestBoard=b.slice();
    bestOrder62cx=order.slice();
    savedBoards62cx=savedBoards62cx.filter(c=>!sameLayout62cx(c.board,bestBoard));
  }else if(best>0&&sameLayout62cx(b,bestBoard)){
    bestOrder62cx=order.slice();
  }
  if(!quiet){
    for(let w of fresh)for(let i of w.ids)flash.set(i,{id:b[i],until:Date.now()+(w.dir==='H'?1000:3000)});
    for(let w of fresh)seen.add(w.w)
  }
  if(promoted!==null)feedback(`Save ${promoted+1} available again.`);
  $('score').textContent=score;
  dailyUpdate(words,fresh);
  savePuzzle();
  previous=new Set(words.map(w=>w.key));
  $('submitScore').disabled=best===0;
  renderRace();
  window.tlQueue?.();
  $('wordsOnBoard62eb').textContent=`Words on Current Board (${words.length})`;
  $('wordsEmpty62eb').hidden=words.length>0;
  $('words').replaceChildren(...words.map(w=>{
    let s=document.createElement('div');
    s.className='wordline'+(puzzleFor(day)[1].includes(w.w)?' daily-match':'');
    let name=document.createElement('span'),points=document.createElement('span'),direction=document.createElement('small');
    name.textContent=w.w;
    direction.className='word-direction62eb';
    direction.textContent=' '+({H:'→',V:'↓',D:'↘',D2:'↙'}[w.dir]);
    name.append(direction);
    points.textContent=w.p+' pts';
    if(w.bonus){points.title=(w.p-w.bonus)+' + '+w.bonus+' bonus = '+w.p+' pts';points.setAttribute('aria-label',points.title)}
    s.append(name,points);
    return s
  }));
  render();
  if(!$('myBoards62cx').hidden)paintBoards62cx();
  setTimeout(render,1050);
  setTimeout(render,3050)
}
function tile(id,cls,fn,label){
  let t=document.createElement('button');
  t.className='tile '+cls;
  t.setAttribute('aria-label',label);
  if(id!=null){
    t.append(L[id]);
    let s=document.createElement('small');
    s.textContent=val(L[id]);
    t.append(s)
  }
  t.onclick=fn;
  return t
}
let showAll=false;
function positionBubble(){
  let r=$("board").getBoundingClientRect();
  $("feedback").style.left=(r.left+r.width/2)+"px";
  $("feedback").style.top=(r.top+12)+"px"
}
function outlines(){
  if(!showAll)return;
  let g=$("board"),r=g.getBoundingClientRect(),svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox",`0 0 ${r.width} ${r.height}`);
  svg.classList.add("word-outlines");
  for(let w of find()){
    let a=g.children[w.ids[0]].getBoundingClientRect(),z=g.children[w.ids.at(-1)].getBoundingClientRect(),x=a.left-r.left+a.width/2,y=a.top-r.top+a.height/2,dx=z.left-a.left,dy=z.top-a.top,h=a.width*(.58+(w.ids.length-3)*.045),q=document.createElementNS(svg.namespaceURI,"rect");
    q.setAttribute("x",-h/2);
    q.setAttribute("y",-h/2);
    q.setAttribute("width",Math.hypot(dx,dy)+h);
    q.setAttribute("height",h);
    q.setAttribute("rx",h/2);
    q.setAttribute("transform",`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`);
    svg.append(q)
  }
  g.append(svg)
}
$("showAll").onclick=()=>{
  $("wordDialog").close();
  showAll=true;
  render()
};
let picked=null,gesture=null,ghost=null,suppressClick=false;
let showMiddle=false;
function exitWords(){
  showAll=false;
  render()
}
function openWords62ee(){
  if(showAll)exitWords();
  const dialog=$('wordDialog');
  if(!dialog.open)dialog.showModal();
}
function canMove62cj(dir){
  if(!sel)return false;
  const row=b.slice(sel.r*6,sel.r*6+6);
  if(row.every(x=>x==null))return false;
  return dir==='left'?row[0]==null:dir==='right'?row[5]==null:dir==='up'?sel.r>0:dir==='down'?sel.r<5:false;
}
function paintMoves62cj(){
  document.querySelectorAll('.dpad [data-dir]').forEach(t=>t.classList.toggle('move-available62cj',$('moveHints62cj').checked&&!!sel&&b[sel.r*6+sel.c]!=null&&canMove62cj(t.dataset.dir)));
}
function render(){
  paintMoves62cj();
  $('summary').classList.toggle('return-game',showAll);
  $('summary').textContent=showAll?'Return to Game':'Words';
  if(picked!==null&&b[picked]==null)picked=null;
  let middle=new Set(showMiddle?find().filter(w=>w.dir!=='H').flatMap(w=>w.ids):[]);
  let used=new Set(b.filter(x=>x!=null));
  $('board').replaceChildren(...b.map((id,i)=>{
    let r=Math.floor(i/6),c=i%6,f=flash.get(i);
    let t=tile(id,(picked===i?'picked ':'')+(id==null?'empty ':'')+(sel&&sel.r===r&&sel.c===c?'selected ':'')+(middle.has(i)||f&&f.id===id&&f.until>Date.now()?'flash':''),()=>{
      if(showAll){
        exitWords();
        return
      }
      if(picked!==null){
        drop(i);
        return
      }
      selectBoardSquare(r,c)
    },`Row ${r+1} square ${c+1} ${id==null?'empty':L[id]}`);
    let sf=solveFlash.get(i);
    if(sf&&sf.id===id&&sf.until>Date.now())t.classList.add("solve-flash");
    t.dataset.index=i;
    return t
  }));
  outlines();
  $('bank').replaceChildren(...order.map(id=>{
    let t=tile(id,used.has(id)?'used':'',()=>place(id),L[id]+(used.has(id)?' used':' available'));
    t.disabled=used.has(id);
    return t
  }));/* selection is shown on the board */ 
  void(picked!==null?'Tap an empty square or letter to move or swap':!sel?'Select a row or square':sel.single?`Row ${sel.r+1}, square ${sel.c+1}`:`Building row ${sel.r+1}`);
  document.querySelectorAll('[data-dir],#del,#return').forEach(t=>t.disabled=!sel);
  $('undo').disabled=!history.length;
  $('redo').disabled=!redo.length;
  $('restore').disabled=!best
}
function selectBoardSquare(r,c){
  showBest62eo(false);
  chooseDirection(r,c);
  sel={r,c,single:true};
  render()
}
function drop(i){
  let from=picked;
  picked=null;
  if(from===null||from===i){
    render();
    return
  }
  snapshot();
  [b[from],b[i]]=[b[i],b[from]];
  sel={r:Math.floor(i/6),c:i%6,single:true};
  resetDirection();
  update()
}
const grid=$('board');
grid.addEventListener('click',e=>{
  if(suppressClick&&e.detail!==0){
    e.preventDefault();
    e.stopImmediatePropagation();
    return
  }
  if(showAll){
    e.stopImmediatePropagation();
    exitWords()
  }
},true);
function endGesture(){
  const active=gesture;
  gesture=null;
  if(active){
    clearTimeout(active.timer);
    try{if(grid.hasPointerCapture(active.pointerId))grid.releasePointerCapture(active.pointerId)}catch(e){}
  }
  if(ghost){
    ghost.remove();
    ghost=null
  }
}
function at(x,y){
  let t=document.elementFromPoint(x,y)?.closest('#board [data-index]');
  if(t)return Number(t.dataset.index);
  let nearest=null,dist=Infinity;
  for(const tile of grid.querySelectorAll('[data-index]')){
    const r=tile.getBoundingClientRect(),dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom),d=Math.hypot(dx,dy);
    if(d<=Math.min(10,r.width*.18)&&d<dist){
      nearest=Number(tile.dataset.index);
      dist=d
    }
  }
  return nearest
}
grid.addEventListener('contextmenu',e=>e.preventDefault());
grid.addEventListener('dragstart',e=>e.preventDefault());
function liftGesture(){
  if(!gesture||gesture.long)return;
  if(b[gesture.i]!==gesture.id){
    cancelBoardGesture();
    return
  }
  clearTimeout(gesture.timer);
  let i=gesture.i;
  gesture.long=true;
  picked=i;
  sel={r:Math.floor(i/6),c:i%6,single:true};
  ghost=document.createElement('div');
  ghost.className='drag-ghost';
  ghost.textContent=L[b[i]];
  ghost.style.cssText=`width:${gesture.width}px;height:${gesture.height}px;left:${gesture.x}px;top:${gesture.y}px;font-size:24px`;
  document.body.append(ghost);
  render()
}
// Capture on the stable grid, not a tile that render() replaces.
document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  if(gesture){
    cancelBoardGesture(false);
    grid.querySelectorAll('.picked').forEach(t=>t.classList.remove('picked'));
  }
  suppressClick=false;
},true);
grid.addEventListener('pointerdown',e=>{
  if(showAll||picked!==null||gesture||e.button!==0||!e.isPrimary)return;
  let t=e.target.closest('[data-index]');
  if(!t||b[+t.dataset.index]==null)return;
  let i=+t.dataset.index,rect=t.getBoundingClientRect();
  try{grid.setPointerCapture(e.pointerId)}catch(e){return}
  gesture={i,id:b[i],pointerId:e.pointerId,mouse:e.pointerType==='mouse',x:e.clientX,y:e.clientY,width:rect.width,height:rect.height,moved:false,long:false};
  gesture.timer=setTimeout(liftGesture,180)
});
window.addEventListener('pointermove',e=>{
  if(!gesture||e.pointerId!==gesture.pointerId)return;
  if(gesture.mouse&&e.buttons===0){cancelBoardGesture();return}
  let d=Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y);
  if(d>5){
    gesture.moved=true;
    if(!gesture.long)liftGesture()
  }
  if(ghost){
    ghost.style.left=e.clientX+'px';
    ghost.style.top=e.clientY+'px'
  }
});
window.addEventListener('pointerup',e=>{
  if(!gesture||e.pointerId!==gesture.pointerId)return;
  const g=gesture,i=at(e.clientX,e.clientY);
  // Clear capture/timer/ghost before any redraw or board mutation can throw.
  suppressClick=true;
  endGesture();
  if(b[g.i]!==g.id){picked=null;render();return}
  if(g.long&&g.moved){
    if(i!==null&&i!==g.i)drop(i);
    else{picked=null;render()}
  }else if(!g.long&&i===g.i){
    selectBoardSquare(Math.floor(i/6),i%6)
  }
  // A stationary long press intentionally leaves the tile picked for tap-to-drop.
});
function cancelBoardGesture(redraw=true){
  if(!gesture)return;
  const lifted=gesture.long;
  suppressClick=true;
  endGesture();
  if(lifted){
    picked=null;
    if(redraw)render()
  }
}
window.addEventListener('pointercancel',e=>{
  if(gesture&&e.pointerId===gesture.pointerId)cancelBoardGesture()
});
grid.addEventListener('lostpointercapture',e=>{
  if(e.target===grid&&gesture?.pointerId===e.pointerId)cancelBoardGesture()
});
window.addEventListener('blur',()=>cancelBoardGesture());
window.addEventListener('pagehide',()=>cancelBoardGesture());
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelBoardGesture()});
window.addEventListener('orientationchange',()=>cancelBoardGesture());
let smart=true;
try{
  smart=devStorage.getItem('thirty-smart-selection')!=='0'
}catch(e){}
let direction=[0,1],lastPlaced=null;
const directions=[[0,1],[1,0],[1,1],[1,-1]];
function resetDirection(){
  direction=[0,1];
  lastPlaced=null
}
function inside(r,c){
  return r>=0&&r<6&&c>=0&&c<6
}
function chooseDirection(r,c){
  direction=[0,1];
  if(!smart||c===0)return;
  let candidates=directions.filter(([dr,dc])=>inside(r-dr,c-dc)&&b[(r-dr)*6+c-dc]!=null);
  let match=candidates.find(([dr,dc])=>(r-dr)*6+c-dc===lastPlaced);
  if(match)direction=match;else if(candidates.length===1)direction=candidates[0];else if(candidates.some(([dr,dc])=>dr===1&&dc===0))direction=[1,0];else if(candidates.filter(([dr,dc])=>dr===1).length===1)direction=candidates.find(([dr,dc])=>dr===1)
}
function nextSquare(i){
  let r=Math.floor(i/6),c=i%6;
  let [dr,dc]=direction;
  if(smart&&(dr!==0||dc!==1)){
    let y=r+dr,x=c+dc;
    if(inside(y,x)&&b[y*6+x]==null)return y*6+x;
    direction=[0,1]
  }
  let next=b.findIndex((v,j)=>j>i&&v==null);
  return smart&&next<0?b.findIndex(v=>v==null):next
}
$('smartSelection').checked=smart;
$('smartSelection').onchange=()=>{
  smart=$('smartSelection').checked;
  resetDirection();
  try{
    devStorage.setItem('thirty-smart-selection',smart?'1':'0')
  }catch(e){}
};
function state(){
  return {b:b.slice(),order:order.slice(),sel:{...sel},direction:direction.slice(),lastPlaced}
}
function snapshot(){
  showAll=false;
  history.push(state());
  redo=[]
}
function place(id){
  if(!sel||b.includes(id))return;
  let i=sel.r*6+sel.c;
  snapshot();
  b[i]=id;
  lastPlaced=i;
  let next=nextSquare(i);
  if(next>=0)sel={r:Math.floor(next/6),c:next%6,single:true};
  update()
}
function move(dir){
  if(!canMove62cj(dir))return;
  let r=sel.r,row=b.slice(r*6,r*6+6);
  if(row.every(x=>x==null))return;
  if(dir==='left'||dir==='right'){
    if(dir==='left'&&row[0]!=null||dir==='right'&&row[5]!=null)return;
    snapshot();
    if(dir==='left'){
      row.shift();
      row.push(null)
    }else{
      row.pop();
      row.unshift(null)
    }
    b.splice(r*6,6,...row);
    sel.c=Math.max(0,Math.min(5,sel.c+(dir==='left'?-1:1)));
  }else{
    let y=r+(dir==='up'?-1:1);
    if(y<0||y>5)return;
    snapshot();
    b.splice(r*6,6,...b.slice(y*6,y*6+6));
    b.splice(y*6,6,...row);
    sel.r=y
  }
  resetDirection();
  update()
}
try{
  $('moveHints62cj').checked=devStorage.getItem('tl-move-hints62cj')!=='off'
}catch(e){}
$('moveHints62cj').onchange=()=>{
  try{
    devStorage.setItem('tl-move-hints62cj',$('moveHints62cj').checked?'on':'off')
  }catch(e){}
  paintMoves62cj()
};
$('middle').onclick=()=>{
  showMiddle=!showMiddle;
  $('middle').setAttribute('aria-pressed',String(showMiddle));
  $('middle').textContent=showMiddle?'Hide middle words':'Show middle words';
  render()
};
document.querySelectorAll('[data-dir]').forEach(t=>t.onclick=()=>move(t.dataset.dir));
$('return').onclick=()=>{
  if(!sel)return;
  let i=sel.single?sel.c:b.slice(sel.r*6,sel.r*6+6).reduce((n,x,i)=>x!=null?i:n,-1);
  if(i<0||b[sel.r*6+i]==null)return;
  snapshot();
  b[sel.r*6+i]=null;
  update()
};
$('shuffle').onclick=()=>{
  snapshot();
  let a=order.filter(id=>!b.includes(id));
  for(let i=a.length-1;i>0;i--){
    let j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]]
  }
  let n=0;
  order=order.map(id=>b.includes(id)?id:a[n++]);
  savePuzzle();
  render()
};
$('undo').onclick=()=>{
  let h=history.pop();
  if(h){
    redo.push(state());
    b=h.b;
    order=h.order;
    sel=h.sel;
    direction=h.direction||[0,1];
    lastPlaced=h.lastPlaced??null;
    flash.clear();
    update(true)
  }
};
$('redo').onclick=()=>{
  let h=redo.pop();
  if(h){
    history.push(state());
    b=h.b;
    order=h.order;
    sel=h.sel;
    direction=h.direction||[0,1];
    lastPlaced=h.lastPlaced??null;
    flash.clear();
    update(true)
  }
};
function archiveCurrent62cx(){
 if(!b.some(v=>v!==null)||sameLayout62cx(b,bestBoard))return false;
 const previous=savedBoards62cx.find(c=>sameLayout62cx(c.board,b));
 const item={id:activeBoard62cx||previous?.id||boardId62cx(),board:b.slice(),order:order.slice(),score:boardScore(find())};
 const candidates=[item,...savedBoards62cx.filter(c=>c.id!==item.id&&!sameLayout62cx(c.board,b))];
 savedBoards62cx=cleanArchive62cx(candidates,bestBoard);
  return candidates.length>BOARD_LIMIT62CX;
}
// The synchronization closure owns boardReady; the main element's inert state is its public interaction gate.
function boardsAvailable62cy(){
  return liveOpen&&$('dailyWelcome').hidden&&!document.querySelector('main').inert
}
function changeBoard62cx(target){
 if(!boardsAvailable62cy())return;
 cancelBoardGesture(false);
 if(target&&sameLayout62cx(target.board,b)){
    closeBoards62cx();
    return
  }
 if(target?.id)savedBoards62cx=savedBoards62cx.filter(c=>c.id!==target.id);
 const pruned=archiveCurrent62cx();
 b=target?target.board.slice():Array(36).fill(null);
  if(target?.order)order=target.order.slice();
 activeBoard62cx=target?.id||null;
 history=[];
  redo=[];
  picked=null;
  lastPlaced=null;
  sel={r:0,c:0,single:true};
  resetDirection();
  previous=new Set(find().map(w=>w.key));
  flash.clear();
  solveFlash.clear();
  closeBoards62cx();
  update(true);
  if(pruned)feedback('25 saved boards · lowest score removed.');
}
function clearBoard(){
  changeBoard62cx(null)
}
function showClear(){
  openSaves()
}
$('clear').onclick=openSaves;
$('checkpointContinue').onclick=()=>{
  $('checkpointTutorial').close();
  openSaves()
};
$('clearOnly').onclick=()=>{
  $('clearDialog').close();
  clearBoard()
};
$('saveClear').onclick=$('clearOnly').onclick;
$('menuClear').onclick=()=>{
  $('checkpointDialog').close();
  clearBoard()
};
function openMenu(){
  const d=$('menuDialog');
  if(d.open){
    d.close();
    return
  }
  menuInfo61a(null);
  renderMenuTheme();
  $('menuSaves').hidden=!liveOpen;
  positionMenu();
  d.show();
  $('menuButton').setAttribute('aria-expanded','true');
  document.documentElement.classList.add('tl-menu-open');
}

function closeBoards62cx(){
 $('myBoards62cx').hidden=true;
  $('manageBoards').setAttribute('aria-expanded','false');
}
function positionBoards62cx(){
 const panel=$('myBoards62cx');
  if(panel.hidden)return;
 const anchor=$('manageBoards').getBoundingClientRect(),area=document.querySelector('.control-area').getBoundingClientRect();
 const viewport=window.visualViewport, w=viewport?.width||innerWidth,h=viewport?.height||innerHeight, top=viewport?.offsetTop||0,left=viewport?.offsetLeft||0;
 const pinnedHeight=$('currentBoard62cz').hidden?143:196;
 const right=Math.min(area.right,left+w-8),x=Math.min(anchor.right+8,right-150),bottom=Math.min(Math.max(anchor.bottom,top+pinnedHeight+7),top+h-8);
 panel.style.left=Math.max(left+8,x)+'px';
  panel.style.width=Math.max(140,right-Math.max(left+8,x))+'px';
 panel.style.bottom=(innerHeight-bottom)+'px';
  panel.style.maxHeight=Math.max(110,Math.min(bottom-top-10,Math.max(pinnedHeight,Math.round(h*.48))))+'px';
}
function boardMysteryCount62dm(board){
 const targets=puzzleFor(day)[1];
  return new Set(find(board).filter(w=>targets.includes(w.w)).map(w=>w.w)).size;
}
function boardLabel62dm(button,label,score,board){
  const eligible=bonusEnabled&&puzzleFor(day)[1].length===3&&validLayout62cx(board);
  const n=eligible?boardMysteryCount62dm(board):0;
  button.classList.add('board-entry62ed');
  const name=document.createElement('span'),points=document.createElement('span');
  name.className='board-label62ed';
  name.textContent=label;
  points.className='board-score62ed';
  points.textContent=score;
  let accessible=label+' '+score+' points';
  if(n>0){
    const count=document.createElement('small');
    count.className='boardMysteryCount62dm';
    count.textContent=n+'/3';
    count.title=n+' of 3 Mystery Words on this board';
    name.append(count);
    accessible+=', '+count.title;
  }
  button.replaceChildren(name,points);
  button.setAttribute('aria-label',accessible);
}
function paintBoards62cx(){
 const list=$('savedBoards62cx'),bestButton=$('todayBestBoard62cx');
  boardLabel62dm(bestButton,'Today’s Best',best,bestBoard);
 bestButton.disabled=best<=0;
 bestButton.onclick=()=>changeBoard62cx({board:bestBoard,order:bestOrder62cx});
 const current=$('currentBoard62cz'),score=boardScore(find());
  current.hidden=score<=0||sameLayout62cx(b,bestBoard);
  boardLabel62dm(current,'Current',score,b);
  current.onclick=closeBoards62cx;
 const rows=savedBoards62cx.filter(c=>!sameLayout62cx(c.board,bestBoard)&&!sameLayout62cx(c.board,b)).map(c=>{
  const button=document.createElement('button');
    button.type='button';
    boardLabel62dm(button,'Score',c.score,c.board);
    button.onclick=()=>changeBoard62cx(c);
    return button
 });
 const solve=solveRecords[day];
  if(solve&&validLayout62cx(solve.board)&&!sameLayout62cx(solve.board,bestBoard)&&!sameLayout62cx(solve.board,b)&&!savedBoards62cx.some(c=>sameLayout62cx(c.board,solve.board))){
  const button=document.createElement('button');
    button.type='button';
    boardLabel62dm(button,'Daily Solve',boardScore(find(solve.board)),solve.board);
    button.onclick=()=>changeBoard62cx(solve);
    rows.push(button)
 }
 const scroll=list.scrollTop;
  list.replaceChildren(...rows);
  list.hidden=!rows.length;
  list.scrollTop=scroll;
  positionBoards62cx();
}
function openSaves(){
 if(!boardsAvailable62cy())return;
 const panel=$('myBoards62cx');
  if(!panel.hidden){
    closeBoards62cx();
    return
  }
 panel.hidden=false;
  $('manageBoards').setAttribute('aria-expanded','true');
  paintBoards62cx();
  $('savedBoards62cx').scrollTop=0;
}
$('manageBoards').onclick=openSaves;
$('restore').onclick=openSaves;
$('startFresh62cx').onclick=()=>changeBoard62cx(null);
document.addEventListener('pointerdown',e=>{
  if(!$('myBoards62cx').hidden&&!e.target.closest('#myBoards62cx,#manageBoards'))closeBoards62cx()
},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('myBoards62cx').hidden){
    e.preventDefault();
    e.stopImmediatePropagation();
    closeBoards62cx();
    $('manageBoards').focus()
  }
},true);
window.addEventListener('resize',positionBoards62cx);
window.addEventListener('scroll',positionBoards62cx,{passive:true});
window.visualViewport?.addEventListener('resize',positionBoards62cx);
window.visualViewport?.addEventListener('scroll',positionBoards62cx);
document.addEventListener('click',e=>{
  if(!e.target.closest('button')&&!e.target.closest('dialog')){
    picked=null;
    render()
  }
});
document.addEventListener('keydown',e=>{
  if(window.tlQueue&& (!liveOpen||!$('dailyWelcome').hidden||!$('betaGate').hidden||document.querySelector('main').inert))return;
  if(e.target.closest?.('input, textarea, select, [contenteditable]')||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'){
    cancelBoardGesture(false);
    if(showAll){
      exitWords();
      return
    }
    sel={r:0,c:0,single:true};
    resetDirection();
    picked=null;
    render()
  }else if(gesture){
    return
  }else if(e.key==='Backspace'&&sel){
    e.preventDefault();
    $('return').click()
  }else if(/^[a-z]$/i.test(e.key)){
    let id=order.find(i=>L[i]===e.key.toUpperCase()&&!b.includes(i));
    if(id!==undefined)place(id)
  }
});
update(true);
function checkDay(){
  if(window.thirtyRefresh)window.thirtyRefresh()
}
function resetDay(next){
  cancelBoardGesture(false);
  for(let id of ["clearDialog","checkpointDialog","checkpointTutorial","hintDialog","solveDialog"])if($(id).open)$(id).close();
  closeBoards62cx();
  savedBoards62cx=[];
  activeBoard62cx=null;
  day=next;
  solveFlash.clear();
  L=makeBank(day);
  b=Array(36).fill(null);
  order=L.map((_,i)=>i);
  sel={r:0,c:0,single:true};
  resetDirection();
  picked=null;
  history=[];
  redo=[];
  best=0;
  bestBoard=b.slice();
  previous.clear();
  seen.clear();
  flash.clear();
  highMilestone=0;
  lastFeedback=0;
  clearTimeout(feedbackTimer);
  $('feedback').style.opacity=0;
  showMiddle=false;
  $('middle').textContent='Show middle words';
  $('middle').setAttribute('aria-pressed','false');
  raceTick=0;
  rivals.forEach((r,i)=>r[2]=initialRivals[i]);
  loadRace();
  loadPuzzle();
  rescore();
  update(true)
}
setInterval(checkDay,30000);
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)checkDay()
});
$('submitScore').onclick=()=>{
  renderRace();
  let rec=records[day];
  if(!rec)return;
  metrics('submitMetrics',[[rec.score,'Final score'],[rec.words,'Words found'],[percent(rec.used),'Letters used'],['#'+rec.rank,'Rank']]);
  $('submitDialog').showModal()
};
$('confirmSubmit').onclick=()=>{
  $('submitDialog').close();
};
$('submitScore').hidden=true;
function fitBoard(){
  if(document.querySelector('main').classList.contains('resting'))return;
 const m=document.querySelector('main'),g=$('board');
 const installedPhone=matchMedia("(pointer:coarse) and (max-width:600px)").matches&&(matchMedia("(display-mode:standalone)").matches||navigator.standalone===true);
 m.toggleAttribute('data-installed-phone',installedPhone);
 if(getComputedStyle(m).display==='grid'){
    m.style.removeProperty('--layout-gap');
    g.style.width='';
    g.style.height='';
    g.style.flex='';
    g.style.padding='';
    return
  }
 const cs=getComputedStyle(m),children=[...m.children].filter(e=>e!==g&&e.tagName!=='DIALOG'&&getComputedStyle(e).display!=='none'&&!['fixed','absolute'].includes(getComputedStyle(e).position));
 const width=Math.min(460,m.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight));
 const banner=$('testBanner'),reserve=banner&&!banner.hidden?Math.max(0,banner.getBoundingClientRect().height-parseFloat(cs.paddingBottom)):0;
 const room=m.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-reserve-children.reduce((n,e)=>n+e.getBoundingClientRect().height,0);
 const gap=Math.max(6,Math.min(installedPhone?8:14,(room-width)/Math.max(1,children.length)));
 m.style.setProperty('--layout-gap',gap+'px');
 const size=Math.max(0,Math.min(width,room-gap*children.length));
 const mobileBrowser=matchMedia("(pointer:coarse) and (max-width:600px)").matches&&!matchMedia("(display-mode:standalone)").matches&&!navigator.standalone;
  const pad=mobileBrowser?Math.min(5,size*.015):Math.min(width*.055,size*.08);
 g.style.width=width+'px';
  g.style.height=size+'px';
  g.style.padding=pad+'px '+(pad+(width-size)/2)+'px';
  g.style.flex='none';
}
window.addEventListener('resize',fitBoard);
if($('testBanner'))new MutationObserver(()=>requestAnimationFrame(fitBoard)).observe($('testBanner'),{attributes:true,attributeFilter:['hidden']});
fitBoard();
