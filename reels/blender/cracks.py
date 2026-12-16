# Generates crack texture: R = crack coverage (AA), G = crack id (1..33, nearest), for tube projection
import random, math
from PIL import Image, ImageDraw, ImageFilter
W,H=4096,2048
random.seed(7)
mask=Image.new('L',(W*2,H*2),0); idm=Image.new('L',(W,H),0)
dm=ImageDraw.Draw(mask); di=ImageDraw.Draw(idm)
cracks=[]
# wick at u≈0 (front spout points +X -> tube u=0.5?), we order by distance to spout region
for k in range(33):
    u=random.uniform(0.70,1.24); v=random.uniform(0.40,0.60)
    pts=[(u*W,v*H)]; ang=random.choice([1,-1])*random.uniform(0.3,1.0)+random.choice([0,math.pi])
    for s in range(random.randint(6,10)):
        ang+=random.uniform(-0.75,0.75); L=random.uniform(45,90)
        x,y=pts[-1]; ny=y+math.sin(ang)*L*1.4
        if ny<0.35*H or ny>0.65*H: ang=-ang; ny=y+math.sin(ang)*L*1.4
        pts.append((x+math.cos(ang)*L*1.0,ny))
    br=[]
    for b in range(random.randint(0,1)):
        i=random.randint(2,len(pts)-3); a=ang+random.choice([-1,1])*random.uniform(.7,1.4)
        q=[pts[i]]
        for s in range(random.randint(3,6)):
            a+=random.uniform(-.7,.7); x,y=q[-1]; ny=y+math.sin(a)*random.uniform(50,100)
            if ny<0.35*H or ny>0.65*H: a=-a; ny=y+math.sin(a)*60
            q.append((x+math.cos(a)*random.uniform(45,85),ny))
        br.append(q)
    cracks.append((pts,br))
# order: by u distance to 0.5 (spout side) so healing spreads from the wick around the body
cracks.sort(key=lambda c: c[0][0][0])  # spout (u~0.75) first, around the front, toward handle (u~1.25)
for k,(pts,br) in enumerate(cracks):
    gid=k+1
    for poly,wd in [(pts,20)]+[(q,12) for q in br]:
        for off in (-W,0):
            dm.line([((x+off)*2,y*2) for x,y in poly],fill=255,width=wd*2,joint='curve')
            di.line([(x+off,y) for x,y in poly],fill=gid,width=wd+10,joint='curve')
mask=mask.resize((W,H),Image.LANCZOS)
out=Image.merge('RGB',(mask,idm,Image.new('L',(W,H),0)))
out.save('cracks.png')
print('ok')
