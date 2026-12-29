"""Pluie des campings et des chantiers en France, pour /campings-artisans. Usage : python france_saisons_humides.py . pluie_mensuelle.npz"""
import sys, json
sys.path[:0]=[sys.argv[1],sys.argv[1]+'/../scripts']
import numpy as np,pandas as pd
from etape1_entreprises import saison,fenetre
from risk_price import prudent_probability
D=dict(np.load(sys.argv[2]))
ev=pd.read_csv(sys.argv[1]+'/data/candidats_evalues.csv',dtype={'touche':str},keep_default_na=False).drop_duplicates(['i','j'])
rang={tuple(c):n for n,c in enumerate(D['cases'])}
V=[('Vannes',47.7,-2.8),('Biarritz',43.5,-1.5),('Argelès',42.5,3.0),('Annecy',45.9,6.1),('Lille',50.6,3.1),('Rennes',48.1,-1.7),('Lyon',45.8,4.8),('Toulouse',43.6,1.4),('Strasbourg',48.6,7.7),('Paris',48.9,2.3)]
M='janv févr mars avril mai juin juil août sept oct nov déc'.split();O=[]
for nom,la,lo in V:
    d=np.hypot(ev.lat-la,(ev.lon-lo)*np.cos(np.radians(la))); r=ev.loc[d.idxmin()]; p=D['mm'][:,rang[(r.i,r.j)]].astype(float)
    x=[]
    for b in ('camping','chantier'):
        m,du=fenetre(b,r.lat,p); t=saison(p,m,du); g=np.round((t/t[:22].mean()-1)*100).astype(int); h=t>=1.3*t[:22].mean()
        k,K=int(h[:22].sum()),int(h.sum())
        x.append(dict(mois=f'{M[m]} à {M[(m+du-1)%12]}',mm=round(t[:22].mean()),avant=k,apres=K-k,prix22=round(100*(prudent_probability(k,22)+.2*k/22),1),k44=K,prix44=round(100*(prudent_probability(K,44)+.2*K/44),1),annees=[1982+i for i in range(44) if h[i]]))
    O.append(dict(nom=nom,km=round(d.min()*111),camping=x[0],chantier=x[1])); print(nom,round(d.min()*111),'km',x)
