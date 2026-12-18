# Single wheel trial

One six-slot wheel replaces the pair. The long peg advances it during the first half of each enabled day. The short peg, opposite the long one, can add a second step. Both are on the auxiliary driver, separate from the main calendar pins.

The year setting chooses two linked functions. In a long year, keep the short peg clear and use zero to trigger exit. In a short year, use position five to trigger exit and allow the short peg to reach whenever the main pins are raised and the counter is enabled. On entry the short peg withdraws before its turn comes. On exit it rises in time to take the wheel from five to zero. In reverse the same short peg goes first, from zero to five, then the long peg goes from five to four.

The short-year final turn rests at five from 150° through 210° of input. It could remain there indefinitely if the user pauses. A proposed readout has two concentric rows on the same star, both blank at zero. The short-year row leaves five blank too. A sliding aperture driven by the year setting selects one row. This hides the misleading number but cannot hide the intermediate detent. Check whether it feels like an extra day before preferring this design.

In single.scad set days to 4 or 5 and position to 4.75 to compare the same moment. The preview prescribes motion. The wheel underside is at 10 mm. The driver top is at 0, 4.5 or 9 mm, leaving at least 1 mm between faces. Pin projections are 8.8 and 4.3 mm. The long pin reaches 17.8 mm when both are engaged, so leave headroom. The nominal 9 mm lift over 16° of input is a concern. At 36 mm cam radius a cubic rise has a peak slope of 1.34, about 53°. The two-wheel trial needs only 4.5 mm from neutral. Compare a larger cam or separate short-pin actuator before building. No force, compliance, locks, gate linkage or aperture is modeled.

Run python3 -m unittest discover -s engineering from the root. The single-wheel tests cover completed dates, partial reversals, changing the setting at rest, and the intermediate five in both directions. The bit is supplied externally. The paired design remains the comparison case.
