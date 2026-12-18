// Badí‘ calendar bench 01. Units mm. Export at 1:1 without supports.
// openscad -D 'part="wheel"' -o wheel.stl bench.scad
part="assembly"; // base, driver, wheel, post, lock, center, coupon, axle, assembly
pins=2; // 0..2, preview only
turn=0; // preview fraction of a clockwise input turn, 0..1
$fn=96;
C=60;
R=C*cos(22.5);
r=C*sin(22.5);
slot=4.8;
post=4;
socket=4.25;
axle=5.6;
bore=6.1;
module pedestal(){
 difference(){
  union(){
   hull(){cylinder(r=39,h=4);translate([C,0,0])cylinder(r=28,h=4);}
   cylinder(r=21,h=9.8);
   cylinder(d=axle,h=16);
   translate([C,0,0])cylinder(d=axle,h=11);
   translate([0,24,0])cylinder(r=5,h=9.6);
   // reference pointers, clear of both moving parts
   translate([-61,-3,0])cube([25,6,4]);
   translate([C+24,-3,0])cube([11,6,4]);
   translate([-61,-3,0])cube([4,6,14]);
   translate([C+31,-3,0])cube([4,6,9]);
  }
  translate([0,24,-1])cylinder(d=socket,h=12);
 }
}
module driver(){
 difference(){
  cylinder(r=29,h=5);
  translate([0,0,-1])cylinder(d=bore,h=7);
  for(s=[-1,1])translate([0,s*r,-1])cylinder(d=socket,h=7);
  translate([28,0,-1])cylinder(r=1.7,h=7);
  for(i=[0:11])rotate(i*30+15)translate([30,0,-1])cylinder(r=2,h=7);
 }
}
module wheel(){
 difference(){
  cylinder(r=R,h=5);
  translate([0,0,-1])cylinder(d=bore,h=7);
  for(i=[0:7])rotate(45*i){
   translate([24,0,-1])cylinder(d=4.55,h=7);
   translate([R,0,-1])cylinder(r=1.5,h=7);
   rotate(22.5)hull(){
    translate([C-r-1,0,-1])cylinder(d=slot,h=7);
    translate([R+4,0,-1])cylinder(d=slot,h=7);
   }
  }
 }
}
module peg(h){cylinder(d=post,h=h-0.6);translate([0,0,h-0.6])cylinder(d1=post,d2=3,h=.6);}
function stroke(a)=a<=-67.5?0:a>=67.5?45:22.5+atan2(r*sin(a),C-r*cos(a));
module assembly(){
 color("DarkSlateGray")pedestal();
 translate([C,0,4])rotate(-turn*360){
  color("Goldenrod")driver();
  for(i=[0:1])if(i<pins)color("FireBrick")translate([0,(i*2-1)*r,0])peg(10.5);
 }
 angle=(pins>=1?stroke(360*turn-90):0)+(pins==2?stroke(360*turn-270):0);
 color("BurlyWood")translate([0,0,9.8])rotate(angle)wheel();
 if(pins==0)color("FireBrick")translate([0,24,0])peg(20);
}
if(part=="base")pedestal();
if(part=="wheel")wheel();
if(part=="driver")driver();
if(part=="post")peg(10.5);
if(part=="lock")peg(20);
if(part=="assembly")assembly();
// First-print coupon. Top row 5.8..6.2, bottom 4.1..4.5, increasing to right.
if(part=="coupon")difference(){
 cube([78,26,5]);
 for(i=[0:4]){
  translate([7+i*12,18,-1])cylinder(d=5.8+i/10,h=7);
  translate([7+i*12,7,-1])cylinder(d=4.1+i/10,h=7);
 }
 for(i=[0:2])translate([68,i*8+3,-1])cube([12,4.6+i*.2,7]);
}
if(part=="axle")cylinder(d=axle,h=12);
// Optional hand-centering tool, printed handle down. Remove before turning.
if(part=="center")union(){
 cylinder(d=10,h=3);
 translate([0,0,3])cylinder(d1=5.6,d2=4,h=4);
 translate([0,0,7])peg(11);
}
