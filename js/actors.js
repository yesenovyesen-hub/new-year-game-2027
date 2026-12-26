(P=>{
 const {sin,cos,PI}=Math,{mix,random,clamp,lerp}=P;
 P.actors=d=>{
   const {c,poly,line,box,oval,fade,at,fir,glow,label}=d;
   const ink=P.colors.ink,boot=P.colors.boots,red=P.colors.scarf,brass=P.colors.brass,bag=P.colors.leather,cream=P.colors.tag,gold=P.colors.coat,lit=P.colors.highlight,shade=P.colors.coatShade,trouser=P.colors.pants;
   function parcel(x,y,s,k=0,a=0){
     at(x,y,s,()=>{
       if(P.assets.draw(c,'parcel'+k,-18,-16,36,32))return;
       let b=k===1?P.colors.green:P.colors.kraft,r=k===1?cream:P.colors.ribbon;
       if(k===2)c.scale(1.32,.71);
       box(b,-16,-11,27,25);poly(mix(b,bag,.46),11,-11,17,-15,17,10,11,14);
       poly(mix(cream,b,.3),-16,-11,-10,-15,17,-15,11,-11);
       box(r,-5,-11,5,25);box(r,-16,-2,27,4);
       line(r,3,-3,-12,-11,-17,-7,-19,-3,-12,4,-19,7,-17,-3,-12);
       at(5,-3,1,()=>{box(cream,-4,-4,9,7);if(k===3)box(red,1,-3,3,3)},.3);
       if(k===4){oval(brass,-3,-16,6);oval(lit,-4,-17,4);box(boot,-7,-15,9,1)}
     },a)
   }
   function bird(x,y,s,t,turn=false){
     at(x,y,s,()=>{
       line(ink,2,-4,0,-2,-9,4,-7,6,0);
       poly(ink,-22,-4,-8,-12,1,-19,8,-17,8,-11,3,-5,-6,-6);
       poly(P.colors.slate,-15,-7,0,-16,3,-13,-6,-9);
       at(5,-17,turn?-1:1,()=>{oval(ink,0,0,6);poly(ink,4,-2,14,1,4,2);oval(brass,2,-1,.9)},sin(t*2)*.11,1)
     })
   }
   function satchel(x,y,s,a){
     at(x,y,s,()=>{
       box(boot,-15,-10,29,22);box(bag,-14,-11,26,21);
       poly(P.colors.redWood,-15,-11,13,-11,12,0,-10,3,-15,1);
       line(shade,1,-14,-10,11,-10,11,-1,-11,2);
       box(boot,-3,-3,4,9);box(brass,-4,0,6,3);
       line(bag,2,-10,-11,-7,-15,4,-15,7,-11)
     },a)
   }
   function mug(x,y,s,a){
     at(x,y,s,()=>{
       line(ink,1.6,-4,2,-9,2,-8,7,-4,7);box(P.colors.blueWood,-5,0,12,11);
       box(P.colors.snow,0,0,5,10);oval(cream,1,0,6.6,1.4);oval(boot,1,0,5,1)
     },a)
   }
   function emil(g,x,y,s,sit,intro=0){
     const h=g.hero,t=g.time,look=sit?t%18>7&&t%18<8.6:g.danger&&g.clean<.7,
     caught=g.state==='CAUGHT'||g.state==='GAME_OVER',end=g.state==='GAME_OVER'?2:g.age,
     idle=g.trip&&!sit&&Math.abs(g.speed)<4&&h.floor&&!h.slide,slide=!sit&&!caught&&h.slide>0,run=!idle&&!sit&&h.floor&&!caught&&!slide,stumble=g.inv>1&&!g.rescue,
     phase=g.x*.0212,step=sin(phase),bounce=run?Math.abs(cos(phase))*4:0;
     at(x,y,s,()=>{
       if(P.assets.draw(c,sit?'sit':'run',-50,-100,100,100))return;
       if(slide){c.translate(0,0);c.scale(1,.81)}
       let hip=sit?-4:slide?-10:-39-bounce+h.land*45+(stumble?10:0);
       for(let j of [1,-1]){
         let knee,foot;
         if(sit){knee=[j*4+21,hip+4];foot=[20+sin(t*2+j)*6,hip+28+j*2]}
         else if(slide){knee=[19,-13+j*5];foot=[41+j*4,-4]}
         else if(idle){knee=[j*6+2,-21];foot=[j*9,-4]}
         else if(caught){knee=[j*6,-19];foot=[j*9,-3]}
         else if(!h.floor){knee=j>0?[18,-45]:[-8,-22];foot=j>0?[15,-23]:[-28,-28]}
         else{
           let a=step*j,b=cos(phase)*j;
           knee=[8+a*12,hip+18-Math.max(0,a)*9];
           foot=[a*25-5,-4-19*Math.max(0,-b)-bounce*.5]
         }
         let col=j>0?ink:trouser;
         c.lineCap='round';c.lineJoin='round';line(col,12,0,hip,...knee,...foot);line(P.colors.slate,2,0,hip-3,knee[0],knee[1]-4);
         at(...foot,1,()=>{poly(boot,-6,-8,5,-8,6,-3,13,0,13,4,-6,4);box(bag,-6,-8,11,2);box(ink,-6,3,19,2)},sit?.16:run?Math.max(0,-cos(phase)*j)*.83:0)
       }
       const lean=sit?.14:slide?1.1:stumble?.72:caught?-.12:idle?(g.trip.edge?.31:.025)+sin(t*2)*.015:.25+sin(phase*2)*.035;
       at(0,hip,1,()=>{
         let arm=run?step:0;
         line(shade,11,0,-28,-arm*15,-12,8-arm*23,-15-arm*10);
         oval(boot,8-arm*23,-15-arm*10,5);
         poly(shade,-14,3,-12,-27,-8,-35,7,-36,14,-27,15,-6,19,2,4,5);
         poly(gold,-11,-3,-10,-28,-5,-35,8,-32,13,-27,15,-4,4,0);
         poly(lit,4,-33,10,-31,13,-24,15,-6,11,-7);
         line(shade,1,8,-31,10,-4);line(bag,3,8,-31,-11,-4);
         box(cream,6,-24,6,4);line(shade,.8,6,-24,9,-21,12,-24);
         if(!sit)satchel(-13,-6,1,.12+(g.trip?.turn||0)*.52+sin(phase-.9)*.21);
         // The wool tail lags progressively behind the collar.
         let px=-4,py=-34;
         for(let j=1;j<=11;j++){
           let u=j/11,q=sin(t*4-j*.58),X=-5-u*(sit?45:67)*(1-(g.trip?.turn||0)*1.7)*(stumble?-1:1),
           Y=-34+u*(sit?26:idle?27:5)+q*u*6+(sit?0:h.v*.027*u)-u*lean*31;
           line(j===10?P.colors.redWood:red,8-u*3,px,py,X,Y);px=X;py=Y
         }
         at(1,-41,look?-1:1,()=>{
           oval(boot,0,-2,11,14);
           poly(P.colors.ochre,-5,-10,9,-10,11,-4,15,0,11,1,10,8,0,9,-6,3);
           poly(P.colors.kraft,0,-9,9,-9,11,-4,15,0,10,1,5,4,1,1);
           poly(bag,-3,-3,1,-1,4,4,11,2,10,8,4,11,-4,7);
           line(ink,1.15,6,-4,9,-4);
           oval(P.colors.ochre,-2,-2,2.7,3.4);
           oval(trouser,-2,-12,12,10);oval(P.colors.slate,-4,-21,4,3);
           poly(ink,-15,-13,11,-14,13,-8,-13,-6);
           for(let j=-11;j<11;j+=3)line(P.colors.slate,1,j,-12,j+.7,-8);
           box(brass,5,-13,4,4);
           for(let j=0;j<5;j++){let a=(t*1.06+j*.12)%2;fade(.35-a*.45,()=>oval(cream,15+a*30,3-a*16,3+a*10,2+a*5))}
         },-.13,1);
         line(red,8,-10,-34,1,-31,10,-34);
         let sip=clamp(sin((t%18)*1.24))*clamp(1-intro*6);
         let hand=sit?[20-intro*38,-18-sip*15]:slide?[-29,-13]:caught?[21,-14]:[9+arm*23,-15+arm*10];
         line(shade,13,-6,-26,sit?2:arm*16-6,-11,...hand);
         line(gold,10,-6,-28,sit?2:arm*16-6,-13,...hand);
         line(lit,2,-8,-29,-5,-31,-3,-30);
         oval(boot,...hand,5.8,6);
         if(sit&&intro<=.04){
           mug(hand[0]+7,hand[1]-8,1,-.13-sip*.29);
           for(let j=0;j<8;j++){let a=(t+j*.14)%1;fade(.49*(1-a),()=>oval(cream,hand[0]+8+sin(t*5+a*6)*a*4,hand[1]-11-23*a,1+a*4,3+a*3))}
         }
       },lean);
       if(caught&&g.ending===1){
         let n=Math.floor(clamp(end)*8);
         for(let j=0;j<n;j++){
           let Y=-10-j*9;line(P.colors.spruce,6,-21,Y-4,0,Y+3,21,Y-1);oval(j%2?gold:red,cos(j*4)*18,Y,4)
         }
       }
       if(caught&&g.ending===2){oval(cream,0,-98,13,5);bird(0,-102,1,t)}
     },0,s)
   }
   // Each bough has its own pivot. Reuse its needles between frames.
   const limbs=[];
   function spruce(g,x,y,s,p,menu,intro=0,reach=0){
     let t=g.time,cycle=t%18,wave=menu?clamp((cycle-5)/2)*clamp((7.16-cycle)*8):0,
     root=g.root*PI*2,walk=menu?0:1,r=random(2489);
     const deep=P.colors.dark,mid=P.colors.spruce,light=P.colors.needles,bark=P.colors.bark,fog=menu?.26:0;
     at(x,y,s,()=>{
       for(let j=-3;j<=3;j++){
         let a=root+j*2,q=sin(a)*walk;
         line(bark,18,0,-120,j*21,-54-Math.abs(j)*9,j*38+q*27,-10-Math.max(0,cos(a))*walk*49);
         line(deep,7,j*34+q*27,-18-Math.max(0,cos(a))*walk*49,j*53+q*29,-6-Math.max(0,cos(a))*walk*43)
       }
       c.translate(0,-Math.abs(sin(root))*walk*7);
       line(bark,32,0,-50,1,-330);
       let sway=sin(t*1.5)*.012+walk*sin(root-.7)*.031;
       c.rotate(sway);
       poly(mix(deep,p.near,fog),0,-500,32,-352,69,-298,61,-282,94,-202,75,-208,139,-69,92,-79,103,-48,31,-64,-14,-41,-64,-58,-118,-41,-104,-83,-145,-71,-79,-222,-92,-209,-43,-341,-49,-331);
       for(let j=0;j<15;j++){
         let Y=-474+j*26,w=25+j*10.8,shift=sin(j*42)*12;
         for(let side of [-1,1]){
           let L=w*(.76+r()*.46),drop=26+r()*48;
           let key=j*2+(side>0?1:0)+(menu?30:0),branch=limbs[key],tone=(menu?'menu':g.phase+'-'+Math.floor(g.blend*18));
           if(branch?.tone!==tone){
             let image=P.surface(Math.ceil((L+56)*1.3),230),ctx=image.getContext('2d');
             ctx.scale(1.3,1.3);ctx.translate(22,27);
             let {poly}=P.art(ctx);
             let color=mix([mid,deep,P.colors.green,mid][j%4],p.near,fog);
             poly(color,-12,-25,L*.6,drop*.42,L,drop-5,L*.83,drop+8,L*.89,drop+15,L*.51,drop+8,L*.32,drop+24,-19,drop+9);
             for(let i=0;i<14;i++){
               let X=L*(i/14),v=X/L*drop,h=(8+r()*38)*(.6+j/26);
               poly(mix(i%4===0?light:i%3===0?deep:mid,p.near,fog),X-9,v-7,X+17,v+9,X+24,v+h,X+12,v+h*.63,X+13,v+h+4,X,v+13)
             }
             let a=r()*.26,b=.71+r()*.25;
             if(j%3!==2){
               poly(p.shade,L*a,drop*a-10,L*.43,drop*.34-8,L*b,drop*b-5,L*b+9,drop*b+2,L*.52,drop*.5+4,L*.36,drop*.28);
               poly(p.half,L*a,drop*a-10,L*.43,drop*.34-10,L*b,drop*b-5,L*.67,drop*.6-3,L*.36,drop*.32)
             }
             branch=limbs[key]={tone,image}
           }else for(let i=0;i<16;i++)r();
           at(shift*.36,Y,side,()=>c.drawImage(branch.image,-22,-27,branch.image.width/1.3,230/1.3),
             side*(sin(t*2+j*.74)*.024-(side===-1&&j===10?wave*.48:0)),1)
         }
       }
       poly(mid,-9,-447,0,-512,6,-473,24,-435);
       line(brass,4,0,-489,0,-511,9,-519);
       at(6,-519,1,()=>{
         let a=[];for(let j=0;j<10;j++){let v=j*PI/5-PI/2,w=j%2?9:22;a.push(cos(v)*w,sin(v)*w)}
         poly(brass,...a);poly(P.colors.light,0,-22,0,0,-21,-7,-6,-7);poly(shade,0,0,13,18,0,9,-13,18)
       },.28);
       for(let j=1;j<=4;j++){
         let w=25+j*28,y=-480+j*87;
         let px=-w,py=y;
         for(let i=1;i<=12;i++){
           let X=-w+w*i/6,Y=y+sin(i/12*PI)*w*.39-i*2;
           line(bark,1.6,px,py,X,Y);px=X;py=Y;
           if(i%2&&!g.dark){glow(X,Y,15,p.light,.44);oval(p.light,X,Y,2.8,3.4)}
           if(i===4||i===10){line(brass,1,X,Y,X,Y+10);oval(i===4?red:brass,X,Y+13,6);oval(cream,X-2,Y+11,1.4)}
         }
       }
       fade(.55,()=>{oval(p.light,28,-191,2.6);oval(p.light,47,-193,2.3)});
       if(g.count>18)bird(2,-537,1.08,t);
       c.rotate(-sway);
       let dir=menu?-1:1,L=167+reach,Y=(menu?-115:-50)+sin(t*3)*4-wave*53;
       at(0,0,dir,()=>{
         line(mid,19,51,-154,109,-109,L,Y,L+23,Y-8);
         for(let i=0;i<12;i++){let u=90+(L-80)*i/12,v=lerp(-119,Y,i/12);
           poly(i%3?mid:light,u-10,v-6,u+13,v-15,u+8,v,u+14,v+18,u,v+9)}
         if(!g.emptyHand)parcel(L,Y-22,1.14,0,g.offerAngle??-.07);
         if(!menu&&g.ending===1&&['CAUGHT','GAME_OVER'].includes(g.state))line(mid,8,L+18,Y,L+29,Y-24,L+29,Y-39)
       },0,1);
       if(menu&&cycle>10&&cycle<14)oval(p.snow,-132,Math.min(-140,-231+(cycle-10)**2*42),8);
       if(!menu)for(let i=0;i<18;i++)oval(p.half,120*r()+40,-105*r()+g.root*90,1+r()*3)
     })
   }
   return {parcel,bird,emil,spruce,mug,satchel}
 }
})(window.PersonalDelivery);
