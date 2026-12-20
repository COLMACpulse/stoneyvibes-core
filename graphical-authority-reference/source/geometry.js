/* GEA v1 — presentation geometry only. Not a classifier or chemical model. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GEA=api})(globalThis,function(){
'use strict';
const STATES=['Creative','Social','Sleep','Body','Calm'];
const BLEND=['Uplift','Calm','Sedation','Clarity','Steady'];
const PALETTE={Creative:'#d9b75d',Social:'#a6c3cc',Sleep:'#b88faf',Body:'#c7a27b',Calm:'#a3b078',Uplift:'#d9b75d',Sedation:'#b88faf',Clarity:'#a6c3cc',Steady:'#a3b078'};
const finite=x=>typeof x==='number'&&Number.isFinite(x), valid=(x,min,max)=>finite(x)&&x>=min&&x<=max;
const polar=(cx,cy,r,i,n=5)=>{const a=-Math.PI/2+2*Math.PI*i/n;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]}
function profile(v){return Array.isArray(v)&&v.length===5&&v.every(x=>valid(x,0,100))}
function projection(v,cx,cy,R){if(!profile(v))return null;const sum=v.reduce((a,b)=>a+b,0);if(!sum)return null;let x=0,y=0;v.forEach((a,i)=>{const [u,w]=polar(0,0,1,i);x+=a*u/sum;y+=a*w/sum});return {x:cx+R*x,y:cy+R*y,concentration:Math.hypot(x,y),sum}}
function dominant(v){if(!profile(v))return {state:null,score:null,reason:'incomplete'};const max=Math.max(...v);if(max===0)return {state:null,score:null,reason:'zero signal'};const hits=v.reduce((a,x,i)=>x===max?[...a,i]:a,[]);return hits.length===1?{state:STATES[hits[0]],score:max,reason:null}:{state:null,score:max,reason:'tied maximum'}}
function counts(rows){const result=Object.fromEntries(STATES.map(s=>[s,0]));let unclassified=0;const seen=new Set();for(const r of rows){if(seen.has(r.id))throw Error('duplicate specimen ID');seen.add(r.id);const d=dominant(r.profile);if(d.state)result[d.state]++;else unclassified++}return {counts:result,unclassified,total:rows.length,classified:rows.length-unclassified}}
function radar(values,cx,cy,R){if(!profile(values))return null;return values.map((v,i)=>polar(cx,cy,R*v/100,i))}
function frequency(k,n){return Number.isInteger(k)&&Number.isInteger(n)&&n>0&&k>=0&&k<=n?k/n:null}
function constellation(r,box){const c=frequency(r.calm,r.n),f=frequency(r.focus,r.n);if(c===null||f===null)return null;return{x:box.x+box.w*c,y:box.y+box.h*(1-f),calm:c,focus:f}}
function relation(a,b){const A=constellation(a,{x:0,y:0,w:1,h:1}),B=constellation(b,{x:0,y:0,w:1,h:1});if(!A||!B||a.id===b.id)return null;const distance=Math.hypot(A.calm-B.calm,A.focus-B.focus);return {distance,similarity:100*(1-distance/Math.SQRT2),edge:a.n>=2&&b.n>=2&&distance<=.25}}
function calibration(row){if(!Number.isInteger(row.n)||row.n<0)return {state:'Unknown',value:null};if(row.n===0)return {state:'No observations',value:null};if(!valid(row.coefficient,-1,1))return {state:'Coefficient unavailable',value:null};return{state:row.coefficient===0?'Neutral':row.coefficient<0?'Opposite alignment':'Matching alignment',value:row.coefficient}}
/* Deterministic label placement: never move data marks. Try eight candidates, reserve plot bounds and all earlier boxes; fall back to numbered callout list. Character estimate intentionally conservative; renderer can supply measured widths. */
function placeLabels(points,bounds,measure=s=>s.length*8.2+16){const placed=[],unplaced=[];const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;const blockers=points.map(p=>({x:p.x-8,y:p.y-8,w:16,h:16}));for(const p of points){const w=measure(p.label),h=22,o=12;const candidates=[[p.x+o,p.y-h-o],[p.x+o,p.y+o],[p.x-w-o,p.y-h-o],[p.x-w-o,p.y+o],[p.x-w/2,p.y-h-o],[p.x-w/2,p.y+o],[p.x+o,p.y-h/2],[p.x-w-o,p.y-h/2]];const found=candidates.map(([x,y])=>({x,y,w,h,id:p.id,label:p.label,px:p.x,py:p.y})).find(r=>r.x>=bounds.x&&r.y>=bounds.y&&r.x+r.w<=bounds.x+bounds.w&&r.y+r.h<=bounds.y+bounds.h&&![...placed,...blockers].some(b=>overlap(r,b)));if(found)placed.push(found);else unplaced.push(p.id)}return{placed,unplaced}}
return{STATES,BLEND,PALETTE,polar,profile,projection,dominant,counts,radar,frequency,constellation,relation,calibration,placeLabels};
});
