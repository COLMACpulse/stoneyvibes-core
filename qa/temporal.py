from pathlib import Path
import subprocess,tempfile,json
s=(Path(__file__).resolve().parents[1]/'index.html').read_text()
def fn(n):
 a=s.index('function '+n+'('); b=s.index('\n    }',a)+6
 if n=='temporalValid': return s[a:s.index('\n',a)]
 return s[a:b]
code='const assert=require("node:assert/strict");\n'+'\n'.join(fn(n) for n in ['temporalValid','temporalPeriod','temporalQuery','temporalRows','temporalAnswer','parseRateValue'])+'''
for(let h=0;h<24;h++)assert.equal(temporalPeriod({localHour:h}),h>=5&&h<12?'AM':h>=12&&h<17?'MID-DAY':h>=17&&h<21?'PM':'NIGHT/SLEEP');
assert.equal(temporalPeriod({localHour:12,timeContext:'NIGHT/SLEEP'}),'NIGHT/SLEEP');assert.equal(temporalPeriod({createdAt:0}),'');assert.equal(temporalQuery('what is my go-to nighttime strain again?'),'NIGHT/SLEEP');assert.equal(temporalQuery('i am curious'),'');assert.equal(temporalQuery('my history for mid-day'),'MID-DAY');assert.equal(temporalQuery('my history for pm'),'PM');assert.equal(temporalQuery('my history for am'),'AM');let r=temporalRows([{stashId:'a',localHour:23,rate:4},{stashId:'a',localHour:22},{stashId:'b',localHour:10}], [{id:'a',name:'A',status:'CURRENT'}],'NIGHT/SLEEP');assert.equal(r[0].count,2);assert.equal(r[0].rated,1);assert.match(temporalAnswer('NIGHT/SLEEP',r),/4.0/);assert.equal(temporalRows([],[],'AM').length,0);console.log('PASS 24 hour boundaries, override, missing time, query routing, grouping, rating and empty fixtures');
'''
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'test.js';p.write_text(code);subprocess.run(['node',str(p)],check=True)
