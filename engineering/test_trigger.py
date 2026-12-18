"""Bench 03 study. A marked loop selects a daily drum ramp.
All dimensions in mm. This checks kinematics, not contact forces.
"""
import math
import random
import unittest
from fractions import Fraction
from bench02.mechanism import C, P, R, pulses, stroke

# Driver angles from the midpoint of each daily revolution
MOUTH = 36                 # lead-in/out ends here
RISE = 14                  # working portion is +/- 14 degrees
FULL = .25                 # full selection within this many strip pitches
OFF = .45                  # no follower selected beyond this
TRAVEL = 6
PITCH = 3
RADIUS = 36

def flag(t, center, period):
    d = abs((t-center+period/2) % period-period/2)
    return min(1,max(0,(OFF-d)/(OFF-FULL)))

def drum(angle):
    x = min(1,max(0,.5+angle/(2*RISE)))
    return TRAVEL*x*x*(3-2*x)

def move(a,b,n,z,registration=0,phase=0):
    """Update held carrier along a monotone turn, splitting at groove ends.
    Use local time in days from 19 Mulk. Lower and raise tracks are mirrored.
    z=0 means driving. z=6 means clear. Registration in days, phase in degrees.
    """
    period=361+n
    lo,hi=sorted((a,b))
    days=range(math.floor(lo),math.floor(hi)+1)
    for i in days if a<b else reversed(days):
        center=i+.5+phase/360
        left=max(lo,center-MOUTH/360)
        right=min(hi,center+MOUTH/360)
        if left>=right:
            continue
        start,end=(left,right) if a<b else (right,left)
        # At both lips and throughout the sector, either fully armed or clear.
        for sense,target in [(1,.5),(-1,n+.5)]:
            samples=[flag(t+registration,target,period) for t in (left,center,right)]
            if max(samples)==0:
                continue
            if min(samples)<1:
                raise ValueError("partial follower selection inside groove")
            def demand(t):
                value=drum(360*(t-center))
                return value if sense==1 else TRAVEL-value
            if abs(demand(start)-z)>1e-7:
                raise ValueError("wrong held position at capture")
            z=demand(end)
    return z

class Trigger(unittest.TestCase):
    def test_ratios(self):
        self.assertEqual(Fraction(20,100)*Fraction(20,80)*20,1)
        # Alternative disk transmission after a shared 60:1 reduction.
        for a,b,c,d,period in [(30,70,28,73,365),(20,80,40,61,366)]:
            self.assertEqual((a+b,c+d),(100,101))
            self.assertEqual(Fraction(60*b*d,a*c),period)

    def test_year(self):
        for n in (4,5):
            for reg in (-.13,0,.13):
                for phase in (-3,0,3):
                    z=0
                    # Check every pin encounter in both directions.
                    times=[0]+[.25+k/2 for k in range(2*(361+n))]+[361+n]
                    for path in (times,times[::-1]):
                        count=0
                        for a,b in zip(path,path[1:]):
                            z=move(a,b,n,z,reg,phase)
                            self.assertEqual(z,TRAVEL if .5<b<n+.5 else 0)
                            count+=int(b not in (0,361+n) and z==0)
                        self.assertEqual(count,722)

    def test_registration_limit(self):
        with self.assertRaises(ValueError):
            move(0,1,4,0,.15,3)
        with self.assertRaises(ValueError):
            move(0,1,4,6)

    def test_reversals(self):
        rng=random.Random(73)
        for n in (4,5):
            t=z=steps=0
            for i in range(2000):
                goal=rng.choice([.5,n+.5])+rng.uniform(-.16,.16) if i%2 else rng.uniform(-1,n+2)
                # Divide at closest approaches and stroke boundaries. The drum
                # shifts during dwell, so any moving subinterval has fixed z.
                while t!=goal:
                    k=math.floor(2*t) if goal>t else math.ceil(2*t)-1
                    end=min(goal,(k+1)/2) if goal>t else max(goal,k/2)
                    delta=stroke(end*360-180*k-90)-stroke(t*360-180*k-90)
                    if delta:
                        mid=max(k/2+.0625,min(k/2+.4375,(t+end)/2))
                        gate=move(t,mid,n,z)
                        steps+=delta*(1-gate/TRAVEL)
                    z=move(t,end,n,z)
                    t=end
                self.assertAlmostEqual(steps,pulses(t,n))
                if 0<z<TRAVEL:
                    angle=math.radians((t%1-.5)*360)
                    gap=math.sqrt(C*C+P*P-2*C*P*abs(math.sin(angle)))-R-2
                    self.assertGreater(gap,1.38)
