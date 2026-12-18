import math
import random
import unittest
from counter.single import Single
from test_transmission import expected
from bench02.mechanism import pulses

class SingleCounter(unittest.TestCase):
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
                    w=Single()
                    for reverse in (False,True):
                        for y in ([1,0] if reverse else [0,1]):
                            n=lengths[y]
                            w.select(n)
                            for i in range(361+n):
                                date=360+n-i if reverse else i
                                if not reverse:
                                    self.check_stop(w,y,date,n)
                                w.move(360 if reverse else 0,0 if reverse else 360,de,me)
                                if reverse:
                                    self.check_stop(w,y,date,n)
                            self.assertEqual(w.read(),0)
                            self.assertAlmostEqual(w.count,6*(y+1-int(reverse)))
                    self.assertAlmostEqual(w.day,0)
                    self.assertAlmostEqual(w.month,1)

    def test_turnbacks(self):
        rng=random.Random(19)
        for n in (4,5):
            w=Single(day=720,month=683,days=n)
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
        w=Single(day=720,month=683)
        w.move(0,360)
        with self.assertRaises(ValueError):
            w.select(5)

    def test_counter_trace(self):
        for n in (4,5):
            w=Single(day=720,month=683,days=n)
            for i in range(n+1):
                w.move(0,360)
                self.assertEqual(w.read(),(i+1)%(n+1))
                self.assertEqual(w.day,740 if i<n else 760)
                self.assertEqual(w.month,703 if i<n else 723)


    def test_short_exit(self):
        w=Single(day=740,month=703,count=4,direct=1,down=1)
        for start,end,j in [(0,180,5),(180,360,0),(360,180,5),(180,0,4)]:
            w.move(start,end)
            self.assertEqual(w.read(),j)
