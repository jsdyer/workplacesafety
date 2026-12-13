import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sum,metric,groups,annual,bcSeries,quote} from '../web/model.mjs';
const bc=JSON.parse(readFileSync(new URL('../web/bc.json',import.meta.url)));
const {years}=JSON.parse(readFileSync(new URL('../web/ontario.json',import.meta.url)));
test('BC keeps historical reports and uses revised numbers in overlapping years',()=>{
 const s=bcSeries(bc,'penalties','*');
 assert.equal(s.length,8);
 assert.equal(s.find(r=>r.year==='2021').value,354);
 assert.equal(bcSeries(bc,'penalties','2021').at(-1).value,359);
 assert.equal(bcSeries(bc,'average','2024').at(-1).value,7619582/361);
});
test('independent future report and quote escaping',()=>{
 const reports={...bc,2026:{years:{2025:[5,50]}}};
 assert.equal(bcSeries(reports,'average','*').at(-1).value,10);
 assert.ok(quote([['a"b',null]]).includes('a""b'));
});
test('every Ontario annual total reconciles with the derived cells',()=>{
 for(const v of Object.values(years)){
  assert.equal(metric(sum(groups(v.data,'*','*','*')),'rows'),v.rows);
  assert.ok(v.data.every(r=>r.length===5&&r[4].length===12));
 }
 assert.equal(years[2012].rows,172837);
 assert.equal(years[2025].rows,135791);
});
test('orders exclude requirements and untyped rows and missing periods stay blank',()=>{
 const v=[8,2,3,5,0,0,6,4];
 assert.equal(metric(v,'orders'),10);
 assert.equal(metric(v,'share'),20);
 assert.equal(metric(v,'rows'),28);
 assert.equal(metric([2,0,0,0,0,0,0,0],'share'),null);
 assert.equal(metric(sum([]),'rows'),null);
});
test('filter an arbitrary combination outside the examples',()=>{
 const s=annual(years,{a:'72',b:'11',ra:'M',rb:'N',case:'1',month:'*',measure:'orders'});
 assert.ok(s.at(-1).pair.every(v=>v.value>0));
});
