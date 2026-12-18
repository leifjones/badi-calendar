import math
import random
import unittest
from counter.model import Works
from test_transmission import expected
from bench02.mechanism import pulses

class Counter(unittest.TestCase):
    def check_stop(self,w,year,date,n):
        _,d,m,h,_=expected(year,0,date,n)
        self.assertAlmostEqual(w.day%760,d)
        self.assertAlmostEqual(w.month,m)
        self.assertEqual(w.read(),h)
        self.assertEqual(w.down,int(h>0))
        self.assertEqual(w.direct,int(h>0))

    def test_forward_reverse(self):
        for lengths in [(4,4),(4,5),(5,4),(5,5)]:
            for de in (-4,0,4):
                for me in (-4,0,4):
                    w=Works()
                    for reverse in (False,True):
                        for y in ([1,0] if reverse else [0,1]):
                            n=lengths[y]
                            w.select(n+1)
                            for i in range(361+n):
                                date=360+n-i if reverse else i
                                if not reverse:
                                    self.check_stop(w,y,date,n)
                                w.move(360 if reverse else 0,0 if reverse else 360,de,me)
                                if reverse:
                                    self.check_stop(w,y,date,n)
                            self.assertEqual(w.read(),0)
                            self.assertAlmostEqual(w.count,(y+1-int(reverse))*(n+1)
                                if lengths[0]==lengths[1] else (1-int(reverse))*(n+1))
                    self.assertAlmostEqual(w.day,0)
                    self.assertAlmostEqual(w.month,1)

    def test_turnbacks(self):
        rng=random.Random(19)
        for n in (4,5):
            w=Works(day=720,month=683,slots=n+1)
            t=0
            for i in range(2000):
                target=rng.uniform(-2,n+3)
                while t!=target:
                    k=math.floor(t) if target>t else math.ceil(t)-1
                    stop=min(k+1,target) if target>t else max(k,target)
                    w.move((t-k)*360,(stop-k)*360)
                    t=stop
                s=pulses(t,n)
                self.assertAlmostEqual(w.day,720+20*s)
                self.assertAlmostEqual(w.month,683+s+19*min(2,max(0,s)))

    def test_wrong_setting_change(self):
        w=Works(day=720,month=683)
        w.move(0,360)
        with self.assertRaises(ValueError):
            w.select(6)

    def test_counter_trace(self):
        for n in (4,5):
            w=Works(day=720,month=683,slots=n+1)
            for i in range(n+1):
                w.move(0,360)
                self.assertEqual(w.read(),(i+1)%(n+1))
                self.assertEqual(w.day,740 if i<n else 760)
                self.assertEqual(w.month,703 if i<n else 723)

    def test_auxiliary_geometry(self):
        # Dimensions of counter/pair.scad. Ideal centered pin against slot.
        for k in (5,6):
            u=math.pi/k
            r=40*math.sin(u)
            R=40*math.cos(u)
            # Carrier completes engagement at 19 degrees, allow 3 degrees late.
            for angle in range(-22,23):
                d=math.hypot(40-r*math.sin(math.radians(angle)),r*math.cos(math.radians(angle)))
                self.assertGreater(d-R-2,.78)
            from counter.model import index
            for j in range(3601):
                deg=j/10
                a=math.radians(deg)
                # Position in the frame of the engaged radial slot
                p=complex(40-r*math.sin(a),-r*math.cos(a))
                q=(2*index(deg,k)-1)*u
                if abs(p)<=R+2:
                    local=p*complex(math.cos(q),-math.sin(q))
                    # At the mouth the pin overlaps the rim before tangency.
                    self.assertLess(abs(local.imag)+2,2.4)
                    self.assertGreater(local.real,40-r-1)
