import random, statistics, collections
from authority import authority

def collapse(rows):
    groups=collections.defaultdict(list); seen=set()
    for sid,unit,c,x,y in rows:
        if sid in seen or not unit: return None
        seen.add(sid); groups[unit].append((c,x,y))
    out=[]
    for unit,g in groups.items():
        if len({(c,x) for c,x,y in g})!=1: return None
        c,x,_=g[0]; out.append((unit,c,x,statistics.mean(y for c,x,y in g)))
    return out

def run():
    rng=random.Random(505); results=[]
    for n in (10,50,100):
        for repeats in (1,10,50):
            naive=guarded=0
            for trial in range(500):
                units=[(f'{x}-{i}', 'A',x,rng.randrange(2)) for x in (0,1) for i in range(n)]
                rows=[(f'{u}-{j}',u,c,x,y) for u,c,x,y in units for j in range(repeats)]
                naive+=authority([(sid,c,x,y) for sid,u,c,x,y in rows],tests=16)[2]
                guarded+=authority(collapse(rows),tests=16)[2]
            results.append((n,repeats,naive,guarded))
    print('units per group, repeats, naive false assertions, guarded false assertions (500 trials each)')
    for r in results: print(*r)
    a=[('1','u','A',0,0),('2','u','A',0,1)]
    assert collapse(a)==[('u','A',0,.5)]
    assert collapse(a+a) is None
    assert collapse(a+[('3','u','A',1,1)]) is None
    assert collapse([('1',None,'A',0,0)]) is None
    print('4/4 deterministic tests passed')
if __name__=='__main__':run()
