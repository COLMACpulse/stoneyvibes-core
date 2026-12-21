/* CHEEBS EVIDENCE TOPOLOGY v1.0 — observational geometry, not a prediction model. */
'use strict';
const EvidenceTopology=(()=>{
 const METHODS=Object.freeze(['FLOWER','VAPE','EDIBLE']),PERIODS=Object.freeze(['AM','MID-DAY','PM','NIGHT/SLEEP']);
 const MOODS=new Set(['CALM','MELLOW','FOCUSED','CLEAR','CREATIVE','SOCIAL','PISSED','NOT_GREAT','WIRED','HEAVY','QUIET','FOGGY','AGGRESSIVE']);
 const TERPS=['MYRCENE','CARYOPHYLLENE','LIMONENE','PINENE','LINALOOL','TERPINOLENE'],PRESENCE=new Set(['NOT_PRESENT','BACKGROUND','NOTICEABLE','DOMINANT']);
 const LIMITS=Object.freeze({stash:250,sessions:5000});
 const isRow=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const id=x=>typeof x==='string'&&x.length>0&&x===x.trim()&&x.length<=300?x:null;
 const cmp=(a,b)=>a===b?0:a<b?-1:1;
 const kind=(r,k,valid)=>!own(r,k)?'ABSENT':r[k]===null?'NULL':r[k]===''?'BLANK':r[k]==='UNKNOWN'?'UNKNOWN':valid.includes(r[k])?'RECORDED':'OTHER';
 const emptyCounts=()=>({RECORDED:0,ABSENT:0,NULL:0,BLANK:0,UNKNOWN:0,OTHER:0});
 const validStamp=t=>typeof t==='number'&&Number.isSafeInteger(t)&&t>0&&t<=8640000000000000;
 const code=(prefix,n)=>prefix+String(n).padStart(3,'0');
 const fail=x=>{throw Error(x)};
 function validateList(list,cap,error){if(!Array.isArray(list)||list.length>cap)fail('UNSUPPORTED_SIZE_OR_SCHEMA');const map=new Map();for(const r of list){if(!isRow(r)||!id(r.id))fail('MISSING_OR_INVALID_STABLE_ID');if(map.has(r.id))fail(error);map.set(r.id,r)}return map}
 function counts(rows){
  const result={observations:rows.length,tagged:0,perceived:0,context:0,taggedContext:0,dated:0,method:emptyCounts(),time:emptyCounts()};
  for(const r of rows){result.tagged+=Number(r.tagged);result.perceived+=Number(r.perceived);result.context+=Number(!!r.context);result.taggedContext+=Number(r.tagged&&!!r.context);result.dated+=Number(r.timestamp!==null);result.method[r.methodState]++;result.time[r.timeState]++}
  return result
 }
 function contextHistogram(rows){const out=new Map();for(const r of rows){if(!r.context)continue;const n=out.get(r.context)||{count:0,tagged:0};n.count++;n.tagged+=Number(r.tagged);out.set(r.context,n)}return out}
 function compare(a,b){
  if(a.type!=='STABLE' || b.type!=='STABLE'||a.code===b.code)return null;
  let shared=0,matched=0,taggedMatched=0,detail=[];
  for(const [k,n] of a.contexts){const m=b.contexts.get(k);if(!m)continue;shared++;let s=Math.min(n.count,m.count),t=Math.min(n.tagged,m.tagged);matched+=s;taggedMatched+=t;detail.push({context:k,a:n.count,b:m.count,matched:s,taggedMatched:t})}
  const style=matched===0?'WITHHELD':matched===1?'SINGLE_MATCH':'REPEATED_MATCH';
  return {a:a.code,b:b.code,sharedContexts:shared,matched,taggedMatched,style,detail:detail.sort((a,b)=>cmp(a.context,b.context))}
 }
 function maturation(rows){
  const dated=rows.filter(r=>r.timestamp!==null).slice().sort((a,b)=>a.timestamp-b.timestamp||cmp(a.code,b.code)),batches=[{batch:0,observations:0,tagged:0,perceived:0,context:0}];
  let p={batch:0,observations:0,tagged:0,perceived:0,context:0},prev=null;
  for(const r of dated){if(r.timestamp!==prev){if(prev!==null)batches.push({...p});p.batch++;prev=r.timestamp;}
   p.observations++;p.tagged+=Number(r.tagged);p.perceived+=Number(r.perceived);p.context+=Number(!!r.context)}
  if(prev!==null)batches.push({...p});
  return {dated:dated.length,undated:rows.length-dated.length,distinctBatches:batches.length-1,points:batches}
 }
 function build(payload){
  if(!isRow(payload)||!['V1','V2'].includes(payload.version))fail('UNSUPPORTED_SIZE_OR_SCHEMA');
  if(payload.edibles!==undefined&&!Array.isArray(payload.edibles))fail('UNSUPPORTED_SIZE_OR_SCHEMA');
  const stash=validateList(payload.stash,LIMITS.stash,'DUPLICATE_STASH_ID'),sessions=validateList(payload.sessions,LIMITS.sessions,'DUPLICATE_SESSION_ID');
  const synthetic=payload.scope==='SYNTHETIC_FIXTURE'||payload.demo===true||payload.syntheticFixture===true;
  const stashIds=[...stash.keys()].sort(cmp),sessionIds=[...sessions.keys()].sort(cmp),groups=[],records=[],groupById=new Map();
  stashIds.forEach((k,i)=>{const g={code:code('S',i+1),type:'STABLE',records:[]};groupById.set(k,g);groups.push(g)});
  const isolated=[];sessionIds.forEach((k,i)=>{
   const r=sessions.get(k),link=r.stashId;
   // A blank/missing link is unlinked; a nonempty malformed or absent-target link is orphaned.
   const hasLink=link!==undefined&&link!==null&&link!=='',g=typeof link==='string'?groupById.get(link):null;
   const methodState=kind(r,'consumptionMode',METHODS),timeState=kind(r,'timeContext',PERIODS);
   const rec={code:code('O',i+1),type:g?'LINKED':hasLink?'ORPHAN':'UNLINKED',group:g?.code||null,tagged:Array.isArray(r.mood)&&r.mood.some(t=>MOODS.has(t)),perceived:isRow(r.terpenes)&&TERPS.some(t=>own(r.terpenes,t)&&PRESENCE.has(r.terpenes[t])),methodState,timeState,context:methodState==='RECORDED'&&timeState==='RECORDED'?r.consumptionMode+'|'+r.timeContext:null,timestamp:validStamp(r.createdAt)?r.createdAt:null};
   records.push(rec);if(g)g.records.push(rec);else isolated.push({code:rec.code,type:rec.type,records:[rec]})
  });
  // Input identifiers, names, media, raw observations and labels are not retained in derived graph.
  for(const g of [...groups,...isolated]){g.counts=counts(g.records);g.contexts=contextHistogram(g.records)}
  const active=groups.filter(g=>g.records.length),edges=[],pairCount=active.length<2?0:active.length*(active.length-1)/2;
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){const p=compare(active[i],active[j]);if(p.matched>0)edges.push(p)}
  const taggedHistogram={zero:0,one:0,two:0,threeOrMore:0};for(const g of [...groups,...isolated]){let n=g.counts.tagged;taggedHistogram[n===0?'zero':n===1?'one':n===2?'two':'threeOrMore']++}
  const all=counts(records),summary={
   scope:synthetic?'SYNTHETIC_FIXTURE':'LOCAL_BACKUP',version:payload.version,
   stash:groups.length,observations:records.length,activeStable:active.length,emptyStable:groups.length-active.length,
   linked:records.filter(r=>r.type==='LINKED').length,unlinked:isolated.filter(r=>r.type==='UNLINKED').length,orphan:isolated.filter(r=>r.type==='ORPHAN').length,
   tagged:all.tagged,perceived:all.perceived,recordedContext:all.context,taggedContext:all.taggedContext,dated:all.dated,undated:records.length-all.dated,
   methodStates:all.method,timeStates:all.time,taggedSupport:taggedHistogram,
   stableGroupsWithTags:groups.filter(g=>g.counts.tagged>0).length,isolatedWithTags:isolated.filter(g=>g.counts.tagged>0).length,
   stablePairCount:pairCount,sharedContextPairs:edges.length,withheldPairs:pairCount-edges.length,
   singleMatchPairs:edges.filter(e=>e.style==='SINGLE_MATCH').length,repeatedMatchPairs:edges.filter(e=>e.style==='REPEATED_MATCH').length,
   taggedMatchPairs:edges.filter(e=>e.taggedMatched>0).length,
   edibleRowsIgnored:payload.edibles?.length||0,rawRecordsIncluded:false,chemistryInferred:false,similarityComputed:false,confidenceComputed:false,identityInferred:false
  };
  return {scope:summary.scope,summary,groups,isolated,records,edges}
 }
 function aggregate(model){return JSON.parse(JSON.stringify(model.summary))}
 return Object.freeze({build,aggregate,compare,counts,maturation,METHODS,PERIODS,LIMITS,kind})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=EvidenceTopology;
"use strict";
const PC=(()=>{
const names=['Myrcene','Caryophyllene','Limonene','Pinene α+β','Linalool','Terpinolene'];
const isComplete=a=>Array.isArray(a)&&a.length===6&&a.every(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0)&&a.reduce((s,x)=>s+x,0)>0;
function composition(a){if(!isComplete(a))return null;const sum=a.reduce((s,x)=>s+x,0);return a.map(x=>x/sum)}
function H(p,q){if(!p||!q||p.length!==6||q.length!==6||[p,q].some(a=>!a.every(x=>Number.isFinite(x)&&x>=0)||Math.abs(a.reduce((s,x)=>s+x,0)-1)>1e-8))return null;return Math.sqrt(p.reduce((s,x,i)=>s+(Math.sqrt(x)-Math.sqrt(q[i]))**2,0)/2)}
function build(D){const complete=[],bySlug=D.slugs.map(()=>[]),samples=D.rows.map((r,id)=>{const p=r[2]===0?composition(r.slice(3,9)):null;const row={id,slug:r[0],lab:r[1],status:r[2],p,root:p?.map(Math.sqrt),xy:p?r.slice(9,11):null};bySlug[r[0]].push(row);if(p)complete.push(row);return row});return {complete,samples,bySlug}}
function support(groups,labCount,threshold=10){let counts=groups.map(g=>Array.from({length:labCount},(_,i)=>g.filter(r=>r.p&&r.lab===i).length));return {counts,common:groups.length>=2?Array.from({length:labCount},(_,i)=>i).filter(i=>counts.every(c=>c[i]>=threshold)):[]}}
function weighted(group,mode,common){let valid=group.filter(r=>r.p&&(mode==='pooled'||common.includes(r.lab)));if(!valid.length)return [];let n=new Map();valid.forEach(r=>n.set(r.lab,(n.get(r.lab)||0)+1));return valid.map(r=>({r,w:mode==='pooled'?1/valid.length:1/(common.length*n.get(r.lab))}))}
function ecdf(g,ax){let sorted=g.map(({r,w})=>[r.p[ax],w]).sort((a,b)=>a[0]-b[0]),out=[],cum=0;for(const [x,w] of sorted){cum+=w;if(out.length&&out.at(-1)[0]===x)out.at(-1)[1]=cum;else out.push([x,cum])}if(out.length)out.at(-1)[1]=1;return out}
function quantile(cdf,q){if(!cdf.length)return null;return (cdf.find(p=>p[1]>=q-1e-12)||cdf.at(-1))[0]}
function ks(a,b){if(!a.length||!b.length)return null;let i=0,j=0,x=0,y=0,m=0;while(i<a.length||j<b.length){let z=Math.min(i<a.length?a[i][0]:Infinity,j<b.length?b[j][0]:Infinity);while(i<a.length&&a[i][0]===z)x=a[i++][1];while(j<b.length&&b[j][0]===z)y=b[j++][1];m=Math.max(m,Math.abs(x-y))}return m}
function patterns(groups,labCount,mode){const sup=support(groups,labCount),w=groups.map(g=>weighted(g,mode,sup.common)),cdfs=w.map(g=>names.map((_,ax)=>ecdf(g,ax))),qs=cdfs.map(c=>c.map(x=>[.1,.25,.5,.75,.9].map(q=>quantile(x,q)))),pairs=[];for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++)pairs.push({a,b,ks:cdfs[a].map((x,i)=>ks(x,cdfs[b][i]))});return {...sup,used:w.map(g=>g.length),cdfs,qs,pairs}}
function neighbors(anchor,complete,k=12){if(!anchor?.p||!anchor.xy||!complete.length)return null;const full=[],projected=[];for(const r of complete){if(r.id===anchor.id)continue;let f=0;for(let j=0;j<6;j++)f+=(anchor.root[j]-r.root[j])**2;f=Math.sqrt(f/2);let d=Math.hypot(anchor.xy[0]-r.xy[0],anchor.xy[1]-r.xy[1])/Math.SQRT2;const t={id:r.id,full:f,map:d};full.push(t);projected.push(t)}const cmp=key=>(a,b)=>a[key]-b[key]||a.id-b.id;const exact=full.sort(cmp('full')).slice(0,k),visible=projected.sort(cmp('map')).slice(0,k),exactIds=new Set(exact.map(r=>r.id)),mapIds=new Set(visible.map(r=>r.id)),overlap=visible.filter(r=>exactIds.has(r.id)).length;return {exact,visible,exactIds,mapIds,overlap,k:exact.length,recall:exact.length?overlap/exact.length:null}}
return {names,composition,H,build,support,weighted,ecdf,quantile,ks,patterns,neighbors};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PC;
/* CHEEBS graphical expression system v1.0. Pure descriptive transformations. */
'use strict';
const Morphology=(()=>{
const T=typeof module!=='undefined'&&module.exports?require('../source/prior_topology.js'):EvidenceTopology;
const P=typeof module!=='undefined'&&module.exports?require('../source/prior_patterns_core.js'):PC;
const TAGS=['CALM','MELLOW','FOCUSED','CLEAR','CREATIVE','SOCIAL','PISSED','NOT_GREAT','WIRED','HEAVY','QUIET','FOGGY','AGGRESSIVE'];
const AXES=[['Calm',['CALM','MELLOW']],['Clarity',['FOCUSED','CLEAR']],['Creative',['CREATIVE']],['Social',['SOCIAL','MELLOW']],['Unpleasant',['PISSED','NOT_GREAT','WIRED']]];
const validTags=r=>Array.isArray(r.mood)?TAGS.filter(t=>r.mood.includes(t)):[];
const compare=(a,b)=>a===b?0:a<b?-1:1;
const num=x=>typeof x==='number'&&Number.isFinite(x);
const sum=a=>a.reduce((s,x)=>s+x,0);
const jaccard=(a,b)=>{const A=new Set(a),B=new Set(b),u=new Set([...A,...B]);return u.size?1-[...A].filter(x=>B.has(x)).length/u.size:null};
function history(raw){
 const topology=T.build(raw);
 const sorted=raw.sessions.slice().sort((a,b)=>compare(a.id,b.id));
 const personal=topology.records.map((r,i)=>({...r,tags:validTags(sorted[i])}));
 const m=new Map(personal.map(r=>[r.code,r]));
 return {scope:topology.scope,topology,groups:[...topology.groups,...topology.isolated].map(g=>({code:g.code,type:g.type,records:g.records.map(r=>m.get(r.code))}))};
}
const filter=(g,c)=>g.records.filter(r=>c==='ALL'||r.context===c);
function fingerprint(rows){
 const tagged=rows.filter(r=>r.tags.length);let n=tagged.length;
 return {n:rows.length,tagged:n,axes:AXES.map(([label,tags])=>{const hits=tagged.filter(r=>tags.some(t=>r.tags.includes(t))).length;return {label,hits,n,frequency:n?hits/n:null}})};
}
function stability(rows,context){
 // Exact recorded context only; undated and untagged observations never score.
 if(!context||context==='ALL')return {status:'WITHHELD_CHOOSE_EXACT_CONTEXT',n:rows.length,transitions:[],mean:null,batches:0,excludedUndated:0,excludedUntagged:0};
 const q=rows.filter(r=>r.context===context), dated=q.filter(r=>r.timestamp!==null).sort((a,b)=>a.timestamp-b.timestamp||compare(a.code,b.code));
 const batches=[];for(const r of dated){let b=batches.at(-1);if(!b||b.time!==r.timestamp){b={time:r.timestamp,records:[]};batches.push(b)}b.records.push(r)}
 const transitions=[];
 for(let i=1;i<batches.length;i++){let a=batches[i-1].records,b=batches[i].records;if(a.length!==1||b.length!==1||!a[0].tags.length||!b[0].tags.length)transitions.push({from:i,to:i+1,distance:null,reason:'TIED_OR_UNTAGGED_BATCH'});else transitions.push({from:i,to:i+1,distance:jaccard(a[0].tags,b[0].tags),reason:null})}
 const values=transitions.filter(t=>t.distance!==null).map(t=>t.distance);
 return {status:values.length?'DESCRIPTIVE':'WITHHELD_NO_ELIGIBLE_TRANSITIONS',n:q.length,batches:batches.length,transitions,mean:values.length?sum(values)/values.length:null,eligible:values.length,excludedUndated:q.length-dated.length,excludedUntagged:q.filter(r=>!r.tags.length).length};
}
function constellation(h,focus){
 const t=h.topology;
 const stable=t.groups;
 const shown=stable.slice(0,8);if(focus&&stable.some(g=>g.code===focus)&&!shown.some(g=>g.code===focus))shown.splice(7,1,stable.find(g=>g.code===focus));
 const set=new Set(shown.map(g=>g.code));
 const nodes=shown.map(g=>({code:g.code,n:g.counts.observations,tagged:g.counts.tagged}));
 const edges=t.edges.filter(e=>set.has(e.a)&&set.has(e.b)).map(e=>({a:e.a,b:e.b,matched:e.matched,taggedMatched:e.taggedMatched}));
 return {nodes,edges,stable:t.summary.stash,active:t.summary.activeStable,shown:nodes.length,isolated:t.summary.unlinked+t.summary.orphan,possible:t.summary.stablePairCount,shared:t.summary.sharedContextPairs,withheld:t.summary.withheldPairs,focus};
}
function reference(D,slug){
 const i=D.slugs.indexOf(slug);if(i<=0)return null;
 const qualified=D.rows.map((r,id)=>({r,id})).filter(x=>x.r[0]===i&&x.r[2]===0&&P.composition(x.r.slice(3,9)));
 if(qualified.length<2)return null;
 // Deterministic first qualified published row, held out from the named comparison pool.
 const anchor=qualified[0],p=P.composition(anchor.r.slice(3,9)),peers=qualified.slice(1).map(x=>P.composition(x.r.slice(3,9))),n=peers.length;
 const axes=P.names.map((label,k)=>{const v=peers.map(x=>x[k]).sort((a,b)=>a-b),q=b=>v[Math.max(0,Math.ceil(b*n)-1)],mean=sum(v)/n;return {label,p:p[k],mean,q10:q(.1),q25:q(.25),median:q(.5),q75:q(.75),q90:q(.9),delta:p[k]-q(.5)}});
 const mean=axes.map(a=>a.mean);
 return {scope:'PUBLISHED_STUDY_LEAVE_ONE_OUT',slug,rowIndex:anchor.id,labIndex:anchor.r[1],n,axes,hellinger:P.H(p,mean),total:qualified.length};
}
function maturation(rows){
 const m=T.maturation(rows);return {...m,total:rows.length,all:T.counts(rows)};
}
function nonrepeatable(rows,context){
 if(!context||context==='ALL')return {status:'WITHHELD_CHOOSE_EXACT_CONTEXT',rows:[],unique:null,n:0,tagged:0,unorderedPairs:0};
 const q=rows.filter(r=>r.context===context).slice().sort((a,b)=>(a.timestamp===null)-(b.timestamp===null)||(a.timestamp??0)-(b.timestamp??0)||compare(a.code,b.code));
 const tagged=q.filter(r=>r.tags.length),unique=new Set(tagged.map(r=>r.tags.join('|'))).size;
 return {status:tagged.length?'DESCRIPTIVE':'WITHHELD_NO_TAGGED_RECORDS',n:q.length,tagged:tagged.length,unique:tagged.length?unique:null,unorderedPairs:tagged.length*(tagged.length-1)/2,
 rows:q.map(r=>({code:r.code,dated:r.timestamp!==null,tags:r.tags.slice(),bits:TAGS.map(t=>r.tags.length?Number(r.tags.includes(t)):null)}))};
}
function bundle(h,focus,context,ref){const g=h.groups.find(x=>x.code===focus);if(!g)throw Error('No selected group');if(context!=='ALL'&&!T.METHODS.flatMap(m=>T.PERIODS.map(p=>m+'|'+p)).includes(context))throw Error('Invalid context');const rows=filter(g,context);
 return {scope:h.scope,focus,context,fingerprint:fingerprint(rows),stability:stability(g.records,context),constellation:constellation(h,focus),reference:ref,maturation:maturation(rows),nonrepeatable:nonrepeatable(g.records,context)}}
return {history,filter,fingerprint,stability,constellation,reference,maturation,nonrepeatable,bundle,jaccard,TAGS,AXES};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Morphology;
