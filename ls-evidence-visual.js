/* CHEEBS Original graphical morphology — deterministic SVG marks. */
'use strict';
const Visual=(()=>{
const W=960,H=660,C={bg:'#142017',panel:'#1d2c22',line:'#435745',grid:'#3a4c3f',ink:'#f1eedf',muted:'#b6c4b3',green:'#a3c5a8',gold:'#ddbb78',lav:'#b6aac9',rust:'#d6a38d',dim:'#728575'};
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&apos;");
const f=x=>Number.isFinite(x)?+x.toFixed(4):0;
const t=(x,y,s,size=16,color=C.ink,anchor='start',weight=400,font='sans-serif')=>`<text x="${f(x)}" y="${f(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`;
const line=(x,y,u,v,color=C.line,width=1,dash='')=>`<line x1="${f(x)}" y1="${f(y)}" x2="${f(u)}" y2="${f(v)}" stroke="${color}" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
const rect=(x,y,w,h,fill=C.panel,stroke='none',radius=0)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`;
const dot=(x,y,r,fill=C.green,stroke='none',sw=1,dash='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
const path=(d,color=C.green,width=1.5,fill='none',dash='')=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
const blend=(hex,base,amount)=>'#'+[1,3,5].map(i=>Math.round(parseInt(base.slice(i,i+2),16)*(1-amount)+parseInt(hex.slice(i,i+2),16)*amount).toString(16).padStart(2,'0')).join('');
const pct=x=>x===null?'UNKNOWN':(x*100).toFixed(1)+'%';
const nn=x=>x===null?'—':x.toFixed(3);
const pt=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
const str=p=>p.map(f).join(' ');
const sector=(x,y,ri,ro,a,b)=>{const p=pt(x,y,ri,a),q=pt(x,y,ro,a),r=pt(x,y,ro,b),s=pt(x,y,ri,b);return `M${str(p)} L${str(q)} A${f(ro)} ${f(ro)} 0 0 1 ${str(r)} L${str(s)} A${f(ri)} ${f(ri)} 0 0 0 ${str(p)} Z`};
const titles=['EXPRESSION FINGERPRINT','EXPRESSION STABILITY','PERSONAL CONSTELLATION','REFERENCE DISSONANCE','EVIDENCE MATURATION','NON-REPEATABLE EXPRESSION TOPOLOGY'];
const keys=['fingerprint','stability','constellation','reference','maturation','nonrepeatable'];
function shell(i,scope,subtitle,body,notes){
 const n=String(i+1).padStart(2,'0');let title=titles[i]||'HISTORICAL EVIDENCE COVERAGE';
 const size=i===5?30:38;let b=rect(0,0,W,H,C.bg)+line(35,39,925,39,C.line)+t(36,29,'CHEEBS / GRAPHICAL EXPRESSION SYSTEM',14,C.gold,'start',700)+t(924,29,'V1.0  /  '+(i===6?'AUDIT':n),13,C.muted,'end',700);
 b+=t(36,89,title,size,C.ink,'start',500,'serif')+t(36,119,subtitle,16,C.muted);
 b+=rect(36,137,888,42,C.panel,C.line,5)+dot(54,158,4,scope==='PUBLISHED STUDY'?'#b6aac9':scope==='ACTUAL AGGREGATES'?C.green:C.gold)+t(67,164,scope,14,C.ink,'start',700);
 b+=body+line(36,565,924,565,C.line)+t(36,591,notes[0],15,C.gold,'start',700)+t(36,617,notes[1],14,C.muted)+t(36,640,'DESCRIPTIVE RESEARCH  /  NOT A PREDICTION, IDENTITY OR CONFIDENCE SCORE',12,C.dim,'start',700);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${b}</svg>`;
}
const info=(x,y,label,value,sub='')=>t(x,y,label,13,C.muted,'start',700)+t(x,y+32,value,30,C.ink,'start',500,'serif')+(sub?t(x,y+52,sub,13,C.muted):'');
function fingerprint(d,scope){
 const a=d.fingerprint,x=282,y=369,ri=36,scale=122;let b='';
 for(let j=0;j<=4;j++){let r=ri+scale*j/4;b+=dot(x,y,r,'none',C.grid,1)}
 const cols=[C.green,C.green,C.gold,C.lav,C.rust];
 a.axes.forEach((v,i)=>{const angle=-Math.PI/2+2*Math.PI*i/5,theta=Math.PI/5*.66,outer=ri+scale*(v.frequency??0);let tip=pt(x,y,outer,angle),end=pt(x,y,ri+scale,angle),lab=pt(x,y,ri+scale+29,angle);b+=line(...pt(x,y,ri,angle),...end,C.line,1,'3 5');
 if(v.frequency!==null&&v.frequency>0)b+=path(sector(x,y,ri,outer,angle-theta,angle+theta),cols[i],1.8,blend(cols[i],C.bg,.22));
 if(v.frequency!==null)b+=dot(...tip,5,v.frequency?cols[i]:C.bg,cols[i],2);else b+=path(`M${str(pt(x-5,y-5,ri,angle))} l10 10 m-10 0 l10 -10`,C.muted,2);
 b+=t(lab[0],lab[1]+5,v.label,14,C.muted,'middle',700);
 });
 b+=dot(x,y,ri,C.bg,C.line)+t(x,y-2,String(a.tagged),24,C.ink,'middle',700)+t(x,y+17,'TAGGED',10,C.muted,'middle',700);
 b+=line(525,198,525,546,C.line)+info(554,225,'RECORDED SUPPORT',a.tagged+' / '+a.n,'Tagged / retained in selection');
 a.axes.forEach((v,i)=>{const yy=302+i*45;b+=t(555,yy,v.label,14,C.ink)+rect(674,yy-12,153,13,C.grid,'none',3);if(v.frequency!==null)b+=rect(674,yy-12,153*v.frequency,13,cols[i],'none',3);b+=t(908,yy,v.n?v.hits+'/'+v.n+'  '+Math.round(v.frequency*100)+'%':'UNKNOWN',14,C.ink,'end',700)});
 return shell(0,scope,`${d.focus}  /  ${d.context==='ALL'?'ALL RECORDED CONTEXTS':d.context.replace('|',' · ')}`,b,['Radial length encodes the fraction of tagged records reporting each category.','Zero means no matching tag recorded; unknown is not zero. Categories can overlap.']);
}
function stability(d,scope){
 let q=d.stability,b='';const tr=q.transitions.slice(0,12),n=tr.length,x=82,w=778,y=294,h=166;
 b+=info(57,207,'MEAN ADJACENT TAG DISTANCE',nn(q.mean),q.mean===null?'No eligible transitions':q.eligible+' eligible transitions');
 b+=info(447,207,'DATED BATCHES',String(q.batches),q.excludedUndated+' undated excluded · '+q.excludedUntagged+' untagged in context');
 for(let k=0;k<=4;k++){let yy=y+h-k*h/4;b+=line(x,yy,x+w,yy,C.grid)+t(x-12,yy+5,(k/4).toFixed(2),12,C.muted,'end')}
 if(n){tr.forEach((v,i)=>{const xx=x+(i+.5)*w/n;
  b+=line(xx,y,xx,y+h,C.grid,1,'3 5');
  if(v.distance===null){b+=rect(xx-15,y+38,30,h-76,'none',C.dim,2)+t(xx,y+h/2+4,'?',16,C.muted,'middle',700)}
  else {let yy=y+h-v.distance*h;b+=line(xx,y+h,xx,yy,C.gold,3)+dot(xx,yy,8,C.bg,C.gold,2)+t(xx,yy-12,nn(v.distance),12,C.gold,'middle',700)}
  b+=t(xx,y+h+21,`${v.from}→${v.to}`,12,C.muted,'middle')
 });
 }else b+=t(x+w/2,y+80,q.status==='WITHHELD_CHOOSE_EXACT_CONTEXT'?'Choose one exact recorded context':'No comparable adjacent batches',20,C.muted,'middle');
 b+=t(82,522,'0 = identical recorded tag sets   •   1 = no shared tags',14,C.muted)+t(901,545,tr.length===q.transitions.length?'All transitions shown':'First '+tr.length+' of '+q.transitions.length+' transitions',13,C.muted,'end');
 return shell(1,scope,`${d.focus}  /  ${d.context.replace('|',' · ')}`,b,['Jaccard distance between adjacent eligible batches in the same exact recorded context.','Gap = tied or untagged batch; no interpolation. This is not biological stability.']);
}
function constellation(d,scope){
 const q=d.constellation,x=275,y=366,R=148,n=q.nodes.length;let b='',pos=new Map();
 q.nodes.forEach((v,i)=>pos.set(v.code,pt(x,y,R,-Math.PI/2+i*2*Math.PI/Math.max(1,n))));
 b+=dot(x,y,R,'none',C.grid,1,'3 5')+dot(x,y,R*.56,'none',C.grid,1,'3 6');
 q.edges.forEach(e=>{let p=pos.get(e.a),r=pos.get(e.b),mx=(p[0]+r[0])/2,my=(p[1]+r[1])/2;b+=line(...p,...r,e.matched>=2?C.green:C.gold,2.5,e.matched===1?'7 5':'')+rect(mx-12,my-11,24,20,C.bg,C.line,4)+t(mx,my+4,String(e.matched),13,C.ink,'middle',700)});
 let max=Math.max(1,...q.nodes.map(v=>v.n));
 q.nodes.forEach(v=>{const [xx,yy]=pos.get(v.code),r=Math.sqrt(100+420*v.n/max);if(v.code===q.focus)b+=dot(xx,yy,r+7,'none',C.gold,1.5,'4 4');b+=dot(xx,yy,r,v.n?C.panel:C.bg,v.n?C.green:C.muted,2,v.n?'':'4 4')+t(xx,yy+5,String(v.n),14,C.ink,'middle',700)+t(xx,yy+r+16,v.code,12,C.muted,'middle',700)});
 if(!n)b+=t(x,y,'No stable nodes',17,C.muted,'middle');
 b+=line(525,198,525,546,C.line)+info(553,220,'COMPARABLE PAIRS',q.shared+' / '+q.possible,'Shared explicit method and time bins')+info(553,302,'WITHHELD',String(q.withheld),'No matched complete context')+info(553,386,'ISOLATED OBSERVATIONS',String(q.isolated),'Not merged or assigned relationships');
 b+=line(555,475,597,475,C.green,2.5)+t(609,480,'Repeated match (2+)',15,C.ink)+line(555,502,597,502,C.gold,2.5,'7 5')+t(609,507,'Single match',15,C.ink)+t(553,542,`${q.shown} / ${q.stable} stable nodes shown · ledger counts all pairs`,13,C.muted);
 return shell(2,scope,'Stable stash links  /  all explicitly recorded contexts',b,['Edges show matched context counts; node area above baseline scales with visible support.','Position is schematic, not chemical distance. Missing edge is not a negative relationship.']);
}
function reference(d){
 const q=d.reference,b0='';
 if(!q)return shell(3,'REFERENCE WITHHELD','No compatible published comparison',t(480,370,'No valid comparison available',22,C.muted,'middle'),['Only complete published chemical composition is comparable.','No personal chemistry is inferred.']);
 let b='',x=242,w=499,yy=254,dy=45;
 b+=info(57,205,'HELD-OUT STUDY ROW',String(q.rowIndex),'Index in supplied source table')+info(376,205,'COMPARATOR ROWS',String(q.n),'Exact slug; anchor excluded')+info(688,205,'HELLINGER TO MEAN',q.hellinger.toFixed(3),'Six-axis chemical shares only');
 for(let i=0;i<=4;i++){const xx=x+i*w/4;b+=line(xx,276,xx,523,C.grid)+t(xx,540,i*25+'%',12,C.muted,'middle')}
 q.axes.forEach((a,i)=>{let y=286+i*dy;b+=t(57,y+5,a.label,15,C.ink);b+=line(x+w*a.q10,y,x+w*a.q90,y,C.lav,2.3)+rect(x+w*a.q25,y-9,w*(a.q75-a.q25),18,blend(C.lav,C.bg,.4),C.lav,2)+line(x+w*a.median,y-13,x+w*a.median,y+13,C.ink,2)+dot(x+w*a.p,y,7,C.bg,C.gold,2.2);b+=t(900,y+5,(a.delta>=0?'+':'')+(100*a.delta).toFixed(1)+' pp',14,C.gold,'end',700)});
 b+=t(901,274,'Δ VS MEDIAN',11,C.muted,'end',700);
 return shell(3,'PUBLISHED STUDY',`Exact study slug: ${q.slug}  /  published row compared with other complete rows`,b,['Gold ring = held-out row · violet = 10–90% span / 25–75% band · ivory = median.','Reference only; no personal sensation-to-chemistry comparison or cultivar identity inference.']);
}
function maturation(d,scope){
 const q=d.maturation,pts=q.points.slice(-12),n=pts.length;let b='';
 b+=info(57,210,'RETAINED OBSERVATIONS',String(q.total),q.dated+' dated · '+q.undated+' undated')+info(460,210,'SAVED TIME BATCHES',String(q.distinctBatches),'Ordinal ordering, not elapsed time');
 const tracks=[['Dated records','observations',C.ink],['Mood-tagged','tagged',C.green],['Perceived category','perceived',C.lav],['Complete context','context',C.gold]];
 const x=270,w=625,cw=w/Math.max(1,n),max=Math.max(1,q.dated);
 tracks.forEach(([label,k,color],i)=>{let y=302+i*48;b+=t(57,y+16,label,15,C.ink,'start',700);pts.forEach((p,j)=>{let xx=x+j*cw;b+=rect(xx+2,y-2,cw-4,34,C.panel,C.line,3);b+=rect(xx+4,y,Math.max(0,cw-8)*p[k]/max,30,blend(color,C.panel,.3),'none',2);b+=t(xx+cw/2,y+20,p[k],14,color,'middle',700)})});
 pts.forEach((p,j)=>b+=t(x+(j+.5)*cw,513,p.batch,12,C.muted,'middle'));
 b+=t(57,513,'BATCH INDEX',12,C.muted,'start',700)+t(900,541,pts.length===q.points.length?'All batches shown':'Last '+pts.length+' of '+q.points.length+' batches shown',13,C.muted,'end');
 return shell(4,scope,`${d.focus}  /  ${d.context.replace('|',' · ')}`,b,['Each lane shows cumulative dated records supporting that evidence dimension.','Undated records remain in the ledger but not the trajectory; progress is not proof of convergence.']);
}
function nonrepeatable(d,scope){
 const q=d.nonrepeatable,rows=q.rows.slice(0,12),n=rows.length;let b='';
 b+=info(48,207,'DISTINCT RECORDED TAG SETS',q.unique===null?'—':String(q.unique),q.tagged+' tagged / '+q.n+' retained in exact context')+info(526,207,'POSSIBLE TAGGED RECORD PAIRS',String(q.unorderedPairs),'Count only · not independence');
 const x=224,y=292,w=670,dh=18,cw=w/Math.max(n,1);
 if(n){rows.forEach((r,j)=>{const xx=x+(j+.5)*cw;b+=t(xx,y-10,r.code.replace(/^O/,''),12,C.muted,'middle',700);if(!r.dated)b+=dot(xx,y-25,4,C.bg,C.gold,1.5);r.bits.forEach((v,i)=>{let yy=y+i*dh;b+=rect(xx-cw/2+3,yy,cw-6,dh-3,v===1?C.green:v===0?C.panel:C.bg,v===null?C.dim:C.grid,2);if(v===null)b+=line(xx-4,yy+4,xx+4,yy+11,C.muted,1.2)})});
 const tags=['CALM','MELLOW','FOCUSED','CLEAR','CREATIVE','SOCIAL','PISSED','NOT GREAT','WIRED','HEAVY','QUIET','FOGGY','AGGRESSIVE'];
 tags.forEach((s,i)=>b+=t(48,y+i*dh+12,s,11,C.muted,'start',700));
 }else b+=t(480,405,q.status==='WITHHELD_CHOOSE_EXACT_CONTEXT'?'Choose an exact context':'No observations in context',20,C.muted,'middle');
 b+=t(900,543,n===q.rows.length?'All observations shown':'First '+n+' of '+q.rows.length+' observations shown',12,C.muted,'end');
 return shell(5,scope,`${d.focus}  /  ${d.context.replace('|',' · ')}`,b,['Filled = tag recorded · dark = other tags recorded · slash = no recognized tag set.','Gold ring above column = undated. Exact repeated tag sets remain distinct observations.']);
}
function historical(data){
 let b='',x=268,w=557,rows=data.results.map(a=>a.aggregate),labels=[['Stash linked','linked'],['Mood tagged','tagged'],['Perceived categories','perceived'],['Complete recorded context','recordedContext']];
 rows.forEach((r,i)=>{let xx=i?511:57;b+=info(xx,207,i?'EARLIER V2':'LATER V1',r.observations+' OBS',r.sharedContextPairs+' / '+r.stablePairCount+' shared-context pairs')});
 labels.forEach(([l,k],i)=>{let y=292+i*57;b+=t(57,y+12,l,15,C.ink);rows.forEach((r,j)=>{let yy=y+j*19,color=j?C.green:C.gold;b+=rect(x,yy,w,13,C.grid,'none',2)+rect(x,yy,w*r[k]/r.observations,13,color,'none',2)+t(913,yy+12,r[k]+'/'+r.observations,13,color,'end',700)})});
 b+=t(57,537,'Two frozen snapshots overlap. They are not independent observations and are not pooled.',14,C.muted);
 return shell(6,'ACTUAL AGGREGATES','Historical backup audit  /  individual records not distributed',b,['Both snapshots withheld every active stable pair for lack of complete recorded context.','Historical aggregate data from EVIDENCE TOPOLOGY; no private individual logs included.']);
}
const renderers=[fingerprint,stability,constellation,reference,maturation,nonrepeatable];
function render(i,d){let scope=d.scope==='SYNTHETIC_FIXTURE'?'SYNTHETIC OBSERVATIONS':'LOCAL JOURNAL · MASKED';return renderers[i](d,scope)}
return {render,historical,titles,keys,esc,C};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Visual;
