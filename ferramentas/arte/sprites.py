from px import *
def ave(k,bico=0):
    """72x60, olhando para a direita, sem poleiro"""
    im=tela(72,60)
    C={'coleiro':('cinza','branco','cinza','sol'),'femea':('marrom','creme','marrom','marrom'),'trinca':('oliva','creme','cinza','preto'),'curio':('preto','castanho','preto','preto'),'bicudo':('preto','preto','preto','creme'),'canario':('citrino','canario','canario','marrom'),'azulao':('anil','anil','anil','preto')}[k]
    cost,bar,cab,bic=C
    f=lambda p,r,rel=6,l=0:forma(im,mask(im,spline(p)),r,rel,l)
    forma(im,mask(im,[(21,38),(3,52),(5,57),(11,57),(29,46)]),cost,3,-1)
    linha(im,[(20,42),(7,54)],R[cost][0]);linha(im,[(24,44),(10,55)],R[cost][0])
    corpo=[(16,38),(20,27),(30,18),(43,12),(54,16),(59,28),(56,41),(46,50),(32,52),(20,47)]
    f(corpo,cost,14)
    m=mask(im,spline(corpo));b=mask(im,spline([(58,24),(62,38),(50,54),(30,56),(24,49),(38,46),(47,36),(50,26)]))&m
    forma(im,b,bar,9)
    # cabeca
    f([(39,17),(43,8),(52,5),(60,9),(62,17),(58,24),(49,26),(41,23)],cab,9)
    ink=R['preto']
    if k=='coleiro':
        forma(im,mask(im,spline([(61,20),(55,24),(46,23),(41,25),(44,30),(54,30),(61,26)])),'branco',4)
        forma(im,mask(im,[(62,17),(56,22),(51,21),(53,25),(60,24),(63,20)]),'preto',3,1)
        forma(im,mask(im,spline([(61,28),(53,33),(43,30),(39,33),(43,38),(53,39),(61,33)]))&(m|b),'preto',4,-1)
        pinta(im,mask(im,[(57,9),(63,12),(63,18),(57,17)]),ink[1])
    if k=='trinca':
        pinta(im,mask(im,[(61,9),(55,7),(47,8),(43,11),(43,13),(48,11),(55,10),(61,12)]),R['branco'][2])
        forma(im,mask(im,spline([(61,20),(55,23),(49,22),(50,27),(56,29),(61,25)])),'branco',4)
        linha(im,spline([(61,20),(55,22),(50,26),(49,30)],False),ink[1],2)
        pinta(im,mask(im,[(62,12),(52,12),(47,16),(53,17),(62,17)]),R['cinza'][1])
    if k=='canario':
        # a fronte alaranjada do macho
        forma(im,mask(im,spline([(48,7),(54,5),(61,9),(62,14),(56,11),(50,12)])),'fronte',4)
    if k=='azulao':
        # fronte e ombro de azul mais claro
        forma(im,mask(im,spline([(50,7),(56,5),(62,10),(60,13),(54,10)])),'anilclaro',3)
    # asa
    a=[(17,38),(22,27),(33,22),(43,25),(42,34),(33,42),(21,45),(9,46)]
    f(a,cost,7,0)
    am=mask(im,spline(a));pinta(im,binary_dilation(am)&~am&(im[...,3]>0)&(np.mgrid[:60,:72][0]>24),R[cost][0])
    for q in ([(20,36),(31,31),(40,30)],[(17,40),(29,37),(39,34)],[(13,44),(25,42),(34,39)]):linha(im,spline(q,False),R[cost][0])
    for q in ([(21,34),(31,29),(39,28)],[(19,38),(29,35),(37,32)]):linha(im,spline(q,False),R[cost][3])
    if k in('curio','bicudo'):
        # espelho branco da asa
        forma(im,mask(im,spline([(23,33),(30,30),(32,34),(25,37)])),'branco',3)
    if k=='azulao':forma(im,mask(im,spline([(33,24),(41,25),(41,31),(34,30)])),'anilclaro',3)
    # bico
    if bico:
        forma(im,mask(im,[(60,12),(66,8),(71,8),(70,12),(62,17)]),bic,3,0);forma(im,mask(im,[(60,18),(68,22),(67,25),(62,24),(58,21)]),bic,3,-1);pinta(im,mask(im,[(61,17),(66,15),(66,20),(61,19)]),R['vinho'][1])
    else:
        forma(im,mask(im,[(60,11),(65,12),(70,17),(71,20),(61,20)]),bic,3,0);forma(im,mask(im,[(60,20),(70,20),(66,24),(61,24)]),bic,3,-1);linha(im,[(61,19),(69,19)],R[bic][0])
    if k=='bicudo':
        # o bico grosso que dá nome a ele
        forma(im,mask(im,spline([(58,9),(65,9),(71,16),(70,21),(64,26),(58,25)])),'creme',5,1);linha(im,[(60,19),(70,18)],R['creme'][0])
        if bico:pinta(im,mask(im,[(62,18),(71,14),(71,22),(62,20)]),R['vinho'][1])
    if k in('curio','bicudo'):pinta(im,elip(im,56,14.5,3.4,3.4),R['cinza'][1])
    pinta(im,elip(im,56,14.5,2.6,2.6),INK);pt(im,(255,255,255),(56,12),(55,12),(56,13));pt(im,R[cab][3],(53,17),(54,18))
    borda(im);linha(im,[(36,53),(35,59)],INK,2);linha(im,[(44,52),(44,59)],INK,2);pt(im,R['madeira'][3],(36,55),(35,57),(44,55),(44,57))
    return im
def rosto(q,boca=0):
    """72x72 busto"""
    im=tela(72,72);E=lambda *a:elip(im,*a);S=lambda p:mask(im,spline(p));P=lambda p:mask(im,p)
    pele={'avo':'p1','nestor':'p4','lucia':'p2','portao':'p3','locutor':'p3','valdir':'p1','fiscal':'p2'}[q]
    camisa={'avo':'verde2','nestor':'telha','lucia':'branco','portao':'oliva','locutor':'branco','valdir':'jeans','fiscal':'mata'}[q]
    if q=='lucia':
        forma(im,E(36,12,10,9),'cabelo',7);forma(im,S([(16,30),(20,14),(36,9),(52,14),(56,30),(57,46),(50,54),(22,54),(15,46)]),'cabelo',12)
    c=S([(2,76),(4,62),(14,55),(27,51),(45,51),(58,55),(68,62),(70,76)]);forma(im,c,camisa,12)
    if q=='avo':
        for x in (10,22,50,62):
            for y in range(50,72):
                if c[y,x]:pt(im,R['verde2'][0],(x,y))
        for y in (59,67):
            for x in range(4,68):
                if c[y,x]:pt(im,R['verde2'][3],(x,y))
        for x in (11,23,51,63):
            for y in range(56,72,1):
                if c[y,x]:pt(im,R['verde2'][3],(x,y))
    forma(im,P([(29,44),(43,44),(44,56),(36,61),(28,56)]),pele,6,-1)
    if q=='lucia':forma(im,P([(27,52),(36,68),(45,52),(41,51),(36,58),(31,51)]),'agua',4)
    if q=='portao':forma(im,P([(26,53),(36,71),(46,53),(41,52),(36,60),(31,52)]),'creme',4)
    if q=='locutor':forma(im,P([(34,57),(38,57),(40,71),(32,71)]),'vinho',3)
    if q=='valdir':forma(im,P([(27,52),(36,72),(45,52),(41,51),(36,56),(31,51)]),'branco',4);forma(im,P([(34,57),(38,57),(40,71),(32,71)]),'sol',3)
    if q=='nestor':
        for t in spline([(26,53),(36,65),(46,53)],False,9):pinta(im,E(t[0],t[1],1.6,1.6),R['sol'][2]);
        for t in spline([(26,53),(36,65),(46,53)],False,3):pt(im,R['sol'][3],(int(t[0]),int(t[1])))
        pinta(im,E(36,66,2.6,2.6),R['sol'][1])
    for x in (18.5,53.5):forma(im,E(x,33,3.4,5),pele,3,-1)
    face=S([(19,26),(22,16),(36,12),(50,16),(53,26),(52,38),(46,47),(36,51),(26,47),(20,38)]);forma(im,face,pele,13)
    cor=R[pele]
    # nariz e boca
    linha(im,[(36,28),(34,35)],cor[1]);pinta(im,P([(32,35),(40,35),(40,38),(32,38)]),cor[1]);pt(im,cor[3],(35,34),(36,34),(35,35))
    y=26
    if q!='nestor':
        for x in (27,42):
            pinta(im,ret(im,x,y,4,4),R['branco'][3]);pinta(im,ret(im,x+1,y,3,4),INK);pt(im,(255,255,255),(x+2,y));pinta(im,ret(im,x-1,y-1,6,1),cor[0])
    if q=='avo':
        for a in ([(24,23),(27,20),(33,22),(33,24),(27,23),(24,25)],[(48,23),(45,20),(39,22),(39,24),(45,23),(48,25)]):pinta(im,P(a),R['branco'][2])
        forma(im,S([(19,27),(22,28),(22,40),(18,38)]),'branco',3);forma(im,S([(53,27),(50,28),(50,40),(54,38)]),'branco',3)
        if boca:pinta(im,ret(im,32,43,8,4),R['vinho'][0])
        else:linha(im,[(33,44),(39,44)],cor[0])
        forma(im,S([(36,37),(30,37),(24,41),(21,46),(28,46),(36,42),(44,46),(51,46),(48,41),(42,37)]),'branco',4)
        forma(im,E(36,20,30,5.5),'sol',5,0);forma(im,S([(20,19),(21,7),(28,3),(36,5),(44,3),(51,7),(52,19)]),'sol',10);pinta(im,P([(20,14),(52,14),(52,18),(20,18)]),R['telha'][1]);linha(im,[(20,14),(51,14)],R['telha'][2])
        for x in range(9,64,4):pt(im,R['sol'][1],(x,20+(x%8>3)),(x+1,20+(x%8>3)))
    if q=='nestor':
        pinta(im,ret(im,21,24,13,8),R['preto'][1]);pinta(im,ret(im,38,24,13,8),R['preto'][1]);linha(im,[(20,24),(51,24)],R['sol'][2]);
        for x in (24,41):linha(im,[(x,30),(x+4,26)],R['jeans'][3],1)
        linha(im,spline([(29,41),(36,39),(43,41)],False),R['cabelo'][0],2)
        if boca:pinta(im,ret(im,32,43,9,4),R['vinho'][0]);pinta(im,ret(im,32,43,9,1),(255,255,255));pt(im,R['sol'][2],(39,43))
        else:linha(im,[(32,45),(38,45),(42,43)],cor[0])
        forma(im,S([(18,20),(20,8),(36,4),(52,8),(54,20),(36,17)]),'azul',9);forma(im,P([(34,14),(52,14),(66,20),(65,23),(48,21),(34,19)]),'azul',4,-1);pinta(im,ret(im,33,8,7,5),R['sol'][2]);pinta(im,ret(im,35,9,3,3),R['telha'][1])
    if q=='lucia':
        for a in ([(25,23),(33,23)],[(40,23),(48,23)]):linha(im,a,R['cabelo'][0],1)
        forma(im,S([(19,28),(20,16),(36,11),(52,16),(53,28),(47,20),(36,16),(28,20)]),'cabelo',6)
        pinta(im,ret(im,30,42,12,3 if not boca else 5),R['vinho'][2]);pinta(im,ret(im,31,43,10,2),(255,255,255))
        for x in(17,54):pinta(im,E(x,41,1.6,1.6),R['sol'][2])
    if q=='portao':
        b=S([(20,36),(26,40),(46,40),(52,36),(50,45),(36,52),(22,45)])&face;yy,xx=np.mgrid[:72,:72];pinta(im,b&((xx+yy)%2==0),R['p1'][1])
        for a in ([(25,24),(33,24)],[(40,24),(48,23)]):linha(im,a,R['cabelo'][2],2)
        if boca:pinta(im,ret(im,33,43,9,3),R['vinho'][0])
        else:linha(im,[(32,44),(41,43)],cor[0])
        linha(im,[(41,43),(50,46)],R['sol'][2])
        forma(im,E(36,20,27,4.6),'cabelo',4,1);forma(im,S([(20,19),(21,8),(30,4),(36,8),(42,4),(51,8),(52,19)]),'cabelo',9,1);pinta(im,P([(20,14),(52,14),(52,18),(20,18)]),R['preto'][0])
    if q=='locutor':
        for a in ([(25,22),(33,22)],[(40,22),(48,22)]):linha(im,a,R['cabelo'][1],2)
        pinta(im,S([(28,41),(44,41),(42,47),(30,47)]) if boca else ret(im,29,43,14,3),R['vinho'][0]);pinta(im,ret(im,30,42 if boca else 43,12,2),(255,255,255))
        forma(im,S([(18,27),(18,14),(28,6),(44,5),(54,13),(54,27),(49,18),(36,17),(26,17)]),'cabelo',8,1)
    if q=='fiscal':
        for a in ([(25,23),(33,23)],[(40,23),(48,23)]):linha(im,a,R['cabelo'][0],2)
        if boca:pinta(im,ret(im,32,43,9,4),R['vinho'][0]);pinta(im,ret(im,32,43,9,1),(255,255,255))
        else:linha(im,[(32,44),(41,44)],cor[0])
        forma(im,S([(18,30),(18,18),(22,16),(22,28)]),'cabelo',3);forma(im,S([(54,30),(54,18),(50,16),(50,28)]),'cabelo',3)
        forma(im,S([(18,17),(20,7),(36,3),(52,7),(54,17)]),R['mata'][1:],9);forma(im,P([(16,16),(56,16),(60,21),(12,21)]),R['mata'][:3],3)
        forma(im,E(36,10,4,4),'sol',3);pinta(im,ret(im,15,58,9,7),R['sol'][2]);pinta(im,ret(im,16,59,7,5),R['mata'][0]);pinta(im,ret(im,48,59,12,3),R['cal'][3])
    if q=='valdir':
        for a in ([(25,23),(33,22)],[(40,22),(48,23)]):linha(im,a,R['cabelo'][1],2)
        if boca:pinta(im,ret(im,31,43,10,4),R['vinho'][0]);pinta(im,ret(im,31,43,10,2),(255,255,255))
        else:linha(im,[(31,44),(37,45),(42,43)],cor[0])
        forma(im,S([(36,38),(29,38),(25,41),(30,42),(36,41),(42,42),(47,41),(43,38)]),'cabelo',3)
        forma(im,S([(18,30),(18,20),(23,16),(22,28)]),'cabelo',4);forma(im,S([(54,30),(54,20),(49,16),(50,28)]),'cabelo',4)
        pt(im,cor[3],(33,15),(34,15),(35,15),(32,16),(33,16))
    borda(im)
    if q=='locutor':
        forma(im,P([(50,56),(55,54),(60,71),(55,71)]),'metal',3);forma(im,E(50,50,6,6),'preto',5,1);borda(im)
        for a in range(46,55,2):pt(im,R['metal'][2],(a,48),(a+1,51))
    im[71]=np.where(im[71,:,3:]>0,im[70],im[71]);return im

def iara(boca=0):
    """A bióloga: chapéu de campo, camisa cáqui e binóculo."""
    im=rosto('lucia',boca)
    def troca(a,b):
        for x,y in zip(R[a],R[b]):im[(im[...,:3]==x).all(-1)&(im[...,3]>0)&(np.mgrid[:72,:72][0]>=50 if a=='branco' else True)]=(*y,255)
    troca('branco','creme');troca('p2','p1');troca('agua','oliva')
    m=lambda p:mask(im,spline(p))
    forma(im,m([(21,17),(22,5),(30,2),(42,2),(50,5),(51,17)]),'oliva',9);pinta(im,mask(im,[(20,12),(52,12),(52,16),(20,16)]),R['madeira'][1]);linha(im,[(20,12),(51,12)],R['madeira'][2])
    forma(im,elip(im,36,18,28,4.6),'oliva',4)
    for t in spline([(25,54),(33,66),(47,54)],False,9):pinta(im,elip(im,t[0],t[1],1.1,1.1),R['madeira'][0])
    for x in(29,39):forma(im,elip(im,x,66,5,6),'preto',4);forma(im,elip(im,x,69,3,2.4),'azul',2)
    return im
