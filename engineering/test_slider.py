"""Standalone linear counter trial. Run from engineering with python -m unittest test_slider."""
import unittest
from itertools import product
from random import Random
from counter.model import index

def rate(year,n):
    return (1 if year%2 else -1)*30/(n+1)

def read(x,year,n):
    # Physical rows have centers at multiples of 5 or 6 mm.
    pitch=rate(year,n)
    mark=round(x/abs(pitch))
    if abs(x-mark*abs(pitch))>0.01:
        raise ValueError("between positions")
    if not 0<=mark<=n+1:
        raise ValueError("off rail")
    if mark in (0,n+1):
        return None
    return mark if pitch>0 else n+1-mark

def slide(x,year,n,start,end):
    # One active stroke per enabled turn. No calendar date lookup.
    return x+rate(year,n)*(index(end,6)-index(start,6))

def year_digits(year):
    return year,(year-1)%19+1,((year-1)//19)%19+1,(year-1)//361+1

class Slider(unittest.TestCase):
    def test_sequences(self):
        for lengths in product((4,5),repeat=6):
            x=0
            years=list(enumerate(lengths,183))
            for backwards in (False,True):
                for year,n in (years[::-1] if backwards else years):
                    self.assertIsNone(read(x,year,n))
                    for i in range(n+1):
                        x=slide(x,year,n,360,0) if backwards else slide(x,year,n,0,360)
                        self.assertEqual(read(x,year,n),None if i==n else n-i if backwards else i+1)
            self.assertEqual(x,0)

    def test_turnbacks(self):
        rng=Random(361)
        for y,n in product((183,184),(4,5)):
            start=0 if y%2 else 30
            x=start
            t=0
            for _ in range(1000):
                goal=rng.uniform(0,n+1)
                while t!=goal:
                    i=int(t) if goal>t else int(t)-int(t==int(t))
                    end=min(goal,i+1) if goal>t else max(goal,i)
                    x=slide(x,y,n,360*(t-i),360*(end-i))
                    t=end
                self.assertAlmostEqual(x,start+rate(y,n)*(int(t)+index(360*(t%1),6)))
                self.assertTrue(-1e-8<=x<=30+1e-8)

    def test_year(self):
        self.assertEqual(year_digits(183),(183,12,10,1))
        self.assertEqual(year_digits(361),(361,19,19,1))
        self.assertEqual(year_digits(362),(362,1,1,2))
