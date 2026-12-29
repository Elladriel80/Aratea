"""Collecte pour la simulation mondiale (à lancer avec un réseau ouvert).

Usage : python etape1_collecte.py DOSSIER_TRAVAIL DOSSIER_DONNEES
Avant : placer dans DOSSIER_TRAVAIL
  spam/*.tif    SPAM 2020, surface physique (A), pluvial (R ou RFD), un GeoTIFF par culture, en hectares
  campings.csv  colonnes lat,lon : tous les tourism=camp_site d'OpenStreetMap (Overpass, out center)
DOSSIER_DONNEES doit contenir grille_fond.npz (dans data/).
Sortie, dans DOSSIER_DONNEES :
  grille_activite.npz   culture et camping par case de 0,25 degré
  candidats.csv         tirage public (graine 2026), sans nom ni adresse
  pluie_mensuelle.npz   CHIRPS v3 final, mm par mois, moyenne de chaque case, 1981-2025
"""
import sys,glob
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np,pandas as pd,rasterio
W=Path(sys.argv[1]);O=Path(sys.argv[2]);O.mkdir(exist_ok=True)
R,C=480,1440;f=np.load(O/'grille_fond.npz',allow_pickle=True);cont,ville=f['cont'],f['ville'];NOMS=[str(n) for n in f['noms']]
def case(lat,lon):
    i=np.floor((60-np.asarray(lat))/.25).astype(int);j=np.floor((np.asarray(lon)+180)/.25).astype(int)
    return i,j,(i>=0)&(i<R)&(j>=0)&(j<C)
cult=np.zeros((R,C))
T=sorted(glob.glob(str(W/'spam/*.tif')));assert T,'aucun fichier SPAM'
for t in T:
    with rasterio.open(t) as d:
        a=d.read(1,masked=True).filled(0).astype(float);a[~np.isfinite(a)|(a<0)]=0;r,c=np.nonzero(a);x,y=rasterio.transform.xy(d.transform,r,c)
    i,j,k=case(np.array(y),np.array(x));np.add.at(cult,(i[k],j[k]),a[r,c][k])
q=pd.read_csv(W/'campings.csv');camp=np.zeros((R,C));i,j,k=case(q.lat,q.lon);np.add.at(camp,(i[k],j[k]),1)
print('SPAM',len(T),'fichiers, hectares pluviaux',cult.sum(),'| campings',camp.sum())
np.savez_compressed(O/'grille_activite.npz',culture=cult.astype('float32'),camping=camp.astype('float32'))
# Nombre d'entreprises voulu par continent, puis 6 fois plus de candidats
PLAN={'agricole':dict(zip(NOMS,(90,90,120,80,80,40))),'chantier':dict(zip(NOMS,(45,50,60,40,40,15))),'camping':dict(zip(NOMS,(25,70,35,70,25,25)))}
poids={'agricole':cult,'chantier':ville,'camping':np.sqrt(camp)}
rng=np.random.default_rng(2026);L=[]
for b,p in PLAN.items():
    for n,(c,nb) in enumerate(p.items()):
        w=poids[b]*(cont==n+1);w=w.ravel()/w.sum();s=rng.choice(R*C,size=nb*6,p=w)
        L+=[(b,c,nb,o,int(z//C),int(z%C)) for o,z in enumerate(s)]
K=pd.DataFrame(L,columns=['branche','continent','voulu','ordre','i','j']);K['lat']=60-.25*(K.i+.5);K['lon']=-180+.25*(K.j+.5)
K.to_csv(O/'candidats.csv',index=False)
U=K[['i','j']].drop_duplicates().to_numpy();print(len(K),'candidats',len(U),'cases')
import os;os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='6',GDAL_HTTP_RETRY_DELAY='3',GDAL_HTTP_TIMEOUT='60',CPL_VSIL_CURL_CHUNK_SIZE='10485760')
# Copie de la FAO : le site d'origine (data.chc.ucsb.edu) ne répondait plus le 28/12/2026 au soir.
CHIRPS='https://storage.googleapis.com/fao-gismgr-chirps-v3-data/DATA/CHIRPS-V3/MAPSET/EWX2-DATA-GM/CHIRPS-V3.EWX2-DATA-GM.{y}-{m:02d}.tif'
(W/'pluie').mkdir(exist_ok=True)
def mois(ym):
    """Moyenne des 25 petites cases de CHIRPS par case de 0,25 degré, gardée dans DOSSIER_TRAVAIL/pluie pour reprendre après une coupure."""
    y,m=ym;o=W/f'pluie/{y}{m:02d}.npy'
    if not o.exists():
        with rasterio.open('/vsicurl/'+CHIRPS.format(y=y,m=m)) as d:
            g=d.transform;assert abs(g.a-.05)<1e-6 and d.shape==(2400,7200) and abs(g.f-60)<1e-4 and abs(g.c+180)<1e-4,(g,d.shape)
            a=d.read(1).astype('float32')
        a[a<0]=np.nan;b=a.reshape(R,5,C,5);n=np.isfinite(b).sum((1,3))
        r=np.where(n>0,np.nansum(b,(1,3))/np.maximum(n,1),np.nan).astype('float32');t=o.with_suffix('.tmp.npy');np.save(t,r);t.replace(o)
    return np.load(o)[U[:,0],U[:,1]]
M=[(y,m) for y in range(1981,2026) for m in range(1,13)]
with ThreadPoolExecutor(4) as e: P=np.array(list(e.map(mois,M)),'float32')
np.savez_compressed(O/'pluie_mensuelle.npz',cases=U,mois=np.array(M),mm=P);print(P.shape,'sans valeur :',np.isnan(P).mean())
