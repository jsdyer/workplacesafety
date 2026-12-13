"""Produce the small derived edition shipped with the site."""
from collections import defaultdict, Counter
from pathlib import Path
import sys, json, csv, gzip, hashlib
ROOT=Path(__file__).resolve().parents[1]

def code(label):
    tag=label.lower().strip()
    if tag in ('','null','n/a'):return 0
    if tag.startswith(('stop use/stop work','stop a057','stop work','stop use')):return 1
    if tag=='time based order':return 2
    if tag=='forthwith order':return 3
    if tag=='time unknown order':return 4
    if tag.startswith(('plan order','plan a057')):return 5
    if tag.startswith('requirement'):return 6
    return 7

def publish(cache,output=ROOT/'web/ontario.json',partial=False):
    src=json.loads((cache/'meta.json').read_text())
    data=src.get('result',src)
    d={'years':{}}
    for i,r in enumerate(data['resources']):
        if not r['url'].endswith('.xlsx'): continue
        y=r['name']
        if not 2012<=int(y)<=2025:continue
        f=cache/(y+'.csv.gz')
        if not f.exists() and partial: f=cache/('f'+y+'.csv.gz')
        if not f.exists() and partial: continue
        counts=Counter()
        cells=defaultdict(lambda:[0]*12)
        with gzip.open(f,'rt') as handle:
            for m,visit,case,status,area,sector,label,disp,v in csv.reader(handle):
                n=int(v)
                assert area in ('K','L','M','N','P','?') and status.lower()=='closed', (y,status)
                sect={'32':'31','33':'31','45':'44','49':'48'}.get(sector,sector)
                c={'inspection':1,'investigation':2,'consultation':3}.get(case.lower(),4)
                cells[(area,sect,c,code(label))][int(m)-1]+=n
                counts[label]+=n
        print(y,sum(counts.values()),[(k,code(k)) for k in sorted(counts)],flush=True)
        assert len(cells)>100 and len(counts)>=6 and sum(counts.values())>75000
        d['years'][y]=dict(url=r['url'],sha256=hashlib.sha256((cache/f'raw{i}.xlsx').read_bytes()).hexdigest(),
            rows=sum(counts.values()),data=[[*k,v] for k,v in sorted(cells.items())])
    assert partial or sorted(map(int,d['years']))==list(range(2012,2026))
    output.write_text(json.dumps(d,separators=(',',':'))+'\n')
if __name__=='__main__':publish(Path(sys.argv[1]))
