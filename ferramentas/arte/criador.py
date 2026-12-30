"""Quem joga, em camadas: cada folha tem os quadros lado a lado e uma opção por linha. As lendas novas e o Rafael saem das mesmas peças."""
from px import *
PELE=['p3','p1','p4','p2'];COR=[H('0d0b14 1f1a28 38304a 5a5070'),R['cabelo'],H('8a5a1c c08a34 e8bc5a fbe19a'),H('6b2412 a84420 d8702c f4a45a'),H('5a5e70 8a90a4 bcc2d0 eceef4')]
ROUPA=[R['mata'][1:],R['azul'],R['telha'],R['sol'],H('2e1c4a 52307a 7c4cb0 a87cd8'),H('15121f 2a2538 443d58 6a6284'),R['branco'],R['agua']]
SOBRE=[R['sol'],R['cal'],R['vinho'],R['azul'],R['sol'],R['telha'],R['azul'],R['cal']]
CURTO,RASPADO,CACHEADO,COMPRIDO,RABO,COQUE,CHANEL,BLACK=range(8)
def _f(im):
    return (lambda *a:elip(im,*a)),(lambda p,**k:mask(im,spline(p,**k))),(lambda p:mask(im,p))
def rosto_camisa(k):
    im=tela(72,72);E,S,P=_f(im);r=ROUPA[k];g=SOBRE[k]
    forma(im,S([(2,76),(4,62),(14,55),(27,51),(45,51),(58,55),(68,62),(70,76)]),r,12)
    for a in([(26,52),(36,60),(29,66),(21,54)],[(46,52),(36,60),(43,66),(51,54)]):forma(im,P(a),r,3,1);
    linha(im,[(26,52),(36,61),(46,52)],r[0]);linha(im,[(36,61),(36,72)],r[0])
    for y in(65,70):pt(im,g[2],(37,y),(38,y))
    forma(im,P([(12,60),(17,58),(17,62),(12,64)]),g,2);return im
def rosto_corpo(pele,mulher,boca=0):
    im=tela(72,72);E,S,P=_f(im);c=R[PELE[pele]];g=-1 if mulher else 0
    forma(im,P([(28,43),(44,43),(45,53),(36,61),(27,53)]),c,6,-1)
    for x in(18.5,53.5):forma(im,E(x-g if x<36 else x+g,33,3.2,4.8),c,3,-1)
    forma(im,S([(19-g,26),(22,16),(36,12),(50,16),(53+g,26),(52+g*2,38),(46+g,47),(36,51),(26-g,47),(20-g*2,38)]),c,13)
    linha(im,[(36,28),(34,35)],c[1]);pinta(im,P([(32,35),(40,35),(40,38),(32,38)]),c[1]);pt(im,c[3],(35,34),(36,34),(35,35))
    for x in(27,42):
        pinta(im,ret(im,x,26,4,4),R['branco'][3]);pinta(im,ret(im,x+1,26,3,4),INK);pt(im,(255,255,255),(x+2,26));pinta(im,ret(im,x-1,25,6,1),c[0])
    if mulher:
        for x,d in((26,-1),(46,1)):pt(im,INK,(x,25),(x+d,24))
        for x in(25,47):pinta(im,E(x,38,2.6,1.6),c[3] if pele==3 else R['telha'][4 if pele else 3])
        if not boca:pinta(im,S([(30,43),(34,41),(36,42),(38,41),(42,43),(36,46)]),R['vinho'][2]);linha(im,[(31,43),(41,43)],R['vinho'][0])
    if boca:pinta(im,ret(im,31,43,10,4),R['vinho'][0]);pinta(im,ret(im,32,43,8,1),(255,255,255))
    elif not mulher:linha(im,spline([(31,44),(37,45),(42,42)],False),c[0]);pt(im,c[1],(33,47),(34,47),(35,47),(36,47))
    return im
def rosto_barba(tipo,cor,boca=0):
    im=tela(72,72);E,S,P=_f(im);r=COR[cor]
    if tipo==1:forma(im,S([(36,38),(29,39),(24,43),(30,43),(36,42),(42,43),(48,43),(43,39)]),r,4)
    if tipo==2:
        forma(im,S([(18,32),(22,39),(29,39),(36,38),(43,39),(50,39),(54,32),(53,44),(46,53),(36,56),(26,53),(19,44)]),r,6)
        pinta(im,S([(30,42),(36,43),(42,42),(40,46),(36,47),(32,46)]),R['vinho'][0]);pinta(im,ret(im,32,42,8,1 if boca else 2),(255,255,255))
    return im
def rosto_tras(k,cor):
    im=tela(72,72);E,S,P=_f(im);r=COR[cor]
    if k==COMPRIDO:
        forma(im,S([(14,34),(17,14),(36,6),(55,14),(58,34),(62,50),(56,62),(16,62),(10,50)]),r,12)
        for x in(15,19,53,57):linha(im,spline([(x,30),(x-1,44),(x+1,58)],False),r[3 if x in(15,57) else 1])
    if k==CACHEADO:
        for x,y in((14,30),(13,39),(15,47),(58,30),(59,39),(57,47),(20,20),(52,20)):forma(im,E(x,y,6,6),r,5)
    if k==CHANEL:forma(im,S([(13,34),(17,13),(36,6),(55,13),(59,34),(58,47),(50,49),(22,49),(14,47)]),r,10)
    if k==RABO:
        forma(im,S([(50,12),(60,14),(66,26),(64,42),(68,54),(58,48),(56,32)]),r,6);linha(im,spline([(58,18),(62,30),(61,44)],False),r[3])
    if k==COQUE:forma(im,E(36,6,9,7),r,7);linha(im,spline([(30,5),(35,2),(41,4)],False),r[3])
    if k==BLACK:
        forma(im,E(36,24,27,23),r,16)
        for i in range(46):
            a=i*2.4;d=(i/46)**.5;pt(im,r[3 if i%3 else 1],(int(36+np.cos(a)*d*24),int(23+np.sin(a)*d*20)))
    return im
def rosto_cabelo(k,cor,mulher=0):
    im=tela(72,72);E,S,P=_f(im);r=COR[cor]
    for a in([(25,23),(29,21),(33,22)],[(39,22),(43,21),(48,23)]):linha(im,spline(a,False),r[0],1 if mulher else 2)
    if k==CURTO:
        forma(im,S([(18,28),(18,14),(28,6),(45,5),(54,14),(54,28),(50,19),(40,15),(28,18),(22,20)]),r,7)
        for x in(27,34,41,47):linha(im,spline([(x,8),(x-2,12),(x-4,15)],False),r[3])
    if k==RASPADO:
        forma(im,S([(19,25),(21,14),(30,8),(42,8),(51,14),(53,25),(48,17),(36,14),(24,17)]),r,4,-1)
    if k==CACHEADO:
        for x,y,q in((20,17,5),(26,11,6),(34,8,6),(43,9,6),(51,14,5),(17,23,4),(55,22,4)):forma(im,E(x,y,q,q*.9),r,5)
        for x,y in((25,9),(33,6),(42,7),(49,12)):pt(im,r[3],(x,y),(x+1,y),(x-1,y+1))
    if k==COMPRIDO:
        forma(im,S([(18,34),(17,18),(28,9),(44,8),(55,18),(54,34),(50,22),(40,15),(30,19),(22,24)]),r,7)
        for a in([(38,9),(30,13),(22,21)],[(42,9),(49,14),(52,22)]):linha(im,spline(a,False),r[3])
    if k in(RABO,COQUE):
        forma(im,S([(18,28),(18,16),(28,8),(44,8),(54,16),(54,28),(50,20),(36,14),(22,20)]),r,7)
        for x in(28,36,44):linha(im,spline([(x,9),(36+(x-36)*1.3,13)],False),r[3])
        if k==RABO:pinta(im,ret(im,51,12,4,5),R['telha'][2])
        else:pinta(im,ret(im,30,10,12,2),R['telha'][2])
    if k==CHANEL:
        forma(im,S([(17,38),(17,17),(28,8),(44,8),(55,17),(55,38),(51,24),(21,24)]),r,7);forma(im,S([(20,24),(24,12),(36,9),(48,12),(52,24),(44,22),(36,23),(28,22)]),r,6)
        for x in(27,33,39,45):linha(im,[(x,14),(x,20)],r[3])
    if k==BLACK:forma(im,S([(16,26),(18,13),(30,6),(42,6),(54,13),(56,26),(50,17),(36,13),(22,17)]),r,6)
    return im
def rosto_chapeu(k):
    im=tela(72,72);E,S,P=_f(im)
    if k==1:
        forma(im,E(36,19,31,5),'sol',4);forma(im,S([(20,18),(22,6),(36,2),(50,6),(52,18)]),'sol',9);pinta(im,P([(20,13),(52,13),(53,17),(19,17)]),R['telha'][1])
        for x in range(10,64,5):linha(im,[(x,18),(x+2,20)],R['sol'][1])
    if k==2:
        forma(im,S([(18,20),(21,8),(30,4),(42,4),(51,8),(54,20)]),'azul',9);forma(im,P([(14,23),(20,16),(52,16),(58,23),(50,21),(22,21)]),'azul',4,-1);pinta(im,E(36,11,5,4),R['cal'][3]);pinta(im,ret(im,34,10,4,3),R['telha'][2])
    if k==3:
        forma(im,S([(3,14),(14,20),(36,21),(58,20),(69,14),(60,24),(36,24),(12,24)]),'marrom',4);forma(im,S([(20,20),(22,6),(30,2),(36,5),(42,2),(50,6),(52,20)]),'marrom',9);pinta(im,P([(20,14),(52,14),(52,18),(20,18)]),R['marrom'][0]);pinta(im,ret(im,33,13,6,6),R['sol'][2])
    return im
def pilha(*q):
    b=tela(*q[0].shape[1::-1])
    for x in q:cola(b,x,0,0)
    return b
def rosto(c,boca=0):
    return pilha(rosto_tras(c['cabelo'],c['cor']),rosto_camisa(c['roupa']),rosto_corpo(c['pele'],c.get('mulher',0),boca),rosto_barba(c.get('barba',0),c['cor'],boca),rosto_cabelo(c['cabelo'],c['cor'],c.get('mulher',0)),rosto_chapeu(c.get('chapeu',0)))
# --- no quintal: 20x34
def gente_corpo(pele,mulher,f=0):
    b=tela(20,34);d=f;c=PELE[pele]
    for x in(6,10):forma(b,ret(b,x,23,4,8),'jeans',3);pinta(b,ret(b,x-(x<8),30,5,2),R['madeira'][0])
    pinta(b,ret(b,2,21+d,3,2),R[c][2]);pinta(b,ret(b,15,21-d,3,2),R[c][2])
    forma(b,elip(b,10,8,5,5.6),c,5);pt(b,INK,(8,8),(12,8),(8,7),(12,7));linha(b,[(9,11),(11,11)],R['vinho'][2] if mulher else R[c][0]);return b
def gente_camisa(k,f=0):
    b=tela(20,34);d=f;r=ROUPA[k]
    forma(b,mask(b,spline([(4,24),(4,16),(7,13),(13,13),(16,16),(16,24)])),r,5);forma(b,ret(b,2,15+d,3,6),r,2);forma(b,ret(b,15,15-d,3,6),r,2);return b
def gente_tras(k,cor):
    b=tela(20,34);r=COR[cor]
    if k in(COMPRIDO,CHANEL):
        a=11 if k==COMPRIDO else 6
        forma(b,elip(b,10,8,6.8,7),r,5);forma(b,ret(b,3,8,4,a),r,3);forma(b,ret(b,13,8,4,a),r,3)
    if k==CACHEADO:forma(b,elip(b,10,8,7.4,7),r,4)
    if k==BLACK:forma(b,elip(b,10,6,8,6.4),r,5)
    if k==RABO:forma(b,mask(b,[(14,3),(18,6),(18,14),(15,12)]),r,3)
    if k==COQUE:forma(b,elip(b,10,1.8,3.4,2.4),r,2)
    return b
def gente_cabelo(k,cor):
    b=tela(20,34);r=COR[cor]
    if k==RASPADO:forma(b,elip(b,10,4,5,2),r,2,-1)
    elif k==CHANEL:forma(b,mask(b,[(4,8),(5,3),(15,3),(16,8),(14,6),(6,6)]),r,3)
    else:forma(b,elip(b,10,3.8,5.6,3),r,4);pinta(b,ret(b,4,4,2,4),r[1]);pinta(b,ret(b,14,4,2,4),r[1])
    return b
def gente_barba(t,cor):
    b=tela(20,34);r=COR[cor]
    if t==1:linha(b,[(8,10),(12,10)],r[1])
    if t==2:forma(b,mask(b,[(5,9),(15,9),(13,14),(7,14)]),r,2);pinta(b,ret(b,9,11,3,1),R['vinho'][2])
    return b
def gente_chapeu(k):
    b=tela(20,34)
    if k:
        q={1:'sol',2:'azul',3:'marrom'}[k];forma(b,elip(b,10,3.6,5.6,3.2),q,4)
        if k==2:pinta(b,ret(b,9,5,9,2),R[q][1])
        else:pinta(b,ret(b,1,5,18,2),R[q][1]);linha(b,[(1,5),(18,5)],R[q][2])
    return b
def gente(c,f=0):
    b=pilha(gente_tras(c['cabelo'],c['cor']),gente_corpo(c['pele'],c.get('mulher',0),f),gente_camisa(c['roupa'],f),gente_barba(c.get('barba',0),c['cor']),gente_cabelo(c['cabelo'],c['cor']),gente_chapeu(c.get('chapeu',0)));borda(b);return b
PRONTOS={'rafael':dict(pele=1,cabelo=CURTO,cor=0,barba=2,roupa=1),'carlos':dict(pele=0,cabelo=CURTO,cor=1,barba=2,roupa=5),'murilo':dict(pele=1,cabelo=CURTO,cor=0,barba=0,roupa=2,chapeu=2)}
def folhas():
    """Nome da folha, linhas, e quadros por linha."""
    l=lambda *q:np.concatenate(q,1);c=lambda q:np.concatenate(q,0)
    for n,w in(('rosto',(rosto_tras,rosto_camisa,rosto_corpo,rosto_barba,rosto_cabelo,rosto_chapeu)),('gente',(gente_tras,gente_camisa,gente_corpo,gente_barba,gente_cabelo,gente_chapeu))):
        tr,ca,co,ba,cb,ch=w;g=n=='gente';F=(0,1)
        yield f'criador-{n}-tras',c([tr(k,q) for k in range(8) for q in range(5)])
        yield f'criador-{n}-camisa',c([l(*(ca(k,f) for f in F)) if g else ca(k) for k in range(8)])
        yield f'criador-{n}-corpo',c([l(*(co(p,m,f) for f in F)) for m in F for p in range(4)])
        yield f'criador-{n}-barba',c([ba(t,q) if g else l(*(ba(t,q,f) for f in F)) for t in range(3) for q in range(5)])
        yield f'criador-{n}-cabelo',c([cb(k,q) if g else l(cb(k,q,0),cb(k,q,1)) for k in range(8) for q in range(5)])
        yield f'criador-{n}-chapeu',c([ch(k) for k in range(4)])
