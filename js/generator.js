(P=>{
 const {dt,random}=P;
 const templates=[
 // type, width, height (or clearance), approach and exit in seconds
 ['rest',0,0,1.4,1.4],['chimney',63,65,2,1.5],['wire',150,51,1.65,1.55],
 ['alley',122,0,1.6,1.65],['ice',116,53,1.7,1.4],['ridge',63,82,1.7,1.35],
 ['safe',116,0,1.6,1.5],['tenant',66,89,1.8,1.4],['sign',70,67,1.65,1.5],
 ['chimney',84,58,1.45,1.18],['wire',184,49,1.5,1.24],['alley',148,0,1.55,1.45],
 ['sign',144,51,1.55,1.28],['ridge',78,86,1.5,1.3],['rest',0,0,1.9,1.7],
 ['ice',165,52,1.55,1.35]];
 const opening=[0,1,2,0,3,9,4,0,5,2,6,0,7,8,10,0,11,12,13,14];
 function player(){return {y:0,v:0,floor:true,coyote:.11,buffer:0,slide:0,land:0}}
 function move(h,key,voidBelow,ceiling){
   h.land=Math.max(0,h.land-dt);
   h.slide=Math.max(0,h.slide-dt);
   if(h.floor && key.down)h.slide=Math.max(h.slide,.25);
   if(ceiling && h.slide>0)h.slide=Math.max(h.slide,.025);
   if(h.buffer>0 && h.coyote>0 && !ceiling&&!key.down){
     h.v=810;h.floor=false;h.coyote=h.buffer=h.slide=0
   }
   h.buffer-=dt; h.coyote-=dt;
   if(!key.up && h.v>590)h.v=590;
   if(key.down&&!h.floor)h.v=Math.min(-640,h.v);
   h.v-=2200*dt;h.y+=h.v*dt;
   if(!voidBelow && h.y<=0 && h.y>=-10 && h.v<=0){
     if(!h.floor)h.land=.13;
     h.floor=true;h.y=h.v=0;h.coyote=.11
   }else h.floor=false
 }
 const inside=(o,x)=>Math.abs(x-o.x)<o.w/2+(o.gap?-7:9);
 const hit=(h,o,x)=>inside(o,x)&&!o.gap&&(o.low?h.y+(h.slide?37:86)>o.h:h.y<o.h-6);
 function feasible(o,speed){
   if(!o.w)return true;
   const h=player();let jumped=false;
   for(let x=o.x-speed*.65;x<o.x+speed*.86;x+=speed*dt){
     if(!jumped&&x>=o.x-speed*.36){h.buffer=.14;jumped=true}
     move(h,{up:!o.low,down:o.low&&x>o.x-speed*.5},o.gap&&inside(o,x),o.low&&inside(o,x));
     if(hit(h,o,x)||h.y<0)return false
   }
   return h.floor
 }
 class Route{
   constructor(seed){this.rand=random(seed);this.end=0;this.index=0}
   next(speed,calmUntil=0){
     let i=this.index++,id=opening[i]??(i%4===3?0:1+Math.floor(this.rand()*15));
     if(this.deferred&&this.end+speed*1.4>calmUntil&&id!==0&&id!==14){id=this.deferred;this.deferred=null}
     let [type,w,h,a,b]=templates[id],start=this.end,x=start+a*speed;
     this.end=x+b*speed;
     let o={id,i,type,w,h,x,start,end:this.end,low:['wire','ice'].includes(type)||id===12,
       gap:['alley','safe'].includes(type),state:'IDLE',variant:Math.floor(this.rand()*4)};
     if(!feasible(o,speed)||!feasible(o,speed*.76))Object.assign(o,{type:'rest',w:0,gap:false,low:false});
     o.gifts=(o.w?[[-.78,42],[0,o.low?24:145],[.75,46]]:[[-.66,48],[.1,48],[.78,48]])
       .map(([t,y])=>({x:x+t*speed,y,kind:this.rand()<.08?4:Math.floor(this.rand()*4)}));
     return o
   }
 }
 Object.assign(P,{Route,move,inside,hit,player,feasible,templates})
})(window.PersonalDelivery);
