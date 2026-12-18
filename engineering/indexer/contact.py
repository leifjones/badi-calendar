"""Estimate end-of-stroke lag using the exported wheel's planar profile.

One clockwise pass, one nominal circular pin. Assume the wheel stays put
unless pushed and ignore inertia, elasticity, axle motion and friction forces.
Find the smallest forward angular correction to avoid penetration at each step.
"""
from pathlib import Path
import sys
import numpy as np
import shapely as sh
from check_mesh import PIN, C, slots, load_face


def sweep(face, step, radius=2):
    a = np.linspace(0, 180, round(180/step)+1)
    p = C-PIN*np.exp(-1j*np.radians(a-90))
    ideal = np.array([slots(x/360,1)*45 for x in a])
    # The wheel can trail its ideal pose. Find the local contact limit
    # within 2 degrees of ideal, then retain the most advanced limit seen.
    def gap(angle):
        q = p*np.exp(-1j*np.radians(angle))
        return sh.distance(sh.points(q.real,q.imag),face)-radius
    low, high = np.maximum(0,ideal-2), ideal.copy()
    assert gap(high).min() >= -1e-7
    for _ in range(19):
        mid = (low+high)/2
        free = gap(mid) >= 0
        high = np.where(free,mid,high)
        low = np.where(free,low,mid)
    # Ignore the artificial bound away from contact.
    advance = np.maximum.accumulate(np.where(gap(high)<1e-5,high,0))
    assert gap(advance).min() > -1e-5
    lag = 45-advance[-1]
    # Inspect the next entry up to tangency with the wheel held still.
    # Positive means spare room, negative means early contact.
    approach = np.linspace(0,22.5,1001)
    q = (C-PIN*np.exp(-1j*np.radians(approach-90)))*np.exp(1j*np.radians(lag))
    margin = sh.distance(sh.points(q.real,q.imag),face).min()-radius
    return lag,margin


if __name__ == '__main__':
    face = load_face(Path(sys.argv[1]))
    for diameter in (3.8,4,4.2):
        for step in (.1,.025):
            lag,margin = sweep(face,step,diameter/2)
            print(f'{diameter=:.1f} mm {step=:.3f} deg  lag {lag:.5f} deg  '
                  f'next entry margin {margin:+.5f} mm')
