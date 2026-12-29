from px import *
TEMA={1:('3a1638','2a0f2c','5c2450','8a3c6a','2f7f72 35897a','27695f','sol','mata'),2:('0f3a34','0a2a28','1a5548','2f7f66','2f5fa8 3767b2','274f8e','sol','azul'),3:('17121f','0e0b15','3a2a12','8a6418','8f2334 9a2a3c','6f1a2a','sol','vinho')}
def ginasio(f=0,estadual=0):
    T=TEMA.get(estadual)
    b=tela(320,160);r=np.random.default_rng(3);pinta(b,ret(b,0,0,320,160),H(T[0] if estadual else '1c2f5c')[0])
    for x in range(0,320,40):pinta(b,ret(b,x,0,3,60),H(T[1] if estadual else '14224a')[0])
    for x in(40,120,200,280):
        pinta(b,mask(b,[(x-9,0),(x+9,0),(x+13,5),(x-13,5)]),R['metal'][1]);pinta(b,ret(b,x-11,5,22,2),R['sol'][3])
    for l in range(4):
        y=16+l*13;pinta(b,ret(b,0,y+9,320,5),H(T[2] if estadual else '24407a')[0]);linha(b,[(0,y+9),(319,y+9)],H(T[3] if estadual else '355a9c')[0])
        for i in range(27):
            x=i*12+(l%2)*6+r.integers(-1,2);c=R[['telha','sol','agua','branco','verde2','vinho','azul'][r.integers(7)]];p=R[['p1','p2','p3','p4'][r.integers(4)]];yy=y+((i+l+f)%2);h=R['cabelo'][r.integers(3)]
            forma(b,mask(b,spline([(x-4,yy+10),(x-3,yy+5),(x+3,yy+5),(x+5,yy+10)])),c,3);forma(b,elip(b,x+.5,yy+2,2.8,3),p,3);pinta(b,ret(b,x-2,yy-1,5,2),c[1] if r.random()<.3 else h);pt(b,INK,(x,yy+2),(x+2,yy+2))
            if (i*3+l+f)%7==0:linha(b,[(x-4,yy+7),(x-5,yy+1)],p[2]);linha(b,[(x+5,yy+7),(x+6,yy+1)],p[2])
    pinta(b,ret(b,0,70,320,16),R['cal'][3]);linha(b,[(0,70),(319,70)],R['azul'][3]);linha(b,[(0,85),(319,85)],R['cal'][1])
    for x,w,c in((0,40,'telha'),(40,40,'azul'),(240,40,'azul'),(280,40,'telha')):
        if estadual:c={'telha':T[6],'azul':T[7]}[c]
        for k in range(0,w,8):pinta(b,mask(b,[(x+k,72),(x+k+4,72),(x+k+8,84),(x+k+4,84)]),R[c][2])
    y,x=np.mgrid[:160,:320];m=y>=86;q=((y-86)//6+(x//40)%2)%2;b[m,:3]=np.array(H(T[4]) if estadual else [R['madeira'][3],H('cc9450')[0]])[q[m]]
    for X in range(-200,520,44):linha(b,[(160+(X-160)*.7,86),(X,159)],H(T[5])[0] if estadual else R['madeira'][2])
    linha(b,[(0,86),(319,86)],R['madeira'][1],2)
    for a in np.linspace(0,6.28,900):
        X,Y=160+np.cos(a)*190,146+np.sin(a)*42
        if 88<Y<159:pt(b,R['cal'][3],(X,Y),(X,Y+1))
    if estadual:
        # fachos dos refletores e bandeirolas
        lz=np.zeros((160,320),bool)
        for X in(40,120,200,280):lz|=mask(b,[(X-8,7),(X+8,7),(X+30,86),(X-30,86)])
        b[lz,:3]=(b[lz,:3]*.86+np.array([255,240,190])*.14).astype(np.uint8)
        for i,X in enumerate(range(2,320,12)):
            if estadual==3:break
            Y=9+int(3*np.sin(X/16)**2);forma(b,mask(b,[(X,Y),(X+9,Y),(X+4.5,Y+8)]),R[('sol','mata','azul','telha')[i%4]],2)
    if estadual==3:
        # confete dourado e taça no centro da faixa
        for i in range(150):
            X,Y=(int(v) for v in r.integers((0,0),(320,84)));pinta(b,ret(b,X,(Y+f*3)%84,2,1+i%2),R[('sol','sol','cal','vinho')[i%4]][3 if i%4<3 else 3])
        cola(b,grade(ICONES['trofeu'],P),154,72)
    return b
def gaiolona(minha=0):
    im=tela(92,86);fr=tela(92,86);A=R['sol'] if minha else R['madeira'][1:]
    pinta(im,ret(im,4,7,84,72),H('f6e9b8')[0] if minha else H('cfdbe8')[0]);pinta(im,ret(im,4,7,84,9),H('d9bf74')[0] if minha else H('9fb0c8')[0])
    pinta(im,ret(im,4,68,84,3),R['madeira'][2]);linha(im,[(4,68),(87,68)],R['madeira'][3])
    for m in(ret(fr,0,3,92,5),ret(fr,0,78,92,7),ret(fr,0,3,5,82),ret(fr,87,3,5,82)):pinta(fr,m,A[1])
    linha(fr,[(0,3),(91,3)],A[3]);linha(fr,[(0,78),(91,78)],A[2]);linha(fr,[(0,3),(0,84)],A[2]);pinta(fr,ret(fr,43,0,6,3),R['metal'][1])
    pinta(fr,ret(fr,74,46,13,12),R['agua'][3]);pinta(fr,ret(fr,74,51,13,7),R['agua'][2]);pinta(fr,ret(fr,5,46,13,12),R['sol'][1]);pinta(fr,ret(fr,5,46,13,4),R['sol'][2])
    for i in(im,fr):borda(i)
    for x in range(13,86,9):
        for y in range(8,78):
            if not fr[y,x,3]:fr[y,x]=(*R['metal'][3],190)
    return im,fr
P={'k':INK,'y':R['sol'][2],'o':R['sol'][1],'l':R['sol'][3],'r':R['telha'][2],'R':R['telha'][1],'w':R['cal'][3],'g':R['cal'][1],'b':R['azul'][2],'B':R['azul'][3],'d':R['azul'][1],'m':R['madeira'][2],'M':R['madeira'][3],'v':R['mata'][2],'V':R['mata'][3],'c':R['cinza'][2],'C':R['cinza'][1]}
ICONES=dict(
 moeda="....kkkk....\n..kkyyyykk..\n.kyyllllyok.\n.kylyyyyook.\nkyylyooyyook\nkyylyooyyook\nkyylyooyyook\nkyylyooyyook\n.kylyyyyook.\n.kyyyooooyk.\n..kkooookk..\n....kkkk....",
 estrela=".....kk.....\n....kllk....\n....klyk....\n.kkkklyykkkk\nkllllyyyyyok\n.klyyyyyyok.\n..klyyyyok..\n..klyyyyok..\n.klyyookyok.\n.klyokkkook.\n.kkkk...kkk.\n............",
 agenda=".kk..kk..kk.\n.kwkkwkkkwk.\nkrrrrrrrrrrk\nkrrrrrrrrrRk\nkwwwwwwwwwwk\nkwkwkwkwkwgk\nkwwwwwwwwwgk\nkwkwkwrrwwgk\nkwwwwwrrwwgk\nkwkwkwwwwwgk\nkggggggggggk\n.kkkkkkkkkk.",
 ave="............\n......kkkk..\n....kkcccck.\n...kccccwkyk\n..kccccccyyk\n.kccCCwwwkk.\n.kcCCCwkkk..\nkcCCCwwwwk..\nkCCkkwwwk...\nkkk..kkk....\n.....k.k....\n....kk.kk...",
 trofeu="..kkkkkkkk..\nkkklyyyyokkk\nkykylyyyoyok\nkykylyyyoyok\n.kkylyyyokk.\n...klyyok...\n....kyok....\n....kyok....\n...kklokk...\n..kmMMMmmk..\n..kmmmmmmk..\n..kkkkkkkk..",
 mural="............\nkkkkkkkkkkkk\nkMMMMMMMMMMk\nkmwwwmyyymmk\nkmwdwmydymmk\nkmwwwmyyymmk\nkmmmmmmmmmmk\nkmyyymwwwmmk\nkmyyymwwwmmk\nkkkkkkkkkkkk\n.km......mk.\n.kk......kk.",
 chapeu="............\n....kkkkk...\n...klllyyk..\n...klyyyok..\n...krrrrrk..\n.kkkRRRRRkk.\nkllyyyyyyook\n.kkkkkkkkkk.\n............\n............\n............\n............",
 nota=".....kkkkk\n....kllyyk\n....klyyok\n....klkkkk\n....klk...\n.kkkklk...\nklyyklk...\nklyyyok...\nkyyook....\n.kkkk.....",
 obra="..kkkk......\n.kgwwgk.....\nkgwggggkk...\n.kk.kggwgk..\n.....kgwwgk.\n....kMkgwgk.\n...kMmkkgk..\n..kMmk..k...\n.kMmk.......\nkMmk........\nkmk.........\n.k..........")

def sitio(f=0):
    """Roda clandestina: galpão aberto, à noite, com varal de lâmpadas e pouca gente."""
    b=tela(320,160);r=np.random.default_rng(9);y,x=np.mgrid[:160,:320]
    c=np.array(H('0b1030 121a42 1a2752'));q=np.clip(y/70*3+((x+y)%2)*.4-.2,0,2).astype(int);b[...,:3]=c[q];b[...,3]=255
    for i in range(46):pt(b,R['metal'][3 if i%3 else 2],(r.integers(0,320),r.integers(0,52)))
    forma(b,elip(b,270,20,11,11),'sol',9);pinta(b,elip(b,275,17,9,9)&elip(b,270,20,11,11),H('121a42')[0])
    pinta(b,mask(b,spline([(-10,70),(40,48),(100,62),(170,44),(240,60),(330,46)],False)+[(330,100),(-10,100)]),H('0e2230')[0])
    for i in range(18):forma(b,elip(b,i*19+4,70+i%3*2,13,10),H('0c1c22 123030 1a4438'),6)
    # galpão
    pinta(b,ret(b,0,0,320,9),R['madeira'][0]);linha(b,[(0,9),(319,9)],R['madeira'][1])
    for X in(18,150,296):forma(b,ret(b,X,0,8,96),R['madeira'][:3],3)
    # gente nas sombras, sem rosto
    for i in range(17):
        X=i*19+r.integers(0,7);Y=60+r.integers(0,6)+((i+f)%2);k=H(['1b2036 2b3350','241a30 3a2a48','1c2a30 2b4048'][i%3])
        forma(b,mask(b,spline([(X-8,Y+32),(X-7,Y+14),(X+7,Y+14),(X+8,Y+32)])),k,3);forma(b,elip(b,X,Y+8,5,6),H('3a2420 5a3a2e'),3)
        if i%2:forma(b,elip(b,X,Y+4,8,2.4),k,2);forma(b,elip(b,X,Y+2,5,3),k,2)
        else:forma(b,elip(b,X,Y+3,5.4,3),H('120f1c 221e30'),2)
    # chão de terra
    m=y>=88;t=np.array(H('3a2430 4a2e34 5c3a38'));n=r.random((160,320));from scipy.ndimage import gaussian_filter as g
    v=g(n,(2,7));v=(v-v.min())/(v.max()-v.min());b[m,:3]=t[np.clip(v*2.6+((x+y)%2)*.3,0,2).astype(int)[m]]
    for X in range(0,320,9):linha(b,[(X,87),(X+r.integers(2,6),84)],R['mata'][1])
    # varal de lâmpadas e luz quente
    lz=elip(b,160,132,150,40);b[lz,:3]=np.minimum(255,b[lz,:3]*1.35+np.array([26,16,0])).astype(np.uint8)
    pts=spline([(20,12),(86,26),(154,12),(224,26),(300,12)],False,10);linha(b,pts,INK)
    for i in range(3,len(pts),5):
        X,Y=pts[i];h=elip(b,X,Y+4,9,9);b[h,:3]=np.minimum(255,b[h,:3]*1.1+np.array([44,32,8])).astype(np.uint8);forma(b,elip(b,X,Y+4,2.6,3.2),'sol',2,1 if (i+f)%4 else 0)
    return b


def classico(f=0):
    """Canto classico: gramado de clube a beira-mar, uma estaca so e a mesa dos juizes."""
    b=tela(320,160);y,x=np.mgrid[:160,:320];b[...,3]=255;r=np.random.default_rng(5)
    c=np.array(H('5aa4e6 84c6e8 b4e0ee f6e9b8'));b[...,:3]=c[np.clip(y/64*4+((x+y)%2)*.5-.25,0,3).astype(int)]
    forma(b,elip(b,58,44,12,12),'sol',9,1)
    for X,Y,l in((120,18,22),(210,26,28),(30,14,16),(286,12,18)):
        for i in range(4):forma(b,elip(b,X+i*l/3-l/2,Y-(i%3)*2,l/3.2,5),H('c9e4f2 eaf6fa ffffff'),5,1)
    # serra e mar
    pinta(b,mask(b,spline([(150,62),(190,40),(226,52),(262,34),(330,54)],False)+[(330,70),(150,70)]),H('4f86a8')[0]);pinta(b,mask(b,spline([(200,64),(250,48),(330,60)],False)+[(330,70),(200,70)]),R['agua'][1])
    m=(y>=62)&(y<84);s=np.array(H('1f7f86 2a94a0 34b3a4'));b[m,:3]=s[np.clip((y-62)/22*3+((x+y)%2)*.4-.2,0,2).astype(int)[m]]
    for i in range(26):
        X,Y=r.integers(0,310),r.integers(64,82);linha(b,[(X+f*2,Y),(X+f*2+r.integers(3,9),Y)],R['agua'][3])
    linha(b,[(0,84),(319,84)],H('ffffff')[0],2);pinta(b,ret(b,0,86,320,8),H('ecd9a4')[0]);pinta(b,ret(b,0,92,320,2),H('d0b173')[0])
    # gramado
    m=y>=94;gr=np.array(H('2f7a3c 3a8a3e 4f9d40'));b[m,:3]=gr[(((x-160)/np.maximum(y-60,1)*3+40).astype(int)%2+((x+y)%7==0))[m]]
    for i in range(70):
        X,Y=r.integers(0,320),r.integers(98,158);linha(b,[(X,Y),(X+1,Y-2)],R['mata'][3])
    # coqueiros
    for X,Y,q in((14,96,1),(300,96,-1)):
        t=[(X,Y),(X+4*q,Y-26),(X+12*q,Y-54)];linha(b,spline(t,False),R['madeira'][1],1)
        for d in range(4):linha(b,[(a+d,e) for a,e in spline(t,False)],R['madeira'][1+min(d,2)])
        for a in(-2.9,-2.4,-1.6,-.9,-.3,.2):
            cx,cy=X+13*q,Y-55;ex,ey=cx+np.cos(a)*27,cy+np.sin(a)*13+7+f*(a>-1.2)
            forma(b,mask(b,spline([(cx,cy-2),((cx+ex)/2,(cy+ey)/2-8),(ex,ey),((cx+ex)/2,(cy+ey)/2-2)])),'mata',3,1)
    # plateia atras da corda
    for i in range(9):
        X=128+i*9+r.integers(-1,2);k=['telha','sol','branco','azul','vinho'][i%5];p=['p1','p2','p3','p4'][i%4]
        forma(b,mask(b,spline([(X-5,100),(X-4,88),(X+4,88),(X+5,100)])),k,3);forma(b,elip(b,X,84,3.4,3.8),p,3);pinta(b,ret(b,X-3,80,7,2),R['cabelo'][1+i%3])
    linha(b,[(120,95),(212,95)],R['cal'][3])
    for X in(120,166,212):pinta(b,ret(b,X,91,2,13),R['madeira'][1])
    # tenda e mesa dos juizes
    for X in(222,306):pinta(b,ret(b,X,66,3,62),R['metal'][2])
    for i in range(6):pinta(b,mask(b,[(218+i*15.4,68),(233.4+i*15.4,68),(228+(i+1)*12,52),(228+i*12,52)]),R['azul' if i%2 else 'cal'][2 if i%2 else 3])
    pinta(b,ret(b,218,68,93,3),R['azul'][1])
    for i,(k,p) in enumerate((('azul','p2'),('branco','p3'),('oliva','p1'))):
        X=238+i*26;forma(b,mask(b,spline([(X-10,120),(X-9,102),(X-4,98),(X+4,98),(X+9,102),(X+10,120)])),k,5);forma(b,elip(b,X,90,6,7),p,5)
        forma(b,mask(b,[(X-7,88),(X-6,82),(X+6,82),(X+7,88)]),'cabelo' if i!=1 else 'cinza',3);pt(b,INK,(X-3,90),(X+1,90))
        if i==f:linha(b,[(X+8,112),(X+11,105)],p and R[p][2],2)
    forma(b,ret(b,224,112,84,6),'madeira',3,1);pinta(b,ret(b,226,118,80,20),R['cal'][3]);pinta(b,ret(b,226,134,80,4),R['cal'][2])
    for X in range(228,304,10):linha(b,[(X,119),(X,133)],R['cal'][2])
    for X in(234,260,286):pinta(b,ret(b,X,108,8,5),R['cal'][3])
    return b
