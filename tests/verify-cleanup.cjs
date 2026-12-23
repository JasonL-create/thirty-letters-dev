// One-time V62DM → V62DN regression proof. Run against the exact pre-cleanup HTML.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
if(!process.argv[2])throw Error('Usage: node tests/verify-cleanup.cjs /path/to/V62DM-index.html');
const root=path.resolve(__dirname,'..'),old=fs.readFileSync(process.argv[2],'utf8'),next=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=s=>Array.from(s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g));
const original=scripts(old),candidate=scripts(next);
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const acornModule={exports:{}};
new Function('module','exports',process.binding('natives')['internal/deps/acorn/acorn/dist/acorn'])(acornModule,acornModule.exports);
const acorn=acornModule.exports;
function ast(s){return acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'})}
function normalized(node){return JSON.stringify(node,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v)}
function funcs(s){let map=new Map();function walk(n){if(!n||typeof n!=='object')return;if(n.type==='FunctionDeclaration')map.set(n.id.name,n);for(const value of Object.values(n)){if(Array.isArray(value))value.forEach(walk);else if(value?.type)walk(value)}}walk(ast(s));return map}
const a=original[3][2],b=read('js/game.js');
const sourceFunctions=funcs(a),newFunctions=funcs(b),syncOld=original[6][2],syncNew=read('js/sync.js');
for(const [name,node] of sourceFunctions){
 if(name==='legacyMakeBank'||name==='rand'||name==='pick')continue;
 assert(newFunctions.has(name),'missing '+name);
 assert.equal(normalized(newFunctions.get(name)),normalized(node),'modified '+name);
}
assert.deepEqual([...sourceFunctions.keys()].filter(x=>!newFunctions.has(x)).sort(),['legacyMakeBank','pick','rand']);
assert.equal(normalized(ast(syncOld)),normalized(ast(syncNew)),'sync behavior changed');
assert.equal(normalized(ast(original[14][2])),normalized(ast(read('js/install.js'))),'install behavior changed');
// The recap script changes only the three image URLs, with exact asset bytes.
let artMatches=[...old.matchAll(/data:image\/(png|webp);base64,([A-Za-z0-9+/=]+)/g)];
const artNames=['welcome.png','how-to-play.webp','welcome.png','wrap.png'];
let recapOld=original[13][2];
for(let i=0;i<artMatches.length;i++){
 assert.deepEqual(Buffer.from(artMatches[i][2],'base64'),fs.readFileSync(path.join(root,'images',artNames[i])));
 recapOld=recapOld.split(artMatches[i][0]).join('images/'+artNames[i]);
}
assert.equal(normalized(ast(recapOld)),normalized(ast(read('js/recap.js'))),'recap script changed beyond assets');
// Ensure dictionary corrections and raw list membership/order match.
const oldWords=a.match(/const dict=new Set\((\[.*?\])\)/s)[1],
 newWords=read('js/words.js').match(/const dict = new Set\((\[[\s\S]*?\])\)/)[1];
assert.deepEqual(JSON.parse(oldWords),JSON.parse(newWords));
assert.equal(JSON.parse(newWords).length,14823);
const dictOld='const dict=new Set('+oldWords+');'+a.match(/dict\.add\("MEGA"\);dict\.delete\("MEG"\);/)[0];
const dictNew=read('js/words.js')+'\ndict.add("MEGA");dict.delete("MEG");';
// CSS style order and contents must match precisely, except retired Color Pop and
// one relative URL adjusted for its location in css/base.css.
const cssTags=s=>Array.from(s.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>|<link rel="stylesheet" href="([^"?]+)\?v=62dn">/g)).flatMap(m=>{
 if(m[1]?.includes('colorPop62d'))return [];
 if(m[3])return [read(m[3]).replace(/\/\* (?:Base layout section \d+|appearancePreviewCSS|leaderboardFullHeight62be|scoreLayout62df|night62bf|release62bi|nightReadability62bt|dialogContrast62co|recapContrast62cp|myBoardsCSS62cx|installVisual62di) \*\//g,'').replace("url('../icon-192.png')","url('icon-192.png')").trim()];
 return [m[2].trim()];
});
const normalizeCss=s=>cssTags(s).join('\n').replace(/\s+/g,' ').trim();
assert.equal(normalizeCss(next),normalizeCss(old),'CSS cascade source changed');
for(const m of candidate){if(m[1].includes('src=')){let src=m[1].match(/src="([^"]+)"/)[1];if(src.startsWith('https:'))continue;new vm.Script(read(src.split('?')[0]),{filename:src});}else new vm.Script(m[2])}
for(const m of next.matchAll(/(?:src|href)="((?:js|css|images)\/[^"?]+)(?:\?[^"]*)?"/g))assert(fs.existsSync(path.join(root,m[1])),'missing '+m[1]);
console.log('PASS: all retained game function ASTs; exact network/sync and install AST; recap AST except verified artwork paths; exact dictionary and full CSS cascade (excluding removed experimental theme); asset links and script syntax.');

const findFn=(code,name)=>{const n=funcs(code).get(name);assert(n,name);return code.slice(n.start,n.end)};
function kit(game,sync,dict){
 const declarations=['find','boardScore','validLayout62cx','validOrder62cx','validId62cx','layoutKey62cx','sameLayout62cx','boardId62cx','cleanArchive62cx','archiveFrom62cx','loadArchive62cx','archiveFields62cx','loadPuzzle','savePuzzle','rescore','archiveCurrent62cx','boardsAvailable62cy','changeBoard62cx','closeBoards62cx','positionBoards62cx','boardMysteryCount62dm','boardLabel62dm','paintBoards62cx','openSaves','discovered62cu','renderDiscovery62cu','discoveryKey62cn','discoveryBoards62cn','dailyUpdate','renderMenuTheme','saveSolves'].map(n=>findFn(game,n)).join('\n');
 const cloud=['boardPayload','validCloud','upgradePayload62cx'].map(n=>findFn(sync,n)).join('\n');
 const p=`const storage=new Map(),devStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 let L=[...'CATDOGOWLREISNUPBFHJKMQVXYZTEI'],targets=['CAT','DOG','OWL'],b=Array(36).fill(null),bestBoard=b.slice(),order=L.map((_,i)=>i),sel={},history=[],redo=[],best=0,day='2026-12-22',liveUser='fixture',liveOpen=true,bonusEnabled=true,previous=new Set(),flash=new Map(),solveFlash=new Map(),solveRecords={},hintUsed=false,picked=null,lastPlaced=null;
 let discoveryCounts62cn={},discoveryCloud62cu={},savedBoards62cx=[],activeBoard62cx=null,bestOrder62cx=order.slice();const BOARD_LIMIT62CX=25;const puzzleFor=()=>['Animals',targets],makeBank=()=>L.slice(),saveKey=()=>'fixture-day',hasStarted=()=>true,resetDirection=()=>{},feedback=()=>{},renderChallenge59=()=>{};
 const V={D:2,G:2,B:3,C:3,M:3,P:3,F:4,H:4,V:4,W:4,Y:4,K:5,J:8,X:8,Q:10,Z:10};const val=l=>V[l]||1;
 const win={};const window=win;const nodes={},main={inert:false};class Node{constructor(){this.attrs={};this.hidden=true;this.children=[];this.style={};this._text='';this.className='';this.scrollTop=0;this.classList={toggle:(k,v)=>{const a=new Set(this.className.split(' '));v?a.add(k):a.delete(k);this.className=[...a].join(' ')}}}append(...c){this.children.push(...c)}replaceChildren(...c){this.children=c;this._text=''}set textContent(v){this._text=v;this.children=[]}get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}getBoundingClientRect(){return {left:20,right:160,bottom:600}}showModal(){this.open=true}}
 const $=id=>nodes[id]||=new Node(),document={createElement:()=>new Node(),querySelector:s=>s==='main'?main:{getBoundingClientRect:()=>({right:370})}};const innerHeight=844,innerWidth=390;
 function update(){let words=find(),score=boardScore(words);if(score>best){best=score;bestBoard=b.slice();bestOrder62cx=order.slice();savedBoards62cx=savedBoards62cx.filter(c=>!sameLayout62cx(c.board,bestBoard));}else if(best>0&&sameLayout62cx(b,bestBoard)){bestOrder62cx=order.slice()}dailyUpdate(words,[]);savePuzzle();if(!$('myBoards62cx').hidden)paintBoards62cx()}
 function set(ids){b=Array(36).fill(null);ids.forEach((x,i)=>b[i]=x);update()}
 function clean(p){p=JSON.parse(JSON.stringify(p));for(const x of p.savedBoards||[])x.id=x.id.startsWith('legacy-')?x.id:'id';if(p.activeBoardId)p.activeBoardId='id';return p}
 ${dict}\n${declarations}\n${cloud}
 function result(){return {score:boardScore(find()),words:find(),progress:$('solveProgress').textContent,tiles:$('themeTiles').textContent,payload:clean(boardPayload())}}
 let outputs=[];
 set([6,7,8]);outputs.push(result());if(boardScore(find())<=0)throw Error('word did not score');
 changeBoard62cx(null);outputs.push(result());if(!$('themeTiles').textContent.includes('OWL+5 pts ○'))throw Error('word not preserved');
 set([0,1,2]);outputs.push(result());openSaves();outputs.push($('myBoards62cx').attrs);changeBoard62cx(null);outputs.push(result());
 if(savedBoards62cx.length!==1)throw Error('non-best board not saved '+JSON.stringify({b,best,bestBoard,savedBoards62cx,outs:outputs.slice(0,4)}));
 const held=savedBoards62cx[0];changeBoard62cx(held);outputs.push(result());if(b[0]!==0)throw Error('restore failed');
 set([0,1,2,29]);changeBoard62cx(null);
 for(let i=0;i<30;i++){set([i,(i+3)%30,(i+8)%30,(i+15)%30]);changeBoard62cx(null)}
 if(savedBoards62cx.length!==25)throw Error('archive limit');const full=boardPayload();if(!validCloud(full))throw Error('cloud invalid');outputs.push(clean(full));
 savePuzzle();savedBoards62cx=[];b=Array(36).fill(null);best=0;loadPuzzle();rescore();if(savedBoards62cx.length!==25)throw Error('reload');outputs.push(clean(boardPayload()));
 const legacy={...full,checkpoints:[full.savedBoards[0],full.savedBoards[1]],savedBoards:undefined,activeBoardId:undefined,bestOrder:undefined};if(!validCloud(legacy))throw Error('legacy invalid');outputs.push(clean(upgradePayload62cx(legacy)));
 // Deterministic 1,000 boards with varying occupancy/letter banks and bonus mode.
 let seed=31415;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
 for(let n=0;n<1000;n++){bonusEnabled=n%2===0;if(n%2===1)L=Array.from({length:30},()=>String.fromCharCode(65+Math.floor(rand()*26)));else L=[...'CATDOGOWLREISNUPBFHJKMQVXYZTEI'];let slots=Array.from({length:36},(_,i)=>i);for(let i=35;i>0;i--){let j=Math.floor(rand()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}b=Array(36).fill(null);let count=3+Math.floor(rand()*28);for(let i=0;i<count;i++)b[slots[i]]=i;let words=find();outputs.push([boardScore(words),words]);}
 JSON.stringify(outputs);`;
 return vm.runInNewContext(p,{console});
}
assert.equal(kit(a,syncOld,dictOld),kit(b,syncNew,dictNew),'gameplay regression differs');
console.log('PASS: 1,000 randomized boards scored identically to V62DM; mystery discoveries, current vs best, saved boards, 25-board limit, local reload, cloud payload and legacy migration matched.');
