import {bcMetrics} from './settings.mjs';
export function sum(rows) {
 const v=Array(8).fill(0);
 for (const row of rows) row.forEach((n,i)=>v[i]+=n);
 return v;
}
export function groups(data,sector,region,kind) {
 const bins=Array.from({length:12},()=>Array(8).fill(0));
 for(const [r,s,c,k,ms] of data){
  if((region==='*'||r===region)&&(sector==='*'||s===sector)&&(kind==='*'||String(c)===kind)){
   ms.forEach((n,i)=>bins[i][k]+=n)
  }
 }
 return bins;
}
export function metric(v,key){
 const orders=v.slice(1,6).reduce((a,b)=>a+b,0),rows=v.reduce((a,b)=>a+b,0);
 if(!rows)return null;
 return {rows,orders,share:orders?100*v[1]/orders:null,stop:v[1],immediate:v[3],timed:v[2],requests:v[6]}[key];
}
export function annual(years,q) {
 return Object.entries(years).map(([year,{data}])=>{
  const pair=['a','b'].map(k=>{
   const bins=groups(data,q[k],q['r'+k],q.case), v=q.month==='*'?sum(bins):bins[+q.month];
   return {bins,v,value:metric(v,q.measure)};
  });
  return {year,pair};
 });
}
export function bcValue(row,key) {
 return key==='average' ? (row[0]?row[1]/row[0]:null) : row[Object.keys(bcMetrics).indexOf(key)];
}
export function bcSeries(reports,key,edition) {
 const series={};
 for(const [id,r] of Object.entries(reports).sort(([a],[b])=>Number(a)-Number(b))){
  if(edition!=='*'&&id!==edition)continue;
  for(const [year,row] of Object.entries(r.years)) series[year]={year,row,edition:id,value:bcValue(row,key)};
 }
 return Object.values(series);
}
export function quote(table){
 return table.map(cells=>cells.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
