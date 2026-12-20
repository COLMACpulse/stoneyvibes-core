"""Offline research kernel. Conditional inference is not verified independence."""
import math, statistics as st, collections, json, sys
import hardened as h
import kernel as old
from authority import authority
AXES=h.AXES

def valid(x):
 return type(x) in (int,float) and 0<=x<=1

def rating(r):
 if not isinstance(r,dict): return None
 v=r.get('rate')
 if type(v) not in (str,int,float): return None
 try: x=float(v)
 except (ValueError,OverflowError): return None
 return (x-1)/4 if 1<=x<=5 else None

def axes(r):
 if not isinstance(r,dict): return {}
 # Only positive mood tags are explicit observations; omission is not absence.
 m=r.get('mood'); t=r.get('terpenes'); out={}
 if isinstance(m,list):
  for k in m:
   if isinstance(k,str) and k in old.TAGS: out['mood:'+k]=1
 if isinstance(t,dict):
  for k in old.TERPS:
   v=t.get(k)
   if isinstance(v,str) and v in old.LEVEL: out['perceived:'+k]=old.LEVEL[v]
 return out

def reconcile(exports):
 groups=collections.defaultdict(list); rejected=0
 if not isinstance(exports,(list,tuple)): exports=[]; rejected=1
 for e in exports:
  if not isinstance(e,dict) or not isinstance(e.get('sessions'),list): rejected+=1; continue
  for r in e['sessions']:
   if not isinstance(r,dict) or not isinstance(r.get('id'),str) or not r['id'].strip(): rejected+=1; continue
   groups[r['id']].append(r)
 rows=[]; conflicts=[]; invalid=0
 for sid,rs in sorted(groups.items()):
  fields=collections.defaultdict(set)
  for r in rs:
   for k in ('stashId','consumptionMode','timeContext'):
    v=r.get(k)
    if isinstance(v,str) and v.strip(): fields[k].add(v)
    elif v not in (None,''): invalid+=1
   v=r.get('createdAt')
   if type(v)==int and 0<v<253402300800000: fields['createdAt'].add(v)
   elif v is not None: invalid+=1
   y=rating(r)
   if y is not None: fields['rating'].add(y)
   elif r.get('rate') not in (None,''): invalid+=1
   m=r.get('mood')
   if isinstance(m,list) and m and all(isinstance(x,str) for x in m): fields['mood'].add(tuple(sorted(set(m))))
   elif m not in (None,[]): invalid+=1
   for k,v in axes(r).items():
    if k.startswith('perceived:'): fields[k].add(v)
  row={'id':sid,'axes':{}}
  for k,vs in sorted(fields.items()):
   if len(vs)>1: conflicts.append((sid,k)); continue
   v=next(iter(vs))
   if k=='mood': row['axes'].update(axes({'mood':list(v)}))
   elif k.startswith('perceived:'): row['axes'][k]=v
   else: row[k]=v
  rows.append(row)
 return rows,{'accepted_ids':len(rows),'duplicate_copies':sum(len(v)-1 for v in groups.values()),'conflicting_fields':len(conflicts),'invalid_fields':invalid,'rejected_records_or_exports':rejected}

def profile(rows):
 out={}
 for k in AXES:
  values=[]; units=collections.defaultdict(list); likes=collections.defaultdict(list); unlinked=0
  for r in rows:
   x=r['axes'].get(k)
   if not valid(x): continue
   values.append(x); u=r.get('stashId'); y=r.get('rating')
   if u:
    units[u].append(x)
    if valid(y) and y>=.75: likes[u].append(x)
   else: unlinked+=1
  mean=lambda xs: st.mean(xs) if xs else None
  out[k]={'session_mean':mean(values),'specimen_mean':mean([st.mean(v) for v in units.values()]),'high_rated_specimen_mean':mean([st.mean(v) for v in likes.values()]),'sessions':len(values),'specimens':len(units),'high_rated_specimens':len(likes),'unlinked':unlinked,'status':'DESCRIPTIVE_ONLY' if values else 'UNKNOWN'}
  if k.startswith('mood:'):
   out[k]['session_mean']=out[k]['specimen_mean']=out[k]['high_rated_specimen_mean']=None
   out[k]['status']='POSITIVE_TAG_COUNT_ONLY' if values else 'UNKNOWN'
 return out

def similarity(a,b):
 if not isinstance(a,dict) or not isinstance(b,dict): return {'status':'UNKNOWN','coverage':0,'similarity':None}
 # Mood positives alone cannot support meaningful distance; compare six ordinal axes.
 keys=[k for k in AXES if k.startswith('perceived:')]
 pairs=[(a[k],b[k]) for k in keys if valid(a.get(k)) and valid(b.get(k))]
 return {'status':'DESCRIPTIVE_ONLY' if len(pairs)>=2 else 'UNKNOWN','similarity':100*(1-st.mean(abs(x-y) for x,y in pairs)) if len(pairs)>=2 else None,'coverage':len(pairs)/len(keys),'shared_axes':len(pairs),'universe':'six perceived ordinal axes'}

def evidence(rows,alpha=.05,tests=16):
 fail=lambda reason:{'status':'UNKNOWN','reason':reason}
 if not h.budget(alpha,tests) or alpha>.05: return fail('invalid budget')
 if not isinstance(rows,(list,tuple)): return fail('invalid rows')
 groups=collections.defaultdict(list); seen=set()
 for r in rows:
  if not isinstance(r,(list,tuple)) or len(r)!=5 or not all(isinstance(v,str) and v.strip() for v in r[:3]) or type(r[3])!=int or r[3] not in (0,1) or not valid(r[4]): return fail('invalid raw observation')
  sid,u,c,x,y=r
  if sid in seen: return fail('duplicate session')
  seen.add(sid); groups[u].append((c,x,y))
 collapsed=[]
 for u,g in sorted(groups.items()):
  if len({(c,x) for c,x,y in g})!=1: return fail('mixed unit')
  c,x,_=g[0]; collapsed.append((u,c,x,st.mean(y for c,x,y in g)))
 result=authority(collapsed,alpha,tests)
 if result is None: return fail('insufficient comparable units')
 d,r,passed=result
 return {'status':'UNKNOWN','reason':'independence not verified','conditional_gate_pass':passed,'delta':d,'radius':r,'declared_units':len(collapsed)}

def drift(a,b,alpha=.05,tests=16):
 fail=lambda reason:{'status':'UNKNOWN','reason':reason}
 if not h.budget(alpha,tests) or alpha>.05: return fail('invalid budget')
 if not isinstance(a,dict) or not isinstance(b,dict) or set(a)&set(b): return fail('invalid or overlapping units')
 if min(len(a),len(b))<10 or not all(isinstance(k,str) and k.strip() and valid(v) for k,v in [*a.items(),*b.items()]): return fail('insufficient or invalid units')
 d=st.mean(b.values())-st.mean(a.values()); r=math.sqrt(math.log(2*tests/alpha)/2*(1/len(a)+1/len(b)))
 return {'status':'UNKNOWN','reason':'chronology and independence not verified','delta':d,'radius':r,'conditional_gate_pass':abs(d)>r}

def run(exports):
 rows,audit=reconcile(exports)
 return {'schema':'my-signature/2-research','audit':audit,'rated_sessions':sum('rating' in r for r in rows),'profile':profile(rows),'assertion_authority':'UNKNOWN','drift_authority':'UNKNOWN'}
if __name__=='__main__': print(json.dumps(run([json.load(open(p)) for p in sys.argv[1:]]),indent=2,allow_nan=False))
