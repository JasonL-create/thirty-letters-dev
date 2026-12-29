const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const root=__dirname+'/../',game=fs.readFileSync(root+'js/game.js','utf8'),css=fs.readFileSync(root+'css/dialogs.css','utf8');
function el(){return {textContent:'',className:'',children:[],attrs:{},classList:{add(){}},append(x){this.children.push(x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this.attrs[k]=v}}}
const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)};
const board=[],bestBoard=['PINE'],savedBoard=['ELM','ELM'],dailySolve=['ELM','PINE','TREES'];const savedBoards62cx=[{board:savedBoard,score:55}],solveRecords={day:{board:dailySolve}},recalls=[];
const ctx=vm.createContext({$,document:{createElement:el},bonusEnabled:true,day:'day',puzzleFor:()=>['Forest',['ELM','PINE','TREES']],validLayout62cx:x=>Array.isArray(x),find:(x=board)=>x.map(w=>({w})),b:board,best:228,bestBoard,bestOrder62cx:[],savedBoards62cx,solveRecords,boardScore:w=>w.length?100:0,sameLayout62cx:(a,b)=>JSON.stringify(a)===JSON.stringify(b),changeBoard62cx:t=>recalls.push(t),closeBoards62cx(){},positionBoards62cx(){}});
vm.runInContext(game.slice(game.indexOf('function boardMysteryCount62dm('),game.indexOf('function openSaves(){')),ctx);
let button=el();ctx.boardLabel62dm(button,'Today’s Best',245,[]);
assert.equal(button.children[0].textContent,'Today’s Best');assert.equal(button.children[1].textContent,245);assert.equal(button.children[0].children.length,0);assert.equal(button.attrs['aria-label'],'Today’s Best 245 points');
ctx.boardLabel62dm(button,'Score',55,savedBoard);assert.equal(button.children[0].children[0].textContent,'1/3');assert.equal(button.children[1].textContent,55);assert.match(button.attrs['aria-label'],/1 of 3 Mystery Words/);
ctx.bonusEnabled=false;ctx.boardLabel62dm(button,'Score',55,savedBoard);assert.equal(button.children[0].children.length,0);
ctx.bonusEnabled=true;ctx.paintBoards62cx();
assert.equal($('todayBestBoard62cx').children[1].textContent,228);
assert.equal($('currentBoard62cz').hidden,true);
assert.equal($('savedBoards62cx').children[0].children[1].textContent,55);
assert.equal($('savedBoards62cx').children[1].children[0].children[0].textContent,'3/3');
$('savedBoards62cx').children[0].onclick();assert.equal(recalls[0],savedBoards62cx[0]);$('todayBestBoard62cx').onclick();assert.equal(recalls[1].board,bestBoard);
assert.match(css,/#myBoards62cx button.board-entry62ed\{[^}]*justify-content:space-between/);
console.log('PASS: scores aligned separately; zero indicators omitted; nonzero indicators and recall preserved.');
