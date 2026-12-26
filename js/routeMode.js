(P=>{
 const {dt,clamp,smooth,map:m,storage}=P,{MAIN,events,flags}=m;
 const comments={3:'Маршрут уточняется',7:'Получатель проявляет настойчивость',12:'Заявка передана специалисту',20:'Специалист — дерево',50:'Вопрос рассмотрят после праздников'};
 class Trip{
   constructor(g,fresh){
     this.g=g;
     this.data=Object.assign({flag:-1,flags:[],attempt:1,phase:0,gifts:{},done:{},opened:{},secrets:{},playTime:0},fresh?{}:m.read());
     this.saved=this.data.done;this.camera=.4;this.zoom=1;this.tree=0;this.stalk=0;
     g.count=Object.keys(this.data.gifts).length;g.phase=this.data.phase%3;
     this.spawn();g.inv=0;this.save()
   }
   save(){
     this.data.district=m.district(flags[this.data.flag]||0);
     storage.save('route',JSON.stringify(this.data))
   }
   secret(key){
     this.data.secrets[key]=true;
     storage.save('secrets',JSON.stringify({...m.read('secrets'),[key]:true}));this.save()
   }
   say(text,duration=2){this.message=text;this.remaining=duration}
   spawn(){
     let g=this.g;
     Object.assign(g,{x:flags[this.data.flag]||0,speed:0,hero:P.player(),inv:1,danger:false,threat:0,fx:[],prints:[],steps:0});
     Object.assign(this,{face:1,turn:0,plane:MAIN,path:null,depth:0,size:1,chase:null,attack:null,
       scene:null,mini:null,checked:{},look:0,still:0,edge:false,peek:0,flagX:this.data.flags.includes(0)?735:620,
       flee:0,remaining:0,alarm:0,meeting:0,guest:false});
     this.bump=0;this.strike=null;this.stalk=0;this.traps=m.traps.map(o=>({...o}))
   }
   ground(x){return this.traps.some(o=>o.plane===this.plane&&o.gap&&P.inside(o,x))?null:650+this.depth}
   fail(manual=false){
     const g=this.g;
     if(!['EXPLORING','CHASE'].includes(g.state)||(!manual&&g.inv>0))return;
     g.sound.play('stumbleHit');g.burst(g.x,0,24);
     if(!manual&&this.chase&&!g.danger){
       g.danger=true;g.inv=1.32;this.pursuer=g.x-295;this.say('Получатель рядом',1);return
     }
     this.data.attempt++;this.save();g.set('RESPAWNING')
   }
   phase(){
     let g=this.g,d=this.data;
     let stage=g.count>=30||this.saved.complete?3:g.count>=20||g.x>=10900?2:g.count>=10||g.x>=2400?1:0;
     if(stage>d.phase){d.phase=stage;g.phase=stage%3;g.blend=0;g.sound.play('bellChime');this.save()}
   }
   checkpoint(i){
     const g=this.g,d=this.data;
     if(d.flag===i)return;
     d.flag=i;if(!d.flags.includes(i))d.flags.push(i);
     if(!i){this.peek=2.6;this.reverse=g.speed<0}
     g.sound.play('flagRaise');g.sound.play('stampSlam',.55);g.burst(flags[i],110,19);
     this.say('МАРШРУТ ПОДТВЕРЖДЁН',.8);this.save()
   }
   get nearby(){
     if(this.g.state!=='EXPLORING'||!this.g.hero.floor)return;
     return events.find(a=>a.label&&a.plane===this.plane&&Math.abs(this.g.x-a.x)<88)
   }
   enter(state,scene){
     this.scene=scene;this.g.speed=0;this.g.hero.buffer=0;this.g.set(state)
   }
   use(){
     let g=this.g,a=this.nearby;
     if(g.state==='MINI_GAME'&&this.mini.finished)return this.leaveMini();
     if(g.state==='INTERACTING'&&this.scene==='scope'&&g.age>.35)return this.endScene();
     if(!a)return;
     let {id,x,to}=a;
     if(to){
       this.path=a;this.plane=to;this.data.opened[id]=true;this.save();
       g.sound.play(id==='bridge'?'stepSnow':'doorCreak');
       this.say(({bridge:'НЕ РЕКОМЕНДУЕТСЯ',office:'Удостоверение принято · Сортировочный зал',door:'POSTVERK · 04'})[id],1.4);
       return
     }
     if(id==='sign'||id==='ice'){
       if(this.checked[id]||this.attack)return this.say('Повторная проверка не требуется');
       this.attack={id,x,t:0};g.sound.play(id==='ice'?'iceCrack':'woodCreak');return
     }
     if(id==='crt'){
       if(this.saved.crt)return this.say('01 SPRUCE  9999');
       this.mini=new P.Training();this.enter('MINI_GAME',id);g.sound.play('retroBeep');return
     }
     if(id==='booth'&&this.saved.booth)return this.say('В приёме отказано');
     if(id==='scope')this.secret('scope');
     this.enter('INTERACTING',id);g.sound.play(id==='scope'?'metalClink':'doorCreak')
   }
   leaveMini(){
     const g=this.g;
     if(g.state!=='MINI_GAME')return;
     if(this.mini.finished)this.secret('training');
     this.saved.crt=true;this.save();this.enter('INTERACTING','meeting');g.sound.quiet(true)
   }
   endScene(){
     const g=this.g;
     if(this.scene==='scope')this.guest=g.x-83;
     this.scene=null;g.set('EXPLORING')
   }
   sceneTick(){
     const g=this.g,t=g.age,at=n=>t>=n&&t<n+dt;
     switch(this.scene){
       case 'scope':
         if(at(1.2))g.sound.play('metalClink');if(t>3.5)this.endScene();break;
       case 'booth':
         if(at(.24))g.sound.quiet(true);
         if(at(.84)){g.sound.quiet(false);g.sound.play('woodCreak');this.say('ЗАНЯТО',1)}
         g.x=10440+smooth((t-.84)/.78)*132;
         g.hero.y=112*Math.sin(Math.PI*clamp((t-.84)/.78));
         if(t>1.62){g.hero.y=0;g.sound.play('snowPoof');g.burst(g.x,0,24);this.saved.booth=true;this.save();this.endScene()}
         break;
       case 'meeting':
         if(at(1.1)){g.sound.quiet(false);g.sound.play('printerRoll');this.say('РЕЗУЛЬТАТЫ ПЕРЕДАНЫ РУКОВОДСТВУ',2.2)}
         if(t>3.3){this.meeting=1;this.endScene()}break;
       case 'exit':
         if(at(1))g.sound.play('parcelPickup');
         if(at(2.45))g.sound.quiet(true);
         if(t>2.8){this.saved.complete=true;this.phase();this.save();g.set('ROUTE_COMPLETE');g.sound.play('stampSlam',1,true)}
         break
     }
   }
   changePath(){
     let a=this.path,g=this.g;
     if(!a||g.x>=a.x-90&&g.x<=a.end)return;
     this.path=null;this.plane=MAIN;
     if(a.id==='bridge'&&g.x>a.end)this.say('Спасибо за доверие');
     if(a.id==='door'){
       g.sound.play('doorCreak');this.meeting=0;
       this.say('ОСТОРОЖНО. ПОЛУЧАТЕЛЬ МОЖЕТ ПОПЫТАТЬСЯ СБЕЖАТЬ',3)
     }
   }
   ambush(){
     const g=this.g,x=g.x,still=Math.abs(g.speed)<2&&g.hero.floor;
     if(this.plane===MAIN&&x>3090&&x<3600&&!this.checked.arch&&!this.attack){
       this.attack={id:'arch',x:3370,t:0};g.sound.play('woodCreak')
     }
     this.look=x>9200&&x<9970;
     this.still=this.look&&still?this.still+dt:0;
     if(this.still>2&&!this.checked.pines){
       this.stalk+=dt;
       if(this.stalk>10&&!this.attack){this.attack={id:'pines',x,t:0};g.sound.play('woodCreak')}
     }
     let a=this.attack;if(!a)return;
     a.t+=dt;
     if(a.t>=1.1){
       this.checked[a.id]=true;this.attack=null;this.strike={...a,until:g.elapsed+.55};
       g.sound.play('treeStep');g.burst(a.x,0,15);
       if(Math.abs(x-a.x)<91&&this.plane===MAIN)this.fail();
       else if(a.id==='sign'||a.id==='ice')this.say('ПРОВЕРКА ЗАВЕРШЕНА',1.3)
     }
   }
   chaseTick(){
     const g=this.g;
     if(!this.chase){
       let a=events.find(a=>a.type==='CHASE_TRIGGER'&&!this.saved['chase'+a.id]&&g.x>=a.x&&g.x<a.end);
       if(!a)return;
       this.chase=a;this.pursuer=g.x-395;this.alarm=.85;
       this.say(a.id?'Последний адрес':'ДОСТАВКА ПРОСРОЧЕНА',1.75);
       g.sound.play(a.id?'crowCall':'printerRoll');g.state='CHASE';g.age=0
     }
     if(this.alarm>0){
       this.alarm-=dt;
       if(this.alarm<=0){g.sound.play('bellChime');g.sound.play('crowCall');this.say(this.chase.title,2)}
     }else{
       this.pursuer=Math.max(this.pursuer+247*dt,g.x-(g.danger?190:380));
       if(g.x-this.pursuer<54)this.fail()
     }
     if(g.x>=this.chase.end){
       this.saved['chase'+this.chase.id]=true;this.save();
       this.chase=null;g.state='EXPLORING';g.age=0;g.danger=false;g.sound.play('woodCreak')
     }
   }
   tick(){
     const g=this.g,h=g.hero,k=g.key;
     if(g.state==='INTRO')return;
     if(g.state==='ROUTE_COMPLETE'){g.blend=clamp(g.blend+dt/5);return}
     this.remaining-=dt;
     if(g.state==='MINI_GAME')return this.mini.tick(g);
     if(g.state==='INTERACTING')return this.sceneTick();
     if(g.state==='RESPAWNING'){
       if(g.age>.085)g.particles();
       if(g.age>=.61){
         this.spawn();g.set('EXPLORING');g.sound.play('snowPoof');g.burst(g.x,0,25);
         if(comments[this.data.attempt])this.say(comments[this.data.attempt])
       }
       return
     }
     g.elapsed+=dt;this.data.playTime=(this.data.playTime||0)+dt;g.inv=Math.max(0,g.inv-dt);g.blend=clamp(g.blend+dt/5);
     let dir=(k.right?1:0)-(k.left?1:0),v=this.chase?265:k.fast?390:255;
     let ice=g.x>1210&&g.x<1770,acc=v*dt/(ice?.36:dir?.175:.13);
     g.speed+=clamp(dir*v-g.speed,-acc,acc);
     if(this.chase&&g.speed>265)g.speed=265;
     if(dir&&dir!==this.face){this.face=dir;this.turn=1}
     this.turn=clamp(this.turn-dt*3.8);
     g.x=clamp(g.x+g.speed*dt,0,21500);
     if(g.x===0||g.x===21500)g.speed=0;
     this.changePath();
     const {size,y}=m.planes[this.plane];
     this.depth+=(y-this.depth)*dt*9;this.size+=(size-this.size)*dt*9;
     let reading=['sign','ice'].includes(this.attack?.id);
     let target=reading ? .48 : (this.face===1 ? .4 : .6);
     this.camera+=(target-this.camera)*dt*3;
     this.zoom+=(1+.08*clamp(this.still/3)-this.zoom)*dt*1.6;
     let o=this.traps.find(o=>o.plane===this.plane&&P.inside(o,g.x)),floor=h.floor,slide=h.slide;
     this.edge=this.ground(g.x+this.face*42)===null;
     P.move(h,k,o?.gap,o?.low);
     if(!floor&&h.floor){g.sound.play('landSnow');g.burst(g.x,0,9)}
     if(!slide&&h.slide)g.sound.play('slideCloth');
     g.steps+=Math.abs(g.speed)*dt/148;
     if(g.steps>=1){g.steps--;if(h.floor&&!h.slide){g.sound.play('stepSnow',.48);g.burst(g.x,0,3)}}
     for(let a of this.traps){
       let dist=(a.x-g.x)*this.face;
       a.state=dist< -a.w/2?'RECOVERY':dist<75?'ACTIVE':dist<300?'TELEGRAPH':'IDLE'
     }
     if((o&&P.hit(h,o,g.x))||h.y< -25){this.fail();if(g.state==='RESPAWNING')return}
     this.peek-=dt;this.bump=Math.max(0,(this.bump||0)-dt);
     if(this.flagX<735&&g.x>420){
       if(!this.flee)g.sound.play('woodCreak');
       this.flee+=dt;
       this.flagX=620+115*smooth(this.flee/.47);
       if(this.flagX===735){this.bump=.32;g.sound.play('metalClink')}
     }
     flags.forEach((x,i)=>{if(Math.abs(g.x-(i?x:this.flagX))<43)this.checkpoint(i)});
     for(let a of m.gifts){
       if(a.plane!==this.plane||this.data.gifts[a.x]||Math.abs(g.x-a.x)>34||h.y>68)continue;
       this.data.gifts[a.x]=true;g.count++;g.sound.play('parcelPickup');g.burst(a.x,45,6,true);this.save()
     }
     this.phase();this.ambush();if(g.state==='RESPAWNING')return;
     this.chaseTick();
     if(this.face===1||this.chase){this.tree+=dt;g.root=(g.root+dt*(this.chase?1.3:.42))%1}
     g.threat+=((this.chase?g.danger?1:.65:0)-g.threat)*dt*3;g.sound.wind(g.threat);
     if(this.chase&&g.root<dt*1.3)g.sound.play('treeStep',.5);
     g.particles()
   }
 }
 P.Trip=Trip
})(window.PersonalDelivery);
