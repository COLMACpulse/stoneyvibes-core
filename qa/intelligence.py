from pathlib import Path
import subprocess,tempfile
s=(Path(__file__).resolve().parents[1]/'index.html').read_text()
def fn(n):
 a=s.index('function '+n+'('); b=s.index('\n    }',a)+6; return s[a:b]
code='const assert=require("node:assert/strict");\n'+ '\n'.join(fn(n) for n in ['parseSleepValue','parseRateValue','includesAny','sessionOutcomeScore','terpPresenceScore','safeNum','clamp','computeRowChemicalProfile','rowChemicalProfile','blendChemicalProfile','getBlendFingerprintMetrics'])+'\nasync '+fn('computePatternStats')+'''
let data=[];const dbGetAll=async()=>data;const stashLabelForSession=s=>s.tag;
(async()=>{assert.equal((await computePatternStats()).bestCalm,null);data=[{tag:'A',sleep:5,mood:[]},{tag:'B',mood:['CALM']},{tag:'',mood:['CALM']}];let r=await computePatternStats();assert.equal(r.rows.length,2);assert.equal(r.bestSleep,null);assert.equal(r.bestCalm.name,'B');assert.equal(r.mostConsistent,null);assert.equal(sessionOutcomeScore({sleep:5}),0);assert.equal(includesAny('CALM',['CALM']),false);let a={pct:100,terpeneAverages:{LIMONENE:1}},b={pct:0,terpeneAverages:{MYRCENE:1}};let p=blendChemicalProfile([a,b]);assert.equal(p.lim,1);assert.equal(p.myr,0);assert.notDeepEqual(getBlendFingerprintMetrics([a]).metrics,getBlendFingerprintMetrics([{...b,pct:100}]).metrics);assert.equal(blendChemicalProfile([]).magnitude,0);console.log('PASS empty, sparse, anonymous, baseline sleep, malformed mood, zero weight, distinct fingerprint metrics')})().catch(e=>{console.error(e);process.exit(1)});
'''
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'test.js';p.write_text(code);subprocess.run(['node',str(p)],check=True)
