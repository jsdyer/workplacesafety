import {annual,metric,bcSeries,bcValue,quote} from './model.mjs';
import {sectors,regions,cases,metrics,bcMetrics,months,labels,starts} from './settings.mjs';
const $=id=>document.getElementById(id);
function el(tag,text,cls=''){
 const node=document.createElement(tag);node.className=cls;
 if(text!==undefined)node.textContent=text;
 return node;
}
function options(id,items) {
 const list=Array.isArray(items)?items:Object.entries(items);
 $(id).replaceChildren(...list.map(([v,title])=>new Option(title,v)));
}
function table(where,title,heads,rows){
 const wrap=el('div',undefined,'table');
 const t=el('table'); t.append(el('caption',title));
 const h=t.createTHead().insertRow();
 for(const title of heads){const cell=el('th',title);cell.scope='col';h.append(cell)}
 const body=t.createTBody();
 for(const row of rows){
  const tr=body.insertRow();
  row.forEach((v,i)=>{const n=el(i?'td':'th',v);if(!i)n.scope='row';tr.append(n)});
 }
 wrap.append(t);where.append(wrap);
}
const nf=(v,d=0)=>v.toLocaleString('en-CA',{minimumFractionDigits:d,maximumFractionDigits:d});
function display(v,key){
 if(v==null)return '—';
 if(key==='share')return nf(v,2)+'%';
 return (key==='average'||key==='amount'?'$':'')+nf(v);
}
function delta(value,base,key){
 if(value==null||base==null)return 'Comparison unavailable';
 const d=value-base;
 if(!d)return 'No change';
 const amount=key==='share'?nf(Math.abs(d),2)+' percentage points':display(Math.abs(d),key);
 return amount+(d>0?' higher':' lower');
}
function graph(container,rows,active,onSelect){
 const max=Math.max(1,...rows.flatMap(r=>r.values));
 container.replaceChildren();
 for(const {label,values,formatted,id} of rows){
  const line=el('button',undefined,'bar');
  line.setAttribute('aria-pressed',String(active===id));
  line.append(el('b',label));
  const group=el('span',undefined,'rails');
  values.forEach((v,i)=>{
   const rail=el('span',undefined,'rail');
   const ink=el('span',undefined,'ink');
   ink.style.width=100*(v??0)/max+'%';
   const text=el('span',formatted[i]);
   if(values.length>1)text.prepend(el('span',i?'B ':'A ','sr'));
   rail.append(ink,text);group.append(rail);
  });
  line.append(group);line.onclick=()=>onSelect(id);
  container.append(line);
 }
}
async function init(){
 const [ontario,reports]=await Promise.all(['ontario','bc'].map(async name=>{
  const response=await fetch('./'+name+'.json');if(!response.ok)throw Error(name);
  return response.json();
 }));
 for(const id of ['a','b'])options(id,[['*',sectors['*']],...Object.entries(sectors).filter(([k])=>k!=='*')]);
 for(const id of ['ra','rb'])options(id,regions);
 options('measure',metrics);options('stat',bcMetrics);
 options('case',[['*','All case types'],...Object.entries(cases).filter(([k])=>k!=='*'&&Object.values(ontario.years).some(v=>v.data.some(r=>r[2]===Number(k))))]);
 options('month',[['*','Whole year'],...months.map((m,i)=>[i,m])]);
 options('edition',[['*','Combined history'],...Object.entries(reports).map(([k,v])=>[k,'Statistics '+k+' · '+v.asOf])]);
 const defaults={on:{...starts[0][1],month:'*'},bc:{stat:'penalties',edition:'*'}};
 let view='on',q,base,year,out;
 function read(){
  const params=new URLSearchParams(location.hash.slice(1));
  view=params.get('view')==='bc'?'bc':'on';
  for(const [id,v] of Object.entries(defaults[view])){
   const opt=params.get(id);
   $(id).value=Array.from($(id).options).some(item=>item.value===opt)?opt:v;
  }
  base=params.get('base');year=params.get('year');
  draw();
 }
 for(const [label,preset] of starts){
  const b=el('button',label);
  b.onclick=()=>{for(const [k,v] of Object.entries({...preset,month:'*'}))$(k).value=v;draw()};
  $('starts').append(b);
 }
 for(const id of [...Object.keys(defaults.on),...Object.keys(defaults.bc)])$(id).onchange=draw;
 $('year').onchange=()=>{year=$('year').value;draw()};
 $('base').onchange=()=>{base=$('base').value;draw()};
 $('csv').onclick=()=>{
  const a=el('a');
  a.href=URL.createObjectURL(new Blob([quote(out)],{type:'text/csv;charset=utf-8'}));
  a.download='workplace-safety-'+view+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 };
 function draw(){
  const bc=view==='bc';
  $('bc').hidden=!bc;$('ontario').hidden=bc;
  for(const id of ['on','bc']){
   const tab=$(id+'Tab');
   if(id===view)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
  }
  q=Object.fromEntries(Object.keys(defaults[view]).map(id=>[id,$(id).value]));
  const key=bc?q.stat:q.measure, unit=bc?bcMetrics[key]:metrics[key];
  const series=bc?bcSeries(reports,key,q.edition):annual(ontario.years,q);
  const keys=series.map(r=>r.year);
  if(!keys.includes(year))year=keys.at(-1);
  if(!keys.includes(base))base=keys[0];
  for(const id of ['base','year'])options(id,keys.map(y=>[y,y]));
  $('year').value=year;$('base').value=base;
  const current=series.find(r=>r.year===year),previous=series.find(r=>r.year===base);
  function values(d){return bc?[d.value]:d.pair.map(p=>p.value)}
  const url='#'+new URLSearchParams({view,...q,year,base});
  history.replaceState(null,'',url);$('permalink').href=url;
  const scope=bc?'British Columbia':cases[q.case]+' · '+(q.month==='*'?'Whole year':months[+q.month]);
  $('subject').textContent=unit+' · '+keys[0]+'–'+keys.at(-1);
  const names=bc?['BC · '+unit]:['a','b'].map(k=>k.toUpperCase()+' · '+sectors[q[k]]+' · '+regions[q['r'+k]]);
  $('key').replaceChildren();
  names.forEach((v,i)=>{
   const card=el('article'),val=values(current)[i],prior=values(previous)[i];
   card.append(el('h3',v),el('strong',display(val,key)+' in '+year),el('span',delta(val,prior,key)+' vs '+base+' ('+display(prior,key)+')'));
   if(!bc&&key==='share')card.append(el('small',nf(current.pair[i].v[1])+' stop orders / '+nf(metric(current.pair[i].v,'orders')??0)+' selected orders'));
   $('key').append(card);
  });
  $('story').textContent=scope+' · Choose any year to inspect its records below. Bars share a zero baseline.';
  const chartRows=series.map(d=>({label:d.year,id:d.year,values:values(d),formatted:values(d).map(v=>display(v,key))}));
  graph($('chart'),chartRows,year,id=>{year=id;draw();$('chart').querySelector('[aria-pressed="true"]').focus({preventScroll:true})});
  const box=$('breakdown');box.replaceChildren();
  const source=$('source');
  if(bc){
   const ref=reports[current.edition];
   source.href=ref.url;source.textContent='Statistics '+current.edition+' · pp. '+ref.page+' ↗';
   out=[['Year','Region','Indicator','Value','WorkSafeBC edition','Source'],...series.map(r=>[r.year,scope,unit,r.value,r.edition,reports[r.edition].url])];
   table(box,'BC enforcement measures',['Measure',year,base],Object.entries(bcMetrics).map(([k,title])=>[title,...[current,previous].map(d=>display(bcValue(d.row,k),k))]));
   const rev=[];
   const editions=Object.keys(reports);
   for(const y of Object.keys(reports[editions[0]].years)){
    if(editions.every(k=>reports[k].years[y]))rev.push([y,...editions.map(k=>display(bcValue(reports[k].years[y],key),key))]);
   }
   box.append(el('h3','How much did the historical record change?'),el('p','Reports can revise earlier years. Each column below uses its own reporting date. The reports alone cannot tell us what led to a particular change.'));
   table(box,unit+' · same year, different editions',['Year',...editions.map(k=>reports[k].asOf)],rev);
  }else{
   source.href=ontario.years[year].url;source.textContent='Ontario '+year+' workbook ↗';
   out=[['Year','Case and month','Measure',...names,'Ontario source'],...series.map(r=>[r.year,scope,unit,...values(r),ontario.years[r.year].url])];
   box.append(el('h3',year+' · Month by month'),el('p','See the full year for these two selections. Choose a month to compare it across years, or choose it again to restore all months.'));
   const m=el('div');box.append(m);
   graph(m,months.map((label,i)=>{
    const vals=current.pair.map(v=>metric(v.bins[i],key));
    return {id:String(i),label,values:vals,formatted:vals.map(v=>display(v,key))};
   }),q.month,id=>{$('month').value=q.month===id?'*':id;draw();$('breakdown').querySelectorAll('.bar')[+id].focus({preventScroll:true})});
   table(box,year+' · '+scope+' · file rows',['Type','A','B'],[1,2,3,4,5,6,7,0].map(k=>[labels[k],...current.pair.map(p=>metric(p.v,'rows')===null?'—':nf(p.v[k]))]));
  }
 }
 window.addEventListener('hashchange',read);read();
 $('workspace').hidden=false;$('loading').hidden=true;
}
init().catch(()=>{$('loading').textContent='The saved tables could not open. Reload to try again.'});
