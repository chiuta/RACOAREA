'use strict';
let turn=0;
async function points(id,la,lo){const base=`https://chiuta.ro/vatra-date/${id}/`,ix=await getJSON(base+'index.json');
 const files=Object.entries(ix.files||{}).filter(([,x])=>x.b&&la>=x.b[0]-.03&&la<=x.b[2]+.03&&lo>=x.b[1]-.04&&lo<=x.b[3]+.04);
 const got=await Promise.all(files.map(([k])=>getJSON(base+k+'.json')));
 return got.flatMap(j=>j.p).map(r=>({la:r[0],lo:r[1],name:String(r[3]||''),d:km(la,lo,r[0],r[1])})).filter(x=>x.d<=3).sort((a,b)=>a.d-b.d).slice(0,6)}
const APP={name:'RĂCOAREA',mount(main){
 const status=el('p',{role:'status',textContent:c(7)}),advice=el('p',{className:'alert',hidden:true}),list=el('div');
 redraw=async(la,lo)=>{const my=++turn;status.textContent='…';advice.hidden=true;list.replaceChildren();layer?.clearLayers();
  const [w,water,parks]=await Promise.allSettled([getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(3)}&longitude=${lo.toFixed(3)}&current=temperature_2m,apparent_temperature&daily=apparent_temperature_max&forecast_days=1&timezone=auto`),points('cismeaua',la,lo),points('plamanul',la,lo)]);if(my!==turn)return;
  const temp=w.value?.current?.temperature_2m,feels=w.value?.current?.apparent_temperature,max=w.value?.daily?.apparent_temperature_max?.[0];
  status.textContent=temp==null?'Open-Meteo ✖':t(1,{t:num(temp),a:num(feels),m:num(max)});
  if(max>=30||feels>=30){advice.textContent=t(6);advice.hidden=false}else if(temp!=null&&temp<=3){advice.textContent=t(5);advice.hidden=false}
  const all=[];for(const [r,icon,title,color] of [[water,'🚰',t(2),'#0277bd'],[parks,'🌳',t(3),'#2b9348']]){const items=r.value||[];
   list.append(el('h2',{textContent:`${icon} ${title}`}),...(items.length?items.map(x=>el('article',{},el('b',{textContent:`${x.name||title} · ${dist(x.d)}`}),el('div',{className:'row'},link('🧭',`https://www.openstreetmap.org/directions?to=${x.la}%2C${x.lo}`)))):[el('p',{textContent:r.status==='fulfilled'?t(4):'✖ '+title})]));
   for(const x of items){all.push([x.la,x.lo]);dot(x.la,x.lo,color,`${icon} ${x.name||title}`)}}
  if(all.length)fit([[la,lo],...all]);};
 main.append(places(status,(a,b)=>redraw(a,b)),el('p',{className:'small',textContent:c(4)}),status,advice,list,el('p',{className:'small',textContent:t(7)}),
  el('p',{className:'small',textContent:`${c(3)}: Open-Meteo (CC BY 4.0) · © OpenStreetMap contributors (ODbL), VATRA.`}));
}};
start();
