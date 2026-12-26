(P=>{
 const MAIN='PLANE_MAIN',BACK='PLANE_BACK',FRONT='PLANE_FRONT';
 const planes={[MAIN]:{y:0,size:1},[BACK]:{y:-145,size:.86},[FRONT]:{y:104,size:1.13}};
 const districts=['Крыша почтового отделения','Жилые крыши','Таможенный проход','Старый порт','Верхний город','Последний адрес'];
 const district=x=>[1000,2400,8750,10900,13100].filter(a=>x>=a).length;
 const flags=[735,2220,4110,8920,11040,13000,21100];
 const chases=[{start:4300,end:8750,title:'Нарушение графика'},{start:13200,end:20800,title:'Последний адрес'}];
 const events=[
   [1300,'sign','ПРОЧИТАТЬ','ONCE_PER_CHECKPOINT'],
   [1960,'ice','ПРОЧИТАТЬ','ONCE_PER_CHECKPOINT'],
   [2590,'bridge','НА МОСТИК','REPEATABLE',FRONT,3900],
   [2900,'office','ПОКАЗАТЬ УДОСТОВЕРЕНИЕ','REPEATABLE',BACK,3900],
   [9600,'scope','ПОСМОТРЕТЬ','SECRET'],
   [10440,'booth','УКРЫТЬСЯ','ONCE_PER_ROUTE'],
   [11450,'door','ОТКРЫТЬ ДВЕРЬ','REPEATABLE',BACK,12600],
   [12030,'crt','СЫГРАТЬ','SECRET'],
   [21400,'exit','ВОЙТИ','ONCE_PER_ROUTE']
 ].map(([x,id,label,type,to,end])=>({x,id,label,type,to,end,plane:id==='crt'?BACK:MAIN}));
 for(const [i,a] of chases.entries())events.push({...a,x:a.start,id:i,type:'CHASE_TRIGGER',plane:MAIN});
 events.push({x:800,id:'peek',type:'DECORATIVE'});
 const gifts=[];
 function add(plane,xs){for(const x of xs)gifts.push({x,plane,y:45,kind:gifts.length%5})}
 add(MAIN,[230,455,925,1150,1490,1660,2090,2350,2740,3230,3710,4020,4940,6030,7120,8350,9220,9840,10100,10700,11240,11800,12400,12840,14100,15700,17500,19300,20500,21260]);
 add(FRONT,[2850,3130,3480,3750]);add(BACK,[3120,3350,3580,3800,11730,12330]);
 const traps=[
   [1590,'safe'],[5380,'chimney'],[6600,'wire'],[7820,'chimney'],[10070,'alley'],
   [12100,'ice'],[14500,'chimney'],[16100,'wire'],[17300,'chimney'],[18400,'ice'],[19900,'chimney']
 ].map(([x,type],i)=>{
   let gap=['safe','alley'].includes(type),low=['ice','wire'].includes(type);
   return {x,type,i,gap,low,w:gap?88:low?120:54,h:low?51:58,plane:MAIN,state:'IDLE'}
 });
 function read(key='route'){
   try{return JSON.parse(localStorage.getItem('vinter.'+key))||{}}catch{return {}}
 }
 P.map={MAIN,FRONT,BACK,planes,district,districts,events,chases,flags,gifts,traps,read}
})(window.PersonalDelivery);
