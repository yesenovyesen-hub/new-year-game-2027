(P=>{
 const {sin,cos,PI}=Math,{clamp,mix,random}=P;
 P.world=(d,A)=>{
   const {c,poly,line,box,oval,at,fade,fir,label,glow}=d;
   const ink=P.colors.ink,tile=P.colors.slate,rust=P.colors.redWood,brass=P.colors.brass,mail=P.colors.stamp,paper=P.colors.paper;
   function chimney(x,y,w,h,p,cap=0,kind=0){
     at(x,y,1,()=>{
       oval(ink+'45',-w*.26,0,w*1.12,7);
       let f=mix([rust,P.colors.blueWood,P.colors.ochre,tile][kind],p.deep,.19+p.night*.38);
       box(f,-w*.45,-h,w*.88,h);box(mix(f,ink,.45),w*.16,-h,w*.27,h);
       for(let i=0;i<4;i++){
         let v=-h+i*h/4;
         line(ink+'66',1.5,-w*.45,v,w*.42,v);
         box(ink+'5a',(i%2?-.16:.03)*w,v,2,h/4)
       }
       box(ink,-w*.48,-h,w*.96,9);
       at(0,-h-cap,1,()=>{
         box(tile,-w*.53,-5,w*1.06,10);box(p.shade,-w*.54,-9,w*1.08,6);
         poly(p.snow,-w*.56,-6,-w*.52,-13,-w*.32,-16,w*.38,-15,w*.55,-11,w*.56,-6,w*.3,-7,-w*.17,-5);
         oval(ink,0,-12,w*.32,3);box(ink+'49',-w*.21,-7,w*.18,8)
       },cap*.012)
     })
   }
   function roof(x,y,w,p,idx,H,menu=false){
     let r=random(idx*713+41),f=mix([rust,tile,P.colors.blueWood,P.colors.ochre][Math.abs(idx)%4],p.deep,.62+p.night*.25);
     let edge=menu?106:57;
     at(x,y,1,()=>{
       box(f,0,edge,w,H+300);
       for(let i=7;i<w;i+=20)box(ink+'50',i,edge,2,H+300);
       for(let i=68;i<w-110;i+=239){
         let Y=edge+98;
         box(ink,i-9,Y-9,100,132);
         box(r()<.4?p.light:p.sea,i,Y,80,110);
         box(f,i+37,Y,7,110);box(f,i,Y+39,80,7);
         box(p.half,i-11,Y+108,105,6);
         if((idx+1)%6===0){
           for(let j=0;j<3;j++)fir(i+15+j*25,Y+109,68,p.pine,.08*(j-1))
         }
       }
       box(ink+'99',0,edge,w,46);box(tile,-1,edge,w+2,19);
       for(let i=1;i<w;i+=35)box(ink,i,edge,3,19);
       line(ink,13,w-34,edge+8,w-34,edge+32,w-47,edge+42,w-47,H+300);
       box(P.colors.blueWood,w-51,edge+46,3,H);
       box(p.shade,-2,-2,w+4,edge+4);
       poly(p.half,0,0,w,0,w,edge*.69,w*.38,edge*.78,0,edge*.64);
       poly(p.snow,0,0,w,0,w,edge*.28,w*.64,edge*.32,w*.12,edge*.19,0,edge*.24);
       for(let i=0;i<w-12;i+=14+r()*65){
         let Y=edge-3+r()*9;
         oval(p.shade,i+8,Y,11,5);
         if(r()<.38)poly(p.half,i,Y,i+8,Y,i+3,Y+r()*36+8);
         poly(p.snow+'88',i,edge*.64,i+25,edge*.62,i+34,edge*.67,i+6,edge*.71)
       }
       if(!menu)story(idx,w,edge,p);
     })
   }
   function story(i,w,y,p){
     let u=w*.52,v=y+66,k=i%10;
     if(k===0){box(paper,u-67,v,134,112);label('WANTED',u,v+24,21,ink);fir(u,v+72,42,ink);
       label('FOR REFUSING DELIVERY',u,v+86,9,ink);label('REWARD: ONE PINECONE',u,v+100,9,ink)}
     if([2,4,6,9].includes(k)){
       box(k===6?mail:ink,u-212,v,424,41);label(({2:'БЕРЕГИТЕ ДЕРЕВЬЯ',4:'КОНЕЦ МАРШРУТА',6:'ДОСТАВЛЯЕМ ПРИ ЛЮБОЙ ПОГОДЕ',9:'СЛИШКОМ БЕЗОПАСНАЯ КРЫША'})[k],u,v+28,20,paper);
       if(k===2)A.satchel(u+148,v+53,1,.76)
     }
     if(k===1||k===5||k===8){
       at(u,v+14,1,()=>{
         box(tile,-54,0,108,9);oval(P.colors.blueWood,0,-14,23,15);
         oval(P.colors.blueWood,16,-27,13);poly(P.colors.blueWood,4,-28,5,-46,14,-37,25,-46,28,-28);
         if(k===5)box(brass,29,-8,19,8);if(k===8)box(P.colors.ochre,-27,-24,58,24)
       })
     }
     if(k===3){fir(u,v+97,114,p.pine);box(ink,u-22,v+54,44,43);box(ink,u-22,v+6,44,5);box(ink,u-13,v-7,26,13)}
     if(k===7){box(mail,u-52,v,104,80);box(ink,u-39,v+13,78,6);label('POST',u,v+50,19,paper)}
   }
   function trap(o,X,Y,g,p){
     let {w,h,type,state}=o,t=g.time,eta=(o.x-g.x)/g.speed,b=clamp((1-eta)/.73),active=state==='ACTIVE',done=state==='RECOVERY',after=clamp((-eta-.1)*3);
     at(X,Y,1,()=>{
       if(o.gap){
         let w2=w/2;
         box(p.deep+'88',-w2,81,w,1200);
         line(ink,5,-w2,167,-12,167,-12,188);box(p.light,-20,188,16,26);glow(-12,202,69,p.light);
         for(let i=0;i<7;i++)box(tile,-w2+5,110+i*34,22,4);
         if(type==='safe'){
           if(!done)at(0,active?200*clamp((.26-eta)*4):b*7,1,()=>{
             box(tile,-w2,0,w,29);box(p.snow,-w2,0,w,14);
             if(b)line(ink,2,-w2,0,-12,6,-19,10,10,15)
           },active?b*.44:0);
           if(eta>-.45)at(0,eta<0?-eta*260:0,1,()=>{box(P.colors.enamel,-58,-60,116,32);label('БЕЗОПАСНО',0,-39,15,paper)},b*.18)
         }
         if(state==='TELEGRAPH')A.bird(-w2-b*64,-b*118,1,t)
       }else if(type==='wire'||type==='ice'){
         let ice=type==='ice';
         for(let j of [-1,1]){box(tile,j*w*.5-3,-159,6,159);box(p.snow,j*w*.5-6,-162,12,5)}
         if(ice){
           box(tile,-w*.5,-118,w,18);box(p.snow,-w*.5,-120,w,7);
           for(let j=0;j<10;j++){
             let x=(j/10-.5)*w,k=(j*43)%16;
             poly(p.shade,x,-100,x+w/10,-100,x+6,-h-k);
             poly(p.snow,x,-100,x+5,-99,x+6,-h-k);
             if(b>0)oval(p.half,x,-h+(t*94+j*12)%h,2,4)
           }
           if(b)line(ink,1,-w/2,-106,4,-113,-3,-108,17,-104)
         }else{
           let u=-w/2,v=-128;
           for(let j=1;j<=14;j++){
             let x=(j/14-.5)*w,y=-128+64*sin(PI*j/14);
             line(ink,3,u,v,x,y);u=x;v=y;
             oval(j/14<b?p.light:mail,x,y+6,5,7);
             if(j/14<b)glow(x,y,21,p.light)
           }
         }
         oval(ink+'36',0,1,w*.5,4)
       }else if(type==='ridge'){
         oval(ink+'55',0,1,w*.56,6);
         at(0,-92+92*b,.52+.48*b,()=>{
           fir(0,0,108,p.pine);fir(-6,0,74,P.colors.spruce,-.2);
           line(p.half,4,-16,-42,2,-34,19,-20,14,-14)
         },-after*1.52);
         if(done)oval(p.snow,-44,0,43,10)
       }else if(type==='sign'){
         let fake=o.variant%2===0;
         at(0,0,1,()=>{
           if(fake)fir(-29,0,167,p.pine,.15);else box(brass,-4,-158,8,158);
           let msg=done?'ПОЧТИ':fake?['ДЕРЕВЬЕВ НЕТ','ПРОВЕРЕНО'][o.variant/2]:o.low?'ПРИГНИСЬ':'ПРЫГАЙ';
           box(P.colors.enamel,-76,-169,152,37);label(msg,0,-145,17,paper)
         },fake?.06*sin(t*6):0);
         if(o.low){box(ink,-w/2,-111,w,59);line(p.light,4,-w/2,-55,w/2,-55)}
         else {fir(0,0,88,p.pine);box(rust,-w/2,-h,w,h);box(p.snow,-w/2,-h,w,7)}
       }else{
         let tenant=type==='tenant';
         if(!tenant||b===0)for(let j=0;j<9;j++){
           let a=(t*.54+j/9)%1;fade((1-a)*.47,()=>oval(p.snow,-34*a*a,-h-10-83*a,6+13*a,11+10*a))
         }
         if(tenant){fir(0,-36,34+65*b,p.pine,.12*sin(12*t));box(paper,-9,-66-b*27,20,13);line(mail,1,-9,-66-b*27,1,-56-b*27,11,-66-b*27)}
         if(!tenant&&o.variant===1){chimney(-w*.23,0,w*.5,h-9,p);chimney(w*.23,0,w*.46,h-16,p)}
         else chimney(0,0,w,tenant?39:h-10,p,tenant?sin(b*PI)*22:0,o.variant);
         if(done&&!tenant)for(let j=0;j<7;j++)oval(ink,-j*9*after,-h-71*after+sin(j)*14,3)
       }
     })
   }
   return {roof,trap,chimney}
 }
})(window.PersonalDelivery);
