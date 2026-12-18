"""First-order fit screen. All lengths in mm. No contact solver."""
from math import asin, degrees, radians, sin, cos

mouth = 60*cos(radians(22.5))
for drift in (0, .1, .2, .3, .4, .5):
    used = mouth*sin(radians(drift))
    print(f'{drift:.1f} deg  lateral {used:.3f}  remaining {0.4-used:+.3f}')
for bore,socket in [(6.1,4.25),(5.8,4.1)]:
    loose = 2*(bore-5.6)/2 + (socket-4)/2
    room = (4.8-4)/2-loose
    print(f'{bore=} {socket=} worst-case offset {loose:.3f}, remaining {room:+.3f}')
    if room>0:
        print('remaining angle',degrees(asin(room/mouth)))
