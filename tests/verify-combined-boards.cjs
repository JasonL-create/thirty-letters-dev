const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=__dirname+'/../',html=fs.readFileSync(root+'index.html','utf8'),game=fs.readFileSync(root+'js/game.js','utf8'),css=fs.readFileSync(root+'css/dialogs.css','utf8');
const elements=new Map();
function elem(){
 return {hidden:false,open:false,scrollTop:0,attrs:{},children:[],textContent:'',listeners:{},classList:{toggle(){}},
 setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},
 addEventListener(k,fn){this.listeners[k]=fn},showModal(){this.open=true},close(){this.open=false;this.listeners.close?.()}};
}
const $=id=>{if(!elements.has(id))elements.set(id,elem());return elements.get(id)};
const board=Array(36).fill(null),bestBoard=board.slice(),saved=board.slice();board[0]=1;bestBoard[0]=2;saved[0]=3;
const archive=[{id:'saved',board:saved,score:55,order:[1,2,3]}],recalls=[];
const ctx=vm.createContext({$,document:{createElement:elem,querySelector:()=>({inert:false})},liveOpen:true,showAll:false,b:board,best:228,bestBoard,bestOrder62cx:[1,2,3],order:[1,2,3],savedBoards62cx:archive,solveRecords:{},day:'day',bonusEnabled:true,find:(b=board)=>[{w:b[0]===3?'PINE':'OTHER',p:b[0]===3?55:134}],puzzleFor:()=>[[],['ELM','PINE','TREES']],boardScore:words=>words[0].p,sameLayout62cx:(a,b)=>JSON.stringify(a)===JSON.stringify(b),validLayout62cx:b=>b.length===36,cancelBoardGesture:()=>{},exitWords:()=>{ctx.showAll=false},changeBoard62cx:t=>{recalls.push(t);ctx.closeBoards62cx()}});
$('dailyWelcome').hidden=true;$('myBoards62cx').hidden=true;
vm.runInContext(game.slice(game.indexOf('function boardsAvailable62cy(){'),game.indexOf('function changeBoard62cx('))+game.slice(game.indexOf('function resetBoardsPanel62dz(){'),game.indexOf("document.addEventListener('click',e=>{",game.indexOf('function openSaves(){'))),ctx);
ctx.liveOpen=false;$('manageBoards').onclick();assert.equal($('wordDialog').open,false);
ctx.liveOpen=true;ctx.showAll=true;$('manageBoards').onclick();
assert.equal(ctx.showAll,false);assert.equal($('wordDialog').open,true);assert.equal($('myBoards62cx').hidden,false);assert.equal($('manageBoards').attrs['aria-expanded'],'true');
assert.equal($('todayBestBoard62cx').children[0].textContent,'Today’s Best 228');assert.equal($('savedBoards62cx').children[0].children[1].textContent,'1/3');
$('savedScroll62dz').scrollTop=103;ctx.paintBoards62cx();assert.equal($('savedScroll62dz').scrollTop,103);
$('savedBoards62cx').children[0].onclick();assert.equal(recalls[0],archive[0]);assert.equal($('wordDialog').open,false);assert.equal($('myBoards62cx').hidden,true);
$('manageBoards').onclick();assert.equal($('savedScroll62dz').scrollTop,0);$('startFresh62cx').onclick();assert.equal(recalls[1],null);
$('manageBoards').onclick();$('todayBestBoard62cx').onclick();assert.equal(recalls[2].board,bestBoard);
$('manageBoards').onclick();$('wordDialog').close();assert.equal($('manageBoards').attrs['aria-expanded'],'false');assert.equal($('myBoards62cx').hidden,true);
ctx.b=bestBoard;$('manageBoards').onclick();assert.equal($('currentBoard62cz').hidden,true);
ctx.closeBoards62cx();assert.equal($('wordDialog').open,false);
assert.match(html,/<\/div><button id="manageBoards"[^>]*aria-controls="wordDialog"/);assert.equal((html.match(/id="manageBoards"/g)||[]).length,1);
assert.match(html,/<button id="summary" hidden[^>]*>Return to Game/);assert.match(game,/\$\('summary'\)\.hidden=!showAll/);
assert.match(html,/<dialog id="wordDialog"[^>]*>[\s\S]*id="wordScroll61a"[\s\S]*id="myBoards62cx"[\s\S]*id="savedScroll62dz"[\s\S]*<\/dialog>/);
assert.match(css,/#wordDialog #wordScroll61a,#wordDialog #savedScroll62dz\{[^}]*overflow-y:auto/);
assert.doesNotMatch(game,/function positionBoards62cx/);
console.log('PASS: unified modal gating, open/close, trace exit, pinned best and current, saved mystery count, scroll preservation, restore/start fresh routing, duplicate best suppression, and single independent entry point.');
