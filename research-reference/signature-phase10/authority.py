import math, random, statistics as s

def authority(rows, alpha=.05, tests=1):
    # rows: independent units, context, binary characteristic, bounded rating [0,1]
    if not 0<alpha<1 or tests<1: raise ValueError('invalid error budget')
    groups={}; ids=set()
    for uid,context,x,y in rows:
        if uid in ids or x not in (0,1) or not isinstance(y,(int,float)) or not math.isfinite(y) or not 0<=y<=1: return None
        ids.add(uid); groups.setdefault(context,[[],[]])[x].append(y)
    if not groups or any(min(map(len,g))<5 for g in groups.values()): return None
    w=1/len(groups)
    delta=sum(w*(s.mean(g[1])-s.mean(g[0])) for g in groups.values())
    radius=math.sqrt(math.log(2*tests/alpha)/2*sum(w*w*(1/len(g[0])+1/len(g[1])) for g in groups.values()))
    return delta,radius,abs(delta)>radius

def run():
    def fixture(groups): return [(i,c,x,y) for i,(c,x,y) in enumerate(groups)]
    paradox=fixture([('A',1,.75)]*80+[('A',0,1)]*20+[('B',1,0)]*20+[('B',0,.25)]*80)
    assert abs(authority(paradox)[0]+.25)<1e-9
    assert authority([]) is None
    assert authority(paradox+[paradox[0]]) is None
    assert authority(fixture([('A',1,1)]*100)) is None
    assert authority(fixture([('A',1,1)]*100+[('A',0,0)]*100))[2]
    assert authority(fixture([('A',1,float('nan'))]*10)) is None
    assert authority(paradox,tests=20)[1]>authority(paradox)[1]
    assert authority(list(reversed(paradox)))==authority(paradox)
    print('8/8 deterministic tests passed')
    print('context reversal',authority(paradox))
    rng=random.Random(44)
    for n in (10,50,100,500):
        null=power=0
        for _ in range(1000):
            for effect in (0,.4):
                rows=fixture([('A',x,int(rng.random()<(.3+effect*x))) for x in (0,1) for i in range(n)])
                flag=authority(rows,tests=16)[2]
                if effect: power+=flag
                else: null+=flag
        print('per group',n,'null assertions',null,'effect assertions',power,'of 1000 each')
if __name__=='__main__':run()
