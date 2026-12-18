# Bench 02 · One pause, two half steps

The printable experiment tests spring centering. The sliding driver and gear stack are separate digital studies. None of these parts have been tested in plastic.

## Print and compare

If you already have Bench 01, keep the driver, wheel, short posts and parking lock. Replace the base with **base02.stl** (177 × 78 mm) and add one leaf. The assembly needs about 177 × 111 mm on a table. Start with **leaf-1.6.stl**. The 2.0 mm alternative should be about twice as stiff for the same material and print settings.

For a fresh print use the included STL files at 100%, in millimetres, as oriented. Try 0.2 mm layers, solid leaves with continuous lengthwise perimeters. The arm prints upside down with the dome facing up. Keep loose parts away from small children.

1. Print **coupon**, **axle** and one **post** first. With slots at right the top holes are 5.8–6.2 mm and the bottom ones 4.1–4.5 mm, increasing by 0.1 mm. Try the axle in the upper row and post in the lower row. The middle open slot should let the post slide freely.
2. If the axle turns freely in 5.8 and the post fits snugly in 4.1, use the **close** wheel and driver. The root pair has 6.1 and 4.25 mm holes respectively, with more risk of wobble. Adjust CAD if neither works. Print one pair, base02, a second post, lock and leaf.
3. Lay the base flat with the raised rectangular pad at left. Place the small driver on the right axle with its deep notch facing right. Fit the wheel on the left axle. Point a small scallop left. The two nearest long slots straddle the line between axles.
4. First test without the arm. Insert both short posts with tapered ends up. Turn the driver slowly clockwise once for 90° counterclockwise wheel travel. Undo it. Try reversing during contact too. Stop on any catch.
5. At home, remove both posts and insert the long lock through the top wheel hole into the base. Align the rounded underside of the spring arm with the leftmost wheel hole. Fit two M3 × 12 mm pan-head screws through the arm slots into the 2.7 mm pilot holes. Check pilot fit first, tap M3 if needed. Do not force the screws. Adjust sideways, tighten gently, then **remove the lock**. The lock has play, so refine by eye and recheck both directions.
6. Repeat ten turns each way with two posts, then try the thicker arm. Count catches, visible misses of the left reference and any time you mistake the halfway position for a complete day. Pause with a pin clear of the wheel, nudge the wheel slightly and check whether it returns from both sides. Check for declining spring force after leaving the arm installed overnight.

**Never turn with both a drive post and the parking lock fitted.** Change posts only with the notch facing right. The print kit simulates the selector manually. For entry use the lower post alone. For the next three or four turns remove both and park with the lock. Remove the lock and use the upper post alone for exit. Reverse with the same post for each corresponding turn. This exit configuration differs from Bench 01.

## What the spring can tell us

A radius 4 mm nose over a 4.55 mm hole drops about 0.71 mm. Free interference on the flat is 1.1 mm, leaving about 0.39 mm of deflection when seated. Assuming a 38 × 9 mm cantilever and an illustrative elastic modulus of 2400 N/mm², the thinner arm gives about 0.16 N seated and 0.44 N on the flat. The thicker one gives 0.31 and 0.87 N. These are estimates. Print texture, root flexibility, wear and creep matter. A 0.1 mm lateral alignment error at the 24 mm hole radius can displace the rim by 0.23 mm.

The leaf uses existing holes in both directions. A sprung ball could reduce sliding friction but adds a holder and separate hardware. Magnets could act without rubbing but would need matched targets and a gap study. The leaf is the quickest comparison against no assistance. It may produce two clicks per ordinary day and none during the pause. A distinct seven-stop weekday detent could provide a stronger daily cue while this arm stays light.

## Automatic timing proposal

Define t = 0 at 19 Mulk and n = 4 or 5. The weekday drives one driver revolution per day. Both pins stay on a carrier that drops 6 mm at t = 0.5 and rises at n + 0.5. Only the first stroke passes on entry and only the second on exit. The mechanism skips 2n strokes consecutively. It can retrace this path without storing a direction flag.

The proposed month coupling switches to direct drive 11 driver degrees after leaving 19 Mulk and returns to reduction 11 degrees before arriving at 1 ‘Alá’. This avoids a partially engaged coupling at a date stop. Each transition adds 9° relative to the reduced gear. The parked day and month dials cannot tell us when to restart. A separate clock must keep moving.

The timing model adds a slow annual ramp to a repeating daily correction, then clips the result to its end stops. This is a target displacement for a linkage. A simple annual cam alone moving 6 mm over 28 driver degrees at a 100 mm annual radius would have only about 0.13 mm of arc to do it. Even the corrected motion needs careful design. A fast cam at radius 30 mm has a calculated peak slope of about 0.77 (roughly 38° for a translating follower) for the 6 mm move. Test a larger radius or a lever before machining.

The tests sample half-degree increments around both transitions for nine combinations of slow track error (0, ±0.07 day) and daily phase error (0, ±3°). They check registration and pin clearance under those assumptions. Annual tracks, follower summation, axial guidance, torque under load, locking and year-length selection still need physical solutions. The model repeats one selected length. It does not encode a succession of real years.

## Packaging and reproduction

The projected span is about 235 mm across a 41 mm gear stack, excluding projecting shafts, bearings, face, clutch, cam drive, year display and enclosure. This is a packaging trial. Intended gear pairs use overlapping outside cylinders at correct pitch distances. The checks exclude intended meshes and coaxial interfaces. The center shaft stands in for nested sleeves. The true footprint depends on the supports and final shaft order.

From the repo root run the following commands. Open assembly.scad in OpenSCAD and adjust explode or drop. The assembly uses the original driver as a stand-in for a future sliding carrier. Its shaft interface is schematic. Open leaf.scad separately for the print bench. The unloaded spring intersects its seat by the preload in the preview.

```sh
python3 -m unittest discover -s engineering -v
cd engineering/bench02
python3 mechanism.py
python3 layout.py > assembly.scad
openscad -D 'item="base"' -o base02.stl leaf.scad
openscad -D 'item="leaf"' -D thickness=1.6 -o leaf-1.6.stl leaf.scad
openscad -D 'item="leaf"' -D thickness=2.0 -o leaf-2.0.stl leaf.scad
```

The remaining solids come from ../indexer/bench.scad as documented there.
