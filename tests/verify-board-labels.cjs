const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const root=__dirname+'/../',game=fs.readFileSync(root+'js/game.js','utf8'),html=fs.readFileSync(root+'index.html','utf8');
const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',disabled:false,open:false,showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)};
const layout=(...tiles)=>[...tiles,...Array(36-tiles.length).fill(null)];
const original=layout(0,1,2),record=layout(3,4,5,6);
const legacy=[{board:layout(7,8,9)}];
const ctx=vm.createContext({$,b:original.slice(),best:222,bestBoard:record.slice(),bestOrder62cx:[1,0],order:[0,1],savedBoards62cx:legacy,activeBoard62cx:'legacy',history:[{}],redo:[{}],picked:1,lastPlaced:2,sel:{r:1,c:1},previous:new Set(),flash:new Map(),solveFlash:new Map(),boardsAvailable62cy:()=>true,cancelBoardGesture(){},sameLayout62cx:(a,b)=>JSON.stringify(a)===JSON.stringify(b),boardScore:()=>100,find:()=>[],resetDirection(){},update(){ctx.paintHintBoards62ey()}});
vm.runInContext(game.slice(game.indexOf('function changeBoard62cx('),game.indexOf('function openMenu()')),ctx);
ctx.paintHintBoards62ey();assert.equal($('bestScore62ey').textContent,222);assert.equal($('todayBestBoard62cx').disabled,false);
$('wordDialog').open=true;$('startFresh62cx').onclick();assert($('clearDialog').open);assert.equal($('boardActionTitle62ey').textContent,'Start Fresh Board?');assert.equal($('clearOnly').textContent,'Start Fresh Board');assert.deepEqual(ctx.b,original);
// Cancel leaves the current layout and history untouched.
$('clearDialog').close();assert.deepEqual(ctx.b,original);assert.equal(ctx.history.length,1);
$('startFresh62cx').onclick();$('clearOnly').onclick();assert(ctx.b.every(x=>x===null));assert.deepEqual(ctx.bestBoard,record);assert.equal(ctx.best,222);assert.equal(ctx.history.length,0);assert.equal(ctx.savedBoards62cx,legacy);assert.equal(ctx.activeBoard62cx,null);assert.equal($('startFresh62cx').disabled,true);assert(!$('wordDialog').open);
// Restore is immediate on an empty board, with preserved keyboard order.
$('todayBestBoard62cx').onclick();assert.deepEqual([...ctx.b],record);assert.deepEqual([...ctx.order],[1,0]);assert.equal($('todayBestBoard62cx').disabled,true);
// Restore replacing a different nonempty board requires confirmation.
ctx.b=original.slice();ctx.paintHintBoards62ey();$('todayBestBoard62cx').onclick();assert($('clearDialog').open);assert.deepEqual(ctx.b,original);$('clearOnly').onclick();assert.deepEqual([...ctx.b],record);
assert.equal(ctx.savedBoards62cx,legacy);assert.equal(ctx.best,222);
// Closed game is a hard interaction gate.
ctx.boardsAvailable62cy=()=>false;ctx.b=original.slice();ctx.paintHintBoards62ey();$('startFresh62cx').onclick();assert(!$('clearDialog').open);assert.deepEqual(ctx.b,original);
assert.doesNotMatch(html,/id="manageBoards"|id="myBoards62cx"|id="redo"/);
assert.match(html,/<button id="startFresh62cx"[^>]*>Start Fresh Board<\/button>/);
assert.match(html,/Restore Today’s Best <strong id="bestScore62ey">0<\/strong>/);
assert.doesNotMatch(game,/function archiveCurrent62cx/);
console.log('PASS: simplified board actions, cancellation, best layout and order preserved, legacy archives retained without creating new entries, closed-game gate.');
