"""Run with the directory containing the eight exported STL files as argument."""
from pathlib import Path
import sys
import numpy as np
import shapely as sh
import trimesh
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from test_indexer import slots, PIN, C

def load_face(folder):
    wheel = trimesh.load(folder/'wheel.stl')
    return sh.union_all([sh.Polygon(t[:,:2]) for t in wheel.triangles
                         if np.allclose(t[:,2], 5)])

def check(folder):
    for name in ('base','driver','wheel','post','lock','coupon','axle','center'):
        m = trimesh.load(folder/(name+'.stl'))
        assert m.is_volume and len(m.split()) == 1, name
        print(name, m.extents.round(2))
    face = load_face(folder)
    assert face.area > 8000
    turns = np.linspace(0,1,7201)
    for pins in (1,2):
        phi = np.array([slots(t,pins) for t in turns])*np.pi/4
        for j in range(pins):
            a = 2*np.pi*turns - np.pi/2 - j*np.pi
            p = (C-PIN*np.exp(-1j*a))*np.exp(-1j*phi)
            clear = sh.distance(sh.points(p.real,p.imag),face)-2
            print(pins,j, 'min nominal radial clearance (mm)',round(clear.min(),4))
            assert clear.min() > .35
if __name__ == '__main__':
    check(Path(sys.argv[1]))
