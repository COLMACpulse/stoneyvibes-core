/* LIFTED STATES commercially focused read-only observational integration. */
'use strict';
const LSGraphical=(()=>{
const M=Morphology,V=Visual,DEMO={
  "version": "V2",
  "scope": "SYNTHETIC_FIXTURE",
  "stash": [
    {
      "id": "SYN-S1",
      "name": "Synthetic specimen 1"
    },
    {
      "id": "SYN-S2",
      "name": "Synthetic specimen 2"
    },
    {
      "id": "SYN-S3",
      "name": "Synthetic specimen 3"
    },
    {
      "id": "SYN-S4",
      "name": "Synthetic specimen 4"
    },
    {
      "id": "SYN-S5",
      "name": "Synthetic specimen 5"
    }
  ],
  "sessions": [
    {
      "id": "SYN-O01",
      "mood": [
        "CALM",
        "FOCUSED"
      ],
      "stashId": "SYN-S1",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000001000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O02",
      "mood": [
        "CALM",
        "FOCUSED",
        "CREATIVE"
      ],
      "stashId": "SYN-S1",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000002000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O03",
      "mood": [
        "MELLOW",
        "CREATIVE"
      ],
      "stashId": "SYN-S1",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000003000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O04",
      "mood": [
        "CALM",
        "FOCUSED"
      ],
      "stashId": "SYN-S1",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000004000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O05",
      "mood": [
        "FOCUSED",
        "SOCIAL"
      ],
      "stashId": "SYN-S1",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000005000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O06",
      "mood": [
        "CALM",
        "CREATIVE"
      ],
      "stashId": "SYN-S1",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O07",
      "mood": [],
      "stashId": "SYN-S1",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000006000
    },
    {
      "id": "SYN-O08",
      "mood": [
        "HEAVY",
        "CALM"
      ],
      "stashId": "SYN-S1",
      "consumptionMode": "VAPE",
      "timeContext": "PM",
      "createdAt": 1700000007000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O09",
      "mood": [
        "CALM",
        "SOCIAL"
      ],
      "stashId": "SYN-S2",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000008000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O10",
      "mood": [
        "MELLOW",
        "FOCUSED"
      ],
      "stashId": "SYN-S2",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000009000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O11",
      "mood": [
        "CREATIVE"
      ],
      "stashId": "SYN-S2",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000010000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O12",
      "mood": [
        "CALM"
      ],
      "stashId": "SYN-S2",
      "consumptionMode": "VAPE",
      "timeContext": "PM",
      "createdAt": 1700000011000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O13",
      "mood": [
        "FOCUSED",
        "CREATIVE"
      ],
      "stashId": "SYN-S3",
      "consumptionMode": "VAPE",
      "timeContext": "PM",
      "createdAt": 1700000012000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O14",
      "mood": [
        "CALM"
      ],
      "stashId": "SYN-S3",
      "consumptionMode": "VAPE",
      "timeContext": "PM",
      "createdAt": 1700000013000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O15",
      "mood": [
        "QUIET"
      ],
      "stashId": "SYN-S4",
      "consumptionMode": "FLOWER",
      "timeContext": "NIGHT/SLEEP",
      "createdAt": 1700000014000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O16",
      "mood": [
        "FOGGY"
      ],
      "stashId": "SYN-S4",
      "consumptionMode": "FLOWER",
      "createdAt": 1700000015000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O17",
      "mood": [
        "CALM"
      ],
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000016000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    },
    {
      "id": "SYN-O18",
      "mood": [
        "CLEAR"
      ],
      "stashId": "SYN-S99",
      "consumptionMode": "FLOWER",
      "timeContext": "AM",
      "createdAt": 1700000017000,
      "terpenes": {
        "MYRCENE": "NOTICEABLE"
      }
    }
  ]
}
,C={ink:'#f1eedf',muted:'#b4c1ad',line:'#46584a',green:'#9bc3a2',gold:'#d6b579',lav:'#b9acc5',rust:'#d5a28c',bg:'#17241b'};
const make=(tag,cls='',txt='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==''||txt===0)n.textContent=String(txt);return n};
const btn=(label,fn,cls='ev-button')=>{const b=make('button',cls,label);b.type='button';b.onclick=fn;return b};
const append=(p,...n)=>{p.append(...n);return p};
const sv=(tag,a={},text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,String(v)));if(text!==undefined)n.textContent=String(text);return n};
const chart=(label,h=225)=>sv('svg',{viewBox:'0 0 360 '+h,class:'ev-chart',role:'img','aria-label':label});
const txt=(x,y,s,fs=12,fill=C.muted,anchor='start')=>sv('text',{x,y,fill,'font-size':fs,'text-anchor':anchor},s);
const line=(x1,y1,x2,y2,stroke=C.line,width=1,dash='')=>sv('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash});
const circ=(cx,cy,r,fill=C.bg,stroke=C.green)=>sv('circle',{cx,cy,r,fill,stroke,'stroke-width':1.5});
const rect=(x,y,w,h,fill,stroke=C.line)=>sv('rect',{x,y,width:w,height:h,rx:2,fill,stroke});
const point=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
const pct=x=>x===null?'UNKNOWN':Math.round(x*100)+'%';
const fmt=x=>x===null?'WITHHELD':x.toFixed(3);
function metric(p,a){const host=make('div','ev-metrics');for(const [v,k]of a)host.append(append(make('div'),make('strong','',v),make('small','',k)));p.append(host)}
function rows(p,a){const host=make('div','ev-list');for(const [k,v]of a)host.append(append(make('div','ev-row'),make('span','',k),make('b','',v)));p.append(host)}
const own=(r,k)=>Object.prototype.hasOwnProperty.call(r,k);
function dataOnly(stash,sessions){
 // Do not copy raw notes, names, photos, audio, transcripts, labels or ratings into the math engine.
 const project=(r,ks)=>Object.fromEntries(ks.filter(k=>own(r,k)).map(k=>[k,r[k]]));
 return {version:'V2',stash:stash.map(r=>project(r,['id'])),sessions:sessions.map(r=>project(r,['id','stashId','mood','terpenes','consumptionMode','timeContext','createdAt']))};
}
function labelMap(stash,h,synthetic){
 const sorted=stash.slice().sort((a,b)=>a.id===b.id?0:a.id<b.id?-1:1),m=new Map();
 for(let i=0;i<sorted.length;i++){const code='S'+String(i+1).padStart(3,'0'),name=synthetic?'Example '+(i+1):(typeof sorted[i].name==='string'&&sorted[i].name.trim()?sorted[i].name.trim().slice(0,100):'UNKNOWN');m.set(code,name)}
 for(const g of h.groups)if(!m.has(g.code))m.set(g.code,g.type==='ORPHAN'?'Dangling reference':'Unlinked observation');
 return m;
}
function fingerprint(p,d){
 const q=d.fingerprint,s=chart('Recorded tag frequency fingerprint',258),x=180,y=129,ri=21,rmax=83,colors=[C.green,C.green,C.gold,C.lav,C.rust];
 for(let j=0;j<=4;j++)s.append(circ(x,y,ri+rmax*j/4,'none',C.line));
 q.axes.forEach((a,i)=>{const a0=-Math.PI/2+2*Math.PI*i/5,delta=.42,r=ri+rmax*(a.frequency??0),pt=(rr,aa)=>point(x,y,rr,aa).join(' '),lab=point(x,y,ri+rmax+13,a0);
  const end=point(x,y,ri+rmax,a0);s.append(line(x,y,...end));
  if(a.frequency!==null&&a.frequency>0)s.append(sv('path',{d:'M'+pt(ri,a0-delta)+' L'+pt(r,a0-delta)+' A'+r+' '+r+' 0 0 1 '+pt(r,a0+delta)+' L'+pt(ri,a0+delta)+' A'+ri+' '+ri+' 0 0 0 '+pt(ri,a0-delta)+' Z',fill:colors[i],'fill-opacity':'.22',stroke:colors[i],'stroke-width':'1.5'}));
  const pp=point(x,y,r,a0);s.append(circ(...pp,3,a.frequency>0?colors[i]:C.bg,a.frequency===null?C.muted:colors[i]));s.append(txt(lab[0],lab[1]+4,a.label,10,C.muted,'middle'));
 });
 s.append(circ(x,y,ri,C.bg,C.line),txt(x,y+4,q.tagged,16,C.ink,'middle'));p.append(s);
 metric(p,[[q.tagged+' / '+q.n,'Tagged / retained']]);rows(p,q.axes.map(a=>[a.label,a.n?a.hits+'/'+a.n+' · '+pct(a.frequency):'UNKNOWN']));
 p.append(make('p','ev-note','Radius represents recorded tag frequency. Categories can overlap; zero recorded tags is not zero sensation.'));
}
function constellation(p,d,choose){
 const q=d.constellation,s=chart('Stable specimen nodes and explicit shared-context edges',254),x=180,y=126,R=89,positions=new Map(),n=q.nodes.length,max=Math.max(1,...q.nodes.map(g=>g.n));
 s.append(circ(x,y,R,'none',C.line),circ(x,y,R*.53,'none',C.line));
 q.nodes.forEach((g,i)=>positions.set(g.code,point(x,y,R,-Math.PI/2+2*Math.PI*i/Math.max(1,n))));
 q.edges.forEach(e=>{const a=positions.get(e.a),b=positions.get(e.b),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;s.append(line(...a,...b,e.matched>1?C.green:C.gold,2,e.matched===1?'5 4':''),rect(mx-10,my-9,20,18,C.bg),txt(mx,my+4,e.matched,11,C.ink,'middle'))});
 q.nodes.forEach(g=>{const [xx,yy]=positions.get(g.code),rr=Math.sqrt(45+190*g.n/max);if(g.code===q.focus)s.append(circ(xx,yy,rr+5,'none',C.gold));const c=circ(xx,yy,rr,g.n?'#263b2c':C.bg,g.n?C.green:C.muted);c.setAttribute('class','ev-select-node');c.setAttribute('role','button');c.setAttribute('tabindex','0');c.setAttribute('aria-label',g.code+' · '+g.n+' observations');c.onclick=()=>choose(g.code);c.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(g.code)}};s.append(c,txt(xx,yy+4,g.n,11,C.ink,'middle'),txt(xx,yy+rr+13,g.code,10,C.muted,'middle'))});
 if(!n)s.append(txt(180,128,'No stable specimens recorded',13,C.muted,'middle'));
 p.append(s);metric(p,[[q.shared+' / '+q.possible,'Shared-context pairs'],[q.withheld,'Withheld pairs'],[q.isolated,'Isolated observations']]);
 p.append(make('p','ev-note',q.shown+' of '+q.stable+' stable nodes shown. Solid = repeated match; dashed = one match. Node positions are schematic. No edge means no matched context, not dissimilarity.'));
}
function maturity(p,d){
 const q=d.maturation,ps=q.points.slice(-7),max=Math.max(1,q.dated),s=chart('Cumulative support by saved timestamp batch',186),labels=[['Logs','observations',C.ink],['Tagged','tagged',C.green],['Perceived','perceived',C.lav],['Context','context',C.gold]],x=87,w=261,cw=w/Math.max(ps.length,1);
 labels.forEach(([label,k,c],i)=>{let y=20+i*37;s.append(txt(8,y+16,label,11,C.muted));ps.forEach((b,j)=>{let xx=x+j*cw;s.append(rect(xx+2,y,cw-4,26,'#1d2c22'),rect(xx+3,y+1,Math.max(0,cw-6)*b[k]/max,24,c,'none'),txt(xx+cw/2,y+17,b[k],11,b[k]/max>.6?C.bg:C.ink,'middle'))})});ps.forEach((b,j)=>s.append(txt(x+(j+.5)*cw,174,b.batch,10,C.muted,'middle')));
 p.append(s);metric(p,[[q.total,'Retained'],[q.dated,'Dated'],[q.undated,'Undated']]);p.append(make('p','ev-note',(q.points.length>ps.length?'Last '+ps.length+' of '+q.points.length+' batches. ':'')+'Saved-order batches, not elapsed experience time. Accumulation is not proof of confidence.'));
}
function stability(p,d){
 const q=d.stability,tr=q.transitions.slice(0,8),s=chart('Adjacent recorded tag-set distances',194),x=30,w=315,y=20,hh=130;
 for(let k=0;k<=4;k++){const yy=y+hh-k*hh/4;s.append(line(x,yy,x+w,yy),txt(24,yy+4,(k/4).toFixed(2),9,C.muted,'end'))}
 if(tr.length)tr.forEach((a,i)=>{let xx=x+(i+.5)*w/tr.length;if(a.distance===null){s.append(rect(xx-8,y+35,16,hh-70,C.bg,C.muted),txt(xx,y+hh/2+4,'?',11,C.muted,'middle'))}else{let yy=y+hh-a.distance*hh;s.append(line(xx,y+hh,xx,yy,C.gold,2),circ(xx,yy,4,C.bg,C.gold))}s.append(txt(xx,168,a.from+'→'+a.to,10,C.muted,'middle'))});
 else s.append(txt(184,85,q.status==='WITHHELD_CHOOSE_EXACT_CONTEXT'?'Choose an exact recorded context':'No eligible adjacent batches',12,C.ink,'middle'));
 p.append(s);metric(p,[[fmt(q.mean),'Mean tag-set distance'],[q.eligible||0,'Eligible transitions']]);p.append(make('p','ev-note',(tr.length<q.transitions.length?'First '+tr.length+' of '+q.transitions.length+' transitions. ':'')+'0 = identical recorded tag set; 1 = no shared tags. Ties and untagged batches withhold transitions; no biological stability claim.'));
}
function lattice(p,d){
 const q=d.nonrepeatable,a=q.rows.slice(0,8),s=chart('Exact tag-set trace lattice',226),x=100,w=250,cw=w/Math.max(a.length,1),top=28,dy=14;
 if(!a.length)s.append(txt(180,113,d.context==='ALL'?'Choose an exact recorded context':'No observations in context',12,C.ink,'middle'));
 else{M.TAGS.forEach((tag,i)=>s.append(txt(4,top+i*dy+10,tag.replace('_',' '),8,C.muted)));a.forEach((r,j)=>{const xx=x+j*cw;s.append(txt(xx+cw/2,20,r.code.slice(1),10,C.muted,'middle'));if(!r.dated)s.append(circ(xx+cw/2,6,3,C.bg,C.gold));r.bits.forEach((v,i)=>{let yy=top+i*dy;s.append(rect(xx+2,yy,cw-4,dy-2,v===1?C.green:v===0?'#26382a':C.bg));if(v===null)s.append(line(xx+cw/2-3,yy+2,xx+cw/2+3,yy+dy-4,C.muted))})})}
 p.append(s);metric(p,[[q.unique===null?'WITHHELD':q.unique,'Distinct recorded sets'],[q.tagged+' / '+q.n,'Tagged / retained']]);p.append(make('p','ev-note',(q.rows.length>a.length?'First '+a.length+' of '+q.rows.length+' records. ':'')+'Filled = tag recorded; slash = no recognized tag set. Gold ring = undated. Exact repeated sets remain separate observations.'));
}
const modes=[{id:'constellation',label:'MY CONSTELLATION',title:'EVIDENCE TOPOLOGY',i:2,view:constellation},{id:'fingerprint',label:'FINGERPRINT',title:'EXPRESSION FINGERPRINT',i:0,view:fingerprint},{id:'maturation',label:'MATURATION',title:'EVIDENCE MATURATION',i:4,view:maturity,advanced:true},{id:'stability',label:'STABILITY',title:'EXPRESSION STABILITY',i:1,view:stability,advanced:true},{id:'trace',label:'TAG TRACES',title:'NON-REPEATABLE EXPRESSION',i:5,view:lattice,advanced:true}];
function saveFile(name,content,type){const a=make('a'),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
function mount(page,opts={}){
 const target=page.querySelector('.card')||page,host=make('section','constellation-panel ls-evidence');host.id='lsEvidence';target.prepend(host);
 const head=make('div','ev-top'),title=make('div','ev-title'),img=make('img');img.alt='';if(!opts.standalone){img.src='assets/render-sigil.webp';title.append(img)}title.append(make('h2','','MY PATTERNS & CONSTELLATION'));head.append(title);host.append(head,make('p','','Your recorded evidence, expressed without guessing the identity of UNKNOWN. Select a specimen or inspect a clearly separate example.'));
 const scope=make('div','ev-scope'),switches=make('div','ev-tabs'),tabs=make('div','ev-tabs'),filters=make('div','ev-filters'),groups=make('select'),ctx=make('select'),status=make('p','ev-detail'),art=make('section','ev-card'),actions=make('div','ev-actions'),offers=make('section','ev-plan');groups.id='evGroup';ctx.id='evContext';status.id='evStatus';status.setAttribute('role','status');scope.id='evScope';art.id='evArt';
 const groupLabel=append(make('label','','SPECIMEN / ISOLATE'),groups),contextLabel=append(make('label','','RECORDED CONTEXT'),ctx);filters.append(groupLabel,contextLabel);ctx.add(new Option('All contexts','ALL'));for(const m of EvidenceTopology.METHODS)for(const t of EvidenceTopology.PERIODS)ctx.add(new Option(m+' · '+t,m+'|'+t));
 let h=null,names=new Map(),mode='constellation',source=opts.standalone?'demo':'local',generation=0,exportable=null,kept={local:null,demo:null},intent=null;
 const changeSource=s=>{if(source!==s){kept[source]={group:groups.value,context:ctx.value};source=s;refresh(true)}};
 const localB=btn('Your observations',()=>changeSource('local')),demoB=btn('Example history',()=>changeSource('demo'));if(!opts.standalone)switches.append(localB);switches.append(demoB,btn('Refresh',()=>refresh(false)));host.append(scope,switches,tabs,filters,status,art,actions,offers);
 const tb=modes.map(m=>{const b=btn(m.label,()=>{mode=m.id;render()});b.dataset.evMode=m.id;tabs.append(b);return b});
 const dialog=make('dialog'),close=btn('Close plate',()=>dialog.close()),zoom=make('div','ev-zoom');dialog.append(close,zoom);host.append(dialog);
 const enlarge=btn('Full research plate',()=>{if(exportable){zoom.innerHTML=exportable.svg;dialog.showModal()}}),download=btn('Save SVG',()=>{if(exportable)saveFile(exportable.name,exportable.svg,'image/svg+xml')});actions.append(enlarge,download);
 function controls(){localB.setAttribute('aria-pressed',String(source==='local'));demoB.setAttribute('aria-pressed',String(source==='demo'));tb.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.evMode===mode)))}
 function render(){controls();art.replaceChildren();exportable=null;enlarge.disabled=download.disabled=true;if(!h||!h.groups.length){art.append(make('h3','','NO OBSERVATIONS YET'),make('p','','Your journal remains unchanged. Open the example to inspect the expressions.'));return}
  const m=modes.find(x=>x.id===mode),focus=groups.value||h.groups[0].code,context=ctx.value||'ALL';const b=M.bundle(h,focus,context,null);art.dataset.mode=mode;art.append(make('h3','',m.title),make('p','',names.get(focus)+' · '+focus+(m.id==='constellation'?' · all complete contexts':' · '+context.replace('|',' / '))));if(m.advanced)art.append(make('p','ev-scope','ADVANCED FEATURE PREVIEW · NOT A PAYWALL'));m.view(art,b,code=>{if(h.groups.some(g=>g.code===code)){groups.value=code;render()}});
  const svg=V.render(m.i,b);exportable={svg,name:(source==='demo'?'EXAMPLE_':'MASKED_LOCAL_')+m.id.toUpperCase()+'.svg'};enlarge.disabled=download.disabled=false;
 }
 async function refresh(switched){const g=++generation;h=null;exportable=null;groups.replaceChildren();scope.textContent=source==='demo'?'SYNTHETIC EXAMPLE · NEVER SAVED TO JOURNAL':'LOCAL OBSERVATIONS · READ ONLY';status.textContent='Reading evidence…';render();
  try{let raw,stash;if(source==='demo'){raw=DEMO;stash=DEMO.stash}else{const get=opts.read||(async function(){return {stash:loadStash(),sessions:await dbGetAll()}});const loaded=await get();if(g!==generation)return;stash=loaded.stash;raw=dataOnly(stash,loaded.sessions)}
   if(g!==generation)return;const next=M.history(raw);h=next;names=labelMap(stash,h,source==='demo');for(const v of h.groups)groups.add(new Option(v.code+' · '+names.get(v.code)+' · '+v.records.length+' obs',v.code));let saved=kept[source];if(saved&&h.groups.some(v=>v.code===saved.group))groups.value=saved.group;else if(h.groups.length)groups.value=h.groups.find(v=>v.records.length)?.code||h.groups[0].code;ctx.value=saved?.context||(source==='demo'?'FLOWER|AM':'ALL');if(!ctx.value)ctx.value='ALL';status.textContent=h.groups.length?'Select an exact context for Stability and Tag Traces.':'No recorded specimen groups. Example mode is available.';render();
  }catch(e){if(g!==generation)return;status.textContent='Evidence unavailable: unsupported or duplicate identifiers, record limit or journal read failure. Existing records were not changed.';h=null;render()}}
 groups.onchange=()=>{kept[source]={group:groups.value,context:ctx.value};render()};ctx.onchange=()=>{kept[source]={group:groups.value,context:ctx.value};render()};
 const planToggle=btn('View proposed plans',()=>{offers.hidden=!offers.hidden;planToggle.textContent=offers.hidden?'View proposed plans':'Hide proposed plans'});actions.append(planToggle);offers.hidden=true;
 offers.append(make('h3','','COMMERCIAL RESEARCH PREVIEW'),make('p','','Proposed test offers only. All preview instruments remain accessible. No account, purchase, payment or subscription is created. Your journal and raw backup always remain yours.'));
 const boxes=make('div','ev-offers');for(const [label,price,copy]of [['EXPLORER','FREE','Journal, backup/export, basic fingerprint and context overview.'],['PERSONAL','$4.99 / mo','Advanced graphical views, maturation, tag traces and SVG plates.'],['FOUNDER','$39 once','Proposed one-time personal license for the advanced suite.']])boxes.append(append(make('div'),make('strong','',label),make('p','',price),make('p','',copy)));offers.append(boxes,make('p','','Voluntary local intent check (not a sale): which offer would you choose?'));
 const choices=make('div','ev-tabs'),receipt=make('p','ev-detail','No choice recorded.'),saveChoice=btn('Save choice JSON',()=>{if(intent)saveFile('LS_COMMERCIAL_INTENT.json',JSON.stringify({scope:'VOLUNTARY_LOCAL_INTENT_NOT_SALE',offer:intent,previewVersion:'1.0'},null,2),'application/json')});saveChoice.disabled=true;
 for(const [k,l]of [['EXPLORER','Free'],['PERSONAL','Monthly'],['FOUNDER','One-time'],['NONE','Not now']])choices.append(btn(l,()=>{intent=k;choices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===l)));receipt.textContent='Choice: '+l+'. Only held in this page until you save or leave.';saveChoice.disabled=false}));offers.append(choices,receipt,saveChoice);
 controls();new MutationObserver(()=>{if(!page.hidden&&source==='local')refresh(false)}).observe(page,{attributes:true,attributeFilter:['hidden']});if(!page.hidden||opts.standalone)refresh(true);return host;
}
return {mount,dataOnly,labelMap,modes};
})();
