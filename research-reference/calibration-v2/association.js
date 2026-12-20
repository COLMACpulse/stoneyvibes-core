/* New descriptive session co-occurrence engine; not historical calibration. */
(function(root,factory){const req=typeof module==='object'&&module.exports;const api=factory(req?require('./observations'):root.Constellation,req?require('./engine'):root.Compass,req?require('./authority'):root.FinalGraphs);if(req)module.exports=api;else root.Association=api})(globalThis,(E,C,A)=>{
'use strict';
const LEVELS=[...A.levels], KEYS=[...A.terps];
function prepare(raw,opts={}){
 const validated=E.validate(raw), analysis=C.analyze(validated.data,{...opts,min:1});
 const sessions=analysis.rows.flatMap(r=>r.records.map(s=>({id:s.id,stashId:s.stashId||null,createdAt:s.createdAt,mood:s.mood,terpenes:s.terpenes})));
 const tagged=sessions.filter(s=>s.mood.length);
 const tags=[...new Set(tagged.flatMap(s=>s.mood))].sort();
 return {source:'Recorded session.mood[] + session.terpenes[KEY]',schema:'OBSERVED-ASSOCIATION-v1',scope:analysis.scope,window:{from:Number.isFinite(opts.from)?opts.from:null,to:Number.isFinite(opts.to)?opts.to:null},sessions,tagged,tags,warnings:validated.warnings};
}
function read(s,key){
 const raw=s.terpenes&&typeof s.terpenes==='object'&&!Array.isArray(s.terpenes)&&Object.hasOwn(s.terpenes,key)?s.terpenes[key]:undefined;
 if(raw===undefined||raw===null||(typeof raw==='string'&&!raw.trim()))return{value:null,status:'missing'};
 const v=typeof raw==='string'?raw.trim().toUpperCase():null;
 return LEVELS.includes(v)?{value:v,status:'recorded'}:{value:null,status:'invalid'};
}
function group(sessions,key,level){
 const counts=Object.fromEntries(LEVELS.map(v=>[v,0]));let missing=0,invalid=0,unlinked=0;const ids=new Set();const records=[];
 for(const s of sessions){const p=read(s,key);if(p.status==='missing')missing++;else if(p.status==='invalid')invalid++;else{counts[p.value]++;if(s.stashId)ids.add(s.stashId);else unlinked++;}records.push({sessionId:s.id,stashId:s.stashId,createdAt:s.createdAt,mood:[...s.mood],value:p.value,status:p.status})}
 const observed=sessions.length-missing-invalid, matches=counts[level];
 return {total:sessions.length,observed,missing,invalid,matches,other:observed-matches,rate:observed?matches/observed:null,coverage:sessions.length?observed/sessions.length:null,distinctLinkedSpecimens:ids.size,unlinkedObserved:unlinked,counts,records};
}
function compare(tagged,tag,key,level){
 const yes=group(tagged.filter(s=>s.mood.includes(tag)),key,level),no=group(tagged.filter(s=>!s.mood.includes(tag)),key,level);
 const a=yes.matches,b=yes.other,c=no.matches,d=no.other;
 const denom=Math.sqrt((a+b)*(c+d)*(a+c)*(b+d)); 
 return{key,level,tag,withTag:yes,withoutTag:no,deltaPP:yes.rate===null||no.rate===null?null:100*(yes.rate-no.rate),phi:denom?((a*d)-(b*c))/denom:null,table:[[a,b],[c,d]]};
}
function month(s){if(!Number.isFinite(s.createdAt))return null;const d=new Date(s.createdAt);return Number.isFinite(d.getTime())?d.toISOString().slice(0,7):null}
function summarizeGroup(g){const{records,...rest}=g;return rest}
function summarize(r){return {...r,withTag:summarizeGroup(r.withTag),withoutTag:summarizeGroup(r.withoutTag)}}
function evaluate(prepared,tag,level){
 if(typeof tag!=='string'||!tag.trim()||!LEVELS.includes(level))throw Error('Choose one exact mood tag and a recorded terpene category.');
 const t=tag.trim().toUpperCase();
 const rows=KEYS.map(k=>compare(prepared.tagged,t,k,level));
 return {schema:prepared.schema,source:prepared.source,scope:prepared.scope,window:prepared.window,tag:t,level,totalSessions:prepared.sessions.length,moodTagged:prepared.tagged.length,untagged:prepared.sessions.length-prepared.tagged.length,rows,warnings:prepared.warnings,availableTags:[...prepared.tags]};
}
function evolution(prepared,tag,key,level){
 if(!KEYS.includes(key)||!LEVELS.includes(level)||typeof tag!=='string'||!tag.trim())throw Error('Invalid evolution query');
 const groups=new Map();let undated=0;
 for(const s of prepared.tagged){const k=month(s);if(k===null){undated++;continue}if(!groups.has(k))groups.set(k,[]);groups.get(k).push(s)}
 const months=[...groups.keys()].sort().map(k=>({month:k,...summarize(compare(groups.get(k),tag.trim().toUpperCase(),key,level))}));
 return{months,undatedMoodTagged:undated,period:'UTC calendar month, non-overlapping; filtered scope'};
}
function snapshot(report,history,selectedKey){
 return{...report,rows:report.rows.map(summarize),evolution:history,selectedKey,generatedAt:new Date().toISOString(),method:'Complete-pair conditional frequency; exact mood tag; comparison among other mood-tagged sessions; descriptive phi; no causal or clinical interpretation'};
}
return{KEYS,LEVELS,prepare,evaluate,evolution,snapshot,read};
});
