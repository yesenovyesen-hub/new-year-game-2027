(P=>{
 const dark='#15251F',light='#D9B866',gold='#E5BD55',green='#7E9C76';
 class Training{
   constructor(){this.x=120;this.score=0;this.frame=0;this.wave=0;this.trees=[];this.flash=0}
   tick(g){
     if(this.finished)return;
     const k=g.key;
     this.frame++;this.flash--;
     this.x=P.clamp(this.x+((k.right?1:0)-(k.left?1:0))*145*P.dt,8,232);
     // One row at a time. Three adjacent lanes always remain clear.
     if(this.frame%120===1){
       const lane=[5,3,1,4,6,4,2,1,3,5][this.wave++];
       this.trees=Array.from({length:10},(_,i)=>({x:12+i*24,y:-20,i})).filter(a=>Math.abs(a.i-lane)>1);
       g.sound.play('retroBeep',.6);
       if(this.wave===6)g.sound.play('doorCreak',.22)
     }
     let age=(this.frame-1)%120;
     for(let a of this.trees){
       a.y=Math.floor((age-27)*2);
       if(age===99&&Math.abs(this.x-a.x)<13){this.flash=19;g.sound.play('retroHit')}
     }
     if(age===104&&this.flash<=0)this.score+=100;
     if(this.frame>=1200){this.finished=true;g.sound.play('retroBeep');P.storage.save('training',Math.max(this.score,P.storage.read('training')))}
   }
   draw(d,W,H,Y){
     this.screen??=P.surface(240,160);
     let {box,label}=P.art(this.screen.getContext('2d'));
     const text=(s,y,size=9,col=light)=>label(s,120,y,size,col,'bold '+size+'px monospace');
     box(dark,0,0,240,160);
     if(this.finished){
       text('TRAINING RESULTS',24,14);
       ['SPRUCE 9999','PINE   9998','BIRCH  9997','YOU    '+String(this.score).padStart(4,'0')].forEach((s,i)=>text('0'+(i+1)+' '+s,47+i*15,11,i===3?gold:green));
       text('EMPLOYEE PERFORMANCE: '+(this.score?'ACCEPTABLE':'UNDER REVIEW'),117);
       text('[E] ВЫЙТИ',143,12)
     }else{
       text('MANDATORY TRAINING',11,10);text('ТРЕНИРОВКА СОТРУДНИКА',21,8,green);
       for(let a of this.trees){
         if(a.y<22){textAt(a.x);continue}
         for(let j=0;j<6;j++)box(green,a.x-2*j,a.y+j*3,2+j*4,3);
         box(light,a.x-1,a.y+18,4,4)
       }
       function textAt(x){box(gold,x-1,25,3,5);box(gold,x-1,32,3,2)}
       let x=Math.floor(this.x),col=this.flash>0?green:gold;
       box(col,x-5,123,12,3);box(col,x-4,126,8,5);box(col,x-6,132,12,9);
       box(col,x-5,141,3,4);box(col,x+2,141,3,4);
       box(light,0,145,240,1);text('◄   '+Math.ceil(10-this.frame/120)+' S     POSTVERK   '+this.score+'   ►',156)
     }
     for(let i=0;i<160;i+=2)box('#15251F27',0,i,240,1);
     let scale=Math.min(W/276,H/242)*(.42+.58*P.smooth(this.frame/46));
     d.at(W/2,650-Y+H*.455,scale,()=>{
       d.box(P.colors.ink,-135,-93,270,196);d.box(P.colors.paper,-133,-95,266,194);
       d.box(P.colors.brass,-125,-85,250,170);d.c.imageSmoothingEnabled=false;
       d.c.drawImage(this.screen,-120,-80);d.label('POSTVERK TRAINING UNIT 04',0,95,8,dark)
     })
   }
 }
 P.Training=Training
})(window.PersonalDelivery);
