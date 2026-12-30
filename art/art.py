import numpy as np, random, math
from PIL import Image, ImageDraw
C=64
def H(s): s=s.lstrip('#'); return tuple(int(s[i:i+2],16) for i in (0,2,4))
G=[H(x) for x in('1f3a1c','2c4f22','3b6629','4c7d2f','659638','86b046','a9c95c')]
S=[H(x) for x in('4a4a44','65645b','7f7d71','959283','a9a694','bcb8a4','cfcab4')]
D=[H(x) for x in('4d3320','6e4a2b','94683c','b58a52','cda468','dfbd83','eed6a4')]
OUT=H('20160f')
def noise(w,h,cell,seed):
    r=np.random.RandomState(seed); gw,gh=w//cell+2,h//cell+2; g=r.rand(gh,gw)
    y=np.arange(h)/cell; x=np.arange(w)/cell; yi=y.astype(int); xi=x.astype(int); fy=(y-yi)[:,None]; fx=(x-xi)[None,:]
    fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx)
    a=g[yi][:,xi]; b=g[yi][:,xi+1]; c=g[yi+1][:,xi]; d=g[yi+1][:,xi+1]
    return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy
def pal(v,P): i=np.clip((v*len(P)).astype(int),0,len(P)-1); return np.array(P,dtype=np.uint8)[i]
def tuft(d,x,y,R,n=5,h=6,P=G):
    for _ in range(n):
        dx=R.randint(-4,4); L=R.randint(3,h); c=P[R.choice([2,3,4,5,5,6])]; d.line([x+dx//2,y,x+dx,y-L],fill=c)
def grass(seed,block=True):
    R=random.Random(seed); v=.30+.30*noise(C,C,16,seed)+.16*noise(C,C,5,seed+1)
    im=Image.fromarray(pal(v,G)); d=ImageDraw.Draw(im)
    for _ in range(95):
        x,y=R.randrange(C),R.randrange(4,C); c=G[R.choice([1,2,2,3,4,4,5])]; L=R.randint(2,5); d.line([x,y,x+R.choice([-1,0,1]),y-L],fill=c)
    if block:
        for i in range(C):
            a=R.choice([0,0,1]); 
            if R.random()<.8: im.putpixel((i,a),G[5]); 
            if R.random()<.7: im.putpixel((a,i),G[4])
            for k in range(1+R.choice([1,2])): im.putpixel((i,C-1-k),G[0 if k==0 else 1])
            for k in range(1+R.choice([0,1])): im.putpixel((C-1-k,i),G[0 if k==0 else 1])
    d=ImageDraw.Draw(im)
    if seed%5==1:
        for _ in range(3): x,y=R.randint(10,54),R.randint(12,54); d.point([(x-1,y),(x+1,y),(x,y-1),(x,y+1)],fill=(245,240,220)); d.point((x,y),fill=(240,190,60))
    if seed%5==3: 
        x,y=R.randint(14,46),R.randint(18,46); d.ellipse([x,y,x+8,y+5],fill=S[3],outline=S[0]); d.line([x+2,y+1,x+5,y+1],fill=S[5])
    return im
def stone(seed):
    R=random.Random(seed); base=grass(seed+900,False); b=np.array(base); b=(b*.72).astype(np.uint8)
    m=Image.new('L',(C,C)); d=ImageDraw.Draw(m); pts=[]
    q=3
    def j(): return R.choice([0,0,1,1,2])
    c1=[R.randint(3,7) for _ in range(4)]
    for t in range(c1[0],C-c1[1],6): pts.append((t,q+j()))
    for t in range(c1[1],C-c1[2],6): pts.append((C-1-q-j(),t))
    for t in range(C-c1[2],c1[3],-6): pts.append((t,C-1-q-j()))
    for t in range(C-c1[3],c1[0],-6): pts.append((q+j(),t))
    d.polygon(pts,fill=255); M=np.array(m)>0
    yy,xx=np.mgrid[0:C,0:C]; v=.44+.26*noise(C,C,18,seed)+.14*noise(C,C,6,seed+3)+.05*noise(C,C,2,seed+4)+ .10*((C-xx-yy)/C)*.6+R.uniform(-.05,.05)
    tex=pal(v,S).astype(float)
    # мох пятнами
    mo=noise(C,C,14,seed+7); edge=np.minimum(np.minimum(xx,yy),np.minimum(C-1-xx,C-1-yy)); mm=(mo+np.clip((12-edge)/22,0,.5)>.93)
    gt=pal(.45+.4*noise(C,C,5,seed+8),G).astype(float); tex[mm]=tex[mm]*.35+gt[mm]*.65
    out=b.copy(); out[M]=tex[M].astype(np.uint8); im=Image.fromarray(out)
    # фаска: свет сверху слева, тень снизу справа, обводка
    sh=lambda dx,dy:np.roll(np.roll(M,dy,0),dx,1)
    for k in(1,2): 
        L=M&~sh(k,k); a=np.array(im); a[L]=(a[L]*.55+np.array(S[6])*.45).astype(np.uint8); im=Image.fromarray(a)
    for k in(1,2,3):
        L=M&~sh(-k,-k); a=np.array(im); a[L]=(a[L]*.72).astype(np.uint8); im=Image.fromarray(a)
    o=(~M)&(sh(1,0)|sh(-1,0)|sh(0,1)|sh(0,-1)); a=np.array(im); a[o]=H('23301a'); im=Image.fromarray(a); d=ImageDraw.Draw(im)
    for _ in range(R.choice([0,1,1,2])):
        x,y=R.randint(12,50),R.randint(12,50); 
        for _ in range(R.randint(4,9)):
            nx,ny=x+R.randint(-4,4),y+R.randint(1,4); d.line([x,y,nx,ny],fill=S[1]); d.line([x+1,y,nx+1,ny],fill=S[5]) if R.random()<.5 else 0; x,y=nx,ny
            if not(6<x<58 and y<57): break
    for _ in range(14): x,y=R.randint(7,56),R.randint(7,56); d.point((x,y),fill=S[R.choice([1,2,6])])
    # трава прорастает из швов
    for _ in range(15):
        s=R.randrange(4); t=R.randint(2,61); x,y={0:(t,6),1:(C-3,t),2:(t,C-1),3:(3,t)}[s]; tuft(d,x,y+1,R,R.randint(2,5),7)
    for (x,y) in((3,5),(60,5),(3,62),(60,62)): tuft(d,x,y,R,6,8)
    return im
def shaded(mask,P,seed,lo=.25,hi=.85,sc=6):
    M=np.array(mask)>0; h,w=M.shape; yy,xx=np.mgrid[0:h,0:w]; v=lo+(hi-lo)*(.55*noise(w,h,sc,seed)+.45*(1-(xx/w*.4+yy/h*.6))); t=pal(v,P); a=np.zeros((h,w,4),np.uint8); a[M,:3]=t[M]; a[M,3]=255; return Image.fromarray(a)
def outline(im,c=OUT):
    a=np.array(im); M=a[...,3]>0; p=np.pad(M,1); o=(p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:])&~M; a[o]=(*c,255); return Image.fromarray(a)
def tree(seed,w=100,h=136):
    R=random.Random(seed); im=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(im); cx=w//2
    d.rectangle([cx-7,h-26,cx+7,h-7],fill=D[1]); d.rectangle([cx-7,h-26,cx-3,h-7],fill=D[2]); d.line([cx+3,h-24,cx+3,h-8],fill=D[0]); 
    for s in(-1,1): d.polygon([(cx+s*6,h-12),(cx+s*13,h-5),(cx+s*3,h-6)],fill=D[1])
    P=[H(x) for x in(['12302f','1b4539','285c3c','3b7640','599240','86ae48','b3cb5e'] if seed%2 else ['17331f','23492a','346234','4a7d37','6b9a3c','95b84a','c2d368'])]
    n=7
    for k in range(n):
        f=k/(n-1); y=h-26-k*(h-44)/n; half=(w/2-5)*(1-f*.86); hh=25-9*f
        for ring in range(3):
            m=max(2,int(half/(4.2)));
            for i in range(m*2+1):
                u=(i/(m*2))*2-1; x=cx+u*half*(1-ring*.22); yy=y-ring*(hh*.31)-abs(u)*-6*(1-f); r=4.6-1.1*f
                l=.62-.40*(u*.5+.5)+ring*.13+f*.16+R.uniform(-.08,.08); c=P[int(max(0,min(6,l*7)))]
                d.ellipse([x-r-1,yy-r,x+r+1,yy+r+3],fill=P[0]); d.ellipse([x-r,yy-r,x+r,yy+r+1],fill=c)
                if R.random()<.55: d.line([x-r+2,yy-r+2,x,yy-r+1],fill=P[min(6,int(max(0,l)*7)+1)])
    d.polygon([(cx,2),(cx-6,20),(cx+6,20)],fill=P[5]); d.line([cx+1,6,cx+5,19],fill=P[2]); return outline(im)
def bush(seed,w=74,h=62):
    R=random.Random(seed); im=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(im); P=[H(x) for x in('1c3a1d','2d5525','42742c','5f9434','84b03f','aecb55','d3df7c')]; L=[]
    for _ in range(170):
        a=R.uniform(0,2*math.pi); q=math.sqrt(R.random()); x=w/2+math.cos(a)*q*(w/2-7); y=h/2+math.sin(a)*q*(h/2-8); L.append((y,x))
    L.sort(reverse=True)
    for y,x in L:
        l=1-(x/w*.42+y/h*.58)+R.uniform(-.1,.1); c=int(max(0,min(6,l*8.2))); d.ellipse([x-5,y-4,x+5,y+5],fill=P[max(0,c-2)]); d.ellipse([x-4,y-4,x+3,y+3],fill=P[c])
    if seed%3==0:
        for _ in range(7): x,y=R.randint(14,w-14),R.randint(12,h-14); d.ellipse([x-2,y-2,x+2,y+2],fill=(214,63,52),outline=(90,20,20)); d.point((x-1,y-1),fill=(255,190,170))
    return outline(im)
def rock(seed,w=40,h=36):
    R=random.Random(seed); m=Image.new('L',(w,h)); d=ImageDraw.Draw(m); pts=[(w/2+math.cos(a)*(w/2-4)*R.uniform(.82,1),h/2+math.sin(a)*(h/2-4)*R.uniform(.82,1)) for a in [i*math.pi/5 for i in range(10)]]; d.polygon(pts,fill=255)
    im=shaded(m,S,seed,.05,1.05,9); d=ImageDraw.Draw(im); d.line([w*.3,h*.28,w*.52,h*.2],fill=S[6],width=2); d.line([w*.5,h*.5,w*.64,h*.68],fill=S[1]); d.line([w*.64,h*.68,w*.6,h*.8],fill=S[1])
    a=np.array(im); M=a[...,3]>0; mo=noise(w,h,9,seed+5)>.64; g=pal(.5+.4*noise(w,h,4,seed),G); q=M&mo; a[q,:3]=g[q]; return outline(Image.fromarray(a))
def shroom(seed,w=30,h=30):
    im=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(im); d.rectangle([12,15,18,26],fill=(240,226,196)); d.rectangle([16,15,18,26],fill=(200,180,145)); c=(206,58,46) if seed%2 else (222,150,52); d.pieslice([3,3,27,27],180,360,fill=c); d.arc([4,4,26,26],190,260,fill=tuple(min(255,x+60) for x in c)); 
    for x,y in((9,10),(16,7),(21,12)): d.ellipse([x-2,y-1,x+1,y+1],fill=(255,245,225))
    return outline(im)
def logs():
    im=Image.new('RGBA',(48,40)); d=ImageDraw.Draw(im)
    for (x0,y0,x1,y1) in((5,30,40,22),(6,14,42,24),(10,20,38,10)):
        for o in range(-5,6): d.line([x0,y0+o,x1,y1+o],fill=D[1 if o>2 else 2 if o>-2 else 3])
        d.line([x0+4,y0-1,x1-7,y1-1],fill=D[1]); d.ellipse([x1-4,y1-6,x1+4,y1+6],fill=D[5],outline=D[1]); d.ellipse([x1-1,y1-2,x1+1,y1+2],fill=D[3])
    return outline(im)
def thorns():
    im=Image.new('RGBA',(50,44)); d=ImageDraw.Draw(im); P=[H('4a2b5a'),H('74467f'),H('a873a8')]
    for k,(A,B,ph) in enumerate(((6,30,.4),(10,14,2.4),(8,40,4.4))):
        p=[(4+i*4.7,(A+B)/2+6*(k==1)+math.sin(i*.75+ph)*11) for i in range(10)]
        for x,y in p[1::2]:
            for s in(-1,1): d.polygon([(x-2,y),(x+2,y),(x+s*2,y+s*7)],fill=P[2])
        d.line(p,fill=P[0],width=5); d.line([(x,y-1) for x,y in p],fill=P[1],width=2)
    return outline(im)
T={'ns':(1,0,1,0,1),'ew':(0,1,0,1,1),'ne':(1,1,0,0,1),'nw':(1,0,0,1,1),'nes':(1,1,1,0,1),'new':(1,1,0,1,1),'x':(1,1,1,1,1),'dns':(1,0,1,0,0),'dew':(0,1,0,1,0),'dne':(1,1,0,0,0),'dnw':(1,0,0,1,0),'dnes':(1,1,1,0,0),'dnew':(1,1,0,1,0),'dx':(1,1,1,1,0)}
def road(t,seed,f=0):
    e=T[t]; e=(e[2],e[3],e[0],e[1],e[4]) if f else e; R=random.Random(seed); im=grass(seed+50); m=Image.new('L',(C,C)); d=ImageDraw.Draw(m); W=11; on=[i for i in range(4) if e[i]]
    if len(on)==2 and (on[1]-on[0])%2:
        cx=C if 1 in on else 0; cy=C if 2 in on else 0; d.ellipse([cx-32-W,cy-32-W,cx+32+W,cy+32+W],fill=255); d.ellipse([cx-32+W,cy-32+W,cx+32-W,cy+32-W],fill=0)
        if not e[4]: d.rectangle([22,18,46,44],fill=0) if 0 else None
    else:
        for i in on:
            d.rectangle({0:[32-W,0,32+W,32],1:[32,32-W,C,32+W],2:[32-W,32,32+W,C],3:[0,32-W,32,32+W]}[i],fill=255)
        d.ellipse([32-W,32-W,32+W,32+W],fill=255)
    M=np.array(m)>0; n=noise(C,C,4,seed+2)
    sh=lambda M,dx,dy:np.pad(M,3,mode='edge')[3-dy:3-dy+C,3-dx:3-dx+C]
    er=M.copy()
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)): er&=sh(M,dx,dy)
    e2=er.copy()
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)): e2&=sh(er,dx,dy)
    v=.42+.30*noise(C,C,14,seed+4)+.18*noise(C,C,4,seed+5); tex=pal(v,D); a=np.array(im); a[M]=D[0]; k=er&((n>.25)|e2); a[k]=np.array(D[2]); a[e2]=tex[e2]
    lit=e2&~sh(e2,0,2); a[lit]=(a[lit]*.6+np.array(D[6])*.4).astype(np.uint8); im=Image.fromarray(a); d=ImageDraw.Draw(im); ys,xs=np.where(e2)
    for _ in range(13):
        i=R.randrange(len(xs)); x,y=int(xs[i]),int(ys[i]); d.point([(x,y),(x+1,y)],fill=D[R.choice([1,2,6])])
    for _ in range(5):
        i=R.randrange(len(xs)); x,y=int(xs[i]),int(ys[i])
        if 4<x<60 and 4<y<60: d.ellipse([x-2,y-1,x+1,y+1],fill=S[4],outline=S[1])
    ey,ex=np.where(M&~er)
    for _ in range(16):
        i=R.randrange(len(ex)); tuft(d,int(ex[i]),int(ey[i])+1,R,2,5)
    im=im.convert('RGBA')
    if not e[4]:
        o=[rock(21,38,34),logs(),thorns()][seed%3]; x,y=32-o.width//2,32-o.height//2
        if len(on)==2 and (on[1]-on[0])%2: x+= 6 if 1 in on else -6; y+= 6 if 2 in on else -6
        im.alpha_composite(o,(x,y))
    return im
def shadow(im,dy=6):
    w,h=im.size; o=Image.new('RGBA',(w,h+dy)); d=ImageDraw.Draw(o); d.ellipse([w*.1,h-h*.2 if h>w else h*.55,w*.98,h+dy-1],fill=(12,24,8,90)); o.alpha_composite(im); return o
if __name__=='__main__':
    dk=lambda im:Image.fromarray((np.array(im)*np.array([.70,.80,.74])).astype(np.uint8))
    X={'g':[dk(grass(i)) for i in range(10,18)],'s':[stone(i) for i in range(30,42)]}
    P={'t0':shadow(tree(1)),'t1':shadow(tree(2)),'t2':shadow(tree(5,84,112)),'b0':shadow(bush(3)),'b1':shadow(bush(4)),'b2':shadow(bush(7,56,46)),'r0':shadow(rock(8)),'r1':shadow(rock(12,54,46)),'m0':shadow(shroom(1),3),'m1':shadow(shroom(2),3)}
    n=len(T); st=Image.new('RGBA',(n*C,2*C))
    for i,t in enumerate(T):
        for f in(0,1): st.paste(road(t,100+i,f),(i*C,f*C))
    st.convert('RGB').save('repo/src/road.webp',lossless=True,quality=100,method=6)
    W=8*C; at=Image.new('RGBA',(W,3*C+260)); J={}
    for i,im in enumerate(X['g']): at.paste(im,(i*C,0))
    for i,im in enumerate(X['s']): at.paste(im,(i%8*C,C+i//8*C))
    x,y,h=4*C,2*C,0; x=0;y=3*C
    for k,im in P.items():
        if x+im.width>W: x=0;y+=h;h=0
        at.paste(im,(x,y)); J[k]=[x,y,im.width,im.height]; x+=im.width; h=max(h,im.height)
    at=at.crop((0,0,W,y+h)); at.save('repo/src/env.webp',lossless=True,quality=100,method=6)
    import json,os; json.dump(J,open('repo/src/env.json','w'),separators=(',',':')); print(J,at.size,os.path.getsize('repo/src/env.webp'),os.path.getsize('repo/src/road.webp'))
