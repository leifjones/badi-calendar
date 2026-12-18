# A sliding day of Há

Use the local engagement window from 19 Mulk to 1 ‘Alá’. Start with the carriage at the left end for an odd Badí‘ year. Move right for five or six strokes. Park there for the rest of the year. In an even year retrace the rail. The blank endpoints are common, so changing the setting at Naw-Rúz does not move the carriage. Reversing across Naw-Rúz must restore both the original length setting and parity.

| Row selected | Marks from left to right (blank ends) | Travel per turn |
|---|---|---|
| Odd short | 1 2 3 4 | +6 mm |
| Odd long | 1 2 3 4 5 | +5 mm |
| Even short | 4 3 2 1 | −6 mm |
| Even long | 5 4 3 2 1 | −5 mm |

A day shaft could drive a six-slot Geneva once each active turn, then a rack through a reversible gear train. One 60° step on a 12-tooth module 0.8 pinion would give 5.027 mm. A 6:5 speed increase gives 6.032 mm. The real scale would then span 30.159 mm. The tests use a nominal 30 mm scale. Check tooth undercut, backlash, gear phasing when shifting and endpoint registration before choosing a pinion. A larger pinion with another reduction is an option. Neither the reversing train nor the year-controlled shift has been built.

A feeler one pitch in from the starting end should select lowering after the first stroke. The opposite endpoint should select raising after the final stroke. The logic must distinguish starting and finishing ends using year parity. A sliding mask can expose one row beneath a fixed pointer. To keep the face quiet, use a fixed window in the existing twelve o’clock frame. Hide the ordinary day number during Há. Keep the year visible in its own three-digit window with a reversible carry at Naw-Rúz. Take parity from the units drum, not the year-within-Váḥid wheel, whose 19 positions reset from odd to odd.

Run python3 -m unittest discover -s engineering. The slider tests cover only the enabled interval, ideal travel, row selection and year arithmetic. They assume correct external year settings and no slip. Compare a paper four-row strip at actual size with a two-wheel display before choosing hardware.
