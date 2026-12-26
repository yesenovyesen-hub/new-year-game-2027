const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
for(const f of fs.readdirSync('js').filter(f=>f.endsWith('.js')))require('node:child_process').execFileSync(process.execPath,['--check','js/'+f]);
for(const f of fs.readdirSync('tests').filter(f=>f.endsWith('.cjs')))require('node:child_process').execFileSync(process.execPath,['--check','tests/'+f]);
const saved=new Map();
global.window=global;global.localStorage={getItem(k){return saved.get(k)},setItem(k,v){saved.set(k,String(v))}};
for(const f of ['config','generator','game','routeMap','terminalGame','routeMode'])require('../js/'+f);
const P=PersonalDelivery;
require('../js/audioManifest.js');
for(const paths of Object.values(PERSONAL_DELIVERY_AUDIO)){
 for(const f of paths)assert(fs.existsSync(f),'Missing sound '+f)
}
function jumpHeight(hold){
 const h=P.player();h.buffer=.14;let max=0;
 for(let i=0;i<100;i++){P.move(h,{up:hold},false,false);max=Math.max(max,h.y)}
 assert(h.floor);return max
}
assert(jumpHeight(true)>jumpHeight(false)+55);
const late=P.player();
for(let i=0;i<11;i++)P.move(late,{},true,false);
late.buffer=.14;P.move(late,{up:true},true,false);assert(late.v>700);
const duck=P.player();P.move(duck,{down:true},false,false);
for(let i=0;i<72;i++)P.move(duck,{},false,true);assert(duck.slide>0);
for(let i=0;i<5;i++)P.move(duck,{},false,false);assert.equal(duck.slide,0);
let n=0,ids=new Set();
for(let seed=1;seed<=32;seed++){
 let a=new P.Route(seed),b=new P.Route(seed);
 for(let i=0;i<250;i++){
   let v=[350,390,450,520,580,620][i%6],prev=a.end,o=a.next(v);
   assert.deepEqual(o,b.next(v));assert.equal(o.start,prev);
   assert(o.x-prev>=v*1.3);assert(a.end-o.x>=v);
   ids.add(o.id);assert.equal(o.type,P.templates[o.id][0]);
   for(let speed of [v*.77,v,Math.min(620,v+20)])assert(P.feasible(o,speed),JSON.stringify(o));
   n++
 }
}
assert.equal(ids.size,16);
const audio={open(){},play(){},quiet(){},wind(){}};
const g=new P.Game(audio,4),state=s=>assert.equal(g.state,s);
function ticks(n){while(n--)g.tick()}
state('MENU');g.start();state('INTRO');ticks(224);state('RUNNING');g.pause();state('PAUSED');
let x=g.x;ticks(100);assert.equal(g.x,x);g.pause();state('RUNNING');
ticks(1040);state('CAUGHT');ticks(251);state('GAME_OVER');g.start();state('RUNNING');
g.mistake({});assert(g.danger);g.mistake({});state('RUNNING');
for(let i=0;i<5;i++)g.collect({x:0,y:0});assert(!g.danger);
for(let i=5;i<30;i++){g.collect({x:0,y:0});assert.equal(g.phase,Math.floor((i+1)/10)%3)}
assert.equal(g.mult,5);g.inv=0;g.mistake({gap:true});ticks(78);assert.equal(g.rescue,0);assert(g.hero.floor);
g.inv=0;g.mistake({gap:true});state('CAUGHT');assert.equal(g.ending,2);ticks(260);state('GAME_OVER');g.reset();g.set('MENU');state('MENU');
g.start();ticks(224);
let seen=new Set(),jumped=new Set(),hazards=new Set();
for(let i=0;i<36000;i++){
 let o=g.obs.find(a=>a.w&&a.x>g.x-130);
 g.key.down=false;g.key.up=true;
 if(o){
   seen.add(o.state);if(o.state==='ACTIVE')hazards.add(o.type);let eta=(o.x-g.x)/g.speed;
   if(eta<.36&&!o.low&&!jumped.has(o)){g.hero.buffer=.14;jumped.add(o)}
   if(o.low&&eta<.47)g.key.down=true
 }
 g.tick();assert(!g.danger,'failed at '+g.x+' '+JSON.stringify(o));state('RUNNING')
}
assert.equal(hazards.size,8);assert.equal(seen.size,4);assert(g.count>200);
console.log(n,'fragments,',ids.size,'templates, full state cycle, 300s run,',g.count,'gifts. OK');

// Traverse the authored map through the same fixed-step controls as the browser.
function menu(){g.reset();g.set('MENU')}
function begin(mode,fresh=false){g.start(mode,fresh);ticks(225);state(mode==='ROUTE'?'EXPLORING':'RUNNING')}
menu();begin('ROUTE',true);
let r=g.trip;
ticks(180);assert.equal(g.x,0);assert.equal(g.speed,0);
g.key.right=true;ticks(45);assert.equal(g.speed,255);
g.key.fast=true;ticks(30);assert.equal(g.speed,390);
g.key={left:true};ticks(60);assert(g.speed<0);
g.key={down:true};ticks(20);assert(g.hero.slide);
g.key={up:true};g.hero.buffer=.14;ticks(15);assert(g.hero.y>0);
g.key={down:true};ticks(30);assert(g.hero.floor);
function go(to,fast=false){
 const dir=Math.sign(to-g.x);
 let frames=0;
 g.key={right:dir>0,left:dir<0,fast,up:true};
 let jumped=new Set();
 while((to-g.x)*dir>0){
   assert(++frames<15000,'stalled '+g.x);
   assert(['EXPLORING','CHASE'].includes(g.state),g.state+' at '+g.x+' heading to '+to);
   let o=r.traps.find(a=>a.plane===r.plane&&(a.x-g.x)*dir>=-100&&(a.x-g.x)*dir<Math.max(255,Math.abs(g.speed))*.36);
   g.key.down=!!o?.low;
   if(o&&!o.low&&!jumped.has(o)){g.hero.buffer=.14;jumped.add(o)}
   g.tick()
 }
 g.key={};ticks(48)
}
function use(id){assert.equal(r.nearby?.id,id,'at '+g.x);r.use()}
go(515);assert(r.flagX>620);go(740);assert.equal(r.data.flag,0);assert(r.peek>0);
go(1280);use('sign');ticks(135);state('RESPAWNING');
const parcels=g.count;ticks(75);state('EXPLORING');assert.equal(g.x,735);assert(g.inv>0);
assert.equal(r.data.attempt,2);go(1280);assert.equal(g.count,parcels);
use('sign');go(1430);ticks(48);assert(r.checked.sign);
go(1950);use('ice');go(2160);assert(r.checked.ice);go(2250);assert.equal(r.data.flag,1);
go(2580);assert.equal(g.phase,1);go(2290);assert.equal(g.phase,1);go(2580);use('bridge');assert.equal(r.plane,'PLANE_FRONT');
go(3450);assert(r.depth>95);assert(!r.checked.arch);go(3950);assert.equal(r.plane,'PLANE_MAIN');
go(2920,true);assert(r.checked.arch);use('office');assert.equal(r.plane,'PLANE_BACK');
go(3490);assert(r.depth<-130);go(3950);assert.equal(r.plane,'PLANE_MAIN');
go(2530);go(3960,true);assert(r.checked.arch);
go(4140);assert.equal(r.data.flag,2);
r.fail(true);ticks(75);assert.equal(r.data.attempt,3);
go(3390);ticks(25);state('RESPAWNING');ticks(75);
assert.equal(g.x,4110);
function chase(i,end){
 let before=g.elapsed;go(end);
 let duration=g.elapsed-before;
 assert(duration>=[15,25][i]&&duration<=[20,40][i],String(duration));
 assert(r.saved['chase'+i]);state('EXPLORING');assert(!g.danger)
}
chase(0,8770);go(9580);assert.equal(r.data.flag,3);
ticks(700);assert(r.stalk>3);let stalk=r.stalk;
go(9500);assert(r.stalk<=stalk+.1);go(9590);use('scope');ticks(430);assert(r.guest);
go(10420);let attempt=r.data.attempt;use('booth');ticks(200);assert(r.saved.booth);assert.equal(attempt,r.data.attempt);
go(10445);use('booth');assert.equal(r.message,'В приёме отказано');
go(11440);assert.equal(r.data.flag,4);assert.equal(r.data.phase,2);
go(10830);assert.equal(g.phase,2);go(11440);use('door');go(12015);use('crt');
state('MINI_GAME');g.key.right=true;ticks(60);assert(r.mini.x>120);g.pause();ticks(120);g.pause();ticks(1139);assert(!r.mini.finished);
ticks(1);assert(r.mini.finished);r.use();assert.deepEqual(g.key,{});ticks(405);
assert.equal(r.meeting,1);assert(saved.has('vinter.training'));assert(P.map.read('secrets').training);
go(12650);assert.equal(r.plane,'PLANE_MAIN');assert(r.message.includes('ПОЛУЧАТЕЛЬ'));
go(11430);use('door');go(12000);use('crt');state('EXPLORING');assert(r.message.includes('9999'));
go(13020);assert.equal(r.data.flag,5);go(13230);state('CHASE');ticks(280);assert(g.danger);ticks(125);
state('RESPAWNING');ticks(74);assert.equal(g.x,13000);assert.equal(r.data.attempt,attempt+1);
chase(1,20810);go(21390);use('exit');ticks(355);state('ROUTE_COMPLETE');
assert.equal(r.data.flags.length,7);assert.equal(r.data.phase,3);assert(r.saved.complete);
const data=P.map.read();assert.deepEqual(data,r.data);assert.equal(Object.keys(data.gifts).length,g.count);
console.log('Route complete:',data.flags.length,'flags,',g.count,'unique gifts,',data.attempt,'attempts');
for(let i=0;i<3;i++){
 menu();begin('ENDLESS');assert.equal(g.trip,null);assert(g.speed>=350);assert.equal(g.count,0);
 menu();begin('ROUTE');assert.equal(g.x,21100);assert.equal(g.speed,0);assert.equal(g.count,Object.keys(data.gifts).length);
 assert.equal(g.trip.data.phase,3);assert(!g.trip.attack&&!g.trip.chase);assert.deepEqual(g.key,{});
 menu();begin('ENDLESS');assert(g.x>0);assert.equal(g.phase,0);assert.equal(g.trip,null)
}
console.log('Mode isolation OK');
menu();begin('ROUTE',true);r=g.trip;
assert.equal(g.x,0);assert.equal(g.count,0);assert.equal(r.data.attempt,1);
assert(P.map.read('secrets').training);
g.x=11450;use('door');g.x=12030;use('crt');g.key.left=true;ticks(90);r.leaveMini();
state('INTERACTING');assert.deepEqual(g.key,{});assert.equal(g.hero.buffer,0);ticks(410);state('EXPLORING');
g.x=9201;g.tick();g.x=9550;ticks(1460);assert.equal(r.attack?.id,'pines');ticks(121);state('RESPAWNING');
console.log('Early terminal exit and panorama ambush OK');

