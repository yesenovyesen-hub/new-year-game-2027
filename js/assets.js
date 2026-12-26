(P=>{
 const images={};
 P.assets={load(key,url){let img=images[key]=new Image();img.src=url},
 draw(c,key,...args){let img=images[key];if(!img?.naturalWidth)return false;c.drawImage(img,...args);return true}};
 P.surface=(w,h)=>{let a=document.createElement('canvas');a.width=w;a.height=h;return a};
 P.grain=()=>{
   let a=P.surface(320,320),c=a.getContext('2d'),r=P.random(532),d=c.createImageData(320,320);
   for(let i=0;i<d.data.length;i+=4){
     let v=r()>.5?245:32;d.data.set([v,v,v,Math.floor(r()*17)],i)
   }
   c.putImageData(d,0,0);return a.toDataURL()
 };
 P.art=c=>{
   function path(arr){c.beginPath();c.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2)c.lineTo(arr[i],arr[i+1])}
   function poly(fill,...arr){path(arr);c.fillStyle=fill;c.fill()}
   function line(stroke,w,...arr){path(arr);c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
   function box(fill,...a){c.fillStyle=fill;c.fillRect(...a)}
   function oval(fill,x,y,w,h=w,angle=0){c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=fill;c.fill()}
   function at(x,y,s,fn,a=0,sy=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy);fn();c.restore()}
   function fade(a,fn){if(a<=0)return;let alpha=c.globalAlpha;c.globalAlpha=alpha*P.clamp(a);fn();c.globalAlpha=alpha}
   function label(s,x,y,size,fill,font='bold '+size+'px Arial'){c.fillStyle=fill;c.font=font;c.textAlign='center';c.fillText(s,x,y)}
   function glow(x,y,r,color,a=.4){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');fade(a,()=>box(g,x-r,y-r,r*2,r*2))}
   function fir(x,y,h,col,lean=0){
     at(x,y,h/100,()=>poly(col,-2,0,-2,-8,-22,-6,-14,-19,-19,-17,-10,-37,-15,-32,-7,-58,-10,-54,0,-100,6,-67,4,-70,13,-44,9,-46,17,-25,12,-27,24,-8,3,-11,2,0),lean)
   }
   return {c,poly,line,box,oval,at,fade,label,glow,fir}
 }
})(window.PersonalDelivery);
