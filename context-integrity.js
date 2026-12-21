/* LIFTED STATES context preservation v1.0. Observational boundary only. */
const LSContext=(()=>{
 "use strict";
 const methods=Object.freeze(["FLOWER","VAPE","EDIBLE"]), periods=Object.freeze(["AM","MID-DAY","PM","NIGHT/SLEEP"]);
 const sessionFields=Object.freeze(["consumptionMode","consumptionModeSource","consumptionNote","vapeProfile","vapeHardware","timeContext","timeContextSource","localHour"]);
 const edibleFields=Object.freeze(["timeContext","timeContextSource","localHour"]);
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const scalar=x=>x===null||["string","number","boolean"].includes(typeof x);
 const validId=x=>typeof x==="string"&&x.length>0&&x===x.trim();
 const preserve=(raw,normalized,fields=sessionFields)=>{
  const out={...normalized};
  for(const k of fields){if(own(raw,k))out[k]=raw[k];else delete out[k];}
  return out;
 };
 function periodForHour(h){return !Number.isInteger(h)||h<0||h>23?null:h>=5&&h<12?"AM":h>=12&&h<17?"MID-DAY":h>=17&&h<21?"PM":"NIGHT/SLEEP";}
 const recordedPeriod=s=>periods.includes(s?.timeContext)?s.timeContext:null;
 const contextKey=s=>methods.includes(s?.consumptionMode)&&recordedPeriod(s)?s.consumptionMode+"|"+s.timeContext:null;
 const classify=(obj,k,allowed)=>!own(obj,k)?"ABSENT":obj[k]==="UNKNOWN"?"UNKNOWN":obj[k]===null?"NULL":obj[k]===""?"BLANK":allowed.includes(obj[k])?"RECORDED":"OTHER";
 function capture(selection,mode,date=new Date()){
  const h=date.getHours(),period=selection==="AUTO"?periodForHour(h):periods.includes(selection)?selection:null;
  return {timeContext:period||"UNKNOWN",timeContextSource:period?(selection==="AUTO"?"CAPTURE_LOCAL_CLOCK":"USER_SELECTED"):"UNRECORDED",localHour:h,consumptionMode:methods.includes(mode)?mode:"UNKNOWN",consumptionModeSource:methods.includes(mode)?"USER_SELECTED":"UNRECORDED"};
 }
 function validBackup(payload){
  if(!payload||!["V1","V2"].includes(payload.version))return false;
  return ["stash","sessions","edibles"].every(k=>{
   const rows=payload[k];if(!Array.isArray(rows))return false;
   const seen=new Set();
   for(const r of rows){
    if(!r||typeof r!=="object"||Array.isArray(r)||!validId(r.id)||seen.has(r.id))return false;
    seen.add(r.id);
    // createdAt is the IndexedDB index. Refuse invisible/unindexable session rows before replacement.
    if(k==="sessions"&&(!Number.isFinite(r.createdAt)||r.createdAt<0))return false;
    const fields=k==="sessions"?sessionFields:k==="edibles"?edibleFields:[];
    if(fields.some(f=>own(r,f)&&!scalar(r[f])))return false;
   }
   return true;
  });
 }
 return Object.freeze({methods,periods,sessionFields,edibleFields,preserve,periodForHour,recordedPeriod,contextKey,classify,capture,validBackup});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=LSContext;
