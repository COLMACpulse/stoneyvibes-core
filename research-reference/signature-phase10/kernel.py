"""Offline descriptive signature kernel. No causal or product recommendations."""
import json, math, statistics as st, collections, sys
from authority import authority
from independent import collapse

def valid(x): return type(x) in (int,float) and math.isfinite(x) and 0<=x<=1

def reconcile(exports):
    groups=collections.defaultdict(list)
    for e in exports:
        for r in e.get('sessions',[]):
            if isinstance(r,dict) and isinstance(r.get('id'),str) and r['id']: groups[r['id']].append(r)
    rows=[]; conflicts=[]
    for sid,records in sorted(groups.items()):
        merged={'id':sid}; bad=False
        for k in ('createdAt','stashId','rate','mood','terpenes','consumptionMode','timeContext'):
            vals=[r[k] for r in records if k in r and r[k] not in (None,'',[],{})]
            if k=='rate': vals=[str(v) for v in vals]
            if k=='mood': vals=[sorted(set(v)) if isinstance(v,list) else v for v in vals]
            if vals and any(v!=vals[0] for v in vals): bad=True
            elif vals: merged[k]=vals[0]
        if bad: conflicts.append(sid)
        else: rows.append(merged)
    return rows, {'unique_ids':len(groups),'accepted':len(rows),'conflicts':conflicts,'duplicate_copies':sum(len(v)-1 for v in groups.values())}

def rating(r):
    try: x=float(r.get('rate',''))
    except (ValueError,TypeError): return None
    return (x-1)/4 if math.isfinite(x) and 1<=x<=5 else None

TAGS=('CALM','MELLOW','QUIET','SOCIAL','FOCUSED','CREATIVE','HEAVY','PISSED','WIRED','CLEAR')
TERPS=('MYRCENE','CARYOPHYLLENE','LIMONENE','PINENE','LINALOOL','TERPINOLENE')
LEVEL={'NOT_PRESENT':0,'BACKGROUND':1/3,'NOTICEABLE':2/3,'DOMINANT':1}
def axes(r):
    m=r.get('mood'); t=r.get('terpenes'); out={}
    if isinstance(m,list) and m and all(isinstance(x,str) for x in m): out.update({f'mood:{k}':int(k in m) for k in TAGS})
    if isinstance(t,dict): out.update({f'perceived:{k}':LEVEL[t[k]] for k in TERPS if isinstance(t.get(k),str) and t[k] in LEVEL})
    return out

def profile(rows):
    result={}
    for k in [f'mood:{x}' for x in TAGS]+[f'perceived:{x}' for x in TERPS]:
        units=collections.defaultdict(list); rated=collections.defaultdict(list)
        for r in rows:
            x=axes(r).get(k); u=r.get('stashId'); y=rating(r)
            if not u or not valid(x): continue
            units[u].append(x)
            if y is not None and y>=.75: rated[u].append(x)
        means=[st.mean(v) for v in units.values()]; likes=[st.mean(v) for v in rated.values()]
        result[k]={'observed':st.mean(means) if means else None,'high_rated_description':st.mean(likes) if likes else None,'specimens':len(means),'high_rated_specimens':len(likes),'preference_assertion':'UNKNOWN'}
    return result

def similarity(a,b):
    keys=set(a)|set(b); pairs=[(a[k],b[k]) for k in sorted(keys) if valid(a.get(k)) and valid(b.get(k))]
    return {'similarity':100*(1-st.mean(abs(x-y) for x,y in pairs)) if len(pairs)>=2 else None,'shared_axes':len(pairs),'coverage':len(pairs)/len(keys) if keys else 0}

def evidence(rows,alpha=.05,tests=16):
    # Explicit independent unit identifiers required; never infer independence from stash ID.
    collapsed=collapse(rows)
    result=authority(collapsed,alpha,tests) if collapsed is not None else None
    return {'status':'UNKNOWN'} if result is None else {'status':'SUPPORTED_ASSOCIATION' if result[2] else 'UNKNOWN','delta':result[0],'radius':result[1],'independent_units':len(collapsed)}

def drift(a,b,alpha=.05,tests=16):
    # Inputs must be disjoint, independently sampled bounded unit means.
    if min(len(a),len(b))<10 or not all(valid(x) for x in [*a,*b]): return {'status':'UNKNOWN'}
    d=st.mean(b)-st.mean(a); radius=math.sqrt(math.log(2*tests/alpha)/2*(1/len(a)+1/len(b)))
    return {'status':'CHANGE_SUPPORTED' if abs(d)>radius else 'UNKNOWN','delta':d,'radius':radius}

def run(exports):
    rows,audit=reconcile(exports)
    return {'schema':'my-signature-kernel/1','audit':audit,'rated_sessions':sum(rating(r) is not None for r in rows),'profile':profile(rows),'authority':'UNKNOWN: independent units and matched contexts not established','drift':'UNKNOWN: independent time windows not established'}
if __name__=='__main__':
    print(json.dumps(run([json.load(open(p)) for p in sys.argv[1:]]),indent=2,allow_nan=False))
