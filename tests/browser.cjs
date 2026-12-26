// Optional local smoke test. Node 22+, Chrome.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'vinter-'));
const browser=require('node:child_process').spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--disable-background-networking','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{
 const f=path.resolve(base,'.'+decodeURIComponent(req.url));
 if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(204);return res.end()}
 res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html'})[path.extname(f)]||'application/octet-stream');
 const size=fs.statSync(f).size;
 if(f.endsWith('.wav'))res.setHeader('Content-Type','audio/wav');
 res.setHeader('Accept-Ranges','bytes');
 const range=/bytes=(\d+)-(\d*)/.exec(req.headers.range||'');
 let start=0,end=size-1;
 if(range){
   start=Number(range[1]);if(range[2])end=Math.min(end,Number(range[2]));
   if(start>end){res.writeHead(416);return res.end()}
   res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
 }
 res.setHeader('Content-Length',end-start+1);
 fs.createReadStream(f,{start,end}).pipe(res)
});
(async()=>{
 server.listen(0,'127.0.0.1');
 const port=path.join(dir,'DevToolsActivePort');
 for(let i=0;i<120&&!fs.existsSync(port);i++)await sleep(100);
 let list=await (await fetch('http://127.0.0.1:'+fs.readFileSync(port,'utf8').split('\n')[0].trim()+'/json')).json();
 const ws=new WebSocket(list.find(x=>x.type==='page').webSocketDebuggerUrl);
 let id=0,pending={},errors=[];
 ws.onmessage=e=>{let a=JSON.parse(e.data);if(a.id)pending[a.id](a);else if(a.method==='Runtime.exceptionThrown'||a.params?.entry?.level==='error'||a.params?.type==='error'){errors.push(a);console.log(JSON.stringify(a).slice(0,800))}};
 await new Promise(r=>ws.onopen=r);
 const send=(method,params={})=>new Promise((resolve,reject)=>{ws.send(JSON.stringify({id:++id,method,params}));pending[id]=a=>{delete pending[a.id];a.error?reject(a.error):resolve(a.result)}});
 async function js(expression){let a=await send('Runtime.evaluate',{expression,userGesture:true,returnByValue:true});if(a.exceptionDetails)throw Error(a.exceptionDetails.exception.description);return a.result.value}
 async function shot(name,w,h){
   await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});await sleep(320);
   fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from((await send('Page.captureScreenshot')).data,'base64'))
 }
 console.log(dir);
 await send('Runtime.enable');await send('Log.enable');await send('Page.enable');
 for(const url of [pathToFileURL(path.join(base,'index.html')).href,'http://127.0.0.1:'+server.address().port+'/index.html']){
   await send('Page.navigate',{url});for(let n=0;n<150;n++){
     await sleep(100);
     if(await js('location.href==='+JSON.stringify(url)+'&&!!window.PersonalDelivery?.game').catch(()=>false))break
   }
   assert.equal(await js('window.g=PersonalDelivery.game;g.state'),'MENU');
   assert(await js("startButton=document.querySelector('#start');startButton.textContent==='МАРШРУТ'&&document.querySelector('#endless').textContent.includes('НОЧНАЯ СМЕНА')"));
   await shot('menu',1280,720);await shot('portrait',390,844);await shot('wide',844,390);
   await js("document.getElementById('start').click()");assert.equal(await js('g.state'),'INTRO');
   await js("while(g.state==='INTRO')g.tick()");assert.equal(await js('g.state'),'EXPLORING');
   await shot('route',1280,720);
   const key=(code,down=true)=>send('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key:code});
   await key('KeyD');await js('for(let i=0;i<60;i++)g.tick()');await key('KeyD',false);
   let x=await js('g.x');assert(x>50);
   await key('KeyA');await js('for(let i=0;i<65;i++)g.tick()');await key('KeyA',false);
   assert(await js('g.x')<x);
   await js('g.x=1300;g.speed=0');await shot('mobileRoute',390,844);
   assert(await js("document.querySelector('#use').offsetWidth>0&&[...document.querySelectorAll('#pad button')].every(b=>b.offsetWidth>=44)"));
   await js('window.advance=g.tick.bind(g);g.tick=()=>{}');
   await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
   const fingers=await js("[...document.querySelectorAll('#pad button')].slice(1,3).map((b,id)=>{let v=b.getBoundingClientRect();return {x:v.x+22,y:v.y+22,id}})");
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers});
   assert(await js("g.key.right&&g.key.up"));
   await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await send('Emulation.setTouchEmulationEnabled',{enabled:false});
   assert(await js("!g.key.right&&!g.key.up"));
   await key('KeyE');assert.equal(await js('g.trip.attack.id'),'sign');await shot('sign',1280,720);
   await js('g.tick=advance;g.x=1700;for(let i=0;i<160;i++)g.tick()');
   await js("g.x=11450;g.trip.use();g.x=12030;for(let i=0;i<100;i++)g.tick()");
   await key('KeyE');assert.equal(await js('g.state'),'MINI_GAME');
   await shot('training',390,844);assert(await js('g.trip.mini.screen.width===240&&g.trip.mini.screen.height===160'));
   await key('ArrowRight');await js('for(let i=0;i<60;i++)g.tick()');await key('ArrowRight',false);
   assert(await js('g.trip.mini.x>120'));
   await js('for(let i=0;i<1200;i++)g.tick()');await shot('results',1280,720);
   await key('KeyE');await js('for(let i=0;i<180;i++)g.tick()');await shot('meeting',1280,720);
   await js('for(let i=0;i<320;i++)g.tick()');await key('KeyP');assert.equal(await js('g.state'),'PAUSED');
   await js("g.pause();g.x=13000;g.tick();g.x=13210;g.key.right=true;for(let i=0;i<190;i++)g.tick()");
   await shot('pursuit',1280,720);
   await js("g.x=20840;g.tick();g.x=21400;g.key={};g.speed=0;g.trip.use();for(let i=0;i<680;i++)g.tick()");
   assert.equal(await js('g.state'),'ROUTE_COMPLETE');await shot('final',1280,720);
   await js("document.querySelector('#finish').click()");await shot('continue',390,844);
   assert(await js("document.querySelector('#fresh').offsetWidth>0"));
   await js("document.querySelector('#endless').click();while(g.state==='INTRO')g.tick()");
   assert.equal(await js('g.state'),'RUNNING');await shot('run',1280,720);
   await send('Input.dispatchKeyEvent',{type:'keyDown',code:'Space',key:' '});
   await sleep(125);assert(await js('g.hero.y>0'));
   await send('Input.dispatchKeyEvent',{type:'keyUp',code:'Space',key:' '});
   await js('for(let n=0;n<105;n++)g.tick()');
   await send('Input.dispatchMouseEvent',{type:'mousePressed',x:150,y:300,button:'right',clickCount:1});
   await sleep(100);assert(await js('g.hero.slide>0'));
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:150,y:300,button:'right',clickCount:1});
   await js("window.dispatchEvent(new Event('blur'))");assert.equal(await js("g.state"),"PAUSED");
   await js("g.pause()");
   console.log('frame time, ms',await js("Math.round(g.frameTime||0)"));
   assert.equal(await js("new Set(Object.values(g.sound.pools).flat().filter(a=>a.readyState>0).map(a=>a.src)).size"),23);
   console.log('media errors',await js("Object.values(g.sound.pools).flat().filter(a=>a.error).map(a=>[a.src,a.error.message])"));
   assert.equal(await js("Object.values(g.sound.pools).every(pool=>pool.length>=2&&pool.length<=4&&pool.every(a=>!a.error))"),true);
   assert.equal(await js("!g.sound.air.paused && g.sound.air.loop"),true);
   await js("g.sound.toggle()");
   assert(await js("Object.values(g.sound.pools).flat().every(a=>a.paused&&a.volume===0)"));
   await js("g.sound.toggle();g.sound.noise('stepSnow',.2)");
   // Advance by exact simulation steps for pictures. CDP capture latency varies.
   await js("window.step=g.tick.bind(g);g.tick=()=>{};g.x=1450;g.extend();step()");
   await shot('jump',1280,720);
   await js("g.mistake({});g.phase=1;g.blend=1;for(let n=0;n<82;n++)step()");
   await shot('danger',1280,720);
   await js('g.pause()');assert.equal(await js('g.state'),'PAUSED');await shot('pause',844,390);
   await js('g.pause();g.phase=2;g.blend=1;g.x=1480;g.extend()');await shot('night',390,844);
   await js('g.inv=0;g.danger=true;g.mistake({})');assert.equal(await js('g.state'),'CAUGHT');
   await js("for(let i=0;i<250;i++)step()");await shot('end',1280,720);
   assert.equal(await js('g.state'),'GAME_OVER');await js("document.getElementById('log').click()");await shot('journal',390,844);await js("document.getElementById('back').click()");await js("document.getElementById('retry').click()");assert.equal(await js('g.state'),'RUNNING');
   await js("g.pause();document.getElementById('restart').click();g.danger=true;g.mistake({gap:true});for(let i=0;i<250;i++)step()");
   await sleep(160);await js("document.getElementById('home').click()");assert.equal(await js("g.state"),"MENU");
   console.log(url,'OK')
 }
 ws.close();assert.equal(errors.length,0)
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();browser.kill()});
