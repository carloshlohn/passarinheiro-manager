"""Os passarinheiros lendários e a Renata: bustos de 72x72."""
from px import *
F={ # pele, camisa, largura do rosto
 'geraldo':('p1','mata',0),'sergio':('p2','vinho',0),'keko':('p3','sol',5),'divila':('p4','creme',1),'pescao':('p1','jeans',2),'renata':('p2','telha',-1)}
def busto(q,boca=0):
    im=tela(72,72);E=lambda *a:elip(im,*a);S=lambda p:mask(im,spline(p));P=lambda p:mask(im,p)
    pele,camisa,g=F[q];cor=R[pele]
    if q=='renata':
        forma(im,S([(14,34),(17,14),(36,6),(55,14),(58,34),(62,50),(56,62),(16,62),(10,50)]),'castanho',12)
        for x in(15,19,53,57):linha(im,spline([(x,30),(x-1,44),(x+1,58)],False),R['castanho'][3 if x in(15,57) else 1])
    forma(im,S([(2-g,76),(4-g,62),(14,55),(27,51),(45,51),(58,55),(68+g,62),(70+g,76)]),camisa,12)
    if q=='pescao':
        for a in([(8,56),(24,52),(27,72),(6,72)],[(64,56),(48,52),(45,72),(66,72)]):forma(im,P(a),'oliva',5)
        for x in(12,52):pinta(im,ret(im,x,62,9,7),R['oliva'][0]);linha(im,[(x,62),(x+8,62)],R['oliva'][3])
    forma(im,P([(28-g/2,43),(44+g/2,43),(45,56),(36,62),(27,56)]),pele,6,-1)
    if q=='geraldo':
        for a in([(27,52),(36,60),(30,65),(22,54)],[(45,52),(36,60),(42,65),(50,54)]):forma(im,P(a),'verde2',3,1)
        for y in(64,70):pt(im,R['sol'][2],(36,y),(36,y+1))
    if q=='sergio':
        forma(im,P([(27,52),(36,72),(45,52),(41,50),(36,58),(31,50)]),pele,4)
        for t in spline([(28,53),(36,66),(44,53)],False,9):pinta(im,E(t[0],t[1],1.2,1.2),R['sol'][2])
        for a in([(26,51),(36,72),(22,58)],[(46,51),(36,72),(50,58)]):forma(im,P(a),'vinho',3,1)
    if q=='keko':
        for a in([(26,52),(36,59),(28,64),(20,55)],[(46,52),(36,59),(44,64),(52,55)]):forma(im,P(a),'branco',3)
        for x,y in((12,62),(22,68),(52,67),(60,61),(36,69)):
            for d in((0,0),(-2,0),(2,0),(0,-2),(0,2)):pt(im,R['telha'][2],(x+d[0],y+d[1]),(x+d[0],y+d[1]+1))
            pt(im,R['mata'][3],(x,y))
    if q=='divila':
        forma(im,P([(25,52),(36,62),(47,52),(50,56),(36,68),(22,56)]),'telha',4)
    if q=='renata':
        forma(im,P([(26,52),(36,66),(46,52),(42,49),(30,49)]),pele,5);pinta(im,E(36,62,1.6,1.6),R['sol'][2])
        for t in spline([(28,51),(36,61),(44,51)],False,6):pt(im,R['sol'][2],(int(t[0]),int(t[1])))
    if q!='renata':
        for x in(18.5-g,53.5+g):forma(im,E(x,33,3.4,5),pele,3,-1)
    face=S([(19-g,26),(22-g/2,16),(36,12),(50+g/2,16),(53+g,26),(52+g,38),(46+g,47+g/3),(36,51+g/3),(26-g,47+g/3),(20-g,38)]);forma(im,face,pele,13)
    if q=='keko':
        for x in(24,48):pinta(im,E(x,36,3.6,2.6),R['telha'][3])
    linha(im,[(36,28),(34,35)],cor[1]);pinta(im,P([(32,35),(40,35),(40,38),(32,38)]),cor[1]);pt(im,cor[3],(35,34),(36,34),(35,35))
    # olhos
    for x in(27,42):
        pinta(im,ret(im,x,26,4,4),R['branco'][3]);pinta(im,ret(im,x+1,26,3,4),INK);pt(im,(255,255,255),(x+2,26));pinta(im,ret(im,x-1,25,6,1),cor[0])
    def boca_(x,y,l,a=4):
        if boca:pinta(im,ret(im,x,y,l,a),R['vinho'][0]);pinta(im,ret(im,x+1,y,l-2,1),(255,255,255))
        else:linha(im,[(x,y+1),(x+l-1,y+1)],cor[0])
    if q=='geraldo':
        for a in([(24,23),(33,22),(33,24),(24,25)],[(48,23),(39,22),(39,24),(48,25)]):pinta(im,P(a),R['branco'][1])
        for x in(20,37):
            for a in([(x+4,24),(x+13,24)],[(x+4,31),(x+13,31)],[(x+4,24),(x+4,31)],[(x+13,24),(x+13,31)]):linha(im,a,R['metal'][1])
        linha(im,[(33,27),(41,27)],R['metal'][1])
        boca_(32,44,8);forma(im,S([(36,38),(28,38),(24,43),(30,43),(36,42),(42,43),(48,43),(44,38)]),'branco',4)
        for a in([(18,22),(22,22),(22,33),(18,34)],[(54,22),(50,22),(50,33),(54,34)]):forma(im,S(a),'branco',3)
        forma(im,S([(16,19),(20,8),(34,3),(50,6),(57,16),(56,20),(36,18)]),'cinza',9);forma(im,P([(16,17),(56,17),(58,21),(14,21)]),'cinza',3,-1);pinta(im,E(37,4,2,1.5),R['cinza'][1])
    if q=='sergio':
        for x in(22,38):
            forma(im,ret(im,x,24,12,8),'preto',4);linha(im,[(x+2,30),(x+7,25)],R['azul'][3])
        linha(im,[(20,24),(52,24)],R['sol'][2])
        if boca:boca_(31,43,11)
        else:linha(im,spline([(31,45),(38,45),(44,41)],False),cor[0],1);pt(im,R['sol'][3],(41,43))
        forma(im,S([(19,24),(19,12),(30,5),(44,5),(53,12),(53,24),(49,17),(38,13),(24,17)]),'cabelo',7)
        for x in(27,33,39,45):linha(im,spline([(x,7),(x-2,11),(x-5,15)],False),R['cabelo'][3])
        for x in range(28,45,2):pt(im,R['cabelo'][1],(x,49),(x+1,48))
    if q=='keko':
        for a in([(25,23),(29,21),(33,23)],[(40,23),(44,21),(48,23)]):linha(im,spline(a,False),R['cabelo'][1],2)
        pinta(im,S([(27,41),(36,43),(45,41),(42,48),(36,50),(30,48)]),R['vinho'][0]);pinta(im,ret(im,29,42,14,2 if boca else 4),(255,255,255));
        if boca:pinta(im,E(36,48,4,1.6),R['vinho'][3])
        for x,y,r in((20,17,5),(26,11,6),(34,8,6),(43,9,6),(50,14,5),(16,23,3.6),(55,22,3.6)):forma(im,E(x,y,r,r*.9),'cabelo',5)
        for x,y in((25,9),(33,6),(42,7),(49,12)):pt(im,R['cabelo'][3],(x,y),(x+1,y),(x-1,y+1))
    if q=='divila':
        for a in([(24,24),(33,23)],[(40,23),(49,24)]):linha(im,a,R['cabelo'][0],2)
        boca_(31,46,10,3);forma(im,S([(36,38),(27,38),(20,44),(19,49),(27,46),(36,44),(45,46),(53,49),(52,44),(45,38)]),'cabelo',4)
        forma(im,S([(18,22),(20,30),(19,36),(16,30)]),'cabelo',2);forma(im,S([(54,22),(52,30),(53,36),(56,30)]),'cabelo',2)
        forma(im,E(36,20,32,5),'marrom',4);forma(im,S([(20,19),(22,6),(30,2),(36,5),(42,2),(50,6),(52,19)]),'marrom',9);pinta(im,P([(20,13),(52,13),(52,17),(20,17)]),R['marrom'][0]);pinta(im,ret(im,33,12,6,6),R['sol'][2])
    if q=='pescao':
        for a in([(24,23),(33,22)],[(40,22),(49,23)]):linha(im,a,R['caramelo'][0],2)
        forma(im,S([(17,32),(22,38),(30,38),(36,37),(42,38),(50,38),(55,32),(55,46),(46,56),(36,59),(26,56),(17,46)]),'caramelo',7)
        for i in range(24,50,4):linha(im,[(i,46),(i+(1 if i>36 else -1),53)],R['caramelo'][1])
        pinta(im,S([(29,41),(36,42),(43,41),(41,45),(36,47),(31,45)]),R['vinho'][0]);pinta(im,ret(im,31,41,10,1 if boca else 3),(255,255,255))
        forma(im,S([(18,20),(21,8),(30,4),(42,4),(51,8),(54,20)]),'azul',9);forma(im,P([(12,24),(20,16),(52,16),(60,24),(52,22),(20,22)]),'azul',4,-1)
        linha(im,spline([(44,9),(47,13),(44,15),(42,12)],False),R['metal'][3]);pinta(im,E(44,8,2.4,1.8),R['telha'][3])
    if q=='renata':
        for a in([(25,23),(29,21),(33,22)],[(39,22),(43,21),(48,23)]):linha(im,spline(a,False),R['castanho'][0])
        for x in(26,46):pt(im,INK,(x-1 if x<36 else x+1,25),(x-2 if x<36 else x+2,24))
        if boca:boca_(31,42,10,4)
        else:
            pinta(im,S([(30,43),(34,41),(36,42),(38,41),(42,43),(36,46)]),R['vinho'][2]);linha(im,[(31,43),(41,43)],R['vinho'][0])
        forma(im,S([(18,34),(17,18),(28,9),(44,8),(55,18),(54,34),(50,22),(40,15),(30,19),(22,24)]),'castanho',7)
        linha(im,spline([(38,9),(30,13),(22,21)],False),R['castanho'][3]);linha(im,spline([(42,9),(49,14),(52,22)],False),R['castanho'][3])
        for x in(18,54):pinta(im,E(x,40,1.7,2.4),R['sol'][2])
    return im
