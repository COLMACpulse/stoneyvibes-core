"""Fail-closed research facade; no verified independence authority exists yet."""
import kernel as old
import math, collections, statistics as st
AXES=tuple('mood:'+x for x in old.TAGS)+tuple('perceived:'+x for x in old.TERPS)
def rating(r): return None if isinstance(r.get('rate'),bool) else old.rating(r)
def axes(r):
 out=old.axes(r); m=r.get('mood')
 if isinstance(m,list) and any(not isinstance(x,str) or x not in old.TAGS for x in m): out={k:v for k,v in out.items() if not k.startswith('mood:')}
 return out

def reconcile(exports):
 groups=collections.defaultdict(list); rejected=0
 for e in exports:
  if not isinstance(e,dict) or not isinstance(e.get('sessions'),list): rejected+=1; continue
  for r in e['sessions']:
   if not isinstance(r,dict) or not isinstance(r.get('id'),str) or not r['id'].strip(): rejected+=1; continue
   groups[r['id']].append(r)
 rows=[]; conflicts=[]
 for sid,rs in sorted(groups.items()):
  merged={'id':sid}; bad=False
  for r in rs:
   for key in ('createdAt','stashId','rate','mood','terpenes','consumptionMode','timeContext'):
    v=r.get(key)
    if v in (None,'',[],{}): continue
    if key=='mood':
     if not isinstance(v,list) or not all(isinstance(x,str) for x in v): bad=True; continue
     v=sorted(set(v))
    if key=='rate':
     if rating(r) is None: bad=True; continue
     v=str(float(v))
    if key=='terpenes':
     if not isinstance(v,dict): bad=True; continue
     dest=merged.setdefault(key,{})
     for a,b in v.items():
      if not isinstance(b,str) or b not in old.LEVEL: bad=True; continue
      if a in dest and dest[a]!=b: bad=True
      else: dest[a]=b
     continue
    if key in ('stashId','consumptionMode','timeContext') and not isinstance(v,str): bad=True; continue
    if key in merged and merged[key]!=v: bad=True
    else: merged[key]=v
  if bad: conflicts.append(sid)
  else: rows.append(merged)
 return rows,{'accepted':len(rows),'conflicts':conflicts,'rejected':rejected,'duplicate_copies':sum(len(v)-1 for v in groups.values())}
def similarity(a,b):
 pairs=[(a[k],b[k]) for k in AXES if old.valid(a.get(k)) and old.valid(b.get(k))]
 return {'similarity':100*(1-st.mean(abs(x-y) for x,y in pairs)) if len(pairs)>=2 else None,'coverage':len(pairs)/len(AXES),'shared_axes':len(pairs),'status':'DESCRIPTIVE_ONLY' if len(pairs)>=2 else 'UNKNOWN'}
def budget(alpha,tests): return type(alpha) in (int,float) and 0<alpha<1 and type(tests)==int and tests>=16
def evidence(rows,alpha=.05,tests=16):
 if not budget(alpha,tests): return {'status':'UNKNOWN','reason':'invalid budget'}
 for r in rows:
  if not isinstance(r,(tuple,list)) or len(r)!=5 or type(r[3])!=int or r[3] not in (0,1) or not old.valid(r[4]) or not all(isinstance(v,str) and v.strip() for v in r[:3]): return {'status':'UNKNOWN','reason':'invalid raw observation'}
 return {'status':'UNKNOWN','reason':'independence not verified'}
def drift(a,b,alpha=.05,tests=16): return {'status':'UNKNOWN','reason':'independent disjoint windows not verified'}
def profile(rows):
 out={}
 for key in AXES:
  values=[axes(r)[key] for r in rows if key in axes(r)]
  out[key]={'session_mean':st.mean(values) if values else None,'sessions':len(values),'unlinked_sessions':sum(key in axes(r) and not r.get('stashId') for r in rows),'status':'DESCRIPTIVE_ONLY' if values else 'UNKNOWN'}
 return out
