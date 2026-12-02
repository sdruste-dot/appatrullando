"""Máscaras de barrio a partir de corte.py. Ver corte.py."""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
fin=np.load('/tmp/corte_fin.npy')
NAMES=['parque_norte','extrarradio','ribera','ensanche','barrio_nuevo','casco','comisaria']
import os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fondos','mapa');os.makedirs(D,exist_ok=True)
for j,k in enumerate(NAMES,1):
    m=fin==j
    m=nd.binary_opening(m,iterations=1)|(m&nd.binary_erosion(m))  # quita píxeles sueltos
    lab,n=nd.label(m);s=nd.sum(m,lab,range(1,n+1));keep=np.zeros(n+1,bool);keep[1:]=s>40;m=keep[lab]
    im=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    im.save(os.path.join(D,k+'.png'),optimize=True)
    print(k,os.path.getsize(os.path.join(D,k+'.png')))
