'use strict';
window.PersonalDelivery = (() => {
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t;
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
 function mix(a,b,t){
   if(t<=0)return a;if(t>=1)return b;
   return '#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('')
 }
 const names='sky middle horizon haze far near sea snow half shade pine light sun deep'.split(' ');
 const phases=[
 '91ADBB CFD8D6 EDDFCE CFD8D6 829EAD 607D8B 587584 E8E8DF CAD9DB 9EB8C6 344B43 EBC88C F0E5CF 394552',
 '59677D AC8490 E7A17F A18E9D 77788C 535D72 52687B F1D4BA D2B1AB A18E9D 35433D F1BA79 F2C394 4B4B61',
 '101E32 203A50 294958 49677F 203A50 172E43 152D40 A9C4D0 7597AB 49677F 172F30 F4C486 F8D59F 101E32'
 ].map(s=>Object.fromEntries(s.split(' ').map((v,i)=>[names[i],'#'+v])));
 function palette(phase,t){
   const p={}; for(const k of names)p[k]=mix(phases[(phase+2)%3][k],phases[phase][k],smooth(t));
   p.night=lerp(+(phase===0),+(phase===2),smooth(t));return p
 }
 const storage={read(k,d=0){try{return Number(localStorage.getItem('vinter.'+k))||d}catch{return d}},
 save(k,v){try{localStorage.setItem('vinter.'+k,v)}catch{}}};
 const colors=Object.freeze({
   coat:'#D49A43',
   highlight:'#EDBA68',
   coatShade:'#96642E',
   scarf:'#963E42',
   pants:'#283744',
   leather:'#704838',
   boots:'#312D2D',
   spruce:'#1C3530',
   needles:'#50604A',
   dark:'#102521',
   bark:'#4B392F',
   redWood:'#884F48',
   ochre:'#AD8054',
   blueWood:'#617986',
   whiteWood:'#D2CFC0',
   slate:'#394552',
   kraft:'#E8C38A',
   ribbon:'#B84436',
   tag:'#F0E5CF',
   paper:'#EDE5D2',
   ink:'#223336',
   enamel:'#29443F',
   stamp:'#A9483D',
   brass:'#AE8B56',
   green:'#344B43',
   light:'#EBC88C',
   snow:'#CAD9DB',
   aurora:'#75BDA6',
   aura:'#779DA9'
 });
 return {colors,clamp,lerp,smooth,random,mix,palette,storage,dt:1/120}
})();
