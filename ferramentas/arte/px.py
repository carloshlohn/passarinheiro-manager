import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, binary_dilation, binary_erosion
H=lambda s:[tuple(int(x[i:i+2],16) for i in (0,2,4)) for x in s.split()]
INK=H('1a1423')[0]
R=dict(
 telha=H('5a1f24 8f3029 c04a30 e0703c f5a05a'), cal=H('7f83a8 b4b8d0 dfdfe8 fffdf4'), azul=H('16264f 1f4386 2f6cc0 5aa4e6'),
 mata=H('12352f 1d5a3c 3a8a3e 74b743 b9dc5a'), terra=H('6b3a2e 9a5636 c07a46 dba162 f0c684'), madeira=H('3d2226 653a2b 915a34 c08747 e3b566'),
 metal=H('39435a 6b7a92 a7b6c4 e2edf0'), sol=H('9a5a12 d98f1c ffc93c fff09a'), oliva=H('2c3a24 4c6129 768c36 a5b653'),
 cinza=H('2b2f42 485066 6d798d a0acb8'), branco=H('8f97b0 c9cddb f2f1ec ffffff'), preto=H('120f1c 221e30 38344a 5a566e'),
 marrom=H('4a2f22 77502f a57a42 cfa562'), creme=H('a5824e d0b173 ecd9a4 fbf3cf'), ipe=H('5a3a10 b06a14 e8a81c ffd23c fff08a'), castanho=H('3f1a14 6b2c1c 96452a bd6a3c'), caramelo=H('6d3518 a85a22 d6863a f0b469'),
 canario=H('a8720f e0a818 ffd23c fff08a'), citrino=H('5a5a1c 8f8a28 c9b832 f0e066'), fronte=H('a84a10 e07018 ff9a2c ffc05a'), anil=H('0f1838 1c2f6b 2c4a9c 4a72cc'), anilclaro=H('2c4a9c 3f6cc8 6a9cf0 a4c8ff'),
 agua=H('1c4a5a 1f7f86 34b3a4 8ee6c6'), vinho=H('45152f 7c2340 b53a4c e2696a'), jeans=H('1f2747 34437a 5066a4 8296c8'),
 p1=H('7a4030 b06a48 d99a6c f3c79a'), p2=H('4a2620 75402c a2643f c98d5c'), p3=H('8a4c38 c57d58 ecb08a ffdcb8'), p4=H('5e3226 8e5236 bd7c50 e0a878'),
 cabelo=H('1d1218 38211f 5a3627 7f5436'), verde2=H('173a2e 24603a 3f8e4a 7cc06a'))
L=np.array([-.5,-.72,.48]);L/=np.linalg.norm(L)
def tela(w,h):return np.zeros((h,w,4),np.uint8)
def spline(p,fechado=True,n=14):
    p=np.array(p,float);m=len(p);o=[]
    for i in range(m if fechado else m-1):
        g=lambda k:p[k%m] if fechado else p[min(max(k,0),m-1)]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.linspace(0,1,n,endpoint=False):
            o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not fechado:o.append(p[-1])
    return [tuple(x) for x in o]
def mask(im,pts,k=6):
    h,w=im.shape[:2];m=Image.new('L',(w*k,h*k));ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in pts],fill=255)
    return np.array(m.resize((w,h),Image.BOX))>=128
def elip(im,cx,cy,rx,ry):
    y,x=np.mgrid[:im.shape[0],:im.shape[1]];return ((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1
def ret(im,x,y,w,h):
    m=np.zeros(im.shape[:2],bool);m[max(0,int(y)):int(y+h),max(0,int(x)):int(x+w)]=1;return m
def pinta(im,m,c):im[m]=(*c,255)
def forma(im,m,ramp,r=6,luz=0,contorno=None,achata=1.):
    if isinstance(ramp,str):ramp=R[ramp]
    if not m.any():return
    d=np.minimum(edt(np.pad(m,1))[1:-1,1:-1],r)/r;z=np.sqrt(np.clip(1-(1-d)**2,0,1))*r*achata
    gy,gx=np.gradient(z);s=(-gx*L[0]-gy*L[1]+L[2])/np.sqrt(gx**2+gy**2+1)
    n=len(ramp);v=np.clip(((s+.35)/1.35*n+luz).astype(int),0,n-1)
    a=np.array(ramp);im[m]=np.c_[a[v[m]],np.full(m.sum(),255)]
    if contorno is not None:
        b=m&~binary_erosion(m,border_value=0) if contorno=='in' else binary_dilation(m)&~m
        pinta(im,b,INK if contorno in('in','out') else contorno)
def borda(im,c=INK):
    m=im[...,3]>0;pinta(im,binary_dilation(m)&~m,c)
def linha(im,pts,c,e=1):
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        n=int(max(abs(x1-x0),abs(y1-y0)))+1
        for t in np.linspace(0,1,n+1):
            x,y=int(round(x0+(x1-x0)*t)),int(round(y0+(y1-y0)*t))
            if x>=0:im[max(0,y):y+e,max(0,x):x+e]=(*c,255)
def pt(im,c,*ps):
    for x,y in ps:
        if 0<=y<im.shape[0] and 0<=x<im.shape[1]:im[int(y),int(x)]=(*c,255)
def cola(b,s,x,y):
    x,y=int(x),int(y);h,w=s.shape[:2];x0,y0=max(0,x),max(0,y);x1,y1=min(b.shape[1],x+w),min(b.shape[0],y+h)
    if x1<=x0 or y1<=y0:return
    p=s[y0-y:y1-y,x0-x:x1-x];m=p[...,3]>0;b[y0:y1,x0:x1][m]=p[m]
def grade(t,pal):
    g=[l for l in t.strip('\n').split('\n')];w=max(map(len,g));im=tela(w,len(g))
    for y,l in enumerate(g):
        for x,ch in enumerate(l):
            if ch in pal:im[y,x]=(*pal[ch],255)
    return im
def salva(im,f,k=1):Image.fromarray(im).resize((im.shape[1]*k,im.shape[0]*k),Image.NEAREST).save(f)
