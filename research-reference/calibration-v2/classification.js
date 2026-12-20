(function(root,factory){const C=typeof module==='object'&&module.exports?require('./engine'):root.Compass;const E=typeof module==='object'&&module.exports?require('./observations'):root.Constellation;const api=factory(C,E);if(typeof module==='object'&&module.exports)module.exports=api;else root.ClassMap=api})(globalThis,(C,E)=>{
'use strict';
const STATES=C.STATES.map(s=>s[0]), COLORS=C.STATES.map(s=>s[2]);
const finite=x=>typeof x==='number'&&Number.isFinite(x);
function fromCompass(report){
 if(!report||report.version!=='COMPASS-v1'||!Array.isArray(report.specimens)||!Number.isInteger(report.minimumTagged)||report.minimumTagged<1||!Array.isArray(report.states)||report.states.map(x=>x.state).join('|')!==STATES.join('|'))throw Error('Invalid COMPASS-v1 report or state order');
 const seen=new Set();
 const rows=report.specimens.map(r=>{
  if(!r||typeof r.id!=='string'||!r.id.trim()||seen.has(r.id)||typeof r.name!=='string')throw Error('Missing/duplicate specimen ID or name');seen.add(r.id);
  const n=r.tagged,total=r.sessions,counts=r.counts,f=r.frequencies;
  if(!Number.isInteger(n)||!Number.isInteger(total)||n<0||total<n||!Array.isArray(counts)||counts.length!==5||!counts.every(c=>Number.isInteger(c)&&c>=0&&c<=n))throw Error('Invalid counts for '+r.id);
  if(n===0?f!==null:!Array.isArray(f)||f.length!==5||!f.every((v,i)=>finite(v)&&Math.abs(v-counts[i]/n)<1e-10))throw Error('Missing or inconsistent frequencies for '+r.id);
  const expected=C.classify({n,total,counts},report.minimumTagged);
  if(r.state!==expected.state)throw Error('State does not match compass evidence for '+r.id);
  const i=STATES.indexOf(r.state);
  return {id:r.id,name:r.name,state:r.state,score100:i<0?null:100*f[i],reason:expected.reason,tagged:n,sessions:total,counts,frequencies:f,sourceField:'specimens[].frequencies[stateIndex]'};
 });
 return {schema:'CLASSIFICATION-MAP-v1',source:'COMPASS-v1 descriptive observed tags',scope:report.scope,minimumTagged:report.minimumTagged,provenance:typeof report.provenance==='string'?report.provenance:null,sourceRange:report.range||null,rows};
}
function fromRaw(data,opts={}){return fromCompass(C.report(C.analyze(E.validate(data).data,opts)))}
function fromDeclared(input){
 if(input?.schema!=='CLASSIFICATION-MAP-DECLARED-v1'||typeof input.sourceField!=='string'||!input.sourceField.trim()||!Array.isArray(input.records))throw Error('Expected explicitly mapped CLASSIFICATION-MAP-DECLARED-v1 records with sourceField');
 const seen=new Set();
 const rows=input.records.map(r=>{
  if(!r||typeof r.id!=='string'||!r.id.trim()||seen.has(r.id)||typeof r.name!=='string')throw Error('Missing/duplicate specimen ID or name');seen.add(r.id);
  if(r.state===null){if(r.score100!==null)throw Error('Unclassified score must be null: '+r.id)}
  else if(!STATES.includes(r.state)||!finite(r.score100)||r.score100<0||r.score100>100)throw Error('Invalid explicit state or score100: '+r.id);
  return {id:r.id,name:r.name,state:r.state,score100:r.score100,reason:r.state===null?String(r.reason||'Unclassified by declared source'):null,sourceField:input.sourceField};
 });
 return {schema:'CLASSIFICATION-MAP-v1',source:'Declared external source — not independently verified',scope:'snapshot',minimumTagged:null,rows};
}
function lanes(rows){return STATES.map((state,i)=>({state,color:COLORS[i],rows:rows.filter(r=>r.state===state).sort((a,b)=>b.score100-a.score100||a.name.localeCompare(b.name)||a.id.localeCompare(b.id))}))}
function xFor(score,left,width){if(!finite(score)||score<0||score>100)throw Error('Score must be finite 0–100');return left+width*score/100}
return{STATES,COLORS,fromCompass,fromRaw,fromDeclared,lanes,xFor};
});
