"""Local, reversible counter. No calendar clock, elapsed date or year lookup.
Move within one daily revolution at a time. Units are degrees on the input,
1/760 revolution on each dial, and slot pitches on the selected counter.
"""
from dataclasses import dataclass


from .model import cam, index, distance

@dataclass
class Single:
    day: float=0
    month: float=1
    direct: float=0       # month clutch and counter enable
    down: float=0         # primary pin carrier retracted
    count: float=0        # unwrapped step count on one six-slot wheel

    days: int=4

    def select(self,days):
        if days not in (4,5):
            raise ValueError('choose 4 or 5')
        if days!=self.days:
            if self.direct or self.down or self.read():
                raise ValueError('change only when parked at zero')
            self.days=days

    def read(self):
        if abs(self.count-round(self.count))>1e-7:
            raise ValueError('counter in motion')
        return round(self.count)%6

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
                exit_mark=(self.days+1)%6
                if j in (1,exit_mark):
                    x,y=cam(a,180,14),cam(b,180,14)
                    if j==exit_mark:
                        x,y=1-x,1-y
                    if abs(x-self.down)>1e-7:
                        raise ValueError('carrier capture failed')
                    self.down=y
        else:
            if self.direct not in (0,1) or self.down not in (0,1):
                raise ValueError('moving during a switch')
            offset=0 if mid<157.5 else 180
            # Both pins share a slider. Only the longer one reaches in
            # the middle position. The shorter one acts in the second half.
            if self.direct and (not offset or (self.days==4 and not self.down)):
                self.count+=index(b-offset,6)-index(a-offset,6)
            delta=(1-self.down)*20*(index(b-offset,8)-index(a-offset,8))
            self.day+=delta
            self.month+=delta if self.direct else delta/20
