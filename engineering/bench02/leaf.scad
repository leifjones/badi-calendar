// Bench 02. Reuses the Bench 01 wheel, driver, posts and parking lock.
// Export leaf upside down. Installed, the spherical cap points down.
use <../indexer/bench.scad>
$fn=96;
item="view";
thickness=1.6;
module mount(){
 difference(){
  union(){
   pedestal();
   translate([-82,-11,0])cube([20,22,16.5]);
   translate([-75,-6,0])cube([40,12,4]);
  }
  for(y=[-6,6])translate([-73,y,4])cylinder(d=2.7,h=14);
 }
}
module leaf(){
 difference(){
  union(){
   translate([-82,-11,16.5])cube([20,22,thickness]);
   translate([-63,-4.5,16.5])cube([39,9,thickness]);
   translate([-24,0,16.5])cylinder(r=4.5,h=thickness);
   intersection(){
    translate([-24,0,17.7])sphere(r=4);
    translate([-29,-5,13])cube([10,10,4]);
   }
  }
  for(y=[-6,6])hull()for(d=[-1,1])translate([-73,y+d,16])cylinder(d=3.5,h=5);
 }
}
if(item=="base")mount();
if(item=="leaf")translate([82,0,16.5+thickness])rotate([180,0,0])leaf();
if(item=="view"){
 color("DarkSlateGray")mount();
 color("Wheat")translate([0,0,9.8])wheel();
 color("Coral")translate([60,0,4])driver();
 for(y=[-1,1])translate([60,y*60*sin(22.5),4])peg(10.5);
 // Undeformed leaf deliberately overlaps the seat by the preload.
 color("CadetBlue")leaf();
}
