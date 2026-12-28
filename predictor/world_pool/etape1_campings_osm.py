"""Usage : dans DOSSIER_TRAVAIL, après avoir téléchargé ql.tsv (requête dans README.md).
campings.csv : lat,lon seulement (centre du rectangle englobant, comme « out center » d'Overpass)."""
import csv,pandas as pd,shapely
csv.field_size_limit(10**9);D={};bad=0
with open('ql.tsv') as f:
    next(f)
    for l in f:
        o,w=l.rstrip('\n').split('\t');w=w.split('^^')[0].strip('"');k=tuple(o.strip('<>').split('/')[-2:])
        try: x0,y0,x1,y1=shapely.from_wkt(w).bounds;D[k]=((y0+y1)/2,(x0+x1)/2)
        except Exception as e: bad+=1
print(len(D),'illisibles',bad,pd.Series([k[0] for k in D]).value_counts().to_dict())
pd.DataFrame(sorted(D.values()),columns=['lat','lon']).round(6).to_csv('campings.csv',index=False)
