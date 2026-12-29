'use strict';
// 本文件使用玩家坐标，右、下、左、上依次为 0、1、2、3。
// 棋盘数据由需求表抄录，判定采用独立查表法，不导入参考游戏。
const charts=[
 {name:'初见微光',source:4,goal:2,mirrors:[[2,4,1],[2,2,1],[5,4,0],[4,5,1],[6,3,0]],rocks:[[5,1],[3,3]],clicks:[[2,4],[2,2]]},
 {name:'穿过暗礁',source:2,goal:1,mirrors:[[2,2,1],[2,4,0],[5,4,1],[5,1,1],[3,3,0],[6,5,1],[1,1,0]],rocks:[[4,2],[2,5],[6,3]],clicks:[[2,4],[5,4],[5,1]]},
 {name:'归港之夜',source:5,goal:1,mirrors:[[1,5,1],[1,2,0],[3,2,0],[3,4,0],[5,4,1],[5,1,0],[2,3,0],[4,5,0]],rocks:[[1,1],[4,2],[6,4],[6,5]],clicks:[[1,5],[3,2],[3,4],[5,4]]}
];
function encode(chart,mask=0){
 return {source:chart.source-1,goal:chart.goal-1,
 mirrors:chart.mirrors.map(([x,y,d],i)=>[x-1,y-1,d^(mask>>i&1)]),
 rocks:chart.rocks.map(([x,y])=>[x-1,y-1])};
}
function follow(data){
 const move=[[1,0],[0,1],[-1,0],[0,-1]],reflect=[[3,2,1,0],[1,0,3,2]];
 const points=[],lit=[],occupied=new Map(),seen=new Set();
 data.mirrors.forEach(([x,y,v],i)=>occupied.set(x+6*y,{i,v}));
 for(const [x,y] of data.rocks)occupied.set(x+6*y,'#');
 let x=-1,y=data.source,d=0;
 for(let j=0;j<=120;j++){
  x+=move[d][0];y+=move[d][1];points.push([x,y]);
  if(x<0||x>=6||y<0||y>=5)return {points,lit,end:x===6&&y===data.goal?'target':'edge'};
  const k=4*(x+6*y)+d;
  if(seen.has(k))return {points,lit,end:'loop'};
  seen.add(k);
  const piece=occupied.get(x+6*y);
  if(piece==='#')return {points,lit,end:'reef'};
  if(piece){if(!lit.includes(piece.i))lit.push(piece.i);d=reflect[piece.v][d]}
 }
 throw Error('超过 120 个有向格状态');
}
function solve(chart){
 const masks=1<<chart.mirrors.length;
 const wins=[],totals={target:0,edge:0,reef:0,loop:0};
 for(let k=0;k<masks;k++){
  const end=follow(encode(chart,k)).end;
  totals[end]++;
  if(end==='target')wins.push(k)
 }
 const count=k=>k.toString(2).split('1').length-1;
 const minimum=Math.min(...wins.map(count));
 return {masks,totals,minimum,best:wins.filter(k=>count(k)===minimum)}
}
module.exports={charts,encode,follow,solve};
if(require.main===module)console.log(JSON.stringify(charts.map(solve),null,2));
