(P=>{
 const {mix,random,lerp,clamp}=P;
 function mountain(d,p,near){
   const {poly,line,box,fir,c,fade}=d,r=random(near?733:242);
   const rock=near?p.near:p.far,air=near?p.far:p.haze;
   const peaks=near?[[0,460],[155,503],[340,548],[590,557],[835,499],[997,451],[1102,467],[1348,289],[1414,328],[1530,243],[1680,329],[1820,405],[2000,460]]:
   [[0,379],[98,423],[236,454],[351,468],[465,442],[561,459],[674,371],[712,383],[850,270],[891,302],[930,286],[980,330],[1131,210],[1175,246],[1198,232],[1267,317],[1379,372],[1541,309],[1704,235],[1834,340],[2000,379]];
   function split(x,y,u,v,n,out){
     if(n===0){out.push(x,y);return}
     let a=lerp(x,u,.5),b=(y+v)/2+(r()-.52)*Math.min(55,(u-x)*.46+4);
     split(x,y,a,b,n-1,out);split(a,b,u,v,n-1,out)
   }
   for(let j=1;j<peaks.length;j++){
     let [x,y]=peaks[j-1],[u,v]=peaks[j],a=[];
     split(x,y,u,v,6,a);a.push(u,v);
     let bright=y>v,col=mix(rock,air,bright?.34:.04);
     poly(rock,...a,u+1,600,x-1,600);
     // Broken rock strata run diagonally into the valley.
     let ridge=(x+u)/2;
     poly(col,...a,u,v+16,ridge+(bright?-38:38),Math.max(y,v)+98,x,y+12);
     c.save();c.clip();
     for(let i=0;i<a.length-2;i+=2){
       let X=a[i],Y=a[i+1],w=6+r()*27,h=12+r()*(near?137:203),s=bright?-1:1;
       let snow=r()<(near?.21:.59)&&Y<420;
       let fill=snow?mix(p.snow,rock,bright?.18:.55):mix(col,bright?p.snow:p.deep,r()*.19);
       poly(fill,X-2,Y-9,X+w,Y-6,X+w*.45+s*h*.17,Y+h*.25,X+w*.52+s*h*.2,Y+h*.22,
        X+s*h*.52,Y+h,X+s*h*.26,Y+h*.36,X+s*h*.21,Y+h*.47);
     }
     c.restore()
   }
   if(near)for(let j=0;j<3;j++){
     let col=mix(rock,p.deep,.08*j);
     for(let i=0;i<2000;i+=2){
       let y=526+j*23-56*Math.cos(i*.00314)+17*Math.sin(i*.014+j)+6*Math.sin(i*.037+j);
       box(col,i,y,3,620-y);fir(i,y+3,r()*18+3,col,p.night*.34)
     }
   }
   if(near)for(let j=0;j<128;j++){
     let X=1030+r()*907,Y=532-(X-1030)*.16+Math.sin(X*.014)*17+r()*61,w=4+r()*12;
     box(rock,X,Y,w,w*.71);poly(p.half,X-1,Y,X+w*.36,Y-w*.4,X+w*.79,Y-w*.39,X+w+2,Y);
     if(j%3)box(p.light,X+2,Y+2,2,3)
   }
   let mist=c.createLinearGradient(0,near?380:310,0,580);mist.addColorStop(0,air+'00');mist.addColorStop(1,p.haze+(near?'84':'da'));box(mist,0,300,2000,314);
 }
 P.environment=d=>{
   let {c,poly,box,line,oval,fade,at,fir,glow,label}=d;
   const cache=[],town=[];
   const auroraStrip=(()=>{
     let s=P.surface(2,330),x=s.getContext('2d'),g=x.createLinearGradient(0,0,0,330);
     g.addColorStop(0,'#779DA900');g.addColorStop(.55,'#779DA944');g.addColorStop(.86,P.colors.aurora);g.addColorStop(1,'#75BDA600');
     x.fillStyle=g;x.fillRect(0,0,2,330);return s
   })();
   function house(x,y,w,h,p,i,detail){
     const r=random(i*832+1),f=mix([P.colors.redWood,P.colors.ochre,P.colors.blueWood,P.colors.whiteWood][Math.floor(r()*4)],p.deep,.21+p.night*.42),
     side=mix(f,p.deep,.55),a=w*.54,b=w*.37;
     at(x,y,1,()=>{
       box(side,0,0,w,h);poly(f,0,h,0,0,a/2,-b,a,0,a,h);
       box(p.deep,w*.72,-b*.94,w*.092,b);
       poly(p.shade,a/2,-b,w-a/2,-b,w+3,1,a+1,1);
       line(p.snow,Math.max(1,w*.05),-2,1,a/2,-b,w-a/2,-b,w+2,0);
       line(p.deep,w*.026,a,2,w,2);
       for(let k=0;k<4;k++)for(let j=0;j<(detail?3:1);j++){
         let X=w*(.08+k*.24),Y=w*(.11+j*.36),lit=r()<.42+p.night*.36;
         box(lit?p.light:p.deep,X,Y,w*.116,w*.177);
         if(detail){
           line(side,1,X+w*.058,Y,X+w*.058,Y+w*.18);
           box(p.half,X-2,Y+w*.178,w*.116+4,2);
           if(lit&&k===1&&i%4===0){oval(side,X+5,Y+8,3);box(side,X+2,Y+11,7,9)}
         }
       }
       if(detail&&i%3===0){
         line(p.deep,2,w*.3,-b*.7,w*.3,-b-36,w*.47,-b-29);
         line(p.deep,2,w*.6,40,w,40,w,55,w*.6,55, w*.6,40);
         for(let j=.65;j<1;j+=.07)box(p.deep,w*j,40,1,16)
       }
     })
   }
   return function(g,p,W,H,menu,t,distantTree){
     let x=g.x,smoothBlend=P.smooth(g.blend);
     const layer=(rate,span,fn,offset=0)=>{
       let scroll=x*rate+offset;
       for(let i=Math.floor((scroll-60)/span);i<=(W+scroll)/span;i++)fn(i*span-scroll,i)
     };
     let sky=c.createLinearGradient(0,Math.min(0,900-H),0,478);
     sky.addColorStop(0,p.sky);sky.addColorStop(.57,p.middle);sky.addColorStop(1,p.horizon);
     box(sky,-10,-H,W+20,H*3);
     let r=random(613);
     fade(g.trip?.chase?.id===1?1:p.night,()=>{
       let sr=random(907);
       for(let i=0;i<165;i++)oval(p.snow,sr()*W,sr()*740-380,sr()*1.45);
       for(let i=0;i<W;i+=14){
         let y=185+Math.sin(i*.005+t*.21)*79+Math.cos(i*.009+t*.15)*56;
         fade(.2+.11*Math.sin(i*.027)+.04*Math.sin(i*.11+t*.4),()=>c.drawImage(auroraStrip,i,y-290,15,330))
       }
     });
     let sx=W*.62,sy=252+(g.phase===1?g.blend:g.phase===2?1-g.blend:0)*107;
     glow(sx,sy,300,p.sun,.42);oval(p.sun,sx,sy,52);
     layer(.021,1800,X=>{
       let R=random(88);
       for(let i=0;i<29;i++){
         let u=X+R()*1800,y=R()*550-156,w=R()*450+64;
         fade(.08+R()*.24,()=>poly(p.snow,u,y,u+w*.23,y-3,u+w*.3,y-8,u+w*.68,y-6,u+w*.86,y-2,u+w,y,u+w*.46,y+3))
       }
     },t*3);
     for(let n=0;n<2;n++){
       const ridge=phase=>{
         let key=phase*2+n;
         if(!cache[key]){
           let a=P.surface(2000,615);mountain(P.art(a.getContext('2d')),P.palette(phase,1),n);cache[key]=a
         }
         return cache[key]
       };
       layer(n?.09:.042,2000,X=>{
         if(X+2000<=0)return;
         if(g.blend<1)c.drawImage(ridge((g.phase+2)%3),Math.floor(X),0);
         fade(smoothBlend,()=>c.drawImage(ridge(g.phase),Math.floor(X),0))
       },menu&&W<1300?260:0);
       fade(.21,()=>{for(let j=0;j<6;j++)oval(p.haze,(j*371+t*7)%2400-320,407+j*24,330,3+j)})
     }
     let sea=c.createLinearGradient(0,543,0,791);sea.addColorStop(0,mix(p.sea,p.haze,.62));sea.addColorStop(1,p.sea);
     box(sea,0,549,W,H+500);
     for(let i=0;i<185;i++){
       let y=r()*203+550;
       fade(r()*.4,()=>box(p.half,(r()*W+W-(x*.15+t*6)%W)%W,y,r()*64,1.3))
     }
     function harbour(phase){
       if(town[phase])return town[phase];
       let image=P.surface(1870,215),ctx=image.getContext('2d');
       ctx.translate(20,-384);
       ({c,poly,box,line,oval,fade,at,fir,glow,label}=P.art(ctx));
       drawHarbour(0,P.palette(phase,1));
       ({c,poly,box,line,oval,fade,at,fir,glow,label}=d);
       return town[phase]=image
     }
     function drawHarbour(X,p){
       let R=random(183);
       for(let m=0;m<2;m++){
         let left=m?X+1090:X-12,right=m?X+1828:X+716;
         poly(p.near,left,560,right,557,right,578,left,578);
         box(p.deep,left,578,right-left,5);
         for(let k=left;k<right;k+=31)box(p.deep,k,580,4,9);
       }
       for(let j=0;j<47;j++){
         let U=1130+j*14,Y=542-(U-1120)*.08+R()*32;
         house(X+U,Y,12+R()*18,566-Y,p,j+7,false);
         if(j%5===0)fir(X+U,Y,19+R()*34,p.pine)
       }
       for(let j=0;j<100;j++){
         let u=j*18,w=14+R()*32,y=552-47*Math.pow(Math.cos(u/1820*Math.PI),4)+R()*21;
         if(u>688&&u<1100)continue;
         if(j%3===0)fir(X+u,y,24+R()*40,p.near);
         house(X+u,y,w,579-y,p,Math.imul(j,87161),false);
         if(j%5===0)for(let k=0;k<5;k++){
           let v=k;
           fade((5-v)*.07,()=>oval(p.half,X+u+w*.78-v*v,y-w*.35-7*v,2+v*1.3,5+v))
         }
         if(j%9===0){
           box(p.deep,X+u,555,2,32);oval(p.light,X+u,555,3);
           
         }
       }
       box(p.near,X+382,524,244,6);
       for(let j=0;j<9;j++)box(p.near,X+388+j*28,529,4,36);
       
       let u=X+585;
       box(p.half,u,474,23,89);poly(p.deep,u-4,479,u+12,407,u+26,479);oval(p.light,u+12,491,7);
       line(p.deep,1.6,u+12,485,u+12,491,u+17,493);
       }
     layer(.25,1820,(X,i)=>{
       if(X<-1870)return;
       if(g.blend<1)c.drawImage(harbour((g.phase+2)%3),X-20,384);
       fade(smoothBlend,()=>c.drawImage(harbour(g.phase),X-20,384));
       for(let u=0;u<1820;u+=162){
         if(u>688&&u<1100||X+u<0||X+u>W)continue;
         for(let k=0;k<14;k++)fade(.33+.27*Math.sin(k*11+t),()=>box(p.light,X+u+Math.sin(t*3+k)*4-4,586+k*3,5+Math.sin(k*7)*4,2))
       }
       let tx=X+385+(t*15)%244;
       for(let j=0;j<4;j++)if(tx-j*30>X+385)box(p.deep,tx-j*30,515,28,9);
       if(i%3===0){
         line(p.deep,3,X+1174,559,X+1190,452,X+1206,559);
         box(p.deep,X+1178,449,24,18);box(p.light,X+1181,452,11,7);
         line(p.deep,5,X+1190,558,X+1190,432,X+1265,415,X+1188,446);
         line(p.deep,1,X+1257,420,X+1257,465)
       }
     });
     layer(.146,1600,X=>at(X+720,603+Math.sin(t*2),.94,()=>{
       line(p.half,1,-145,3,24,2);poly(p.deep,-27,-8,32,-9,21,1,-22,1);box(P.colors.redWood,-24,-6,51,4);
       box(p.snow,-13,-20,20,12);box(p.deep,-16,-21,26,3);box(p.light,-6,-17,8,6);
       line(p.deep,1.7,10,-8,10,-43,11,-43);line(p.deep,1,-23,-9,10,-40,26,-10)
     }),-t*9);
     distantTree();
     for(let n=0;n<2;n++)layer(n?.76:.45,n?166:90,(X,i)=>{
       let j=i+(n?78:0),R=random(j*13459+67),u=X+(n?34:0),district=Math.floor((i+2)/(n?11:13))%5;
       let y=(n?695:615)+R()*83-94*Math.cos((i*(n?166:90))*.004);
       if(menu&&u<W*.59)y+=47;
       if(district===4){fir(u,y+95,230*R()+90,p.pine,.09);if(i%2)return}
       if(district===3)y-=68;
       let w=n?169:98;
       if(i%3===0)fade(.24,()=>{for(let k=0;k<11;k++){
         let a=(k+t*(1+R()))%11;
         oval(p.snow,u+w*.77-a*a*.65,y-w*.33-6*a,4+a,8+a*.35)
       }});
       if(y-w*.4>703&&district!==3)return;
       house(u,y,w,1320,p,district===0?4:j,true);
       if(n&&district===0&&i%3===1){
         box(p.deep,u+87,y-96,5,127);line(p.deep,3,u+36,y-87,u+97,y-87,u+87,y-61,u+49,y-87);
         box(P.colors.brass,u+36,y-87,2,14);box(p.light,u+29,y-73,15,21);glow(u+36,y-66,36,p.light)
       }
       if(n&&district===3){
         box(p.haze,u+29,y-148,33,116);poly(p.deep,u+21,y-148,u+46,y-247,u+69,y-148);
         oval(p.light,u+46,y-123,12);line(p.deep,2,u+46,y-131,u+46,y-123,u+51,y-121)
       }
       if(n&&district===2){
         box(P.colors.redWood,u+9,y+12,143,32);label(i%2?'POST':'VINTERHAVN',u+80,y+35,18,p.snow);
         if(i%2)for(let k=0;k<3;k++)fir(u+50+k*30,y+99,44,p.pine)
       }
       if(n&&district===1)line(p.deep,1,u,y-60,u+94,y-24,u+175,y-40)
     });
     // Delivery van crossing the harbour viaduct.
     layer(.49,3560,X=>at(X+1210,634,1,()=>{
       box(p.deep,-105,4,227,12);box(P.colors.redWood,-43,-32,57,32);
       poly(P.colors.stamp,14,0,14,-26,30,-26,41,-9,41,0);box(p.half,19,-22,10,12);
       label('POST',-15,-10,12,p.snow);oval(p.deep,-26,0,8);oval(p.deep,27,0,8)
     }),-t*23);
     for(let i=0;i<8;i++){
       let a=(W* .44+i*32+t*11)%(W+80)-40,b=310+Math.sin(i*14+t*.4)*31-(g.state==='INTRO'?g.age*82:0),k=Math.sin(5*t+i)*4;
       line(p.deep,1.6,a-7,b-k,a,b+2,a+8,b-k)
     }
   }
 }
})(window.PersonalDelivery);
