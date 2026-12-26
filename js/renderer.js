(P=>{
 const {lerp,clamp,smooth,random}=P;
 P.renderer=canvas=>{
   const c=canvas.getContext('2d',{alpha:false}),d=P.art(c),A=P.actors(d),world=P.world(d,A),environment=P.environment(d),routeArt=P.routeArt(d,A,world),
     {at,box,poly,line,oval,fade,fir}=d;
   let ratio=1,aspect=1,follow=0;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   function resize(){
     aspect=innerWidth/innerHeight;ratio=Math.min(devicePixelRatio||1,2,2200/innerWidth);
     canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio)
   }
   resize();addEventListener('resize',resize);
   document.getElementById('paper').style.backgroundImage='url('+P.grain()+')';
   return g=>{
     let t=g.time,state=g.state,menu=state==='MENU',intro=state==='INTRO',a=menu?0:intro?smooth((g.age-.31)/1.54):1,
       end=state==='GAME_OVER'?2:state==='CAUGHT'?g.age:0,finish=smooth(end*1.24),
       p=P.palette(g.phase,g.blend),vertical=aspect<1,
       r=g.trip,W=lerp(vertical?1010:Math.max(1330,aspect*850),r?(vertical?790:Math.max(1150,aspect*745)):vertical?1120:Math.max(1520,aspect*830),a),
       H=W/aspect,zoom=r?r.zoom:1+(reduced?0:clamp((g.speed-350)/270)*.08),sx=canvas.width/(W*zoom);
     W*=zoom;H*=zoom;
     follow+=((reduced?0:clamp(g.hero.y,0,150)*.17)-follow)*.13;
     let Y=lerp(H*(vertical?.735:.73),H*(vertical?.64:.735),a)+follow;
     c.setTransform(sx,0,0,sx,0,Y*sx-650*sx);
     if(!reduced&&g.inv>1.09)c.translate(Math.sin(g.inv*73)*7,Math.sin(g.inv*85)*4);
     const farX=lerp(-58+Math.sin(t*.48)*92,-161,g.threat);
     environment(g,p,W,H,a<.5,t,()=>{
       if(!r&&a>.6&&g.threat<.42&&!end&&farX>-167)fade((a-.6)*2.5*(1-g.threat/.42),()=>A.spruce(g,farX,655,.81,p,false))
     });
     if(a<1){
       let fog=c.createLinearGradient(0,0,W*.585,0);
       fog.addColorStop(0,p.haze+'ef');fog.addColorStop(.59,p.haze+'c5');fog.addColorStop(1,p.haze+'00');
       fade(1-a,()=>box(fog,0,-H,W,H+1300));
       fade(1-smooth((a-.08)*1.65),()=>A.spruce(g,W*.881+a*W*.3,735-a*240,vertical?.96:1.13,p,true,a))
     }
     let heroX=W*lerp(vertical?.55:.62,r?r.camera:.29,a)+finish*W*.385;
     let S=vertical?1.67:1.85,seat=W*(vertical?.55:.62),start=seat-W*.14;
     if(a<1){
       at(-a*W*.96,-a*230,1,()=>{
         world.roof(start,650,W+240,p,1,H,true);
         poly(p.half,start,650,start+99,589,W+400,584,W+400,651);
         poly(p.snow,start,650,start+99,589,W+400,584,W+400,612,start+233,632);
         line(p.snow,5,start+3,649,start+144,646,start+235,651,W+240,649);
         world.chimney(seat+166,621,87,116,p);
         A.bird(seat+159,490,1.55,t,t%18>3&&t%18<9);
         if(a<.33){
           let q=smooth((a-.22)/.11);
           A.satchel(seat+72-q*83,630-q*80,1.94,-.08-q*.27)
         }
         if(a>.04){
           let q=smooth((a-.04)/.18);
           A.mug(seat+lerp(-24,137,q),lerp(597,489,q)-Math.sin(q*Math.PI)*65,1.46,0)
         }
         if(a<.33){
           oval('#22333642',seat+16,649,55,8);
           at(seat,650-a*104,-S,()=>A.emil(g,0,0,1,true,a),0,S)
         }
       });
       if(menu||a<.5){
         fade(1-a*2,()=>{
           poly(tile,0,753,158,673,start-10,737,start+146,983,0,1050);
           poly(p.shade,0,733,162,664,start,729,start+14,753,147,705,0,766);
           line(p.snow,12,0,735,157,664,start+7,734);
           world.chimney(67,705,73,110,p,0,3);
           box(tile,0,817,start+1,H);line(ink,3,0,805,195,843,start+50,816);
           for(let i=0;i<6;i++)fir(i*31-48,982,144+48*Math.sin(i*6.8),ink,.21)
         })
       }
     }
     if(a>0){
       let ground=650+(1-a)*(H*.57),offset=heroX-g.x-(end&&g.ending===2?finish*168:0);
       let treeX=lerp(-205,heroX*.37,g.threat)+finish*(heroX*.63-221);
       if(r)routeArt.scene(g,p,offset,ground,W,H);
       else if(g.threat>.1||end)fade(g.threat*2.4,()=>A.spruce(g,treeX,ground+6,1.04,p,false,0,smooth((end-.88)/.65)*92));
       if(!r)at(offset,ground,1,()=>{
         let left=-offset-30,right=W-offset+30;
         for(let o of g.obs){
           if(o.end<left||o.start>right)continue;
           let u=o.i===0?-Math.ceil(W*.31):o.start;
           if(o.gap){
             world.roof(u,0,o.x-o.w/2-u,p,o.i,H);
             world.roof(o.x+o.w/2,0,o.end-o.x-o.w/2,p,o.i+1,H)
           }else world.roof(u,0,o.end-u+1,p,o.i,H);
           if(o.w&&Math.abs(o.x-g.x)<W)fade(1-finish,()=>world.trap(o,o.x,0,g,p));
           for(let gift of o.gifts){
             if(gift.t===0||end)continue;
             let k=gift.t===undefined?1:gift.t/.29;
             A.parcel(lerp(g.x-15,gift.x,k),-lerp(g.hero.y+43,gift.y,k)+Math.sin(t*3+gift.x)*3,k,gift.kind,Math.sin(t*2+gift.x)*.08)
           }
         }
         for(let pr of g.prints)if(pr.x>=left&&pr.x<=right)fade(.45,()=>oval(p.shade,pr.x,pr.y,8.5,2.4));
         for(let f of g.fx)fade(f.t*3,()=>box(f.ink?P.colors.kraft:p.snow,f.x,-f.y,4,4));
         if(g.threat>.1)fade(g.threat*.33,()=>poly(ink,-offset,0,g.x-8,2,g.x-267,34,g.x-84,49,-offset,57));
       });
       if(a>=.33){
         let u=(a-.33)/.67,h=g.hero,dy=end?(g.ending===2?96*(1-finish):0)-Math.sin(clamp(end)*Math.PI)*66:-h.y;
         let X=lerp(seat-.32*W*.96,heroX,u),Y=lerp(536,ground+dy,u)-Math.sin(u*Math.PI)*133;
         if(r)routeArt.hero(g,X,Y,ground,lerp(S,1.12,u),p);
         else if(!g.rescue&&g.groundY(g.x)!==null)fade(.2,()=>oval(ink,X,ground+2,35-h.y*.08,5));
         if(g.rescue)line(P.colors.leather,4,X+63,ground+24,X, Y-52);
         if(!r)A.emil(g,X,Y,lerp(S,1.12,u),false);
         if(g.rescue)A.bird(X-14,Y-98,1,t);
         if(end){
           let q=smooth((end-1.06)*2.5);
           line(P.colors.spruce,13,treeX+98,ground-167,heroX-80,ground-120,heroX-11-q*51, Y-78+(1-q)*Math.sin(end*16)*5);
           
         }
       }
       let pole=1900-(g.x*1.22)%2630;
       if(!r&&(pole<200||pole>W*.79))line(ink,11,pole,829,pole+48,1046);
     }
     let snow=random(8591),weather=1+Math.floor(g.count/30)%3;
     for(let i=0;i<153+weather*27;i++){
       let z=snow(),x=(snow()*W*2+W*2-((t*(8+z*13)*weather+g.x*(.16+z))%(W*2)))%(W*2),
       y=(snow()*H+t*(19+z*26))%H+650-Y;
       fade(.32+z*.46,()=>oval(p.snow,x,y,.62+z*z*2.1))
     }
     if(r)routeArt.overlay(g,p,W,H,Y)
   }
 };
 const ink=P.colors.ink,tile=P.colors.slate
})(window.PersonalDelivery);
