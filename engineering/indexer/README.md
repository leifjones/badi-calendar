# Badí‘ calendar • Bench 01

**Can you undo a day without catching the next pin?** This small, horizontal test rig isolates the part that converts a daily turn to two steps, one step or a pause. It has no automatic selector, weekday drive, display gears or spring. You play the selector by moving pins. The assembled footprint is roughly 156 × 111 mm. Digital prototype, untested in plastic.

## Print the gauge first

Use millimetres, 100% scale, supplied orientations, no supports. Try PLA with 0.2 mm layers. Keep the same settings for the gauge and the mechanism. Clear any first-layer lip. Small loose parts, keep away from children.

1. Print **coupon**, **axle** and one **post**. The standalone axle is a gauge. Both working axles are part of the base.
2. With the three open slots at right and larger holes above, the top holes run 5.8 to 6.2 mm left to right in 0.1 mm steps. Find the smallest one in which the 5.6 mm axle turns freely. The bottom row runs 4.1 to 4.5 mm. Find a snug removable fit for the 4 mm post. Check the post slides through the middle open slot. The slots measure 4.6, 4.8 and 5.0 mm from bottom to top.
3. If 5.8 and 4.1 work, use **close/driver** and **close/wheel**. The root versions have 6.1 mm bores and a 4.25 mm driver socket. Use those for a looser experiment if appropriate. If neither fits, adjust the CAD dimensions below before printing. The base lock socket is 4.25 mm in both kits.
4. Print one **base**, one matched **driver** and **wheel**, a second **post**, one **lock** and one **center**. The latter is an optional tapered alignment tool. Print its wide handle on the bed.

## Set up

See home.png in the print kit. Lay the base flat, taller hub on the left. Put the driver on the right axle first. Point its deepest notch right at the raised mark. Put the wheel on the left axle with a small scallop pointing left at the other mark. The long slots should straddle the line between axles. Mark one wheel scallop with a pencil so you can follow it around.

At home, the driver sockets are at six and twelve o’clock. Insert short posts straight end down, tapered end up. They rest on the base. Change configurations only at home. Never force a turn. **Remove the long lock before installing any drive post. Remove the centering tool before every movement.** Keep the assembly flat.

| One full clockwise driver turn | Short posts | Long lock | Wheel target, counterclockwise |
|---|---|---|---|
| Ordinary day | Both | Out | 90° |
| Enter or leave Ayyám-i-Há | Six o’clock only | Out | 45° |
| Between days of Ayyám-i-Há | Neither | Through wheel at twelve into base | 0° |

For reverse, undo the same edge with the same configuration, turning counterclockwise. With one post, the reverse turn starts with a long pause. That is expected.

## The experiment

1. Start with one post. Turn forward once and back once. Then turn a quarter revolution and return. Watch for lost motion when you change direction. Try the same with two posts.
2. **Free wheel** — make ten forward and ten reverse full turns with both posts. Stop at the first catch. Record the turn, direction, which pin approached, and whether the scallop ended ahead of or behind the mark. A close-up phone video helps.
3. **Assisted wheel** — repeat. Every half turn, while both pins are clear, gently seat the tapered center tool through the top wheel hole into the base socket. Lift it out immediately. It approximates a centering detent. Its own play limits precision. Compare catches and nudges with the first run.
4. **Calendar sequence** — start on 18 Mulk. Use two posts to reach 19 Mulk, one to reach the first day of Ayyám-i-Há, then park for three turns (four-day year) or four turns (five-day year). One post takes you to 1 ‘Alá’, two to 2 ‘Alá’. Reverse the sequence. Expect six slot pitches out and six back in either case. The weekday would advance on every turn, including each parked turn.

If assisted seating helps, try a reversible spring detent next. If both runs catch, check axle wobble, dragging faces, leaning posts and rough slot mouths before changing ratios. A detent must release in either direction. A separate lock may still be needed to carry load when parked.

## Why the clearance matters

At 60 mm center spacing the pin orbit is 22.96 mm and wheel radius is 55.43 mm. A 4 mm pin centered in a 4.8 mm slot has 0.40 mm per side. Two axle gaps plus one socket can consume 0.625 mm in the loose version or 0.250 mm in the close version if all shifts line up. These are CAD estimates before print errors or pin tilt.

The ideal sweep prescribes the wheel angle. A second calculation lets the wheel stop whenever the pin stops pushing. With fixed axles and a 4 mm pin, the simulated wheel ends about 0.414° short, nearly 0.40 mm at its rim. That leaves effectively zero reserve on the next approach. The calculation does not predict a jam. Real inertia, friction, spring force, compliance and print error could change the result. The tiny numerical residual is below useful print precision.

## How this would fit the calendar

A future gear train would turn the driver once per daily click. One 45° stroke through a 20-tooth pinion driving 95 teeth gives 1/38 turn at the day dial. Two give 1/19. Gear direction depends on the layout. The month normally follows at 1/20 speed. At entry and exit it turns with the day dial, moving 9.474° each time. The extra relative motion totals 18°, one pitch of a proposed 20-position coupling. Ayyám-i-Há occupies its own unnumbered sector. Its duration changes the number of parked turns.

Each pin acts over 135° of the input. The 45° gap around home allows a hypothetical 36° selector movement with 4.5° to spare on each side. The selector must remember which edge is being traversed on reversal. This timing and ideal holding between strokes are assumptions. The bench tests neither an automatic clutch nor the feel of a complete calendar.

## Reproduce from the repository

From the repository root, run the Python tests, then export with OpenSCAD. The geometry checks also need NumPy, Shapely 2 and trimesh with its mesh splitting dependencies.

```sh
python3 -m unittest discover -s engineering -v
cd engineering/indexer
mkdir -p out/close
for part in base driver wheel post lock center coupon axle; do
  openscad -D "part=\"$part\"" -o "out/$part.stl" bench.scad
done
cp out/*.stl out/close/
for part in driver wheel; do
  openscad -D "part=\"$part\"" -D 'bore=5.8' -D 'socket=4.1' -o "out/close/$part.stl" bench.scad
done
python3 clearance.py
python3 check_mesh.py out
python3 check_mesh.py out/close
python3 contact.py out
```

The mesh check verifies individual closed solids and samples the circular pin against the wheel face every 0.05°. It does not check every 3D part pair. The contact script estimates one forward stroke at two resolutions. The partial reversal tests use ideal motion. The 361-year test exercises synthetic sequences, without predicting future Naw-Rúz dates.
