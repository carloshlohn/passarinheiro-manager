"""Equipe do criadouro: 18x33, dois quadros."""
from px import *
# chapéu/cabelo, pele, camisa, calça, objeto
G={'tratador':('sol','p2','mata','jeans','balde'),'ajudante':('telha','p4','creme','azul','martelo'),'treinador':('branco','p3','vinho','oliva','apito'),'vendedor':('cabelo','p1','agua','preto','prancheta'),'geraldo':('cinza','p1','mata','jeans',''),'sergio':('cabelo','p2','vinho','preto',''),'keko':('cabelo','p3','sol','jeans',''),'divila':('marrom','p4','creme','madeira',''),'pescao':('azul','p1','oliva','jeans','vara'),'renata':('castanho','p2','telha','jeans','bolsa'),
'portao':('oliva','p3','preto','jeans','')}
def pessoa(k,f=0):
    ch,pe,ca,cl,ob=G[k];b=tela(20,34);d=f
    # pernas e pés
    for x in(6,10):forma(b,ret(b,x,23,4,8),cl,3);pinta(b,ret(b,x-(x<8),30,5,2),R['madeira'][0])
    # tronco e braços
    forma(b,mask(b,spline([(4,24),(4,16),(7,13),(13,13),(16,16),(16,24)])),ca,5)
    forma(b,ret(b,2,15+d,3,7),ca,2);pinta(b,ret(b,2,21+d,3,2),R[pe][2])
    forma(b,ret(b,15,15-d,3,7),ca,2);pinta(b,ret(b,15,21-d,3,2),R[pe][2])
    # cabeça
    if k in('vendedor','renata'):forma(b,elip(b,10,8,6.5,7),ch,5);forma(b,ret(b,4,8,3,9),ch,3);forma(b,ret(b,13,8,3,9),ch,3)
    forma(b,elip(b,10,8,5,5.6),pe,5);pt(b,INK,(8,8),(12,8),(8,7),(12,7));linha(b,[(9,11),(11,11)],R[pe][0])
    if k=='treinador':pinta(b,ret(b,8,10,5,1),R['branco'][1]);forma(b,elip(b,10,3.6,5.4,2.6),'branco',3)
    elif k in('vendedor','renata'):forma(b,mask(b,[(5,6),(6,2),(14,2),(15,6),(11,4)]),ch,3);pinta(b,ret(b,9,12,3,1),R['vinho'][2])
    elif k in('sergio','keko'):
        forma(b,elip(b,10,3.8,5.8,3.4),ch,4)
        if k=='sergio':pinta(b,ret(b,7,7,3,2),INK);pinta(b,ret(b,11,7,3,2),INK)
    else:
        forma(b,elip(b,10,4,5.6,3.2),ch,4)
        if k in('divila','pescao'):pinta(b,ret(b,2,5,17,2),R[ch][1])
        if k=='geraldo':linha(b,[(7,11),(13,11)],R['branco'][2],2)
        if k=='divila':linha(b,[(7,10),(13,10)],R['cabelo'][0],2)
        if k=='pescao':forma(b,mask(b,[(5,9),(15,9),(13,14),(7,14)]),'caramelo',2)
        if k=='tratador':pinta(b,ret(b,2,5,17,2),R['sol'][1]);linha(b,[(2,5),(18,5)],R['sol'][2])
        elif k in('ajudante','portao'):pinta(b,ret(b,12,5,6,2),R['telha'][1])
    if ob=='vara':linha(b,[(18,26-d),(18,2-d)],R['madeira'][3])
    if ob=='bolsa':linha(b,[(14,14),(4,23)],R['madeira'][1]);forma(b,ret(b,1,22+d,6,6),'madeira',3)
    if ob=='balde':forma(b,ret(b,1,24+d,6,6),'metal',3);pinta(b,ret(b,2,24+d,4,1),R['sol'][2])
    if ob=='martelo':linha(b,[(17,23-d),(17,28-d)],R['madeira'][3]);forma(b,ret(b,15,28-d,5,3),'metal',2)
    if ob=='apito':linha(b,[(8,14),(10,18),(12,14)],R['sol'][2]);pinta(b,ret(b,9,18,3,2),R['metal'][3])
    if ob=='prancheta':pinta(b,ret(b,1,18+d,6,8),R['madeira'][2]);pinta(b,ret(b,2,19+d,4,6),R['branco'][3]);linha(b,[(2,21+d),(4,21+d)],R['jeans'][1]);linha(b,[(2,23+d),(5,23+d)],R['jeans'][1])
    borda(b);return b
def licenca():
    b=tela(28,15);pinta(b,ret(b,1,1,26,13),R['sol'][2]);pinta(b,ret(b,2,2,24,11),R['mata'][1]);forma(b,elip(b,7,7.5,3.6,3.6),'sol',3);
    for y,w in((4,12),(7,9),(10,11)):linha(b,[(13,y),(13+w-1,y)],R['cal'][3])
    borda(b);return b
