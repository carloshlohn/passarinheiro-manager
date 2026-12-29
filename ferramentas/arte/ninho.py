from px import *
PLUMA=H('4d3b46 7d6468 b0968c dcc7b0')
PELE=H('8a3d3a c4685a e89a80 ffc9a8')
def filhote(bico=0):
    """72x60: filhote emplumado, rabo curto, penugem e boca amarela"""
    im=tela(72,60);f=lambda p,r,rel=6,l=0:forma(im,mask(im,spline(p)),r,rel,l)
    forma(im,mask(im,[(20,42),(10,49),(13,54),(26,51)]),PLUMA,3,-1)
    corpo=[(17,42),(20,31),(30,24),(44,23),(54,30),(55,43),(46,53),(30,55),(20,51)];f(corpo,PLUMA,14)
    b=mask(im,spline([(54,34),(56,44),(46,56),(28,57),(28,50),(40,46),(47,38)]))&mask(im,spline(corpo));forma(im,b,'creme',9)
    f([(34,21),(37,10),(47,6),(57,10),(60,20),(55,29),(44,31),(36,28)],PLUMA,11)
    f([(20,42),(26,33),(36,32),(40,37),(34,46),(24,48)],PLUMA,6,-1)
    for q in([(24,42),(31,39),(37,37)],[(24,45),(31,43),(36,41)]):linha(im,spline(q,False),PLUMA[0])
    for x,y in((40,6),(45,3),(50,4),(36,11),(17,37),(28,24)):linha(im,[(x,y+3),(x-1,y)],PLUMA[3])
    if bico:
        forma(im,mask(im,[(56,13),(65,8),(68,12),(62,19)]),'sol',3);forma(im,mask(im,[(56,21),(66,25),(62,28),(56,25)]),'sol',3,-1);pinta(im,mask(im,[(57,15),(64,14),(63,23),(57,22)]),R['vinho'][2])
    else:
        forma(im,mask(im,[(57,14),(65,18),(66,21),(57,22)]),'sol',3);forma(im,mask(im,[(57,22),(65,21),(61,25),(56,25)]),'sol',3,-1);linha(im,[(57,21),(64,21)],R['sol'][0])
    pinta(im,elip(im,51,16.5,3.4,3.4),INK);pt(im,(255,255,255),(51,14),(50,14),(51,15),(50,15));pt(im,(255,255,255),(53,18))
    borda(im);linha(im,[(35,55),(34,59)],INK,2);linha(im,[(44,54),(44,59)],INK,2);return im
def palha(im,cx,cy,rx,ry,frente):
    r=np.random.default_rng(4);y,x=np.mgrid[:im.shape[0],:im.shape[1]]
    m=elip(im,cx,cy,rx,ry)&((y>=cy-ry*.25) if frente else (y<cy+1));forma(im,m,'madeira',8)
    yy,xx=np.nonzero(m)
    for i in r.integers(0,len(yy),len(yy)//9):
        X,Y=xx[i],yy[i];d=r.integers(-2,3);c=R[['madeira','creme','marrom'][r.integers(3)]][r.integers(1,4)]
        for k in range(r.integers(3,8)):
            a,b=X+k,int(Y+d*k/4)
            if a<im.shape[1] and 0<=b<im.shape[0] and m[b,a]:pt(im,c,(a,b))
def ovo(im,x,y,esp):
    m=mask(im,spline([(x,y-8),(x+5,y-2),(x+5,y+4),(x,y+7),(x-5,y+4),(x-5,y-2)]));forma(im,m,H('8fa79a bcd3c0 e3efdc ffffff') if esp=='coleiro' else H('5c94a8 86bfcc b9e2e4 f0fbf8'),6)
    r=np.random.default_rng(x);yy,xx=np.nonzero(m)
    for i in r.integers(0,len(yy),9):pt(im,R['marrom'][0],(xx[i],yy[i]))
    b=binary_dilation(m)&~m;pinta(im,b,INK)
def ninhego(im,x,y,aberto):
    forma(im,elip(im,x,y+6,8,8),PELE,6);forma(im,elip(im,x,y-2,6.5,6.5),PELE,6)
    for a in(-4,0,4):linha(im,[(x+a,y-8),(x+a-1,y-11)],PLUMA[2])
    pinta(im,elip(im,x-3.5,y-2,1.6,1.6),INK);pinta(im,elip(im,x+4.5,y-2,1.6,1.6),INK)
    if aberto:
        forma(im,mask(im,[(x-6,y-3),(x,y-13),(x+7,y-3),(x,y+5)]),'sol',3);pinta(im,mask(im,[(x-3,y-3),(x,y-9),(x+4,y-3),(x,y+2)]),R['vinho'][2])
    else:forma(im,mask(im,[(x-3,y+1),(x+4,y+1),(x,y+6)]),'sol',2)
def ninho(n,tipo,q=0):
    """72x48; tipo: coleiro ou trinca (ovos), ou 'ninhego'"""
    im=tela(72,48);palha(im,36,28,33,14,False);pinta(im,elip(im,36,27,26,8),R['madeira'][0])
    xs={1:[36],2:[28,44],3:[22,36,50]}[n]
    for i,x in enumerate(xs):
        if tipo=='ninhego':ninhego(im,x,22+(i==1 and n==3)*-2,(q+i)%2)
        else:ovo(im,x,25+(i==1 and n==3)*-3,tipo)
    palha(im,36,32,34,14,True);borda(im);return im
P={'k':INK,'n':R['madeira'][2],'N':R['madeira'][3],'o':R['branco'][2],'s':R['cinza'][3],'p':PELE[2],'y':R['sol'][2],'r':R['vinho'][2]}
MINI_OVOS="...kk.kk...\n..kookook..\nknkosksoknk\nkNnnNnnNnnk\n.knNnnNnnk.\n..kkkkkkk.."
MINI_FILHOTES=("..yry.......\n..kyk.kkk...\n.kppkkpypk..\nknkpppkppknk\nkNnnNnnNnnnk\n.knNnnNnnnk.\n..kkkkkkkk..","......yry...\n..kkk.kyk...\n.kpypkkppk..\nknkppkpppknk\nkNnnNnnNnnnk\n.knNnnNnnnk.\n..kkkkkkkk..")
JORNAL="....kkkkkkkkkkkkkkkk.\n...kwwwwwwwwwwwwwwwk.\n...kwkkkwkkwkkkwkkwk.\n..kwwwwwwwwwwwwwwwk..\n..kwCCCCwwCCCCCwwwk..\n.kwwCCCCwwwwwwwwwk...\n.kwwCCCCwwCCCCCwwk...\nkwwwwwwwwwwwwwwwk....\nkssssssssssssssk.....\nkkkkkkkkkkkkkkkk....."
ICONES=dict(
 jornal="kkkkkkkkkkk.\nkwwwwwwwwwk.\nkwkkkkkkkwkk\nkwwwwwwwwwkk\nkwCCCwkkkwkk\nkwCCCwwwwwkk\nkwCCCwkkkwkk\nkwwwwwwwwwkk\nkwkkkkkkkwkk\nkwwwwwwwwwkk\nkssssssssskk\n.kkkkkkkkkk.",
 ovo="....kkkk....\n...koooosk..\n..koooooosk.\n..kowooooosk\n.koowooooosk\n.koooooooosk\n.koooonooosk\n.kooooooossk\n.knoooooossk\n..kooonossk.\n...kssssk...\n....kkkk....",
 coracao="............\n..kkk..kkk..\n.krrrkkrrrk.\nkrwrrrrrrrrk\nkrwrrrrrrrRk\nkrrrrrrrrrRk\n.krrrrrrrRk.\n..krrrrrRk..\n...krrrRk...\n....krRk....\n.....kk.....\n............",
 anilha="............\n....kkkk....\n..kkcCCckk..\n.kcwkkkkcCk.\nkcwk....kCCk\nkcck....kcCk\nkccckkkkccCk\nkCcccccccCCk\n.kCCCCCCCCk.\n..kkCCCCkk..\n....kkkk....\n............")
P.update({'w':(255,255,255),'R':R['vinho'][1],'c':R['metal'][2],'C':R['metal'][1]})
