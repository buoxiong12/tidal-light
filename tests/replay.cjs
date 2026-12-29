'use strict';
// node tests/replay.cjs [--entry other/index.html] [--browser <Edge executable>] [--out results]
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {charts,encode,follow,solve}=require('./oracle.cjs');
const base=path.resolve(__dirname,'..'),args=process.argv.slice(2);
const arg=(flag,def)=>args.includes(flag)?args[args.indexOf(flag)+1]:def;
const browserPath=arg('--browser',process.env.EDGE_PATH);
const dest=path.resolve(arg('--out',path.join(base,'results')));
const entry=path.resolve(arg('--entry',path.join(base,'reference','index.html')));
const starter=path.join(base,'starter','index.html');
const report={runtime:process.version,playwright:require('playwright-core/package.json').version,passed:false,checks:[],screens:[]};
let current='startup',browser;
const check=(id,value)=>{report.checks.push({id,value});console.log('PASS',id,JSON.stringify(value))};
function info(id){current=id}
function same(a,b,id){assert.deepStrictEqual(a,b,id+' expected '+JSON.stringify(b).slice(0,200)+' observed '+JSON.stringify(a).slice(0,200))}
async function capture(p,name){
 const filename=name+'.png';
 await p.screenshot({path:path.join(dest,filename),fullPage:true,animations:'disabled'});
 report.screens.push(filename)
}
async function run(){
 fs.mkdirSync(dest,{recursive:true});
 for(const f of [starter,entry])assert(fs.existsSync(f),'缺少起始页或待测页');
 browser=await chromium.launch({...(browserPath?{executablePath:path.resolve(browserPath)}:{channel:'msedge'}),headless:true,args:['--disable-background-networking']});
 report.edge=browser.version();
 console.log('Edge',report.edge,'Node',report.runtime,'playwright-core',report.playwright);
 // 动作通过浏览器完成，独立记录页面异常、请求与可见状态。
 for(const [width,height,touch] of [[1280,810,false],[390,844,true]]){
  const prefix=width+'x'+height+' ';
  const errors=[],external=[];
  const ctx=await browser.newContext({viewport:{width,height},offline:true,deviceScaleFactor:1,hasTouch:touch,reducedMotion:'reduce'});
  const pg=await ctx.newPage();pg.setDefaultTimeout(7500);
  pg.on('pageerror',e=>errors.push(e.message));
  pg.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,160))});
  const local=new Set([entry,starter].map(s=>pathToFileURL(s).href));
  pg.on('request',r=>{if(!local.has(r.url())&&!r.url().startsWith('data:'))external.push(r.resourceType())});
  const text=sel=>pg.locator(sel).innerText();
  const go=async sel=>{if(touch)await pg.tap(sel);else await pg.click(sel)};
  const select=n=>go('nav button:nth-child('+(n+1)+')');
  const tap=async(x,y)=>{
   const b=await pg.locator('#board').boundingBox();
   const pos=[b.x+(120+(x-1)*96)*b.width/720,b.y+(63+(y-1)*96)*b.height/510];
   if(touch)await pg.touchscreen.tap(...pos);else await pg.mouse.click(...pos)
  };
  const status=async()=>[await text('#name'),Number(await text('#moves')),await pg.locator('#signal').getAttribute('data-end')];
  const normal=async()=>same([errors,external],[[],[]],current+' browser');
  const fit=async()=>{
   const state=await pg.evaluate(()=>{
    const rect=sel=>document.querySelector(sel).getBoundingClientRect();
    const seen=['#board','#reset','#go','#hint','#moves','nav'];
    const bad=seen.filter(k=>{const b=rect(k);return b.left < -1||b.right>innerWidth+1||b.bottom>innerHeight+1||b.top < -1||b.width<1||b.height<1});
    return [document.documentElement.scrollWidth<=innerWidth,bad,rect('#board').width>300]
   });
   same(state,[true,[],true],current+' viewport')
  };
  const pixel=(x,y)=>pg.evaluate(([x,y])=>Array.from(document.querySelector('#board').getContext('2d').getImageData(2*x,2*y,1,1).data).slice(0,3),[x,y]);
  const beam=async(x,y)=>{const [r,g,b]=await pixel(x,y);return r>222&&g>161&&b<232};
  info(prefix+'R1');
  await pg.goto(pathToFileURL(starter).href);await normal();await fit();
  same(await status(),[charts[0].name,0,'entry'],current);
  assert(await beam(87,351)&&!(await beam(170,351)),'起始光应在第一格结束');
  await tap(2,4);same(await status(),[charts[0].name,1,'entry'],current);
  await go('#reset');same(await text('#moves'),'0',current);
  await capture(pg,width+'-starter');
  await pg.goto(pathToFileURL(entry).href);await normal();await fit();
  same(await status(),[charts[0].name,0,'edge'],current);
  assert(await beam(170,351)&&await beam(216,396),'第一关初态的光向下');
  await capture(pg,width+'-start');check(current,'isolated entry, layout, initial beam');
  info(prefix+'R2');
  await tap(1,1);await tap(3,3);same(await text('#moves'),'0',current);
  await tap(2,4);same(await status(),[charts[0].name,1,'edge'],current);
  assert(await beam(216,303)&&!(await beam(216,396)),'第一镜应向上折光');
  await go('#reset');same(await status(),[charts[0].name,0,'edge'],current);
  assert(await beam(216,396),'没有还原光路');
  check(current,'ignored empty/reef, no false win, beam and reset');
  for(const [j,l] of charts.entries()){
   info(prefix+'R'+(j+3));
   same([await text('#name'),await text('#moves')],[l.name,'0'],current);
   await go('#go');same(await text('#go'),'收起提示',current);
   await go('#go');same([await text('#go'),await text('#moves')],['给点提示','0'],current);
   for(const [i,point]of l.clicks.entries()){
    await tap(...point);
    same(await text('#moves'),String(i+1),current+' count');
    same((await text('#hint')).includes('已点亮'),i+1===l.clicks.length,current+' intermediate')
   }
   same(await status(),[l.name,l.clicks.length,'target'],current);
   assert(await beam(632,63+(l.goal-1)*96),'目标行没有光抵达右边界');
   await tap(...l.clicks[0]);same(await text('#moves'),String(l.clicks.length),current+' solved lock');
   await fit();await capture(pg,width+'-solved-'+(j+1));
   check(current,[l.name,l.clicks.length,await text('#go')]);await go('#go')
  }
  info(prefix+'R6');
  same(await status(),[charts[0].name,0,'edge'],current);
  same(await pg.locator('nav .done').count(),0,current+' progress after replay');
  await select(2);
  // 先改顶端镜再完成其余四次反射，让光向左撞礁，不得误报成功。
  for(const point of [[5,1],...charts[2].clicks])await tap(...point);
  same(await status(),[charts[2].name,5,'reef'],current);
  await capture(pg,width+'-blocked');await go('#reset');
  for(const i of [2,0,1]){
   same(await text('#name'),charts[i].name,current+' reverse order');
   for(const xy of charts[i].clicks)await tap(...xy);
   if(i===1)same(await text('#go'),'再玩一轮',current);
   await go('#go')
  }
  same(await text('#name'),charts[0].name,current);same(await text('#moves'),'0',current);
  check(current,'hint, reef, replay 3-1-2');
  info(prefix+'R7');
  await pg.keyboard.press('ArrowDown');same(await pg.evaluate(()=>document.activeElement.id),'board',current);
  await pg.keyboard.press('Space');same(await status(),[charts[0].name,1,'edge'],current);
  await pg.keyboard.press('ArrowRight');await pg.keyboard.press('Space');same(await status(),[charts[0].name,2,'target'],current);
  await pg.keyboard.press('r');same(await status(),[charts[0].name,0,'edge'],current);
  await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowLeft');await pg.keyboard.press('ArrowRight');
  await pg.keyboard.press('Space');assert(await beam(216,303),'方向键绕回第一面镜片失败');
  check(current,'keyboard, wrap and R');await normal();
  if(!touch){
   info('EXT optical audit');
   // 单独检验纯计算函数，不用这个接口完成任何 UI 关卡。
   const puzzles=charts.flatMap(l=>Array.from({length:1<<l.mirrors.length},(_,k)=>encode(l,k)));
   const values=await pg.evaluate(items=>items.map(a=>{
    const snapshot=JSON.stringify(a),r=window.trace(a);
    return {points:r.points,lit:r.lit,end:r.end,mutated:snapshot!==JSON.stringify(a)}
   }),puzzles);
   values.forEach((v,i)=>same(v,{...follow(puzzles[i]),mutated:false},current+' #'+i));
   const distribution=charts.map(solve);
   same(distribution.map(t=>t.minimum),[2,3,4],current);
   check(current,{tested:values.length,distribution})
  }
  info(prefix+'R8');await fit();await normal();check(current,{touch,external:external.length,errors:errors.length});
  await ctx.close()
 }
 report.passed=true;
}
run().catch(e=>{console.error('FAIL',current,e.message);report.failure={case:current,error:e.message};process.exitCode=1})
 .finally(async()=>{if(browser)await browser.close();fs.writeFileSync(path.join(dest,'report.json'),JSON.stringify(report,null,2)+'\n');if(report.passed)console.log('PASS ALL')});
