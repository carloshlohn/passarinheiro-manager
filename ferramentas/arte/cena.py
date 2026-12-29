from px import *
rng=np.random.default_rng(7)
PAL={'k':INK,'w':(255,255,255)}
def mini(k,b=0):
    c={'coleiro':('cinza','branco','sol','preto'),'femea':('marrom','creme','marrom','marrom'),'trinca':('oliva','creme','preto','branco')}[k]
    p=dict(k=INK,D=R[c[0]][0],d=R[c[0]][1],m=R[c[0]][2],l=R[c[0]][3],b=R[c[1]][2],s=R[c[1]][1],o=R[c[2]][2],O=R[c[2]][1],x=R[c[3]][1] if k!='trinca' else R['branco'][2],w=(255,255,255))
    bico=("mkoo","mkOo") if not b else ("mkko","okkk")
    g=["........kkkk....","......kkllmmk...",".....kllmmkwk...",f".....klmmm{bico[0]}..".replace('k'+'o','ko'),f"...kkllmbb{bico[1]}..","..kllddmbxk.....",".kllddddbbk.....",".kmddDDbbbk.....","kddDDDbbsk......","kDDkkbbsk.......","kDk..kkk........",".k....k.k......."]
    if b:g[2]=".....kllmmkwkoo.";g[3]=".....klmmmmkoo..";g[4]="...kkllmbbkOO..."
    return grade('\n'.join(g),p)
def gaiolinha(k,b=0,w=30,h=30):
    im=tela(w,h);pinta(im,ret(im,2,4,w-4,h-6),R['branco'][1]);pinta(im,ret(im,2,4,w-4,5),R['branco'][0])
    linha(im,[(2,h-8),(w-3,h-8)],R['madeira'][2],2)
    if k:cola(im,mini(k,b),(w-16)//2,h-19)
    for x in range(4,w-3,4):
        for y in range(4,h-3):
            if im[y,x,3]:im[y,x,:3]=(im[y,x,:3]*.45+np.array(R['metal'][3])*.55)
    for m in(ret(im,0,2,w,3),ret(im,0,h-4,w,4),ret(im,0,2,3,h-2),ret(im,w-3,2,3,h-2)):pinta(im,m,R['madeira'][2])
    linha(im,[(0,2),(w-1,2)],R['madeira'][4]);linha(im,[(0,h-4),(w-1,h-4)],R['madeira'][3]);pinta(im,ret(im,w//2-1,0,2,2),R['madeira'][0]);pinta(im,ret(im,w-8,h-13,5,5),R['agua'][3]);borda(im);return im
def avo(f=0):
    im=tela(46,58);y=f
    for a in([(8,20),(12,40),(7,55)],[(36,28),(34,40),(40,55)]):linha(im,a,R['madeira'][1],2)
    for x in range(11,34,3):linha(im,[(x-2,18),(x,40)],R['telha'][3])
    forma(im,mask(im,[(12,38),(33,37),(38,41),(38,54),(32,54),(31,45),(14,45)]),'jeans',4)
    forma(im,mask(im,spline([(12,22+y),(20,19+y),(29,21+y),(32,30),(31,41),(12,41),(10,32)])),'verde2',7)
    for x in(15,21,27):linha(im,[(x,22+y),(x,39)],R['verde2'][3])
    linha(im,[(12,30),(31,30)],R['verde2'][3]);linha(im,[(12,36),(31,36)],R['verde2'][0])
    forma(im,mask(im,spline([(27,24+y),(31,27+y),(35,36),(31,38),(26,31)])),'verde2',3);forma(im,elip(im,35,37.5,2.6,2.4),'p1',2)
    pinta(im,mask(im,[(31,53),(42,53),(43,57),(31,57)]),R['madeira'][1])
    forma(im,elip(im,22.5,13+y,7.5,7.5),'p1',6);pt(im,INK,(24,12+y),(24,13+y),(28,12+y),(28,13+y));forma(im,mask(im,[(21,16+y),(30,16+y),(32,19+y),(19,19+y)]),'branco',2);pinta(im,ret(im,15,11+y,2,5),R['branco'][2])
    forma(im,elip(im,23,8+y,14,2.7),'sol',2);forma(im,mask(im,spline([(15,8+y),(16,2+y),(23,2+y),(30,2+y),(31,8+y)])),'sol',5);linha(im,[(15,7+y),(30,7+y)],R['telha'][1])
    borda(im);return im
def cachorro(f=0):
    im=tela(36,20);forma(im,mask(im,spline([(5,17),(6,10-f),(15,7-f),(24,9),(28,17)])),'caramelo',6);forma(im,mask(im,spline([(22,12),(27,8),(32,10),(34,15),(30,17),(24,17)])),'caramelo',4)
    pinta(im,mask(im,[(23,9),(26,8),(26,14),(23,14)]),R['caramelo'][0]);linha(im,[(29,12),(30,12)],INK);pt(im,INK,(34,14),(33,14));linha(im,spline([(5,16),(2,17),(3,18),(10,18)],False),R['caramelo'][2],2);pinta(im,ret(im,24,16,8,2),R['caramelo'][3]);borda(im);return im
def galinha(f=0):
    p=dict(k=INK,w=R['branco'][2],s=R['branco'][1],r=R['telha'][2],o=R['sol'][2])
    a=["........rr...",".......kwwk..","k......kwkko.","wk....kwwwkr.","wwkkkkwwwk...","kwwwwwwwwk...",".kwwsswwwk...","..kssswwk....","...kkkkk.....","....o.o......","...oo.oo....."]
    b=["............."]*3+["k............","wk..kkkkkk...","wwkkwwwwwwk..","kwwwwwwwwwwk.",".kwwsswwwwkr.","..kssswwkwko.","...kkkkk.kk..","...oo.oo....."]
    return grade('\n'.join(a if not f else b),p)
def kombi():
    im=tela(104,60);c=mask(im,spline([(4,48),(4,24),(8,10),(18,6),(60,5),(84,6),(94,14),(100,28),(100,48)],True,10))|ret(im,4,36,96,14);forma(im,c,'cal',9)
    b=c&(np.mgrid[:60,:104][0]>=29);forma(im,b,'telha',7,1);linha(im,[(4,28),(100,28)],R['cal'][3],2)
    for x,w in((10,17),(30,17),(50,17)):pinta(im,ret(im,x,11,w,13),INK);pinta(im,ret(im,x+1,12,w-2,11),R['azul'][1]);pinta(im,ret(im,x+1,12,w-2,4),R['azul'][0]);linha(im,[(x+3,21),(x+10,13)],R['azul'][3],2)
    pinta(im,mask(im,[(70,11),(87,11),(95,25),(70,25)]),INK);pinta(im,mask(im,[(72,12),(86,12),(92,24),(72,24)]),R['azul'][1]);linha(im,[(75,22),(82,13)],R['azul'][3],2)
    linha(im,[(70,28),(70,46)],R['telha'][0]);linha(im,[(48,28),(48,46)],R['telha'][0]);linha(im,[(73,34),(78,34)],R['metal'][3],1)
    pinta(im,ret(im,2,46,101,4),R['metal'][2]);linha(im,[(2,46),(102,46)],R['metal'][3]);linha(im,[(2,49),(102,49)],R['metal'][0]);forma(im,elip(im,97,36,3,4),'sol',2,1)
    pinta(im,ret(im,16,2,50,3),R['madeira'][2]);
    for x in(18,40,62):pinta(im,ret(im,x,4,2,3),R['madeira'][1])
    for x in(24,81):pinta(im,elip(im,x,49,11,10),R['telha'][0]);forma(im,elip(im,x,50,8.5,8.5),'preto',5);forma(im,elip(im,x,50,4,4),'metal',3)
    borda(im);return im
def copa(w,h,ramp='mata',frutas=0,s=1):
    im=tela(w,h);r=np.random.default_rng(s);n=26
    for i in range(n):
        a=r.uniform(0,6.28);d=r.uniform(.2,.66)**.6;x,y=w/2+np.cos(a)*d*w*.42,h/2+np.sin(a)*d*h*.42;forma(im,elip(im,x,y,w*.2,h*.21),R[ramp][:3],w*.2,-1 if y>h*.5 else 0)
    for i in range(n):
        a=r.uniform(3,6.3);d=r.uniform(.1,.7);x,y=w/2+np.cos(a)*d*w*.42-w*.04,h/2+np.sin(a)*d*h*.42;forma(im,elip(im,x,y,w*.11,h*.1),R[ramp][1:],w*.12,0)
    m=im[...,3]>0;yy,xx=np.nonzero(m)
    for i in r.integers(0,len(yy),w*h//26):
        x,y=xx[i],yy[i];c=R[ramp][min(4,int(3.4-2.6*y/h+r.uniform(0,1.2)))] if len(R[ramp])>4 else R[ramp][2]
        for p in((x,y),(x+1,y),(x+1,y+1)):
            if p[0]<w and p[1]<h and m[p[1],p[0]]:pt(im,c,p)
    for i in range(frutas):
        k=r.integers(len(yy));forma(im,elip(im,xx[k],yy[k],2.6,3.2)&m,'sol',2)
    borda(im,R[ramp][0]);return im
def chao(b,y0):
    h,w=b.shape[:2];y,x=np.mgrid[:h,:w];n=rng.random((h,w));from scipy.ndimage import gaussian_filter as g
    v=g(rng.random((h,w)),(3,9));v=(v-v.min())/(v.max()-v.min());t=R['terra'];d=((x+y)%2)*.10
    q=np.clip((v+d+.05*(n-.5))*2.6+.9,1,3.99).astype(int);m=y>=y0;b[m]=np.c_[np.array(t)[q[m]],np.full(m.sum(),255)]
    for i in range(130):
        X,Y=rng.integers(0,w),rng.integers(y0+4,h);pt(b,t[0 if i%3 else 4],(X,Y),(X+1,Y));
def tufo(b,x,y,ramp='mata'):
    for i in range(-3,4):linha(b,[(x+i,y),(x+i*1.6,y-rng.integers(2,6))],R[ramp][rng.integers(1,4)])
def sombra(b,cx,cy,rx,ry):
    m=elip(b,cx,cy,rx,ry);y,x=np.mgrid[:b.shape[0],:b.shape[1]];b[m,:3]=(b[m,:3]*np.array([.62,.55,.66])).astype(np.uint8)
def muro(b,x,y,w,h):
    pinta(b,ret(b,x,y,w,h),R['cal'][2])
    for i in range(70):X,Y=rng.integers(x,x+w-5),rng.integers(y+4,y+h-3);linha(b,[(X,Y),(X+rng.integers(1,6),Y)],R['cal'][3 if i%3 else 1])
    pinta(b,ret(b,x,y,w,6),R['cal'][1]);pinta(b,ret(b,x,y+6,w,1),R['cal'][2])
    pinta(b,ret(b,x,y+h-17,w,17),R['azul'][2]);linha(b,[(x,y+h-17),(x+w-1,y+h-17)],R['azul'][3]);
    for i in range(34):X,Y=rng.integers(x,x+w-5),rng.integers(y+h-14,y+h-1);linha(b,[(X,Y),(X+rng.integers(1,6),Y)],R['azul'][1])
def telhado(b,x0,x1,y0,y1,rec):
    n=y1-y0
    for y in range(n):
        a=int(rec*(1-y/n));l,r=x0+a,x1-a;f=y//6;k=y%6
        for x in range(l,r):
            u=(x+(f%2)*4)%8;c=[1,2,3,3,2,2,1,0][u]
            if k==5:c=0 if u in(1,2,3,4,5) else 1
            if k==0 and u in(2,3):c=4
            if (x*7+f*13)%23<3:c=max(0,c-1)
            b[y0+y,x]=(*R['telha'][c],255)
    pinta(b,ret(b,x0+rec-2,y0-3,x1-x0-2*rec+4,4),R['telha'][3]);linha(b,[(x0+rec-2,y0-3),(x1-rec+1,y0-3)],R['telha'][4]);pinta(b,ret(b,x0-2,y1,x1-x0+4,3),R['madeira'][1]);linha(b,[(x0-2,y1),(x1+1,y1)],R['madeira'][3])
def janela(b,x,y):
    pinta(b,ret(b,x-2,y-2,28,30),R['cal'][3]);pinta(b,ret(b,x,y,24,26),R['preto'][1])
    pinta(b,mask(b,[(x+2,y),(x+11,y),(x+8,y+24),(x+2,y+24)]),R['creme'][1]);pinta(b,ret(b,x,y+16,24,10),R['preto'][0])
    for X in(x-13,x+25):
        pinta(b,ret(b,X-1,y-1,13,28),R['azul'][0]);pinta(b,ret(b,X,y,11,26),R['azul'][2])
        for k in range(2,25,3):linha(b,[(X+1,y+k),(X+9,y+k)],R['azul'][1]);linha(b,[(X+1,y+k+1),(X+9,y+k+1)],R['azul'][3])
    pinta(b,ret(b,x-4,y+26,32,3),R['cal'][3]);linha(b,[(x-4,y+29),(x+27,y+29)],R['cal'][0])
def vaso(b,x,y,flor):
    forma(b,mask(b,[(x,y),(x+11,y),(x+9,y+10),(x+2,y+10)]),'telha',4);pinta(b,ret(b,x-1,y-1,13,3),R['telha'][3])
    for i in range(9):
        X,Y=x+rng.integers(0,12),y-2-rng.integers(0,9);forma(b,elip(b,X,Y,2.4,2.4),R['mata'][1:4],2)
    for i in range(5):X,Y=x+rng.integers(0,12),y-3-rng.integers(0,8);pinta(b,ret(b,X,Y,2,2),flor)
def lousa():
    b=tela(50,50)
    for p in([(9,2),(4,49)],[(40,2),(45,49)]):linha(b,p,R['madeira'][1],3)
    forma(b,ret(b,2,4,46,34),'madeira',4);pinta(b,ret(b,5,7,40,28),H('24483f')[0]);pinta(b,ret(b,5,7,40,2),H('1a352f')[0])
    for i,(w,c) in enumerate(((22,'sol'),(17,'cal'),(20,'cal'),(12,'cal'))):
        Y=12+i*6;pinta(b,ret(b,8,Y,3,3),R[c][2]);linha(b,[(14,Y+1),(14+w,Y+1)],R[c][2 if i else 3]);pinta(b,ret(b,40,Y,3,2),R[c][1])
    pinta(b,ret(b,4,37,42,3),R['madeira'][3]);pinta(b,ret(b,12,36,6,1),(255,255,255));borda(b);return b
def fundo():
    b=tela(480,270);y,x=np.mgrid[:270,:480]
    ceu=H('3f86cf 5aa6de 84c6e8 b3e2ea dff5e6');q=np.clip(y/140*5+((x+y)%2)*.35-.2,0,4).astype(int);b[...,:3]=np.array(ceu)[q];b[...,3]=255
    def morro(p,c,luz):
        m=mask(b,spline(p,False)+[(490,200),(-10,200)]);pinta(b,m,c[0]);t=m&~np.roll(m,3,0);pinta(b,t,c[1])
        for i in range(luz):
            X,Y=rng.integers(0,480),rng.integers(80,165)
            if m[Y,X]:linha(b,[(X,Y),(min(479,X+rng.integers(2,8)),Y)],c[1])
    morro([(-10,118),(50,98),(110,112),(180,84),(250,108),(330,78),(400,104),(490,86)],H('6fa8b4 8cc3c2'),50)
    morro([(-10,136),(70,120),(150,134),(240,114),(320,130),(420,110),(490,126)],H('4c9080 63ab86'),90)
    morro([(-10,150),(90,140),(200,148),(300,138),(400,146),(490,138)],H('3a8a3e 74b743'),130)
    for i in range(22):cola(b,copa(18+i%3*6,16+i%4*3,'mata',0,i),i*23-8,132-i%4*2)
    # cerca
    for X in range(0,480,11):forma(b,ret(b,X,146,3,18),'madeira',2)
    for Y in(150,157):pinta(b,ret(b,0,Y,480,2),R['madeira'][3]);linha(b,[(0,Y+1),(479,Y+1)],R['madeira'][1])
    chao(b,162)
    for i in range(75):tufo(b,rng.integers(0,480),163+rng.integers(0,3))
    # estrada
    # mangueira
    forma(b,mask(b,[(404,110),(420,110),(424,176),(432,182),(396,182),(402,174)]),'madeira',7);sombra(b,412,184,54,8);cola(b,copa(124,88,'mata',16,11),350,38)
    # casa
    sombra(b,92,182,98,7);muro(b,14,94,146,86);telhado(b,4,170,54,97,16)
    linha(b,[(14,94),(14,179)],INK);linha(b,[(159,94),(159,179)],INK);pinta(b,ret(b,154,100,5,80),R['cal'][1]);pinta(b,ret(b,154,163,5,17),R['azul'][1])
    # porta
    pinta(b,ret(b,24,115,26,65),R['cal'][3]);pinta(b,ret(b,26,117,22,63),R['azul'][1]);
    for Y in(121,143,163):pinta(b,ret(b,29,Y,16,17 if Y<160 else 13),R['azul'][0]);pinta(b,ret(b,30,Y+1,15,16 if Y<160 else 12),R['azul'][2]);linha(b,[(30,Y+1),(44,Y+1)],R['azul'][3])
    pt(b,R['sol'][2],(45,147),(45,148),(46,147));pinta(b,ret(b,20,179,34,4),R['metal'][2]);linha(b,[(20,179),(53,179)],R['metal'][3])
    janela(b,122,117)
    vaso(b,57,171,R['vinho'][3]);vaso(b,146,172,R['sol'][2])
    # viveiro de cruza: prateleira
    sombra(b,192,183,26,5)
    for X in(172,210):forma(b,ret(b,X,118,3,64),'madeira',2)
    telhado(b,166,219,106,118,4)
    for Y in(148,178):pinta(b,ret(b,170,Y,46,3),R['madeira'][3]);linha(b,[(170,Y+2),(215,Y+2)],R['madeira'][1])
    for Y in(123,153):
        g=gaiolinha(None,0,34,26);cola(b,g,175,Y);forma(b,elip(b,186,Y+17,6,4),'creme',3);pinta(b,elip(b,186,Y+15,4,1.6),R['marrom'][0])
    # voadeira
    sombra(b,262,184,46,6);m=ret(b,226,110,72,72);b[m,:3]=(b[m,:3]*.62+np.array([120,190,180])*.38).astype(np.uint8)
    linha(b,[(232,140),(262,136)],R['madeira'][2],2);linha(b,[(250,160),(292,157)],R['madeira'][2],2)
    for X in range(226,298,5):
        for Y in range(110,182):b[Y,X,:3]=(b[Y,X,:3]*.5+np.array(R['metal'][3])*.5)
    for Y in range(110,182,7):b[Y,226:298,:3]=(b[Y,226:298,:3]*.6+np.array(R['metal'][3])*.4)
    for X in(223,260,297):forma(b,ret(b,X,106,4,77),'madeira',2)
    for Y in(106,179):forma(b,ret(b,223,Y,78,4),'madeira',2)
    telhado(b,216,308,88,106,12);
    # cabine
    sombra(b,336,184,34,6);c=ret(b,314,116,44,66);pinta(b,c,R['agua'][2])
    for X in range(314,358,6):linha(b,[(X,116),(X,181)],R['agua'][1])
    linha(b,[(315,116),(315,181)],R['agua'][3]);pinta(b,ret(b,350,116,8,66),R['agua'][1]);pinta(b,ret(b,319,136,17,46),INK);pinta(b,ret(b,320,137,15,45),R['agua'][0]);pinta(b,ret(b,323,141,9,9),R['sol'][2]);linha(b,[(323,141),(331,141)],R['sol'][3])
    forma(b,elip(b,346,136,6.5,6.5),'preto',5);forma(b,elip(b,346,136,3,3),'metal',3)
    for i in range(9):
        X=308+i*6;pinta(b,mask(b,[(X+2,104),(X+8,104),(X+7,118),(X,118)]),R['metal'][2 if i%2 else 1])
    linha(b,[(310,104),(362,104)],R['metal'][3]);linha(b,[(307,118),(362,118)],INK);linha(b,[(352,104),(352,86)],R['metal'][0]);linha(b,[(346,88),(358,88)],R['metal'][1]);linha(b,[(348,92),(356,92)],R['metal'][1])
    sombra(b,412,218,54,7)
    # mercado: mural
    sombra(b,250,238,28,5)
    for X in(228,268):forma(b,ret(b,X,196,4,43),'madeira',2)
    q=ret(b,222,196,56,30);forma(b,q,'madeira',5)
    pinta(b,ret(b,225,199,50,24),R['madeira'][1])
    for X,Y,W,c in((227,201,14,'creme'),(243,200,12,'branco'),(258,202,14,'creme'),(230,212,12,'branco'),(246,211,14,'creme')):
        pinta(b,ret(b,X,Y,W,9),R[c][2]);linha(b,[(X+2,Y+3),(X+W-4,Y+3)],R['jeans'][1]);linha(b,[(X+2,Y+6),(X+W-6,Y+6)],R['jeans'][2]);pt(b,R['vinho'][2],(X+W//2,Y))
    telhado(b,218,282,188,196,5)
    # varal
    linha(b,spline([(160,124),(168,128),(172,126)],False),INK)
    for i in range(26):tufo(b,rng.integers(0,480),rng.integers(232,268))
    sombra(b,45,238,28,4);sombra(b,120,238,25,4);sombra(b,186,226,16,3)
    return b
