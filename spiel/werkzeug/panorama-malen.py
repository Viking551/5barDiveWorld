# Malt das Bergpanorama nach Foto. Im Ordner spiel starten: python3 werkzeug/panorama-malen.py (braucht numpy, scipy, pillow)
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, zoom
rng=np.random.default_rng(5)
W,H=4096,512; T0,T1=-140,140; ELMAX=19.0; ELMIN=-0.8
deg=.0558
th=np.linspace(T0,T1,W); px=(th+38)/deg
el=np.linspace(ELMAX,ELMIN,H)[:,None]; X=np.tile(np.arange(W),(H,1)).astype(float); 
ppd=W/(T1-T0); Y=(ELMAX-el)*(H/(ELMAX-ELMIN)); 
def noise(sx,sy,seed):
    r=np.random.default_rng(seed);h=int(H/sy)+3;w=int(W/sx)+3
    n=zoom(r.random((h,w)),(sy,sx),order=3)[:H,:W];return n
def fbm(sx,sy,seed,o=5):
    a=np.zeros((H,W));k=1;t=0
    for i in range(o):
        if sx/2**i<1.2 or sy/2**i<1.2:break
        a+=k*noise(sx/2**i,sy/2**i,seed+i);t+=k;k*=.55
    a/=t;return (a-a.min())/(a.max()-a.min())
def linie(P,rau,seed,f=40):
    P=np.array(P,float);e=np.interp(px,P[:,0],(322-P[:,1])*deg)
    n=np.zeros(W);k=1
    for i in range(6):
        m=int(W/(f/2**i))+4
        n+=k*np.interp(np.arange(W),np.arange(m)*(f/2**i),np.random.default_rng(seed+i).random(m)-.5);k*=.55
        if f/2**(i+1)<2:break
    return e+n*rau
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
C=lambda *c:np.ones((H,W,3))*np.array(c,float)
img=np.zeros((H,W,3));al=np.zeros((H,W))
def lege(e,farbe,weich=.06):
    global img,al
    m=ss(-weich,weich,e[None,:]-el);img=img*(1-m[...,None])+farbe*m[...,None];al=np.maximum(al,m)
def relief(sx,sy,seed,st=5):
    a=fbm(sx,sy,seed,6);g=np.gradient(gaussian_filter(a,2.4),axis=1);k=np.gradient(gaussian_filter(a,.9),axis=1);return a,np.clip(.5+g/g.std()*.15+k/k.std()*.055,0,1)
dunst=lambda f,t,c=(168,192,214):mix(f,C(*c),np.ones((H,W))*t)
# A: Schneeberge weit hinten
e=linie([(600,330),(740,285),(775,268),(800,262),(840,258),(885,248),(908,262),(950,256),(990,246),(1045,251),(1085,268),(1200,300),(1300,330)],.55,11,18)
a,s=relief(16,20,21,7)
f=mix(C(96,124,160),C(232,238,245),ss(.36,.55,s*.6+a*.4+.12));lege(e,dunst(f,.18),.05)
# B: blauer Mittelgrund
e=linie([(700,330),(800,300),(830,287),(880,276),(935,263),(1000,255),(1050,252),(1100,237),(1130,221),(1152,214),(1190,229),(1250,215),(1300,205),(1350,178),(1390,170),(1420,171),(1470,190),(1560,230),(1700,322)],.3,31,30)
a,s=relief(40,34,41,8)
f=mix(C(48,82,122),C(84,116,148),s*.7+a*.3);t=ss(.5,.62,a)*ss(1.5,4,el*np.ones((1,W)));f=mix(f,C(98,130,128),t*.35)
k=e[None,:]-el;f=mix(f,C(206,218,230),ss(.75,.1,k)*ss(.52,.66,s)*ss(4,6,el*np.ones((1,W)))*.8)
lege(e,dunst(f,.16+.0),.05)
# C: rechts die Rigi, steil und im Schatten
e=linie([(1100,340),(1160,322),(1200,296),(1270,256),(1330,221),(1400,181),(1470,132),(1500,109),(1560,80),(1610,50),(1650,24),(1720,2),(1790,-6),(1850,4),(1930,40),(2040,92),(2200,150),(2450,205),(2800,240),(3300,255)],.38,51,34)
a,s=relief(46,60,61,9);b=fbm(9,11,71,4)
f=mix(C(20,38,52),C(52,76,86),s*.75+b*.3-.05)
f=mix(f,C(74,98,72),ss(.56,.68,a)*ss(7,2,el*np.ones((1,W)))*.5)
k=e[None,:]-el
fels=ss(.56,.7,s)*ss(6.5,9,el*np.ones((1,W)));f=mix(f,C(92,106,120),fels*.4)
f=mix(f,C(226,233,240),ss(2.4,.2,k+b*2.0)*ss(9,12,el*np.ones((1,W)))*ss(.42,.6,s+b*.3)*.95)
lege(e,dunst(f,.13),.05)
# D: links der Rossberg mit Wiesen, Wald und Walchwil am Ufer
e=linie([(-2000,292),(-1700,286),(-1300,264),(-900,236),(-500,207),(-200,182),(0,171),(60,167),(150,170),(230,163),(310,153),(350,143),(385,138),(450,141),(475,155),(530,165),(600,190),(680,220),(740,250),(800,283),(850,309),(885,325),(1000,345)],.3,81,34)
a,s=relief(60,40,91,8);b=fbm(7,8,101,4);c=fbm(120,46,111,5)
wald=mix(C(36,46,34),C(74,74,52),b*.75+s*.45-.12);wald=mix(wald,C(86,70,52),ss(.5,.68,c)*.55)
wiese=mix(C(78,94,46),C(108,116,62),b*.5+s*.4)
hoeh=el/np.maximum(.5,e[None,:])
m=ss(.5,.62,fbm(70,24,121,4)*.78+c*.22)*ss(.97,.72,hoeh)
f=mix(wald,wiese,m*.85*(.55+.45*ss(.3,.6,b)));f*= (0.72+.5*s)[...,None]
gip=ss(330,362,px)*ss(478,455,px);k=e[None,:]-el
f=mix(f,C(238,242,246),ss(1.15,.55,k+b*.5)*gip[None,:]*ss(.36,.5,fbm(22,9,131,3)))
lege(e,dunst(f,.10),.05)
# E: Talboden und Ufer: feiner dunkler Baumstreifen
e=linie([(-3000,317),(-300,318),(300,319),(700,320),(1000,320),(1500,319),(3400,317)],.22,141,10)
f=mix(C(38,52,34),C(88,102,58),fbm(9,6,151,4)*.9);lege(e,dunst(f,.1),.05)
# F: nahe Ufer an beiden Seiten, bewaldet (Chiemen im Norden, Hang Richtung Immensee im Süden)
xn=lambda t:(t+38)/deg
e=linie([(xn(-141),205),(xn(-120),196),(xn(-104),214),(xn(-90),246),(xn(-80),285),(xn(-73),318),(xn(-70),340),(xn(80),345),(xn(84),322),(xn(92),272),(xn(104),226),(xn(122),200),(xn(141),196)],.75,161,16)
b=fbm(10,12,171,5);a,s=relief(34,30,181,7)
f=mix(C(30,48,24),C(104,124,56),b*.8+s*.35-.12);lege(e,dunst(f,.05),.08)
im=Image.fromarray(np.dstack([np.clip(img,0,255),al*255]).astype('uint8'),'RGBA')
# Häuser von Walchwil und Arth
d=ImageDraw.Draw(im);sc=4096/280
def haus(x,y,g):
    X_=(( x*deg-38)-T0)*ppd;Y_=(ELMAX-(322-y)*deg)*H/(ELMAX-ELMIN)
    w=rng.uniform(2.2,4.2)*g;h=rng.uniform(1.8,3)*g;q=int(rng.integers(196,240))
    d.rectangle([X_-w/2,Y_-h,X_+w/2,Y_],fill=(q,q-4,q-14,255))
    r=[(128,84,66),(104,92,86),(146,102,78)][rng.integers(3)]
    d.polygon([(X_-w/2-.6,Y_-h),(X_,Y_-h-1.8*g),(X_+w/2+.6,Y_-h)],fill=r+(255,))
for _ in range(230):
    x=rng.normal(150,115)
    if -160<x<345: haus(x,rng.uniform(268+max(0,(x-60))*.10,317),1)
for _ in range(34): haus(rng.normal(440,34),rng.uniform(300,318),.95)
for _ in range(16): haus(rng.uniform(275,330),rng.uniform(283,296),.9)
for _ in range(46): haus(rng.normal(985,70),rng.uniform(310,318),.75)
for _ in range(26): haus(rng.uniform(-900,-250),rng.uniform(300,317),.8)
im.save('bilder/panorama.webp',quality=86,method=6,alpha_quality=90)
