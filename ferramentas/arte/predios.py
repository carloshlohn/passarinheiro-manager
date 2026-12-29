"""Construções do quintal, uma imagem de 480x270 por nível de reforma. `corta` devolve a área usada e a posição."""
from px import *
import cena
from cena import telhado,muro,janela,vaso,gaiolinha
def troca(im,**de):
    for a,b in de.items():
        p=im[...,:3].copy()
        for i,c in enumerate(R[a]):
            m=(p==np.array(c)).all(-1)&(im[...,3]>0);im[m,:3]=R[b][min(i,len(R[b])-1)] if isinstance(b,str) else b[min(i,len(b)-1)]
    return im
def toldo(b,x,y,w,h,c1='telha',c2='branco'):
    for i in range(w//6):
        X=x+i*6;pinta(b,mask(b,[(X+2,y),(X+8,y),(X+7,y+h),(X,y+h)]),R[c1 if i%2 else c2][3 if i%2==0 else 2]);pinta(b,ret(b,X+1,y+h,5,2),R[c1 if i%2 else c2][2])
    linha(b,[(x,y+h),(x+w,y+h)],INK)
def corta(b):
    y,x=np.nonzero(b[...,3]);return b[y.min():y.max()+1,x.min():x.max()+1],int(x.min()),int(y.min())
AMARELO=[(178,122,60),(222,170,92),(246,212,136),(255,236,186)]
ROSA=[(150,74,84),(204,120,112),(240,170,150),(255,214,192)]
def casa(n):
    cena.rng=np.random.default_rng(21);b=tela(480,270);A=94
    if n==3:
        muro(b,20,38,134,60);pinta(b,ret(b,20,80,134,18),R['cal'][2]);telhado(b,8,166,8,38,14)
        for X in(44,106):janela(b,X,54)
        # sacada
        pinta(b,ret(b,16,90,142,5),R['cal'][3]);linha(b,[(16,94),(157,94)],R['cal'][0])
        for X in range(18,157,5):linha(b,[(X,82),(X,90)],R['azul'][1])
        linha(b,[(16,81),(157,81)],R['azul'][2],2)
    muro(b,14,A,146,86)
    if n<3:telhado(b,4,170,54,97,16)
    linha(b,[(14,94),(14,179)],INK);linha(b,[(159,94),(159,179)],INK);pinta(b,ret(b,154,100,5,80),R['cal'][1]);pinta(b,ret(b,154,163,5,17),R['azul'][1])
    pinta(b,ret(b,24,115,26,65),R['cal'][3]);pinta(b,ret(b,26,117,22,63),R['azul'][1])
    for Y in(121,143,163):pinta(b,ret(b,29,Y,16,17 if Y<160 else 13),R['azul'][0]);pinta(b,ret(b,30,Y+1,15,16 if Y<160 else 12),R['azul'][2]);linha(b,[(30,Y+1),(44,Y+1)],R['azul'][3])
    pt(b,R['sol'][2],(45,147),(45,148),(46,147));janela(b,122,117)
    if n==1:troca(b,cal=[(150,140,120),(216,206,180),(250,244,222),(255,255,250)],azul='mata')
    if n==2:
        troca(b,cal=AMARELO,azul='agua')
        # água-furtada
        c=tela(480,270);pinta(c,ret(c,70,56,34,26),AMARELO[2]);pinta(c,ret(c,78,62,18,16),R['cal'][3]);pinta(c,ret(c,80,64,14,14),R['preto'][1]);pinta(c,ret(c,86,64,2,14),R['cal'][3]);telhado(c,64,110,46,57,12);borda(c);cola(b,c,0,0)
    if n==3:troca(b,cal=ROSA,azul='azul')
    if n>=2:
        c=tela(480,270);X,Y=(126,34) if n==2 else (128,0);forma(c,ret(c,X,Y,14,24),'terra',4);pinta(c,ret(c,X-2,Y,18,4),R['terra'][1]);borda(c);cola(b,c,0,0)
    if n>=1:toldo(b,54,100,66,7,'mata' if n==1 else 'agua' if n==2 else 'azul')
    pinta(b,ret(b,20,179,34,4),R['metal'][2]);linha(b,[(20,179),(53,179)],R['metal'][3])
    vaso(b,57,171,R['vinho'][3]);vaso(b,146,172,R['sol'][2])
    if n>=1:vaso(b,72,171,R['sol'][2])
    if n>=2:vaso(b,132,172,R['vinho'][3])
    return b
NINHOS=[2,2,3,4]
def viveiro(n):
    b=tela(480,270);k=NINHOS[n];T=178-30*k
    for X in(172,210):forma(b,ret(b,X,T,3,182-T),'madeira',2)
    telhado(b,166,219,T-12,T,4)
    for i in range(k):
        Y=178-30*i;pinta(b,ret(b,170,Y,46,3),R['madeira'][3]);linha(b,[(170,Y+2),(215,Y+2)],R['madeira'][1])
        cola(b,gaiolinha(None,0,34,26),175,Y-25);forma(b,elip(b,186,Y-8,6,4),'creme',3);pinta(b,elip(b,186,Y-10,4,1.6),R['marrom'][0])
    if n:
        troca(b,telha=['','agua','azul','vinho'][n])
        for i in range(k):
            Y=178-30*i
            for X in(171,211):pinta(b,ret(b,X,Y-5,4,5),R['telha'][2]);pt(b,R['mata'][3],(X,Y-7),(X+1,Y-6),(X+3,Y-7),(X+2,Y-8));pt(b,R['vinho'][3],(X+1,Y-8))
    return b
VOAR=[88,86,70,52]
def voadeira(n):
    b=tela(480,270);T=VOAR[n]+22
    m=ret(b,226,T,72,182-T);b[m]=(120,190,180,96)
    if n:
        # plantas lá dentro
        c=tela(480,270);r=np.random.default_rng(5)
        for X,Y,h in((234,180,20),(290,180,26),(246,181,12),(278,181,14))[:2+n]:
            for i in range(7):linha(c,spline([(X,Y),(X+(i-3)*2,Y-h*.6),(X+(i-3)*4,Y-h*.7+abs(i-3)*3)],False,8),R['mata'][1+i%3])
        if n>1:
            linha(c,[(262,181),(262,T+30),(276,T+18)],R['madeira'][1],2);linha(c,[(262,T+44),(246,T+32)],R['madeira'][1],2)
            for X,Y in((278,T+18),(244,T+32),(262,T+28)):forma(c,elip(c,X,Y,8,5),R['mata'][1:],4)
        cola(b,c,0,0)
    linha(b,[(232,140),(262,136)],R['madeira'][2],2);linha(b,[(250,160),(292,157)],R['madeira'][2],2)
    if n>1:linha(b,[(232,T+22),(258,T+18)],R['madeira'][2],2)
    G=np.array(R['metal'][3])
    for X in range(226,298,5):
        for Y in range(T,182):b[Y,X]=(*(b[Y,X,:3]*.4+G*.6).astype(int),max(150,b[Y,X,3]))
    for Y in range(T,182,7):b[Y,226:298,:3]=b[Y,226:298,:3]*.5+G*.5;b[Y,226:298,3]=np.maximum(140,b[Y,226:298,3])
    for X in(223,260,297):forma(b,ret(b,X,T-4,4,183-T+0),'madeira',2)
    for Y in(T-4,179):forma(b,ret(b,223,Y,78,4),'madeira',2)
    if n>1:forma(b,ret(b,223,140,78,3),'madeira',2)
    telhado(b,216,308,VOAR[n],T-4,12)
    if n:troca(b,telha=['','mata','azul','agua'][n]);
    if n>1:troca(b,madeira=[R['cal'][0],R['cal'][1],R['cal'][2],R['cal'][3],R['cal'][3]])
    if n==3:
        c=tela(480,270);linha(c,[(262,28),(262,50)],R['metal'][1],2);forma(c,mask(c,[(252,33),(262,29),(272,31),(278,27),(274,36),(262,38)]),'sol',3);linha(c,[(254,41),(271,41)],R['sol'][1]);borda(c);cola(b,c,0,0)
    return b
def som(b,x,y,r):forma(b,elip(b,x,y,r,r),'preto',5);forma(b,elip(b,x,y,r*.46,r*.46),'metal',3)
def escuta(n):
    b=tela(480,270);T=[104,104,96,84][n]
    c=ret(b,314,T+12,44,170-T);pinta(b,c,R['agua'][2])
    for X in range(314,358,6):linha(b,[(X,T+12),(X,181)],R['agua'][1])
    linha(b,[(315,T+12),(315,181)],R['agua'][3]);pinta(b,ret(b,350,T+12,8,170-T),R['agua'][1]);pinta(b,ret(b,319,136,17,46),INK);pinta(b,ret(b,320,137,15,45),R['agua'][0]);pinta(b,ret(b,323,141,9,9),R['sol'][2]);linha(b,[(323,141),(331,141)],R['sol'][3])
    som(b,346,136,6.5)
    if n:som(b,346,152,6.5)
    if n>1:som(b,346,168,5)
    if n==3:
        pinta(b,ret(b,317,111,31,11),INK);pinta(b,ret(b,318,112,29,9),R['telha'][2])
        cola(b,grade("w..w.www...www.www\nww.w.w.w...w.w.w.w\nw.ww.w.w...www.ww.\nw..w.w.w...w.w.w.w\nw..w.www...w.w.w.w",dict(w=(255,255,255))),323,114)
    for i in range(9):
        X=308+i*6;pinta(b,mask(b,[(X+2,T),(X+8,T),(X+7,T+14),(X,T+14)]),R['metal'][2 if i%2 else 1] if n<2 else R['sol' if i%2 else 'branco'][2])
    linha(b,[(310,T),(362,T)],R['metal'][3]);linha(b,[(307,T+14),(362,T+14)],INK);linha(b,[(352,T),(352,T-18)],R['metal'][0]);linha(b,[(346,T-16),(358,T-16)],R['metal'][1]);linha(b,[(348,T-12),(356,T-12)],R['metal'][1])
    if n>1:
        c=tela(480,270);forma(c,elip(c,326,T-9,9,8),'metal',6);forma(c,elip(c,329,T-11,5,5),R['metal'][:3],4);linha(c,[(329,T-11),(336,T-16)],INK);linha(c,[(326,T-2),(326,T)],R['metal'][0],2);borda(c);cola(b,c,0,0)
    if n==2:troca(b,agua='jeans')
    if n==3:troca(b,agua='vinho')
    return b
def cabine(n):
    b=tela(480,270);T=[0,142,134,124][n]
    forma(b,ret(b,365,T,28,183-T),'madeira',8)
    for Y in range(T+5,182,6):linha(b,[(365,Y),(392,Y)],R['madeira'][1])
    pinta(b,ret(b,370,T+10,18,14),INK);pinta(b,ret(b,371,T+11,16,12),R['sol'][2] if n>1 else R['creme'][1]);cola(b,cena.mini('femea') if n<2 else cena.mini('coleiro'),372,T+11)
    if n>1:
        for X in(371,382):forma(b,ret(b,X,T+30,7,183-T-34),R['madeira'][:3],2)
    telhado(b,360,398,T-9,T,5)
    if n>1:troca(b,telha=['','','sol','azul'][n])
    if n==3:troca(b,madeira='creme');cola(b,grade(".kkk.\nklllk\nklylk\nkkkkk",dict(k=INK,l=R['sol'][3],y=R['sol'][2])),376,T-15)
    borda(b);return b
def oficina(n):
    b=tela(480,270);F=238
    if n==3:
        forma(b,ret(b,292,186,64,F-188),'madeira',10)
        for Y in range(192,F-3,6):linha(b,[(292,Y),(355,Y)],R['madeira'][1])
        pinta(b,ret(b,296,196,56,24),R['madeira'][0])
    elif n:
        if n==2:pinta(b,ret(b,295,190,58,26),R['madeira'][1])
        for X in(293,351):forma(b,ret(b,X,188,4,F-188),'madeira',2)
    if n:
        telhado(b,286,362,176,188,7)
        if n>1:troca(b,telha='azul' if n==2 else 'mata')
    if n>1:
        # painel de ferramentas
        for i,X in enumerate((300,310,320)):linha(b,[(X,198),(X,206)],R['madeira'][4],2);forma(b,ret(b,X-2,204,6,6 if i%2 else 4),'metal',2)
        linha(b,[(329,199),(346,199),(346,205),(331,203)],R['metal'][3])
    # bancada
    for X in(296,346):forma(b,ret(b,X,220,5,F-220),'madeira',2)
    forma(b,ret(b,292,215,64,7),R['madeira'][2:],4);linha(b,[(292,221),(355,221)],R['madeira'][0]);linha(b,[(298,231),(348,231)],R['madeira'][1],2)
    cola(b,gaiolinha(None,0,24,22),300,194);pinta(b,ret(b,328,211,11,4),R['telha'][2]);pinta(b,ret(b,339,212,5,2),R['metal'][3])
    for i in range(3):linha(b,[(330-i*2,229-i*3),(352-i,229-i*3)],R['madeira'][4-i%2],2)
    borda(b);return b
def enfermaria(n):
    """Atrás da Kombi, à direita da mangueira: só a metade de cima aparece."""
    b=tela(480,270)
    if n==0:
        forma(b,ret(b,444,140,26,44),'madeira',5);pinta(b,ret(b,447,143,20,14),R['cal'][3])
        x,y,k=455,146,'mata'
    else:
        T=[0,138,134,126][n];W=[0,38,40,44][n];X=478-W
        pinta(b,ret(b,X,T,W,184-T),R['cal'][2]);pinta(b,ret(b,X,T,W,3),R['cal'][1]);pinta(b,ret(b,X+W-5,T,5,184-T),R['cal'][1])
        pinta(b,ret(b,X+4,T+7,11,13),INK);pinta(b,ret(b,X+5,T+8,9,11),R['agua'][3 if n>1 else 2]);linha(b,[(X+9,T+8),(X+9,T+18)],R['cal'][3])
        telhado(b,X-4,480,T-12,T,4);troca(b,telha=['','agua','mata','azul'][n])
        x,y,k=X+22,T+7,'mata'
        if n==3:
            for q in(X+5,X+W-10):pinta(b,ret(b,q,T+24,5,4),R['telha'][2]);forma(b,elip(b,q+2.5,T+22,4,3),'mata',2)
    pinta(b,ret(b,x+3,y,4,10),R[k][2]);pinta(b,ret(b,x,y+3,10,4),R[k][2]);pinta(b,ret(b,x+3,y,1,10),R[k][3]);pinta(b,ret(b,x,y+3,10,1),R[k][3])
    borda(b);return b
