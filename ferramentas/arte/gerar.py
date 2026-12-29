"""Gera toda a arte do jogo. Uso: python3 ferramentas/arte/gerar.py (requer numpy, scipy e pillow)."""
import os
from px import *
import sprites,cena,ginasio as g
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../apps/web/src/quintal/arte')
def s(n,im):
    a=Image.fromarray(im);t=np.unique(im[...,3]).size<=2
    if t and (im[...,3]>0).all():a=a.convert('RGB').quantize(255,dither=0)
    a.save(f'{D}/{n}.png',optimize=True)
def lado(*q):return np.concatenate(q,1)
s('fundo',cena.fundo())
for k in('coleiro','femea','trinca'):s(f'ave-{k}',lado(sprites.ave(k,0),sprites.ave(k,1)));s(f'mini-{k}',lado(cena.mini(k,0),cena.mini(k,1)))
for q in('avo','nestor','lucia','portao','locutor'):s(f'rosto-{q}',lado(sprites.rosto(q,0),sprites.rosto(q,1)))
s('gaiolinha',cena.gaiolinha(None));s('avo-quintal',lado(cena.avo(0),cena.avo(1)));s('cachorro',lado(cena.cachorro(0),cena.cachorro(1)));s('galinha',lado(cena.galinha(0),cena.galinha(1)));s('kombi',cena.kombi())
s('ginasio',lado(g.ginasio(0),g.ginasio(1)))
for m in(0,1):
    a,f=g.gaiolona(m);s(f'gaiola-fundo-{m}',a);s(f'gaiola-frente-{m}',f)
for n,t in g.ICONES.items():s(f'icone-{n}',grade(t,g.P))
