"""Local, reversible counter. No calendar clock, elapsed date or year lookup.
Move within one daily revolution at a time. Units are degrees on the input,
1/760 revolution on each dial, and slot pitches on the selected counter.
"""
from dataclasses import dataclass
from math import atan2, cos, pi, radians, sin

def cam(a,center,width):
    x=max(0,min(1,(a-center+width)/(2*width)))
    return x*x*(3-2*x)

def index(a,slots):
    """External Geneva stroke centered at 90 input degrees."""
    u=pi/slots
    v=radians(a-90)
    if abs(v)>=pi/2-u:
        return float(v>0)
    return .5+atan2(sin(u)*sin(v),1-sin(u)*cos(v))/(2*u)

def distance(d,target):
    return abs((d-target+380)%760-380)*360/760

@dataclass
class Works:
    day: float=0
    month: float=1
    direct: float=0       # month clutch and counter enable
    down: float=0         # primary pin carrier retracted
    count: float=0        # unwrapped step count for each wheel below
    other: float=0
    slots: int=5

    def select(self,slots):
        if slots not in (5,6):
            raise ValueError('choose 5 or 6')
        if slots!=self.slots:
            if self.direct or self.down or self.read():
                raise ValueError('change only when parked at zero')
            self.count,self.other=self.other,self.count
            self.slots=slots

    def read(self):
        if abs(self.count-round(self.count))>1e-7:
            raise ValueError('counter in motion')
        return round(self.count)%self.slots

    def move(self,a,b,day_bias=0,month_bias=0):
        if not (0<=a<=360 and 0<=b<=360):
            raise ValueError('split at the daily stop')
        cuts=[22.5,157.5,202.5,337.5]
        for stop in sorted([x for x in cuts if min(a,b)<x<max(a,b)],reverse=a>b)+[b]:
            if a!=stop:
                self._segment(a,stop,day_bias,month_bias)
            a=stop

    def _segment(self,a,b,day_bias,month_bias):
        mid=(a+b)/2
        if mid<22.5 or mid>337.5:
            # Two separate AND gates, each sampled at its own shaft phase.
            opening=mid<22.5
            d,m,center=(720,683,11) if opening else (0,723,349)
            if max(distance(self.day+day_bias*760/360,d),
                   distance(self.month+month_bias*760/360,m))<=4.5:
                x,y=cam(a,center,8),cam(b,center,8)
                if not opening:
                    x,y=1-x,1-y
                if abs(x-self.direct)>1e-7 or self.read() or self.down:
                    raise ValueError('clutch capture failed')
                self.direct=y
        elif 157.5<mid<202.5:
            if self.direct:
                j=self.read()
                if j in (1,0):
                    x,y=cam(a,180,14),cam(b,180,14)
                    if j==0:
                        x,y=1-x,1-y
                    if abs(x-self.down)>1e-7:
                        raise ValueError('carrier capture failed')
                    self.down=y
        else:
            if self.direct not in (0,1) or self.down not in (0,1):
                raise ValueError('moving during a switch')
            if mid<157.5 and self.direct:
                self.count+=index(b,self.slots)-index(a,self.slots)
            offset=0 if mid<157.5 else 180
            delta=(1-self.down)*20*(index(b-offset,8)-index(a-offset,8))
            self.day+=delta
            self.month+=delta if self.direct else delta/20
