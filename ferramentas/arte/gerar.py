"""Gera toda a arte do jogo. Uso: python3 ferramentas/arte/gerar.py (requer numpy, scipy e pillow)."""
import os
from px import *
import sprites,cena,predios,ginasio as g,ninho as n
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../apps/web/src/quintal/arte')
def s(n,im):
    a=Image.fromarray(im);t=np.unique(im[...,3]).size<=2
    if t and (im[...,3]>0).all():a=a.convert('RGB').quantize(255,dither=0)
    a.save(f'{D}/{n}.png',optimize=True)
def lado(*q):return np.concatenate(q,1)
s('fundo',cena.fundo())
lugar={}
for k in('casa','viveiro','voadeira','escuta','cabine','oficina','enfermaria'):
    for q in range(4):
        if k=='cabine' and not q:continue
        im,x,y=predios.corta(getattr(predios,k)(q));s(f'{k}-{q}',im);lugar[f'{k}-{q}']=[x,y]
import json
open(f'{D}/lugares.json','w').write(json.dumps(lugar)+'\n')
s('fundo-sitio',cena.fundo(True))
for k in('coleiro','femea','trinca','curio','bicudo','canario','azulao'):s(f'ave-{k}',lado(sprites.ave(k,0),sprites.ave(k,1)));s(f'mini-{k}',lado(cena.mini(k,0),cena.mini(k,1)))
for q in('avo','nestor','lucia','portao','locutor','valdir','fiscal'):s(f'rosto-{q}',lado(sprites.rosto(q,0),sprites.rosto(q,1)))
s('gaiolinha',cena.gaiolinha(None));s('avo-quintal',lado(cena.avo(0),cena.avo(1)));s('cachorro',lado(cena.cachorro(0),cena.cachorro(1)));s('galinha',lado(cena.galinha(0),cena.galinha(1)));s('kombi',cena.kombi())
s('ginasio-bairro',lado(g.ginasio(0),g.ginasio(1)));s('ginasio-estadual',lado(g.ginasio(0,1),g.ginasio(1,1)));s('ginasio-nacional',lado(g.ginasio(0,2),g.ginasio(1,2)));s('ginasio-campeoes',lado(g.ginasio(0,3),g.ginasio(1,3)))
for q in range(4):s(f'vereda-{q}',lado(g.vereda(0,q),g.vereda(1,q)))
s('vereda-porta',lado(g.porta(0),g.porta(1)));s('placa-reserva',g.placa_da_reserva());s('rosto-iara',lado(sprites.iara(0),sprites.iara(1)))
s('ginasio-classico',lado(g.classico(0),g.classico(1)));s('ginasio-sitio',lado(g.sitio(0),g.sitio(1)));s('lousa',cena.lousa())
for m in(0,1):
    a,f=g.gaiolona(m);s(f'gaiola-fundo-{m}',a);s(f'gaiola-frente-{m}',f)
for k,t in g.ICONES.items():s(f'icone-{k}',grade(t,g.P))
for k,t in n.ICONES.items():s(f'icone-{k}',grade(t,n.P))
s('ave-filhote',lado(n.filhote(0),n.filhote(1)))
for q in(1,2,3):
    s(f'ninho-ninhego-{q}',lado(n.ninho(q,'ninhego',0),n.ninho(q,'ninhego',1)))
    for e in('coleiro','trinca'):s(f'ninho-{e}-{q}',n.ninho(q,e))
s('jornal-no-chao',grade(n.JORNAL,n.P));s('mini-ovos',grade(n.MINI_OVOS,n.P));s('mini-ninhego',lado(*(grade(t,n.P) for t in n.MINI_FILHOTES)))
s('mini-filhote',lado(*(np.array(Image.fromarray(n.filhote(b)).resize((14,12),Image.NEAREST)) for b in(0,1))))
import gente,lendas
for q in lendas.F:s(f'rosto-{q}',lado(lendas.busto(q,0),lendas.busto(q,1)))
for k in gente.G:s(f'gente-{k}',lado(gente.pessoa(k,0),gente.pessoa(k,1)))
s('placa-licenca',gente.licenca())
import criador
for k,im in criador.folhas():s(k,im)
for k,c in criador.PRONTOS.items():s(f'rosto-{k}',lado(criador.rosto(c,0),criador.rosto(c,1)));s(f'gente-{k}',lado(criador.gente(c,0),criador.gente(c,1)))
