"""Position-only synthesis. Local time starts on 19 Mulk. All lengths in mm."""
from math import sin,cos,pi,radians,sqrt,hypot,atan2,degrees,floor

C=60
P=C*sin(pi/8)
R=C*cos(pi/8)
WINDOW=14
G=(69,0)
x=(80**2+69**2-60**2)/(2*69)
D=(x,sqrt(80**2-x*x))
O=(0,0)
B=(-60,0)

def clip(x):
    return max(0,min(1,x))

def smooth(x):
    x=clip(x)
    return x*x*(3-2*x)

def timer(t, error=0, phase=0, window=WINDOW):
    """One threshold. Sum a slow ramp and a repeated daily correction.
    error is registration of the slow track in days, phase in driver degrees.
    Saturating the track avoids false trips on other days.
    """
    u=(t+phase/360+.5)%1-.5
    correction=smooth(.5+180*u/window)-.5-u
    track=max(-1,min(1,t+error))
    return clip((.4+track+correction)/.8)

def selector(t,n,**errors):
    # Unwrap the local part of the year around the pause.
    t=(t+20)%(361+n)-20
    return (timer(t-.5,**errors)-timer(t-n-.5,**errors),
            timer(t-11/360,window=8,**errors)-timer(t-n-1+11/360,window=8,**errors))

def stroke(deg):
    if deg<=-67.5: return 0
    if deg>=67.5: return 1
    a=radians(deg)
    return .5+atan2(P*sin(a),60-P*cos(a))/(pi/4)

def pulses(t,n):
    """Accumulated Geneva pitches relative to 19 Mulk."""
    y,t=divmod(t,361+n)
    i=floor(2*t)
    count=i-min(2*n,max(0,i-1))
    return 722*y+count+(0 if 1<=i<=2*n else stroke(360*t-180*i-90))

def detent(t, E=2400):
    # Rigid sphere entering a sharp circular hole in a flat plate.
    # Small deflection cantilever estimate. No relaxation or mount compliance.
    k=E*9*t**3/(4*38**3)
    z=sqrt(4**2-2.275**2)
    seat=1.1-(4-z)
    return dict(stiffness=k, seated_N=k*seat, peak_N=k*1.1,
                seat_torque_Nmm=k*seat*24*2.275/z,
                peak_strain=1.5*t*1.1/38**2)

# name, center, outside radius, z_min, z_max, shaft
# Swept pin envelope is an annulus, handled separately against the Geneva.
layers=[
 ('weekday 140',O,71,0,4,'O'),('input 20',D,11,0,4,'D'),
 ('driver travel',D,29,6,17,'D'),('Geneva',G,R,17.8,22.8,'G'),
 ('output 20',G,13.2,25,29,'G'),('day 95',O,58.2,25,29,'O'),
 ('day 20',O,11,31,35,'O'),('compound 100',B,51,31,35,'B'),
 ('compound 24',B,13,37,41,'B'),('reduced 96',O,49,37,41,'O'),
 ('center shaft',O,6,0,44,'O'),('input shaft',D,3,0,17,'D'),
 ('Geneva shaft',G,3,17.8,29,'G'),('compound shaft',B,3,31,41,'B')]
meshes=[(0,1,1),(4,5,1.2),(6,7,1),(8,9,1)]

def spacing(a,b):
    return hypot(a[0]-b[0],a[1]-b[1])

def clearances():
    for i,(name,p,r,z,h,s) in enumerate(layers):
        for j,(name2,q,r2,z2,h2,s2) in enumerate(layers[:i]):
            if s==s2 or any((j,i)==m[:2] for m in meshes): continue
            yield name,name2,max(spacing(p,q)-r-r2,z-h2,z2-h)

if __name__=='__main__':
    for t in [1.6,2]: print(t,detent(t))
    print('driver',D)
    print('closest envelopes',sorted(clearances(),key=lambda row:row[2])[:5])
