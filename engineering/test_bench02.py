import unittest
from random import Random
from math import sin, radians, sqrt
from bench02.mechanism import (C,P,R,selector,pulses,clearances,spacing,
                                meshes,layers,detent,stroke)
from test_indexer import pose

class Bench02(unittest.TestCase):
    def test_face_readings(self):
        for n in (4,5):
            for day in range(362+n):
                t=day-341
                _,d,m,_,_=pose(day,n)
                steps=pulses(t,n)
                self.assertAlmostEqual(steps/38+341/19,d)
                extra=min(2,max(0,steps))/40
                self.assertAlmostEqual((341.5/380)+steps/760+extra,m)

    def test_actuation(self):
        # Sample coarse and fine cam registration at the corners and center.
        for n in (4,5):
            for e in (-.07,0,.07):
                for phase in (-3,0,3):
                    for i in range(-720,720*(n+2)):
                        t=i/720
                        lift,direct=selector(t,n,error=e,phase=phase)
                        a=abs((360*t)%180-90)
                        if t.is_integer():
                            self.assertEqual(direct,int(1<=t<=n))
                            self.assertEqual(lift,int(1<=t<=n))
                        if 0<lift<1:
                            radius=sqrt(C*C+P*P-2*C*P*sin(radians(90-a)))
                            self.assertGreater(radius-R-2,.2)
                        if a<=67.5:
                            self.assertEqual(lift,int(.5<t<n+.5))
                            self.assertEqual(direct,int(0<t<n+1))

    def test_unscheduled_motion(self):
        for n in (4,5):
            for day in range(n+2,360+n):
                for f in (0,.25,.5,.75):
                    self.assertEqual(selector(day+f,n),(0,0))

    def test_reverse(self):
        # Traverse actual half turns using the gate at closest approach.
        rng=Random(361)
        for n in (4,5):
            t=0
            day=month=0
            for _ in range(2000):
                goal=rng.uniform(-1,n+2)
                while goal!=t:
                    k=int(2*t//1) if goal>t else -int(-2*t//1)-1
                    end=min(goal,(k+1)/2) if goal>t else max(goal,k/2)
                    lift,direct=selector(k/2+.25,n)
                    delta=(1-lift)*(stroke(end*360-k*180-90)-stroke(t*360-k*180-90))
                    day+=delta/38
                    month+=delta/(38 if direct else 760)
                    t=end
                expected=pulses(t,n)
                self.assertAlmostEqual(day,expected/38)
                self.assertAlmostEqual(month,expected/760+min(2,max(0,expected))/40)

    def test_fit(self):
        for a,b,gap in clearances():
            self.assertGreaterEqual(gap,.79,(a,b))
        for i,j,module in meshes:
            a,b=layers[i],layers[j]
            self.assertAlmostEqual(spacing(a[1],b[1]),a[2]+b[2]-2*module)
        self.assertAlmostEqual(detent(2)['peak_N']/detent(1.6)['peak_N'],1.25**3)
