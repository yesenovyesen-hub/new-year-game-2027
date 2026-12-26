(P=>{
 const {dt,clamp,storage}=P;
 class Game{
   constructor(sound,seed=Date.now()){
     this.sound=sound;this.seed=seed;this.time=0;this.best=storage.read('best');this.runs=storage.read('runs');this.reset();this.set('MENU')
   }
   reset(mode='ENDLESS',fresh=false){
     this.mode=mode;this.trip=null;this.pauseOnRun=false;this.previous=null;this.sound.wind(0);
     Object.assign(this,{route:new P.Route(this.seed++),obs:[],fx:[],prints:[],hero:P.player(),key:{},x:0,speed:350,elapsed:0,
       count:0,combo:0,max:0,points:0,phase:0,blend:1,threat:0,danger:false,clean:0,inv:0,stop:0,rescue:0,steps:0,stepSide:0,root:0,calmUntil:0});
     if(mode==='ROUTE'){this.route=null;this.trip=new P.Trip(this,fresh)}
     else this.extend()
   }
   extend(){
     while(this.route.end<this.x+2300){
       const next=this.route.next(Math.min(620,350+this.elapsed*1.95),this.calmUntil);
       this.calm(next);this.obs.push(next)
     }
     while(this.obs[0].end<this.x-1300)this.obs.shift()
   }
   set(state){this.state=state;this.age=0;this.key={};this.sound.quiet(state==='PAUSED'||state==='GAME_OVER')}
   start(mode='ENDLESS',fresh=false){
     this.sound.open();this.sound.play('uiClick');
     let intro=this.state==='MENU';this.reset(mode,fresh);this.set(intro?'INTRO':this.trip?'EXPLORING':'RUNNING')
   }
   pause(){
     if(this.state==='PAUSED'){this.set(this.previous);this.age=this.resumeAge}
     else if(['RUNNING','EXPLORING','CHASE','INTERACTING','MINI_GAME'].includes(this.state)){
       this.previous=this.state;this.resumeAge=this.age;this.set('PAUSED')
     }
   }
   groundY(x){if(this.trip)return this.trip.ground(x);return this.obs.some(o=>o.gap&&Math.abs(x-o.x)<o.w/2)?null:650}
   get score(){return this.points+Math.floor(this.x/10)}
   get mult(){return Math.min(5,1+Math.floor(this.combo/5))}
   burst(x,y,n,ink=false){for(let i=0;i<n;i++)this.fx.push({x,y,vx:Math.random()*210-170,vy:Math.random()*200+50,t:.46,ink})}
   collect(g){
     g.t=.29;this.count++;this.combo++;this.max=Math.max(this.combo,this.max);
     this.points+=100*this.mult;this.sound.play('parcelPickup');this.burst(g.x,g.y,5,true);
     if(this.combo>=5)this.danger=false;
     if(!(this.count%10)){
       this.phase=(this.phase+1)%3;this.blend=0;this.sound.play('bellChime');
       this.calmUntil=this.x+Math.min(620,364+this.elapsed*1.95)*6.2;
       for(const o of this.obs)this.calm(o)
     }
   }
   calm(o){
     // Leave announced hazards intact and postpone surprise ambushes.
     if(o.x<=this.x+this.speed*1.05||o.x>=this.calmUntil||o.state!=='IDLE')return;
     if(['ridge','safe','tenant','sign'].includes(o.type)){
       this.route.deferred=o.id;
       Object.assign(o,{type:'rest',gap:false,w:0,low:false});o.gifts[1].y=45
     }
   }
   mistake(o){
     if(this.inv>0)return;
     this.sound.play('stumbleHit');this.burst(this.x,0,20);
     if(this.danger){
       this.ending=o.gap?2:this.runs%2;this.best=Math.max(this.best,this.score);storage.save('best',this.best);storage.save('runs',++this.runs);
       this.set('CAUGHT');return
     }
     this.stop=.065;this.inv=1.36;this.combo=this.clean=0;this.danger=true;
     if(o.gap){this.rescue=.56;this.hero=P.player();this.hero.floor=false;this.hero.y=-58}
   }
   tick(){
     if(this.state==='PAUSED')return;
     this.time+=dt;this.age+=dt;
     if(this.state==='INTRO'){
       if(this.age>=.52&&this.age<.52+dt)this.sound.play('woodCreak');
       if(this.age>=.94&&this.age<.94+dt)this.sound.play('crowCall');
       if(this.age>=1.85){this.set(this.trip?'EXPLORING':'RUNNING');if(this.pauseOnRun){this.pauseOnRun=false;this.pause()}}
     }
     if(this.trip)return this.trip.tick();
     if(this.state==='CAUGHT'){
       this.threat=Math.min(1,this.threat+dt*2);
       if(this.age>=1.57&&this.age<1.57+dt)this.sound.quiet(true);
       if(this.age>=2){this.set('GAME_OVER');this.sound.play('stampSlam',1,true)}
     }
     if(this.state!=='RUNNING')return;
     if(this.stop>0){this.stop-=dt;return}
     this.elapsed+=dt;this.clean+=dt;this.inv=Math.max(0,this.inv-dt);
     if(this.clean>=9)this.danger=false;
     this.threat+=(+this.danger-this.threat)*dt*(this.danger?5:1.6);
     this.sound.wind(this.threat);
     this.speed=Math.min(620,350+this.elapsed*1.95)*(1-.23*clamp(this.inv));
     this.x+=this.speed*dt;this.extend();
     this.blend=Math.min(1,this.blend+dt/6);
     let h=this.hero, o=this.obs.find(o=>o.w&&P.inside(o,this.x));
     let floor=h.floor,sl=h.slide;
     if(this.rescue>0){
       this.rescue=Math.max(0,this.rescue-dt);let t=1-this.rescue/.56;
       h.y=-58*(1-t)+134*Math.sin(t*Math.PI);h.v=0;
       if(!this.rescue)this.hero=P.player()
     }else P.move(h,this.key,o?.gap,o?.low);
     if(!floor&&h.floor){this.sound.play('landSnow');this.burst(this.x,0,9)}
     if(!sl&&h.slide)this.sound.play('slideCloth');
     this.steps+=this.speed*dt/148;
     if(this.steps>=1){
       this.steps--;
       if(h.floor&&!h.slide){
         this.sound.play('stepSnow',.52);this.burst(this.x-12,0,3);
         this.stepSide^=1;this.prints.push({x:this.x-6,y:this.stepSide?5:11});
         if(this.prints.length>28)this.prints.shift()
       }
     }
     this.root+=dt*(1.08+this.threat*.35);
     if(this.root>=1){this.root--;this.sound.play('treeStep',.24+.74*this.threat);if(this.danger)this.sound.play('woodCreak',.61)}
     for(const a of this.obs){
       let eta=(a.x-this.x)/this.speed;
       if(a.w){
         if(a.state==='IDLE'&&eta<=.98){
           a.state='TELEGRAPH';this.sound.play(({ice:'iceCrack',wire:'metalClink',safe:'woodCreak',alley:'crowCall'})[a.type]||'woodCreak',.47)
         }
         if(a.state==='TELEGRAPH'&&eta<=.26)a.state='ACTIVE';
         if(a.state==='ACTIVE'&&this.x>a.x+a.w/2+12)a.state='RECOVERY';
         if(!this.rescue&&(P.hit(h,a,this.x)||a.gap&&h.y<-24&&this.x>=a.x-a.w/2&&this.x<a.end)){
           this.mistake(a);if(this.state==='CAUGHT')return
         }
       }
       for(const g of a.gifts){
         if(g.t!==undefined)g.t=Math.max(0,g.t-dt);
         else if(Math.abs(this.x-g.x)<36&&Math.abs(h.y+(h.slide?20:44)-g.y)<64)this.collect(g)
       }
     }
     this.particles()
   }
   particles(){
     for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy-=690*dt;f.t-=dt}
     this.fx=this.fx.filter(f=>f.t>0)
   }
 }
 P.Game=Game
})(window.PersonalDelivery);
