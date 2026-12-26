(P=>{
 const $=id=>document.getElementById(id),canvas=$('scene'),audio=new P.AudioEngine(),g=P.game=new P.Game(audio),render=P.renderer(canvas);
 const num=n=>n.toLocaleString('ru-RU'),mobile=matchMedia('(pointer:coarse)').matches;
 const quotes=['Отказ от получения не получен.','Личность установлена по шарфу.','Упаковка получателя не повреждена.','Подпись поставлена шишкой.','Время доставки совпало с погоней.','Претензий со стороны леса нет.','Адрес уточнён по следам на снегу.','Просьба вернуть гирлянду до вторника.','Свидетели остались на ветках.','Вручено в присутствии вороны.','Получатель проявил инициативу при удалении.','Повторный побег оплачивается отдельно.'];
 let old='',pointers=new Map();
 function clear(){g.key={};pointers.clear()}
 function mute(){audio.toggle();document.body.classList.toggle('muted',audio.mute);$('sound').textContent='ЗВУК — '+(audio.mute?'ВЫКЛ':'ВКЛ')}
 function start(mode=g.mode,fresh=false){clear();$('journal').hidden=true;$('result').hidden=false;g.start(mode,fresh)}
 function pause(){clear();g.pause()}
 function log(){
   let rows=[['SPRUCE',98240],['PINE',86730],['BIRCH',71510],['FIR',64120],['YOU',g.best]].sort((a,b)=>b[1]-a[1]);
   $('rows').innerHTML=rows.map(([n,v],i)=>'<div class="'+(n==='YOU'?'you':'')+'">0'+(i+1)+' '+n+'<b>'+num(v)+'</b></div>').join('');
   $('audit').textContent=rows[0][0]==='YOU'?'Назначена повторная проверка':'';
   $('journal').hidden=false;$('result').hidden=true
 }
 function home(){clear();g.reset();g.set('MENU')}
 function interact(){let before=g.state;g.trip?.use();if(before!==g.state)clear()}
 const actions={start:()=>start('ROUTE'),fresh:()=>start('ROUTE',true),endless:()=>start('ENDLESS'),
   replayRoute:()=>start('ROUTE',true),toEndless:()=>start('ENDLESS'),
   use(){if(g.state==='MINI_GAME'){g.trip.leaveMini();clear()}else interact()},finish:home,leave:home,restart:()=>start(g.mode,true),retry:()=>start('ENDLESS'),resume:pause,pause,audio:mute,sound:mute,
   home,log,back(){$('journal').hidden=true;$('result').hidden=false}};
 for(let [id,fn] of Object.entries(actions))$(id).onclick=e=>{e.currentTarget.blur();fn()};
 function ui(){
   let state=g.state,r=g.trip;
   $('complete').hidden=state!=='ROUTE_COMPLETE';
   $('routeUI').hidden=!r||!['EXPLORING','CHASE','MINI_GAME','INTERACTING'].includes(state);
   if(r){
     let prompt=r.nearby?.label;
     if(state==='MINI_GAME')prompt='ВЫЙТИ';
     if(r.scene==='scope'&&state==='INTERACTING')prompt='ВЫЙТИ';
     $('use').hidden=!prompt;
     const actionKey=state==='MINI_GAME'&&!r.mini.finished?'Esc':'E';
     let hint=r.remaining>0?r.message:g.x<340&&state==='EXPLORING'&&!mobile?'A / D  —  ШАГ     SHIFT  —  БЕГ     ПРОБЕЛ  —  ПРЫЖОК':'';
     if(state==='MINI_GAME')hint='';
     for(let [id,v] of [['use','['+actionKey+'] '+(prompt||'')],['notice',hint]])if($(id).textContent!==v)$(id).textContent=v
   }
   if(old!==state){
     old=document.body.dataset.state=state;
     document.body.dataset.mode=g.mode;
     if(state==='MENU')$('fresh').hidden=!(P.map.read().flag>=0);
     if(state==='MINI_GAME'||state==='RESPAWNING'||state==='INTERACTING')clear();
     document.body.classList.toggle('muted',audio.mute);
     $('sound').textContent='ЗВУК — '+(audio.mute?'ВЫКЛ':'ВКЛ');
     $('record').textContent=g.runs?'РЕКОРД   '+num(g.best):'';
     if(state==='ROUTE_COMPLETE'&&r){
       let secs=Math.max(1,Math.round(r.data.playTime||g.elapsed)),mm=String(Math.floor(secs/60)).padStart(2,'0'),ss=String(secs%60).padStart(2,'0');
       let secCount=Object.keys({...P.map.read('secrets'),...r.data.secrets}).length;
       $('completeDetails').innerHTML=Object.entries({'Получатель':'Эмиль','Посылка':'1 шт.','Содержимое':'Живое растение','Статус':'Доставлено','Попыток':r.data.attempt,'Собрано подарков':g.count+' / '+P.map.gifts.length,'Найдено секретов':secCount,'Время':mm+':'+ss})
       .map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
     }
     if(state==='GAME_OVER'){
       let maxMult='×'+Math.min(5,1+Math.floor(g.max/5));
       $('details').innerHTML=Object.entries({'Получатель':'Эмиль','Статус':'Доставлено','Пройдено':Math.floor(g.x/10)+' м','Подарков':g.count,'Макс. комбо':maxMult,'Результат':num(g.score),'Рекорд':num(g.best)})
       .map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
       $('quote').textContent=quotes[(g.runs-1)%quotes.length]
     }
   }
   if(!['RUNNING','CHASE','EXPLORING'].includes(state))return;
   document.body.classList.toggle('night',g.phase===2?g.blend>.25:g.phase===1?g.blend>.55:g.blend<.65);
   let fields={count:String(g.count).padStart(3,'0'),combo:g.combo>=5?' ×'+g.mult:'',meters:Math.floor(g.x/10)+' м',score:num(g.score),
     phase:g.blend<.5?['07:14 / УТРО','18:42 / ЗАКАТ','23:58 / НОЧЬ'][g.phase]:'',
     touch:mobile&&!g.runs&&g.elapsed<6?'↓ ПОДКАТ　　　　　ПРЫЖОК ↑':''};
   if(r)Object.assign(fields,{combo:'',meters:'ПОПЫТКА № '+String(r.data.attempt).padStart(3,'0'),score:P.map.districts[P.map.district(g.x)],touch:''});
   for(let [k,v] of Object.entries(fields))if($(k).textContent!==v)$(k).textContent=v;
   $('ticks').style.clipPath='inset(0 '+(100-10*(g.count%10))+'% 0 0)'
 }
 document.querySelector('.hint').textContent=mobile?'СЕНСОРНЫЕ КНОПКИ ВНИЗУ · ТАП ПО ЭКРАНУ':'A / D — ШАГ  ·  ПРОБЕЛ — ПРЫЖОК  ·  E — ДЕЙСТВИЕ';
 function press(k,v){if(['RUNNING','EXPLORING','CHASE','MINI_GAME'].includes(g.state)){g.key[k]=v;if(k==='up'&&v&&g.state!=='MINI_GAME')g.hero.buffer=.14}}
 const keys={KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right',ShiftLeft:'fast',ShiftRight:'fast',Space:'up',ArrowUp:'up',KeyW:'up',KeyS:'down',ArrowDown:'down'};
 onkeydown=e=>{
   if(e.repeat||e.ctrlKey||e.altKey)return;
   let k=e.code;
   if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(k))return;
   if(k in keys||k==='Enter')e.preventDefault();
   if(k==='KeyM')mute();
   else if(k==='KeyE'&&g.trip)interact();
   else if(k==='KeyR'&&g.trip){g.trip.fail(true)}
   else if(k==='Escape'&&g.state==='MINI_GAME'){g.trip.leaveMini();clear()}
   else if(['Escape','KeyP'].includes(k)){
     if(g.state==='GAME_OVER'&&!$('journal').hidden){actions.back();return}
     pause()
   }
   else if(g.state==='CAUGHT'&&g.runs>1&&g.age>.55&&['Enter','Space','KeyR'].includes(k)){
     g.set('GAME_OVER');audio.play('stampSlam',1,true)
   }
   else if((k==='Enter'||k==='Space')&&g.state==='MENU'||g.state==='GAME_OVER'&&$('journal').hidden&&(['Enter','KeyR'].includes(k)||k==='Space'&&g.age>.45))start(g.state==='MENU'?'ROUTE':'ENDLESS');
   else if(keys[k])press(keys[k],true)
 };
 onkeyup=e=>{if(keys[e.code])press(keys[e.code],false)};
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
   if(g.state==='MINI_GAME'){
     let k=e.clientX<innerWidth/2?'left':'right';
     canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{k});press(k,true);return
   }
   if(g.state!=='RUNNING')return;
   let k=(e.pointerType==='mouse'?e.button===2:e.clientX<innerWidth/2)?'down':'up';
   canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{k,y:e.clientY});press(k,true)
 };
 canvas.onpointermove=e=>{
   let a=pointers.get(e.pointerId);if(a&&a.k==='up'&&e.clientY-a.y>35){press('up',false);g.hero.buffer=0;a.k='down';press('down',true)}
 };
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
   let a=pointers.get(e.pointerId);if(a){pointers.delete(e.pointerId);if(![...pointers.values()].some(b=>a.k===b.k))press(a.k,false)}
 };
 for(let b of document.querySelectorAll('#pad button')){
   b.onpointerdown=e=>{
     e.preventDefault();b.setPointerCapture(e.pointerId);
     let k=b.dataset.key;pointers.set(e.pointerId,{k});press(k,true)
   };
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=canvas.onpointerup
 }
 function blurGame(){clear();if(['RUNNING','EXPLORING','CHASE','INTERACTING','MINI_GAME'].includes(g.state))pause();if(g.state==='INTRO')g.pauseOnRun=true}
 addEventListener('blur',blurGame);document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame()});
 let last=performance.now(),acc=0;
 function frame(now){
   g.frameTime=(g.frameTime||16)*.94+.06*(now-last);
   acc+=Math.min(.12,Math.max(0,(now-last)/1000));last=now;
   while(acc>=P.dt){g.tick();acc-=P.dt}
   if(g.state!=='PAUSED'||old!=='PAUSED'||canvas.width!==g.lastWidth||canvas.height!==g.lastHeight){ui();render(g);g.lastWidth=canvas.width;g.lastHeight=canvas.height}
   requestAnimationFrame(frame)
 }
 frame(last)
})(window.PersonalDelivery);
