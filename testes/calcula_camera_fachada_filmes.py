import math, random
cx,cy=1000,329
pts=[(610,155),(555,627),(1513,253),(1513,631)]
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def proj(P,v):
    xc,yc,zc,W,psi,th,F=v
    f=(math.sin(psi)*math.cos(th),math.sin(th),-math.cos(psi)*math.cos(th))
    r=(math.cos(psi),0,math.sin(psi)); u=cross(r,f)
    d=(P[0]-xc,P[1]-yc,P[2]-zc); z=dot(d,f)
    return cx+F*dot(d,r)/z, cy-F*dot(d,u)/z
def err(v):
    W=v[3]; H=7.0; cor=[(0,H,0),(0,0,0),(W,H,0),(W,0,0)]; e=0
    for P,q in zip(cor,pts):
        a,b=proj(P,v); e+=(a-q[0])**2+(b-q[1])**2
    return e
best=[-3,1.3,8,30,0.356,0.166,1265]; be=err(best); step=[1,.3,1,3,.03,.03,80]
random.seed(1)
for it in range(60000):
    c=[b+random.gauss(0,s) for b,s in zip(best,step)]
    if c[2]<1: continue
    e=err(c)
    if e<be: best,be=c,e
    if it%10000==9999: step=[s*0.5 for s in step]
print([round(x,3) for x in best],'psi',round(math.degrees(best[4]),1),'pitch',round(math.degrees(best[5]),1),'rms px',round(math.sqrt(be/8),1),'lente mm',round(best[6]*36/2000,1))
print('base da faixa esq',[round(x) for x in proj((0,7-2.95,0),best)])
print('faixa topo dir x=22',[round(x) for x in proj((22,7,0),best)])
