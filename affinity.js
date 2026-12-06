/* Read-only observational affinity; no identity inference. */
const LSAffinity=(()=>{
 const moods=[['CALM','MELLOW'],['FOCUSED','CLEAR'],['CREATIVE'],['SOCIAL','MELLOW'],['PISSED','NOT_GREAT','WIRED']];
 const terp=['MYRCENE','CARYOPHYLLENE','LIMONENE','PINENE','LINALOOL','TERPINOLENE'];
 const gauge={NONE:0,LIGHT:.25,NOTICEABLE:.5,STRONG:.75,HEAVY:1,LOUD:1};const presence={NOT_PRESENT:0,BACKGROUND:.33,NOTICEABLE:.66,DOMINANT:1};
 const defs=[...moods.map((tags,i)=>({key:['Calm','Clarity','Creative','Social','Unpleasant'][i],group:0,w:.6/5,get:s=>Array.isArray(s.mood)&&s.mood.length?Number(s.mood.some(t=>tags.includes(t))):null})),...terp.map(k=>({key:k,group:1,w:.25/8,get:s=>presence[s.terpenes?.[k]]})),...['passiveSmellIntensity','activatedSmellIntensity'].map(k=>({key:k,group:1,w:.25/8,get:s=>gauge[s[k]]})),...['visualGaugeFrost','visualGaugeDensity','visualGaugeHairs'].map(k=>({key:k,group:2,w:.15/3,get:s=>gauge[s[k]]}))];
 const context=s=>s.consumptionMode&&s.timeContext?`${s.consumptionMode}|${s.timeContext}`:null;
 function compare(a,b){const common=new Set(a.map(context).filter(Boolean));const shared=new Set(b.map(context).filter(k=>common.has(k)));let weight=0,dist=0;const axes=[],usedA=new Set(),usedB=new Set();for(const d of defs){let sum=0,n=0;for(const k of shared){const av=a.filter(s=>context(s)===k).map(s=>[s,d.get(s)]).filter(x=>Number.isFinite(x[1]));const bv=b.filter(s=>context(s)===k).map(s=>[s,d.get(s)]).filter(x=>Number.isFinite(x[1]));if(!av.length||!bv.length)continue;const avg=x=>x.reduce((t,v)=>t+v[1],0)/x.length;const m=Math.min(av.length,bv.length);sum+=m*Math.abs(avg(av)-avg(bv));n+=m;av.forEach(x=>usedA.add(x[0]));bv.forEach(x=>usedB.add(x[0]));}if(n){weight+=d.w;dist+=d.w*sum/n;axes.push({key:d.key,group:d.group,similarity:100*(1-sum/n)});}}
 const count=Math.min(usedA.size,usedB.size);return {similarity:weight?Math.round(100*(1-dist/weight)):null,coverage:Math.round(weight*100),support:Math.round(100*(1-Math.exp(-count/5))*weight),a:usedA.size,b:usedB.size,axes,eligible:weight>=.3&&count>=2&&axes.some(x=>x.group===0)};}
 return {compare};})();
if(typeof module!=='undefined')module.exports=LSAffinity;
