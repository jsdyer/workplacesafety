"""Reduce Ontario's completed-case field visit workbooks to non-identifying cells."""
import re, json, sys, gzip, html, hashlib, zipfile, csv
from pathlib import Path
from collections import Counter
from datetime import date, datetime, timedelta
from urllib.request import urlopen, Request

DATASET = 'occupational-health-and-safety-field-visits-workplaces-visited-and-orders-issued'
CATALOG = 'https://data.ontario.ca/api/3/action/package_show?id=' + DATASET
KEYS = ['FIELD VISIT DATE','FIELD VISIT TYPE','CASE TYPE','CASE STATUS','POSTAL CODE',
        'PRIMARY NAICS','ORDER TYPE','ORDER STATUS']

def cells(book):
    """The historical publisher exports cells as shared strings and numbers.
    Reject unsupported schemas rather than treating changed fields as zeros.
    """
    with zipfile.ZipFile(book) as z:
        raw = z.read('xl/sharedStrings.xml').replace(b'<t/>', b'<t></t>')
        strings = [html.unescape(v.decode()).strip() for v in re.findall(rb'<si><t[^>]*>([^<]*)</t></si>', raw)]
        assert len(strings)==int(re.search(rb'uniqueCount="(\d+)"',raw)[1]), book
        with z.open('xl/worksheets/sheet1.xml') as f:
            tail=b''
            index=None
            while chunk:=f.read(1<<20):
                *rows,tail=(tail+chunk).split(b'</row>')
                for row in rows:
                    if index is None:
                        fields={strings[int(v)].strip().upper():k for k,v in re.findall(rb'<c r="([A-Z]+)\d+"[^/>]*><v>(\d+)</v>',row)}
                        index={fields[k]:i for i,k in enumerate(KEYS)}
                        pat=re.compile(rb'<c r="(['+b''.join(index)+rb'])\d+"([^/>]*)><v>([^<]*)</v>')
                        continue
                    values=['']*len(KEYS)
                    for k,props,v in pat.findall(row):
                        values[index[k]]=strings[int(v)] if b't="s"' in props else v.decode()
                    if values[0]:
                        yield values
                    elif b'<v>' in row:
                        raise ValueError('Unrecognized date column')

def extract(book,year,cache):
    out=Counter()
    months={}
    for when,visit,case,status,postal,industry,order,disposition in cells(book):
        if when not in months:
            day=datetime.strptime(when,'%d/%m/%Y').date() if '/' in when else date(1899,12,30)+timedelta(days=int(float(when)))
            assert day.year==year, (year,day)
            months[when]=day.month
        area=postal[:1].upper()
        area=area if area in ('K','L','M','N','P') else '?'
        sector=industry[:2] if industry[:2].isdigit() else '?'
        out[(months[when],visit,case,status,area,sector,order,disposition)]+=1
    assert sum(out.values())>75000 and len(set(months.values()))==12
    with gzip.open(cache,'wt',newline='') as f:
        csv.writer(f).writerows((*r,n) for r,n in sorted(out.items()))
    print(year,sum(out.values()),len(out),flush=True)

def get(url):
    if not url.startswith(('https://data.ontario.ca/', 'https://files.ontario.ca/')): raise ValueError(url)
    with urlopen(Request(url,headers={'User-Agent':'CoolCode Workplace Safety (https://coolcode.ca/workplacesafety/)'}),timeout=150) as r:
        return r.read()

def run(cache):
    cache.mkdir(exist_ok=True)
    meta=cache/'meta.json'
    if not meta.exists(): meta.write_bytes(get(CATALOG))
    doc=json.loads(meta.read_bytes())
    data=doc.get('result',doc)
    assert data['license_id']=='OGL-ON-1.0'
    for i,v in enumerate(data['resources']):
        if not v['url'].endswith('.xlsx'):continue
        year=int(v['name'])
        if not 2012<=year<=2025:continue
        raw=cache/f'raw{i}.xlsx'
        rows=cache/f'{year}.csv.gz'
        if rows.exists(): continue
        if not raw.exists(): raw.write_bytes(get(v['url']))
        try:
            extract(raw,year,rows)
        except Exception as e:
            print(year,type(e).__name__,str(e)[:90],flush=True)
    assert all((cache/f'{y}.csv.gz').exists() for y in range(2012,2026))
if __name__=='__main__':run(Path(sys.argv[1]))
