"""Ten-minute windows, level 8, 6+ menu items with nutrition 8, no tips or extra events."""
from random import Random
import math,statistics,csv
from pathlib import Path
rng=Random(20261224)
N=100000
scenarios={'current':[], 'all':[], 'no_delivery':[], 'machine_only':[], '80pct':[]}
weights=[50,25,15,28,22]
for _ in range(N):
    totals=dict.fromkeys(scenarios,0)
    walks=sum(rng.random()<.35 for i in range(10))
    for i,t in enumerate(rng.choices(range(5),weights=weights,k=5+walks)):
        walk=i>=5
        qty=sum(rng.randint(1,t+2) for _ in range([1,2,3,4,6][t]))
        urgent=walk or rng.random()<.4
        delivery=not walk and rng.random()<.3
        far=delivery and rng.random()<.1
        old=math.ceil(([1,2,3,4,6][t]+3*urgent)*(8 if far else 3.6 if delivery else 1))+qty*6
        reward=([4,8,16,32,64][t]+12*urgent)*(10 if far else 5 if delivery else 1)+qty*24
        totals['current']+=old
        totals['all']+=reward
        if not delivery:totals['no_delivery']+=reward
        if not walk:totals['machine_only']+=reward
        if rng.random()<.8:totals['80pct']+=reward
    for s in scenarios:scenarios[s].append(totals[s])
out=Path(__file__).resolve().parents[2]/'outputs/otc-economy-s2'
with (out/'simulation.csv').open('w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f)
    w.writerow(['scenario','windows','mean','p10','median','p90','Pr(>=2000)'])
    for name,results in scenarios.items():
        results.sort()
        row=[name,N,round(statistics.mean(results),1),results[N//10],statistics.median(results),results[9*N//10],sum(x>=2000 for x in results)/N]
        print(*row)
        w.writerow(row)
