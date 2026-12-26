(P=>{
 // Duration, initial and final resonances, level, filter Q.
 const voices={flagRaise:[.29,970,1900,.12,12],doorCreak:[.69,295,90,.21,9],
 printerRoll:[.56,780,490,.2,3],snowPoof:[.34,1500,220,.18,.85],
 retroBeep:[.12,523,784,.045,1],retroHit:[.21,291,110,.055,1],windLoop:[2,420,420,.135,.6],stepSnow:[.15,1700,320,.21,1],
 landSnow:[.26,640,130,.36,1],slideCloth:[.38,1850,375,.16,.8],
 parcelPickup:[.14,820,2650,.145,1.8],uiClick:[.066,1250,360,.24,2],
 woodCreak:[.78,175,66,.21,7],treeStep:[.55,126,46,.48,3],
 iceCrack:[.26,4200,870,.14,4],metalClink:[.35,1680,1540,.055,24],
 stumbleHit:[.31,790,93,.36,1],stampSlam:[.45,340,61,.65,2],
 crowCall:[.43,780,415,.085,12],bellChime:[1.85,518,512,.055,60]};
 class AudioEngine{
   constructor(){
     this.mute=!!P.storage.read('mute');this.pools={};this.distance=0;
     for(let [k,raw] of Object.entries(window.PERSONAL_DELIVERY_AUDIO||{})){
       let paths=[].concat(raw||[]).filter(Boolean);if(!paths.length)continue;
       let pool=this.pools[k]=[];
       let count=k==='windLoop'?2:Math.min(4,Math.max(3,paths.length));
       for(let i=0;i<count;i++){
         let a=new Audio(paths[i%paths.length]);a.preload='auto';a.loop=k==='windLoop';
         a.onerror=()=>{a.bad=true;if(this.air===a){this.air=null;this.startAir()}else if(a.pending){a.pending=false;this.noise(k,a.volume)}};
         pool.push(a)
       }
     }
   }
   open(){
     if(!this.ctx&&window.AudioContext){
       let c=this.ctx=new AudioContext();this.out=c.createGain();this.out.connect(c.destination);
       let b=this.buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);
       for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
     }
     this.ctx?.resume();this.enabled=true;this.level();this.startAir()
   }
   level(){
     if(this.out)this.out.gain.value=this.mute?0:1;
     if(this.mute||this.silent){
       for(const pool of Object.values(this.pools))for(const a of pool){a.pause();a.volume=0;a.pending=false}
       this.air=null;
       if(this.ctx&&this.silent)this.out.gain.value=0
     }
     this.wind(this.distance)
   }
   quiet(v){this.silent=v;this.level();this.startAir()}
   toggle(){this.mute=!this.mute;P.storage.save('mute',+this.mute);this.open()}
   wind(d){
     this.distance=d;let v=this.mute||this.silent?0:.36-.26*d;
     if(this.air)this.air.volume=v;
     if(this.breeze)this.breeze.gain.setTargetAtTime(this.air?0:v*.5,this.ctx.currentTime,.15)
   }
   startAir(){
     if(!this.enabled||this.mute||this.silent||this.air)return;
     let a=this.pools.windLoop?.find(a=>!a.bad);
     if(a){this.air=a;a.playbackRate=.93+Math.random()*.14;this.wind(this.distance);a.play().catch(e=>{if(e.name==='AbortError')return;if(this.air===a){a.bad=true;this.air=null;this.startAir()}})}
     else if(!this.breeze)this.noise('windLoop',1)
   }
   play(k,v=1,force=false){
     if(!this.enabled||this.mute||this.silent&&!force)return;
     const pool=this.pools[k],a=pool?.find(x=>!x.bad&&x.paused)||pool?.find(x=>!x.bad);
     if(!a)return this.noise(k,v,force);
     pool.push(pool.splice(pool.indexOf(a),1)[0]);a.currentTime=0;a.volume=P.clamp(v*.79);
     a.playbackRate=.93+Math.random()*.14;a.pending=true;
     a.play().then(()=>a.pending=false).catch(e=>{if(e.name==='AbortError')return;if(a.pending){a.pending=false;this.noise(k,v,force)}})
   }
   noise(k,v,force=false){
     let c=this.ctx;if(!c||this.mute||this.silent&&!force)return;
     let [dur,h,l,vol,q]=voices[k]||voices.stepSnow,t=c.currentTime;
     if(k.startsWith('retro')){
       let tone=c.createOscillator(),env=c.createGain();
       tone.type='triangle';tone.frequency.setValueAtTime(h,t);tone.frequency.exponentialRampToValueAtTime(l,t+dur);
       env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(v*vol,t+.008);env.gain.exponentialRampToValueAtTime(.0001,t+dur);
       tone.connect(env).connect(this.out);tone.start();tone.stop(t+dur);return
     }
     let s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
     s.buffer=this.buffer;s.playbackRate.value=.93+Math.random()*.14;
     f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(h,t);f.frequency.exponentialRampToValueAtTime(l,t+dur);
     s.connect(f).connect(g).connect(this.out);
     if(force)this.out.gain.value=1;
     if(k==='windLoop'){s.loop=true;this.breeze=g;g.gain.value=0;this.wind(0)}
     else{
       g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*v,t+(k==='woodCreak'?.12:.006));
       g.gain.exponentialRampToValueAtTime(.0001,t+dur)
     }
     s.start(t,Math.random()*.12);if(!s.loop)s.stop(t+dur+.01)
   }
 }
 P.AudioEngine=AudioEngine
})(window.PersonalDelivery);
