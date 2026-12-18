// Counter study only. OpenSCAD preview in mm. No supports, catches or linkage.
// Set days to 4 or 5. Animate one passage from 19 Mulk to 1 ‘Ala’.
// Set position manually to a fractional number of turns for a stopped view.
days=4;
position=$t*(days+1);
$fn=96;
C=40;
function crank(n)=C*sin(180/n);
function rim(n)=C*cos(180/n);
function clip(x)=max(0,min(1,x));
function smooth(x)=let(t=clip(x))t*t*(3-2*t);
function slot_angle(n,a)=let(b=a-90,lim=90-180/n,r=crank(n))
 b<=-lim ? 0 : b>=lim ? 360/n : 180/n+atan2(r*sin(b),C-r*cos(b));
module star(n){
 R=rim(n);
 difference(){
  cylinder(r=R,h=3,center=true);
  cylinder(d=5.8,h=6,center=true);
  for(i=[0:n-1])rotate(i*360/n){
   rotate(180/n)hull()for(x=[C-crank(n)-1,R+4])
    translate([x,0,0])cylinder(d=4.8,h=6,center=true);
   // One larger reference hole identifies zero.
   translate([10,0,0])cylinder(d=i==0?4:2,h=6,center=true);
  }
 }
}
n=days+1;
f=position-floor(position);
a=360*f;
enabled=smooth((360*position-3)/16)-smooth((360*(position-n)+19)/16);
// Prescribed preview motion, not a mechanical control linkage.
up=1-smooth((position*360-166)/28)+smooth(((position-days)*360-166)/28);
slide=4.5*enabled*(1+(days==4?up:0));
extra=days==4?slot_angle(6,(position-days)*360-180):0;
theta=floor(position)*60+slot_angle(6,a)+extra;
color("BurlyWood")translate([-C,0,11.5])rotate(theta)star(6);
translate([0,0,slide-1.5])rotate(-a){
 color("DarkSlateGray")difference(){
  cylinder(r=28,h=3,center=true);
  cylinder(d=6,h=6,center=true);
 }
 color("Coral")for(s=[-1,1])
   translate([0,s*20,1.4])cylinder(d=4,h=s<0?8.9:4.4);
}
