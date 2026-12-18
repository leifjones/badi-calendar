"""Export the clearance stack as an OpenSCAD preview. Run from bench02."""
from mechanism import layers,G,D,spacing,P
from math import atan2,degrees
print('''// Keep beside leaf.scad. Angles shown at home.
use <../indexer/bench.scad>
$fn=128;
explode=0; // mm per level
drop=0; // 0 engaged, 6 withdrawn
''')
angle=degrees(atan2(D[1]-G[1],D[0]-G[0]))
for i,(name,(x,y),r,z,h,s) in enumerate(layers):
    level=[0,0,1,2,3,3,4,4,5,5,0,0,2,4][i]
    print('//',name)
    color=['SteelBlue','SteelBlue','Coral','Wheat','Tan','Tan',
           'CadetBlue','CadetBlue','RosyBrown','RosyBrown'][i] if i<10 else 'DimGray'
    print(f'color("{color}")translate([{x},{y},{z}+{level}*explode])')
    if i==2:
        print(f'rotate({angle})translate([0,0,6-drop]){{driver();')
        print(f'for(s=[-1,1])translate([0,s*{P},0])peg(10.5);}}')
    elif i==3:
        print(f'rotate({angle})wheel();')
    else:
        print(f'cylinder(r={r},h={h-z});')
