"""Corte del mapa de la ciudad en capas por barrio (v0.15.1).

Uso:  python3 herramientas/mapa/corte.py && python3 herramientas/mapa/exportar.py
Entrada: ciudad.jpg y cortes.json (aquí). Salida: fondos/mapa/<barrio>.png (máscaras) y /tmp/corte_revision.png.

Método: las calles se detectan por color (zonas claras conectadas a las calles entre barrios y a las semillas
`streets`); todo lo demás es manzana, con lo que se alza sobre ella. Correcciones a mano en cortes.json:
  streets  semillas de calles interiores           add/sub  polígonos que se suman o restan a las manzanas
  solid    zonas cuyos caminos claros son manzana   own      edificios que tapan la calle: a qué barrio van
"""
import numpy as np, json, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
S=1264/2400
def P(u,v):return ((1200+(u-v)*96)*S,(230+(u+v)*48)*S)
def UV(x,y):
    a=x/S-1200;b=y/S-230   # a=(u-v)*96, b=(u+v)*48
    return ((a/96+b/48)/2,(b/48-a/96)/2)
Z={'parque_norte':(0,5.8,0,3.0),'extrarradio':(6.2,12,0,3.0),'ribera':(0,12,3.4,5.4),'ensanche':(0,4.6,5.8,12),'barrio_nuevo':(5.0,12,5.8,8.6),'casco':(5.0,10.0,9.0,12),'comisaria':(10.4,12,9.0,12)}
import os
AQUI=os.path.dirname(os.path.abspath(__file__))
os.chdir(AQUI)
cfg=json.load(open('cortes.json'))
src=Image.open('ciudad.jpg').convert('RGB')
im=np.asarray(src).astype(int);H,W=im.shape[:2]
dm=Image.new('L',(W,H),0);ImageDraw.Draw(dm).polygon([P(-.05,-.05),P(12.05,-.05),P(12.05,12.05),P(-.05,12.05)],fill=1)
dia=np.asarray(dm).astype(bool)
mn=im.min(2);mx=im.max(2)
light=(mn>185)&((mx-mn)<42)&dia
cm=Image.new('L',(W,H),0);d=ImageDraw.Draw(cm)
for s in cfg.get('cuts',[]):d.line([tuple(p) for p in s],fill=1,width=2)
light&=~np.asarray(cm).astype(bool)
for poly in cfg.get('solid',[]):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([tuple(p) for p in poly],fill=1);light&=~np.asarray(m).astype(bool)
lab,n=nd.label(light)
seeds=[]
# semillas automáticas: líneas centrales de las calles entre zonas
for (u0,u1,v0,v1) in [(0,12,3.2,3.2),(0,12,5.6,5.6),(6.0,6.0,0,3.2),(4.8,4.8,5.6,12),(5.0,12,8.8,8.8),(10.2,10.2,8.8,12)]:
    for t in np.linspace(0,1,400):
        x,y=P(u0+(u1-u0)*t,v0+(v1-v0)*t);seeds.append((int(x),int(y)))
seeds+= [tuple(p) for p in cfg.get('streets',[])]
ids=set()
for x,y in seeds:
    if 0<=x<W and 0<=y<H and lab[y,x]>0:ids.add(lab[y,x])
ids-=set(lab[y,x] for x,y in cfg.get('notstreet',[]))
street=np.isin(lab,list(ids))
# manzanas: todo lo que no es calle dentro del mapa (más lo que sobresale por arriba)
up=np.zeros_like(dia)
L_,B_,R_,T_=P(-.05,12.05),P(12.05,12.05),P(12.05,-.05),P(-.05,-.05)
dm2=Image.new('L',(W,H),0);ImageDraw.Draw(dm2).polygon([L_,B_,R_,(R_[0],R_[1]-110),(T_[0],T_[1]-110),(L_[0],L_[1]-110)],fill=1)
area=np.asarray(dm2).astype(bool)
white=(mn>245)
blk=area&~street&~(white&~dia)
GAPS=[(0,12,3.2,3.2),(0,12,5.6,5.6),(6.0,6.0,0,3.2),(4.8,4.8,5.6,12),(5.0,12,8.8,8.8),(10.2,10.2,8.8,12)]
gm=Image.new('L',(W,H),0);gd=ImageDraw.Draw(gm)
for (u0,u1,v0,v1) in GAPS:gd.line([P(u0,v0),P(u1,v1)],fill=1,width=3)
for s_ in cfg.get('blkcuts',[]):gd.line([tuple(p) for p in s_],fill=1,width=3)
CUT=np.asarray(gm).astype(bool)
blk0=blk.copy()
blk&=~CUT
for poly in cfg.get('add',[]):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([tuple(p) for p in poly],fill=1);blk|=np.asarray(m).astype(bool)
for poly in cfg.get('sub',[]):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([tuple(p) for p in poly],fill=1);blk&=~np.asarray(m).astype(bool)
bl,bn=nd.label(blk)
bs=nd.sum(blk,bl,range(1,bn+1))
keep=np.zeros(bn+1,bool);keep[1:]=bs>cfg.get('minpx',120)
blk=keep[bl]
op=nd.binary_opening(blk,structure=np.ones((3,3)),iterations=2)
ol,on=nd.label(op)
os_=nd.sum(op,ol,range(1,on+1));kk=np.zeros(on+1,bool);kk[1:]=os_>60;op=kk[ol];ol,on=nd.label(op)
_,(iy,ix)=nd.distance_transform_edt(~op,return_indices=True)
bl=np.where(blk,ol[iy,ix],0);bn=on
# reparto por distrito: píxeles del 25 % inferior de cada componente
asig={}
for i,sl in enumerate(nd.find_objects(bl),1):
    ys,xs=np.nonzero(bl[sl]==i);ys=ys+sl[0].start;xs=xs+sl[1].start
    cut=np.percentile(ys,70);sel=ys>=cut
    u,v=UV(xs[sel].mean(),ys[sel].mean())
    best=None
    for k,(u0,u1,v0,v1) in Z.items():
        du=max(u0-u,0,u-u1);dv=max(v0-v,0,v-v1);dd=du+dv
        if best is None or dd<best[0]:best=(dd,k)
    asig[i]=best[1]
for k,pts in cfg.get('force',{}).items():
    for x,y in pts:
        if bl[y,x]:asig[bl[y,x]]=k
dist=np.full(bl.shape,'',dtype=object)
fin=np.zeros(bl.shape,np.int8);NAMES=list(Z)
for i,k in asig.items():fin[bl==i]=NAMES.index(k)+1
for k,polys in cfg.get('own',{}).items():
    for poly in polys:
        m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([tuple(p) for p in poly],fill=1);m=np.asarray(m).astype(bool)&(fin>0)
        fin[m]=NAMES.index(k)+1
yy,xx=np.mgrid[-5:6,-5:6];disk=(xx*xx+yy*yy)<=25
fin2=fin.copy()
for j in range(1,len(NAMES)+1):
    m=nd.binary_fill_holes(nd.binary_closing(fin==j,structure=disk))
    fin2[m&(fin==0)&~CUT&~street]=j
fin=fin2
# devolver los píxeles de las líneas de corte que eran manzana: al distrito más cercano
_,(iy,ix)=nd.distance_transform_edt(fin==0,return_indices=True)
rest=blk0&CUT&(fin==0)
fin[rest]=fin[iy[rest],ix[rest]]
np.save('/tmp/corte_fin.npy',fin)

col={'parque_norte':(80,200,80),'extrarradio':(230,150,40),'ribera':(60,140,255),'ensanche':(220,60,220),'barrio_nuevo':(240,220,40),'casco':(240,70,60),'comisaria':(40,220,220)}
vis=(im*0.55).astype(np.uint8)
for j,k in enumerate(NAMES,1):
    m=fin==j;vis[m]=(vis[m]*0.45+np.array(col[k])*0.55).astype(np.uint8)
Image.fromarray(vis).save('/tmp/corte_revision.png')
print('componentes',bn)
