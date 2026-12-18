"""Ideal, position-driven model. No assumption that an unloaded wheel locks itself."""
import math
import unittest
from random import Random

C = 60
R = C * math.cos(math.pi / 8)
PIN = C * math.sin(math.pi / 8)


def stroke(angle):
    """Output in slot pitches. Angle in degrees from closest approach."""
    if angle <= -67.5:
        return 0
    if angle >= 67.5:
        return 1
    a = math.radians(angle)
    return 0.5 + math.atan2(PIN*math.sin(a), C-PIN*math.cos(a))/(math.pi/4)


def slots(fraction, pins):
    return sum(stroke(360*fraction - 90 - 180*j) for j in range(pins))


def pose(t, n):
    """Unwrapped calendar time in clicks from Naw-Ruz. One repeating year length.

    Return weekday, day, month, reduced output in turns and selector 0..1.
    Assume an ideal independent time reference and a positive dwell lock.
    """
    y, t0 = divmod(t, 361+n)
    edge = math.floor(t0)
    f = t0-edge
    entry, exit_day = 341, 341+n
    if edge < entry:
        half_steps, pins = 2*edge, 2
    elif edge == entry:
        half_steps, pins = 682, 1
    elif edge < exit_day:
        half_steps, pins = 683, 0
    elif edge == exit_day:
        half_steps, pins = 683, 1
    else:
        half_steps, pins = 2*(edge-n), 2
    travel = slots(f, pins)/8 * 20/95
    day = 19*y + half_steps/38 + travel
    reduced = 1/760 + day/20
    extra = 0 if edge <= entry else 1/40 if edge <= exit_day else 1/20
    month = reduced + y/20 + extra + (travel*19/20 if pins == 1 else 0)

    def ramp(x):
        u = min(1, max(0, x*10+0.5))
        return u*u*(3-2*u)
    # Switch only across the resting angles straddling a click.
    selector = ramp(t0-entry)-ramp(t0-exit_day-1)
    return t/7, day, month, reduced, selector


class Indexer(unittest.TestCase):
    def test_geometry(self):
        for pins in (0, 1, 2):
            samples = [slots(j/3600, pins) for j in range(3601)]
            self.assertEqual(samples[0], 0)
            self.assertEqual(samples[-1], pins)
            self.assertEqual(samples, sorted(samples))
            self.assertTrue(all(x == 0 for x in samples[:226]))
            self.assertTrue(all(x == pins for x in samples[-226:]))

    def test_calendar(self):
        for n in (4, 5):
            for k in range(362+n):
                w, d, m, g, _ = pose(k,n)
                self.assertAlmostEqual(w, k/7)
                if 342 <= k < 342+n:
                    self.assertAlmostEqual(d, 18-1/38)
                    self.assertAlmostEqual(m, 18.5/20)
                else:
                    j = k if k < 342 else k-n
                    self.assertAlmostEqual(d, j/19)
                    self.assertAlmostEqual(m, (j+0.5)/380 + (0 if k < 342 else 1/20))
                self.assertAlmostEqual(g, 1/760+d/20)

    def test_direct_drive_and_switch_windows(self):
        for n in (4, 5):
            for j in range(-2000, (n+3)*1000):
                t = 341+j/1000
                _, day, month, reduced, select = pose(t,n)
                if select > 0:
                    self.assertAlmostEqual(day-month, 17+37/760)
                if select < 1:
                    self.assertAlmostEqual((month-reduced)*20, round((month-reduced)*20))
                if 0 < select < 1:
                    self.assertAlmostEqual(day, pose(t+.0001,n)[1])

    def test_partial_reversals(self):
        # Integrate relative motions across arbitrary reversals using a
        # separate event schedule. Compare each stop with the absolute pose.
        rand = Random(183)
        for n in (4,5):
            t = 340
            day, month = 340/19, 340.5/380
            for _ in range(2000):
                goal = rand.uniform(339,344+n)
                direction = 1 if goal > t else -1
                while t != goal:
                    edge = math.floor(t) if direction == 1 else math.ceil(t)-1
                    stop = min(goal,edge+1) if direction == 1 else max(goal,edge)
                    pins = 1 if edge in (341,341+n) else 0 if 341 < edge < 341+n else 2
                    delta = (slots(stop-edge,pins)-slots(t-edge,pins))/38
                    day += delta
                    month += delta if pins == 1 else delta/20
                    t = stop
                self.assertAlmostEqual(day, pose(goal,n)[1])
                self.assertAlmostEqual(month, pose(goal,n)[2])
