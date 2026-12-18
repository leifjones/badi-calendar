# Bench 03 study • A reversible trigger for Ayyám-i-Há

**Question.** Can a slow calendar signal select a fast, reversible movement without forcing a tiny mark on the year dial to lift the whole driver?

## Proposed power path

Take motion from the shaft making one turn per daily click, upstream of the parked day dial. A 20-to-100 pair followed by 20-to-80 drives a 20-position sprocket. One daily turn feeds one pitch of a perforated strip. The mean feed ratio is exact. The simulation assumes uniform strip movement and no stretch. A real sprocket may introduce periodic error.

The strip carries two separate lanes. A mark in the first lets a lightly sprung feeler engage the lowering groove. The second selects the raising groove. A fixed-height drum on the daily shaft carries both grooves. Their ends are open and their paths are mirror images. A fork coupled to the selected follower shifts the rotating pin carrier via a thrust collar. A two-position catch holds the fork between visits. The collar, feelers and catch remain to be designed. The catch must yield to the groove in either direction.

The mark selects the groove while the groove is away from the feeler. This needs a relieved drum surface outside the active sector. The groove then comes around with a level entrance, moves the fork, and has a level exit. A straight return through the same groove undoes the shift. The model detects an attempted capture at the wrong height. It does not recover from a missed capture.

## Program

Take the stop on 19 Mulk as zero. Center the first mark at 0.5 day and the second at 4.5 or 5.5 days. At 3 mm pitch the centers are 12 or 15 mm apart along the feed direction.

| Part of the forward turn | Carrier |
|---|---|
| First half of entry | Raised, first pin drives |
| Middle of entry | Drops by 6 mm |
| Remaining entry and intervening days | Held down |
| First half of exit | Still down |
| Middle of exit | Returns up |
| Last half of exit | Second pin drives |

Each mark is a two-way instruction. Turning back from 1 ‘Alá’ first undoes the second pin's stroke. Then the raising groove is traversed backward, lowering the carrier again.

A repeating 365 or 366 pitch loop is 1095 or 1098 mm long. This needs folding, tension and space. Changing only the spacing of the marks leaves the wrong total length when the next year changes type. For a multi-year strip, concatenate one section per actual year with its own pitch count. This costs roughly 11 m per decade and requires reel management. No future year lengths are inferred here.

An alternative annual disk can use a common 60-fold reduction (for example 3 × 4 × 5), then two pairs with the same shaft spacing in both configurations. Use 30→70 and 28→73 for 365, or 20→80 and 40→61 for 366. The tooth sums are 100 and 101. At equal module each corresponding pair has the same center distance. A disk reduces strip length at the cost of gear lash, registration and a changeover problem. Neither option automatically chooses the next year.

## Geometry and checks

Each groove occupies ±36° around the daily midpoint. Its working rise spans ±14° with a cubic smoothstep between flat ends. At 36 mm drum radius, that is 17.59 mm of circumferential run and a maximum unwrapped track tangent angle of 27.1°. The minimum unwrapped centerline curvature radius is about 8.60 mm. This is preliminary geometry. Follower diameter, lead-in flare, three-dimensional wall offsets, interference, spring forces and friction remain open.

Assume full selection within ±0.25 pitch of the mark and complete release beyond ±0.45 pitch. At 3 mm pitch the difference leaves just 0.60 mm for feeler transition on either side. This is an important physical risk. The strip should release a spring-loaded feeler rather than supply the 6 mm lift. With ±3° daily phase uncertainty, the full-selection budget is 0.25 − (36+3)/360 = 0.1417 pitch or 0.425 mm. Treat this as a total error budget including follower width, strip placement and backlash. The test samples ±0.39 mm and zero. At +0.45 mm and +3° it deliberately rejects the capture. The actual widths and loads have not been validated.

Run `python3 -m unittest discover -s engineering -v`. The trigger tests count 722 active pin passes forward and backward in each year length for nine registration combinations, compare 4,000 partial-turn reversals against the Bench 02 position formula, and reject bad captures. They cover the pin carrier alone. Month clutch timing is a separate Bench 02 assumption.

## Smallest useful next experiment

Use a straight 12-pitch strip with a lower mark and a choice of two return locations. Feed it in both directions over the same sprocket. Start with a pointer in place of the loaded carrier and mark the two fork heights 6 mm apart. Stop midway through each groove, reverse, and repeat. Check partial captures near the error limits before adding the actual sliding carrier. The existing printable Bench 02 tests spring seating separately.
