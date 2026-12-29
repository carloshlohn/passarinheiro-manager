from px import *
def ginasio(f=0,estadual=0):
    b=tela(320,160);r=np.random.default_rng(3);pinta(b,ret(b,0,0,320,160),H('3a1638' if estadual else '1c2f5c')[0])
    for x in range(0,320,40):pinta(b,ret(b,x,0,3,60),H('2a0f2c' if estadual else '14224a')[0])
    for x in(40,120,200,280):
        pinta(b,mask(b,[(x-9,0),(x+9,0),(x+13,5),(x-13,5)]),R['metal'][1]);pinta(b,ret(b,x-11,5,22,2),R['sol'][3])
    for l in range(4):
        y=16+l*13;pinta(b,ret(b,0,y+9,320,5),H('5c2450' if estadual else '24407a')[0]);linha(b,[(0,y+9),(319,y+9)],H('8a3c6a' if estadual else '355a9c')[0])
        for i in range(27):
            x=i*12+(l%2)*6+r.integers(-1,2);c=R[['telha','sol','agua','branco','verde2','vinho','azul'][r.integers(7)]];p=R[['p1','p2','p3','p4'][r.integers(4)]];yy=y+((i+l+f)%2);h=R['cabelo'][r.integers(3)]
            forma(b,mask(b,spline([(x-4,yy+10),(x-3,yy+5),(x+3,yy+5),(x+5,yy+10)])),c,3);forma(b,elip(b,x+.5,yy+2,2.8,3),p,3);pinta(b,ret(b,x-2,yy-1,5,2),c[1] if r.random()<.3 else h);pt(b,INK,(x,yy+2),(x+2,yy+2))
            if (i*3+l+f)%7==0:linha(b,[(x-4,yy+7),(x-5,yy+1)],p[2]);linha(b,[(x+5,yy+7),(x+6,yy+1)],p[2])
    pinta(b,ret(b,0,70,320,16),R['cal'][3]);linha(b,[(0,70),(319,70)],R['azul'][3]);linha(b,[(0,85),(319,85)],R['cal'][1])
    for x,w,c in((0,40,'telha'),(40,40,'azul'),(240,40,'azul'),(280,40,'telha')):
        if estadual:c={'telha':'sol','azul':'mata'}[c]
        for k in range(0,w,8):pinta(b,mask(b,[(x+k,72),(x+k+4,72),(x+k+8,84),(x+k+4,84)]),R[c][2])
    y,x=np.mgrid[:160,:320];m=y>=86;q=((y-86)//6+(x//40)%2)%2;b[m,:3]=np.array(H('2f7f72 35897a') if estadual else [R['madeira'][3],H('cc9450')[0]])[q[m]]
    for X in range(-200,520,44):linha(b,[(160+(X-160)*.7,86),(X,159)],H('27695f')[0] if estadual else R['madeira'][2])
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
            Y=9+int(3*np.sin(X/16)**2);forma(b,mask(b,[(X,Y),(X+9,Y),(X+4.5,Y+8)]),R[('sol','mata','azul','telha')[i%4]],2)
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
