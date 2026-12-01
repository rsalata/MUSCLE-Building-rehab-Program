const test=require('node:test'),assert=require('node:assert/strict');
const R=require('./return-training.js');
const dates=['2026-11-24','2026-11-26','2026-11-28'];
function fixture(){const entries={},sessions={},checks={};for(const d of dates){entries[d]={level:'baseline',sets:[{done:true,reps:'6',weight:'0'},{done:true,reps:'6',weight:'0'}]};sessions[d]={status:'completed'};checks[d]={left:'0',right:'1',back:'0',comfort:'yes',sharp:'no',morning:'same',morningDate:R.nextDate(d)};}return{entries,sessions,checks,level:'baseline',target:{sets:2,reps:'6 reps'},today:'2026-12-01'};}
test('three distinct comfortable completed exposures qualify',()=>assert.equal(R.assess(fixture()).ready,true));
test('blank next morning never qualifies',()=>{const f=fixture();delete f.checks[dates[2]].morning;assert.equal(R.assess(f).ready,false);});
test('worse next morning overrides prior successes',()=>{const f=fixture();f.checks[dates[2]].morning='worse';assert.equal(R.assess(f).state,'Back off');});
test('partial, short, skipped, substituted and unfinished sessions do not qualify',()=>{for(const type of ['partial','short','skipped','substitute','unfinished']){const f=fixture(),d=dates[2];if(type==='partial')f.entries[d].sets.pop();if(type==='short')f.sessions[d].returnMode='short';if(type==='skipped')f.entries[d].skipped=true;if(type==='substitute')f.entries[d].substitute='Other';if(type==='unfinished')f.sessions[d].status='in_progress';assert.equal(R.assess(f).ready,false,type);}});
test('same-day or mismatched next-morning responses do not qualify',()=>{const f=fixture();f.today=dates[2];assert.equal(R.assess(f).ready,false);f.today='2026-12-01';f.checks[dates[2]].morningDate='2026-11-30';assert.equal(R.assess(f).ready,false);});
test('blank, excessive and invalid pain values do not qualify',()=>{for(const value of ['',undefined,'3','-1','bad']){const f=fixture();f.checks[dates[2]].left=value;assert.equal(R.assess(f).ready,false);}});
test('separate sides must both meet target',()=>{const f=fixture();f.entries[dates[2]].separateSides=true;assert.equal(R.assess(f).ready,false);});
test('previous-level and pre-reset exposures cannot be reused',()=>{const f=fixture();f.level='new';assert.equal(R.assess(f).ready,false);f.level='baseline';f.afterDate='2026-11-26';assert.equal(R.assess(f).count,1);});
test('calendar next morning handles month and year boundaries',()=>{assert.equal(R.nextDate('2026-11-30'),'2026-12-01');assert.equal(R.nextDate('2026-12-31'),'2027-01-01');});

test('changed or missing resistance does not qualify',()=>{const f=fixture();f.entries[dates[1]].sets[0].weight='5';assert.equal(R.assess(f).ready,false);f.entries[dates[1]].sets[0].weight='0';delete f.entries[dates[2]].sets[0].weight;assert.equal(R.assess(f).ready,false);});
