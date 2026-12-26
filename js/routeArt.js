(P=>{
 const {map:m,colors:C,smooth,clamp,lerp}=P,{MAIN,BACK,FRONT}=m;
 const {paper,ink,enamel,brass,stamp,spruce,needles,kraft,slate}=C;
 P.routeArt=(d,A,world)=>{
   const {at,box,line,oval,poly,label,fir,fade,glow}=d;
   function board(x,y,text,w=260,col=enamel,size=15){
     let rows=text.split('|'),h=14+rows.length*(size+4);
     box(ink,x-w/2-2,y-h-2,w+4,h+6);box(brass,x-w/2,y-h,w,h);box(col,x-w/2+2,y-h+2,w-4,h-4);
     for(let j of [-1,1])oval(brass,x+j*(w/2-7),y-h/2,2);
     rows.forEach((s,i)=>label(s,x,y-h+size+6+i*(size+4),size,col===paper?ink:paper))
   }
   function sap(x,y,s=1,look=0,lean=0){
     at(x,y,s,()=>{
       oval(ink+'55',0,0,22,4);fir(0,0,98,spruce);fir(-3,-10,81,needles);
       poly(spruce,-19,-34,0,-67,17,-32,4,-38,-8,-31);
       for(let i of [-1,1])oval(kraft,i*4+look,-48,1.7)
     },lean)
   }
   function door(x,text,open){
     box(ink,x-62,-175,124,175);box(open?C.dark:enamel,x-53,-166,106,166);
     if(!open){box(brass,x-37,-145,74,54);box(kraft,x-33,-141,66,46);box(ink,x-4,-144,7,50);oval(brass,x+35,-66,6)}
     box(paper,x-72,-179,144,9);board(x,-186,text,240)
   }
   function flag(g,x,i){
     const r=g.trip,on=r.data.flags.includes(i),flight=!i&&!on&&r.flee>0;
     if(!i)x+=13*Math.sin(Math.PI*r.bump/.32);
     at(x,0,1,()=>{
       box(ink,-21,-14,42,14);box(brass,-4,-172,8,163);oval(brass,0,-175,7);
       if(flight||!i&&r.bump)for(let j of [-1,1])line(spruce,6,j*10,-10,j*22,-14,j*29,Math.sin(g.time*28)*5);
       let y=on?-164:-113,b=flight?0:Math.sin(g.time*3)*6;
       poly(stamp,0,y,86,y+b,73,y+23,86,y+48+b,0,y+48);
       box(paper,18,y+13,36,23);line(stamp,2,18,y+13,36,y+27,54,y+13);
       oval(ink,0,-39,12);oval(brass,0,-39,8);line(brass,4,0,-39,14,-31)
     })
   }
   function gallery(g,p){
     const r=g.trip,bridge=r.plane===FRONT,office=r.path?.id==='office';
     if(!office){
       box(stamp,3020,-4,840,11);
       for(let x of [3150,3590]){box(slate,x,-300,30,300);box(brass,x,-257,30,9)}
       box(enamel,3130,-312,510,52);box(p.snow,3122,-320,526,11);
       board(3385,-264,r.checked.arch?'ВРЕМЕННО ЗАКРЫТО':'БЕЗОПАСНЫЙ МАРШРУТ|ОДОБРЕНО МУНИЦИПАЛИТЕТОМ',395,stamp,17);
       fir(3553,-274,33,paper);if(!r.checked.arch&&r.attack?.id!=='arch')sap(3370,-321,1.85)
     }
     board(2570,-85,'НЕ РЕКОМЕНДУЕТСЯ',235);line(ink,6,2570,-85,2570,0);
     door(2900,'ТОЛЬКО ДЛЯ СОТРУДНИКОВ|ПОЧТЫ',office);
     if(office){
       box(slate,2980,-490,910,345);box(p.haze,3130,-428,320,210);
       sap(3300,-220,1.92);box(stamp,3130,-232,320,12);box(ink,3290,-428,6,210);
       board(3650,-390,'СОРТИРОВОЧНЫЙ ЗАЛ',300);
       for(let i=0;i<9;i++)A.parcel(3740+i%3*35,-164-Math.floor(i/3)*33,1,i%4);
       sap(3560,-185,1.15,-3);box(C.leather,3470,-210,180,65);
       let v=Math.cos(Math.PI*smooth((g.x-3270)/210));
       at(3530,-212,1,()=>{box(paper,-26,-34,52,34);if(v>0)for(let j=0;j<4;j++)box(slate,-19,-29+j*6,38,2)},-.12,v||.01)
     }
     fade(bridge?1:.69,()=>{
       for(let i=2590;i<3900;i+=52){box(C.leather,i,104,49,14);box(p.snow,i,101,49,5)}
       for(let x=2590;x<=3900;x+=260){line(ink,5,x,108,x,49);line(brass,3,x,51,x+130,79,x+260,51)}
       let x=2640+(g.elapsed*85)%1170;
       at(x,101,1,()=>{
         let gray='#79858B';
         for(let i of [-1,1])line(gray,5,i*8,-12,i*8+Math.sin(g.time*12)*6*i,0);
         oval(gray,0,-18,23,10);oval(gray,17,-28,11);poly(gray,6,-30,7,-45,16,-36,26,-45,27,-30);
         line(gray,5,-16,-17,-31,-25,-30,-43);line(ink,2,17,-29,24,-29)
       })
     })
   }
   function port(g,p){
     const r=g.trip;
     for(let i=0;i<5;i++){
       let u=r.stalk-i*.38,step=smooth((u-2)/2)*78+smooth((u-5)/3)*157+smooth((u-9)/2)*53;
       let x=i%2?9020+i*65+step:10090+i*74-step;
       let y=-55+step*.18;
       if(i===1&&u>2)line(ink,7,x,y-26,x+32,y-29,x+38,y-13);
       sap(x,y,1.05+step/310,i%2?3:-3,.07*Math.sin(clamp(u,0,9)*6))
     }
     for(let x of [9270,9410])box(ink,x,-67,7,67);
     for(let i of [32,51,71])box(C.leather,9255,-i,180,11);
     for(let j of [-1,1])line(ink,6,9600,-87,9600+j*34,0);
     at(9600,-90,1,()=>{box(brass,-41,-9,96,18);box(ink,30,-15,31,30);box(kraft,57,-14,4,27)},-.46);
     if(r.guest)sap(r.guest,0,1.12,3);
     let u=r.scene==='booth'?clamp((g.age-.84)/.78):0;
     at(10440,-44*Math.sin(u*Math.PI),1,()=>{
       door(0,'УКРЫТИЕ ДЛЯ СОТРУДНИКОВ',r.scene==='booth');
       poly(stamp,-45,-158,44,-158,36,-103,22,-117,8,-104,-5,-136,-29,-100);
       oval(ink+'66',-23,-4,88,9);for(let j=0;j<9;j++)line(needles,3,j*7-89,1,j*7-95,-6);
       if(r.saved.booth||u>0)for(let i of [-1,1])oval(kraft,i*6,-123,3);
       if(u>0)line(spruce,14,-20,-58,87-u*61,-76,62-u*61,-66)
     });
     oval(p.snow,10590,3,88,21)
   }
   function training(g,p){
     const r=g.trip,inside=r.path?.id==='door';
     door(11450,'POSTVERK  ·  04',inside);
     if(!inside)return;
     box(C.blueWood,11535,-537,1045,392);
     for(let i=11540;i<12580;i+=32)box(slate,i,-537,2,392);
     for(let x of [11760,12290]){box(ink,x-87,-461,174,196);box(p.sea,x-79,-453,158,180);fir(x,-273,142,p.pine);box(ink,x-4,-453,8,180)}
     box(C.leather,11535,-165,1045,20);
     let crowd=r.scene==='meeting'||r.meeting?10:r.scene==='crt'?Math.min(10,Math.floor(r.mini.frame/112)):0;
     for(let j=0;j<crowd;j++){
       let aside=j===1?76*(r.meeting||smooth((g.age-2)/.8)):0;
       sap(12030+(j%2?1:-1)*(106+Math.floor(j/2)*73+aside),-147,1.43+(j%3)*.25,j%2?-3:3)
     }
     box(slate,11963,-299,134,154);box(paper,11965,-322,130,131);box(brass,11967,-219,126,24);
     box(C.dark,11976,-309,107,79);box(ink,12012,-180,58,6);oval(stamp,12076,-207,6);
     label('POSTVERK',12030,-280,13,kraft);label('TRAINING UNIT 04',12030,-260,10,paper);
     if(r.scene==='meeting'){
       let slip=smooth((g.age-1.1)/.8);
       box(paper,12018,-174,47,69*slip);
       if(slip>.85)for(let i=0;i<6;i++)box(slate,12023,-166+i*8,34,2)
     }
     if(r.saved.crt&&!crowd){
       label('9999',12030,-239,16,kraft);sap(12095,-145,1.5,-3);
       line(spruce,17,12090,-237,12069-59*clamp(1-Math.abs(g.x-12030)/210),-246)
     }
   }
   function pursuit(g,p){
     const r=g.trip;
     for(let [i,a] of m.chases.entries()){
       if(Math.abs(g.x-a.start)>1100)continue;
       at(a.start,0,1,()=>{
         if(!i){
           box(enamel,-55,-165,110,165);oval(brass,0,-158,52);oval(paper,0,-158,46);
           line(ink,4,-17,-176,0,-158,0,-190);box(ink,-35,-88,70,10);
           if(r.chase){box(paper,-29,-80,58,62*smooth(g.age*2));board(0,-224,'ДОСТАВКА ПРОСРОЧЕНА',290,paper)}
         }
         line(ink,4,-260,-252,0,-220,280,-258);
         for(let j=-6;j<=6;j++){
           let y=-215-5*Math.abs(j),lit=r.chase&&r.alarm<=0;
           oval(lit?p.light:slate,j*41,y,7);if(lit)glow(j*41,y,36,p.light)
         }
         if(r.chase&&!i)for(let j=0;j<6;j++)A.bird(j*84-g.age*180,-227-g.age*(110+j*15),1,g.time)
       })
     }
     if(r.chase?.id===1){
       for(let x=Math.floor(g.x/480)*480-960;x<g.x+900;x+=480){
         let u=clamp((g.x-x-115)/280);
         at(x,0,1,()=>{
           line(slate,6,0,0,0,-185,-14,-202);for(let j=0;j<3;j++)line(slate,4,-38,-128-j*20,38,-146-j*20);
           box(C.redWood,-56,-57,102,57);for(let j=0;j<5;j++)box(ink,-48,-49+j*9,86,3)
         },-u*1.48);
         if(u){
           poly(p.deep,x-70,0,x+65,0,x+58,52,x-70,58);
           at(x-74,0,1,()=>{box(p.half,0,0,134,37);box(p.snow,0,0,134,11)},u*.77);
           oval(ink+'55',x,4,151,9);for(let j=0;j<19;j++)oval(p.snow,x-20+j*9,170*u*u-(j%6)*17,3+j%7)}
       }
     }
     if(g.x>7600&&g.x<10000){
       if(r.saved.chase0){
         let offer=smooth((g.x-8750)/145);
         A.spruce({...g,offerAngle:1.5*(1-offer)},8550,42,.93,p,false,0,100*offer)
       }
       for(let x of [8680,9000])box(slate,x,-250,29,250);
       box(enamel,8650,-256,405,46);box(p.snow,8645,-264,415,12);board(8845,-214,'КРЫТЫЙ ПЕРЕХОД')
     }
   }
   function scene(g,p,offset,ground,W,H){
     const r=g.trip,x=g.x,t=g.time;
     at(offset,ground,1,()=>{
       if(r.chase||x<7600||x>10000&&x<20800){
         let dark=x>12800&&(!r.chase||r.alarm>0);
         let u=r.chase?smooth(g.age/1.25):0;
         let tx=lerp(x-W*.28+Math.sin(r.tree*.44)*78,r.pursuer||x,u);
         let scale=lerp(.52,1.04,u);
         A.spruce({...g,time:dark?0:r.tree,dark,root:dark?0:g.root},tx,18,scale,p,false);
         if(dark)A.bird(tx,18-535*scale-(r.chase?clamp(r.alarm*2-1)*90:90),1,t);
         if(r.chase?.id===1)oval(ink+'44',tx,0,290,25)
       }
       for(let j=Math.floor((x-W)/586);j<=Math.ceil((x+W)/586);j++){
         let a=j*586,b=a+586;
         const gap=r.traps.find(o=>o.gap&&o.x>=a&&o.x<b);
         if(gap){
           world.roof(a,0,gap.x-gap.w/2-a,p,j,H);world.roof(gap.x+gap.w/2,0,b-gap.x-gap.w/2,p,j+1,H)
         }else world.roof(a,0,587,p,j,H);
         if(j===2||j===3){
           box(ink,a+68,153,80,116);box(kraft,a+73,158,70,106);
           oval(slate,a+107,198,14);oval(slate,a+107,249,28,40);box(ink,a+108,157,6,108);
           oval(paper,a+107+clamp((x-a-108)/50,-7,7),197,2)
         }
       }
       for(let o of r.traps)if(Math.abs(x-o.x)<W&&o.plane===r.plane)
         world.trap(o,o.x,0,{time:t,speed:Math.max(235,Math.abs(g.speed)),x},p);
       if(x<2800){
         line(brass,5,474,-130,474,0);board(474,-125,'ПУНКТ РЕГИСТРАЦИИ',265);
         if(r.peek>0){
           let side=r.reverse?1:-1;
           sap(817+side*57*Math.sin(Math.PI*r.peek/2.6),-69,.76,
             r.peek>1.7||r.peek<.8?clamp((x-817)*.1,-5,5):-2)
         }
         world.chimney(816,0,76,105,p);
         if(r.reverse&&r.peek>1.6)line(spruce,7,855,-79,883,-67,890,-76);
         box('#A7D2D999',1210,-3,560,10);
         for(let [id,s] of [['sign',1300],['ice',1960]]){
           line(ink,6,s,-120,s,0);
           if(id==='ice'){box(slate,s-64,-296,198,28);poly(p.snow,s-16,-268,s+16,-268,s,-197);fir(s+99,-270,115,spruce)}
           else fir(s+130,0,320,spruce,-.25);
           let flip=r.strike?.id===id?1-2*smooth((r.strike.until-g.elapsed)/.55):1;
           at(s,-124,1,()=>board(0,17,r.checked[id]&&flip>=0?'ПРОВЕРКА ЗАВЕРШЕНА':'ПРОЧИТАЙТЕ ВНИМАТЕЛЬНО',279),0,Math.max(.04,Math.abs(flip)))
         }
       }
       if(x>1500&&x<5000)gallery(g,p);
       pursuit(g,p);
       if(x>8070&&x<11800)port(g,p);
       if(x>10300&&x<13700)training(g,p);
       if(x>20100)door(21400,'ВЫХОД',false);
       m.flags.forEach((v,i)=>{if(Math.abs(x-v)<W)flag(g,i?v:r.flagX,i)});
       for(let a of m.gifts){
         if(r.data.gifts[a.x]||Math.abs(a.x-x)>W)continue;
         if(a.plane!==r.plane&&a.plane!==FRONT)continue;
         A.parcel(a.x,m.planes[a.plane].y-a.y+Math.sin(t*3+a.x)*4,1,a.kind,.06*Math.sin(t*2))
       }
       let a=r.attack||(r.strike?.until>g.elapsed?r.strike:null);
       if(a){
         let u=smooth((a.t-.82)/.28),ice=a.id==='ice';
         oval(ink+'77',a.x,2,22+66*a.t,9);
         for(let j=0;j<12;j++)line(needles,3,a.x-70+j*11,-200+(j*17+t*94)%195,a.x-66+j*11,-195+(j*17+t*94)%195);
         if(ice)poly(p.snow,a.x-25,-272+195*u,a.x+25,-272+195*u,a.x,-213+209*u);
         if(a.id==='arch'||a.id==='pines')sap(a.x,-309+309*u,1.96);
         else at(a.x+113,-230+u*181,1,()=>{line(C.bark,13,0,0,-157,0);for(let j=0;j<12;j++)fir(-j*13,6,53,needles,-1.2)},-.16);
         if(r.attack&&['ice','sign'].includes(a.id))board(a.x,-327,'МУНИЦИПАЛИТЕТ VINTERHAVN|ОСТОРОЖНО  /  СКОЛЬЗКИЙ КАРНИЗ|ДЕРЕВЬЯ НА ДАННОМ УЧАСТКЕ ПРОВЕРЕНЫ',474,paper,18)
       }
       for(let f of g.fx)fade(f.t*3,()=>box(f.ink?kraft:p.snow,f.x,r.depth-f.y,5,5))
     })
   }
   function hero(g,X,Y,ground,s,p){
     let r=g.trip;
     if(r.scene==='booth'&&g.age<.84)return;
     let sink=g.state==='RESPAWNING'?smooth((g.age-.1)*3):g.inv>0&&g.inv<=1&&!r.chase?1-smooth((1-g.inv)*4):0;
     oval(ink+'44',X,ground+r.depth,34,5);
     at(X,Y+r.depth+sink*64,r.face,()=>A.emil(g,0,0,s*r.size,false),0,1);
     if(sink)oval(p.snow,X,ground+23,78,38)
   }
   function overlay(g,p,W,H,Y){
     const r=g.trip,t=g.age,cy=650-Y+H*.5;
     if(r.scene==='crt'||r.scene==='meeting'&&t<.48){
       fade(r.scene==='crt'?1:1-smooth(t/.48),()=>{
         box('#10252194',0,cy-H/2,W,H);r.mini.draw(d,W,H,Y)
       })
     }
     if(r.scene==='scope'){
       let u=smooth(t/.75)*(1-smooth((t-3)/.5));
       fade(u,()=>at(W/2,cy,1+u*.54,()=>{
         box(p.sky,-W,-H/2,W*2,H);poly(p.near,-W,400,0,-3,W,440,W,H,-W,H);
         poly(p.snow,-218,97,0,-6,212,91,79,57,43,78,-6,40,-62,71,-96,54);
         sap(0,0,1.48);let y=-20-51*smooth((t-.8)/.6);
         line(spruce,9,-25,-35,-10,y,10,y,23,-42);
         for(let i of [-1,1]){oval(brass,i*10,y,10);oval(ink,i*10,y,8);oval(p.haze,i*10-2,y-2,3)}
         d.c.beginPath();d.c.arc(0,0,213+H,0,Math.PI*2);d.c.strokeStyle=ink;d.c.lineWidth=H*2;d.c.stroke()
       }))
     }
     if(r.scene==='exit'){
       const done=g.state==='ROUTE_COMPLETE',v=done?3:t,step=done?smooth((t-2)/.6):0;
       const fx=done&&W>H?W*.67:W/2;
       fade(smooth(v*2),()=>at(fx,cy+H*.12,Math.min(W/830,H/680)*(done&&W>H?.88:1),()=>{
         box(slate,-1800,-1800,3600,3600);box(enamel,-394,-414,788,673);
         box(C.dark,-268,-394,536,559);A.spruce({...g,emptyHand:true},0,148,.98,p,false);
         A.emil(g,-272,83,1.32,false);sap(242,86,1.79,-3);
         oval(ink,242,-76,43,14);box(slate,210,-99,64,22);oval(brass,240,-90,6);
         box(C.leather,-441,76,882,180);box(C.ochre,-441,76,882,27);box(brass,-441,101,882,6);
         let u=smooth((v-.86)/.9);
         box(kraft,-93,-6,130,85);box(stamp,-40,-6,19,85);
         at(-93,-6,1,()=>box(paper,0,-14,134,14),-u*2.5);
         if(u)at(lerp(-22,83,u)+step*52,74-Math.sin(u*Math.PI)*118-Math.sin(step*Math.PI)*13,u,()=>{
           for(let j of [-1,1])line(ink,4,j*5,-13,j*(7+step*6),0,j*(7+step*6)+5,0);
           let tilt=.1*Math.sin(step*Math.PI);
           glow(0,-52,83,kraft,.65);fir(0,-7,89,paper,tilt);
           sap(0,-9,.81,3,tilt)
         })
       }))
     }
   }
   return {scene,hero,overlay}
 }
})(window.PersonalDelivery);
