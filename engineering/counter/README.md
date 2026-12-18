# A counter that comes home by itself

The day and month dials know when it is 19 Mulk. During Ayyám-i-Há both sit still, so neither can restart the calendar alone. A short counter can keep time from the same shaft that turns once a day. It needs power only between 19 Mulk and 1 ‘Alá’.

**Count the turns between dates.** Four days of Há take five turns from 19 Mulk to 1 ‘Alá’. Five take six. Put the blank at position zero. Each version makes exactly one revolution and returns to its blank without a reset spring. The numbered stops can supply a small intercalary display if we add a way to read the selected wheel.

| Stop | Four days | Five days |
|---|---|---|
| 19 Mulk | blank | blank |
| After one turn | Há 1 | Há 1 |
| After two | Há 2 | Há 2 |
| After three | Há 3 | Há 3 |
| After four | Há 4 | Há 4 |
| After five | 1 ‘Alá’, blank | Há 5 |
| After six | 2 ‘Alá’, blank | 1 ‘Alá’, blank |

## Local controls

The input shaft makes one revolution per day. Angles below run forward from the daily stop. The day and month use paired notches so that a repeated day number in another month cannot start the sequence. The continuously moving month dial alone has only about 0.95° between adjacent dates. The model uses a ±4.5° window on each dial, with both required. The closest parked state is 9.47° away on each.

- **3–19°**. If both dials read 19 Mulk, engage direct month drive and enable the selected counter. The counter drive stays engaged throughout the pause, independently of the main pin carrier.
- **30–150° for six stops or 36–144° for five**. Advance the selected counter one pitch. The main first stroke runs 22.5–157.5° if the main pins are up.
- **166–194°**. While enabled, a counter reading of 1 selects the lowering ramp. A reading of 0 selects the raising ramp. Other numbers leave the main carrier alone. The second main stroke runs 202.5–337.5° if the pins are up.
- **341–357°**. If both dials read 1 ‘Alá’, disengage the counter and restore the normal 20-fold month reduction.

The input passes the same ramps backward on reversal. Starting backward at 1 ‘Alá’ re-engages the blank counter, reverses the second main stroke, lowers the main pins at zero, then steps the counter backward to the final day of Há. The order matters. The model assumes positively guided ramps, holding between ramps and no lost motion. It needs neither an annual strip nor an elapsed-day variable for these decisions.

## Geometry proposal

Open pair.scad in OpenSCAD. Set days to 4 or 5 and position to turns since 19 Mulk. A slider disk sits between two stacked stars. Its upward peg follows a 23.51 mm radius and its downward peg a 20 mm radius. With axes 40 mm apart, lifting the disk 4.5 mm selects the five-slot star. Lowering it 4.5 mm selects the six-slot star. At neutral both are clear. This slider is separate from the main two-pin driver and remains geared to the daily input. The reference holes mark zero. The preview shows motion only, with the date engagement supplied by the animation. It omits the frame, shaft bearings, sliding drive connection, selector, locks, display and month clutch.

A one-bit year setting chooses the star. For an early prototype this could be a manual lever, changed only when parked outside the sequence. Eventually a year wheel could present a high or low tab. For reversals across Naw-Rúz, the mechanism must restore the old setting when the year register steps backward. The tests supply that setting externally. They do not predict which years have five days.

## Checks and limits

Run `python3 -m unittest discover -s engineering -v` from the repository root. The model receives shaft motion and the selected wheel. Calendar dates enter the tests as expected results. The tests cover all four adjacent year-length pairs forward and backward at nine pairs of fixed dial offsets, 4,000 arbitrary turnbacks, the slot geometry and an attempted change during the pause.

The six-stop star finishes at 150°, leaving 16° until lowering or raising begins. This is 44 ms at one turn per second, half that at twice the speed. A follower may need some of this interval for capture. In reverse the same clearance applies before the star starts moving. The auxiliary pin clears the wheel rim by about 0.78 mm if extension ends 3° late. The tests check a centered pin path and static offsets only. They do not prove that a star held with clearance will seat or that a ramp can latch under load.

The next useful trial is a six-slot star with a stop and a lightweight indicator standing in for the carrier. Exercise both directions and interrupt the turn just before and after 150° and 166°. Check that the indicator never acts before the star seats. Measure the available force and compare the feel with the original bench before committing to two stacked wheels.
