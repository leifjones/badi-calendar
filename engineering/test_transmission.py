"""Discrete transmission model and tests. Run: python3 -m unittest discover -s engineering -v

Only completed clicks. An ideal selector supplies the stroke and clutch mode.
No contact, torque, tolerances, part geometry or mid-click behavior is simulated.
"""
import unittest
from dataclasses import dataclass
from fractions import Fraction

TURN = 760
HALF_DAY = TURN // 38
SECTOR = TURN // 20
# A 38-position index drives a 20:100 and 24:96 compound reduction.
REDUCED_STEP = HALF_DAY * Fraction(20, 100) * Fraction(24, 96)
# Day 19 is 18/19 of a turn. Its center in Mulk is 17 sectors
# plus 18.5/19 of the next sector. This fixes the clutch key orientation.
KEY = (18 * TURN // 19 - (17 * SECTOR + 37)) % TURN
MULK_END = 18 * 19 - 1  # zero-based date of 19 Mulk


@dataclass(frozen=True)
class Position:
    weekday: int = 0  # unwrapped clicks from an arbitrary starting weekday
    day: int = 0      # unwrapped rotation in 1/760 turns
    month: int = 1    # first day centered one unit into its sector
    reduced: int = 1
    ha: int = 0       # zero outside Ayyam-i-Ha
    years: int = 0


def click(p, edge, length, direction):
    """An edge joins date edge to edge+1. Reverse uses that same edge."""
    if direction not in (-1, 1) or length not in (4, 5) or not 0 <= edge < 361 + length:
        raise ValueError("Invalid direction, intercalary length or edge")
    end = MULK_END + length
    direct = edge in (MULK_END, end)
    parked = MULK_END < edge < end
    teeth = 1 if direct else 0 if parked else 2
    day = direction * teeth * HALF_DAY
    reduced = direction * teeth * REDUCED_STEP
    ha_change = 1 if MULK_END <= edge < end else -length if edge == end else 0
    return Position(p.weekday + direction, p.day + day,
                    p.month + (day if direct else reduced), p.reduced + reduced,
                    p.ha + direction * ha_change,
                    p.years + direction * (edge == 360 + length))


def expected(year, first, date, length):
    """Independent calendar geometry, without using stroke or gear logic."""
    if date < 342:
        sector, day = divmod(date, 19)
        ha = 0
    elif date < 342 + length:
        sector, day, ha = 18, Fraction(-1, 2), date - 341
    else:
        sector, day, ha = 19, date - 342 - length, 0
    phase = Fraction(1, 2) if ha else (day + Fraction(1, 2)) / 19
    return (first + date, day * Fraction(TURN, 19) % TURN,
            (year * 20 + sector + phase) * TURN / 20, ha, year)


def display(p):
    return p.weekday, p.day % TURN, p.month, p.ha, p.years


class Transmission(unittest.TestCase):
    def test_both_lengths_and_every_adjacent_year_pair(self):
        for lengths in [(4, 4), (4, 5), (5, 4), (5, 5)]:
            p = Position()
            for y, n in enumerate(lengths):
                first = p.weekday
                for date in range(361 + n):
                    context = (lengths, y, date)
                    self.assertEqual(display(p), expected(y, first, date, n), context)
                    q = click(p, date, n, 1)
                    self.assertEqual(click(q, date, n, -1), p, context)
                    if date in (MULK_END, MULK_END + n):
                        # Direct coupling is keyed to the initial 19 Mulk offset.
                        for state in (p, q):
                            self.assertEqual((state.day - state.month) % TURN, KEY, context)
                    elif not MULK_END < date < MULK_END + n:
                        for state in (p, q):
                            self.assertEqual((state.month - state.reduced) % SECTOR, 0, context)
                    p = q
                self.assertEqual(display(p), expected(y + 1, first + 361 + n, 0, n))
                self.assertEqual(p.month - p.reduced, (y + 1) * SECTOR)
            for y in (1, 0):
                n = lengths[y]
                first = p.weekday - 361 - n
                for date in reversed(range(361 + n)):
                    q = click(p, date, n, -1)
                    self.assertEqual(display(q), expected(y, first, date, n))
                    self.assertEqual(click(q, date, n, 1), p)
                    p = q
            self.assertEqual(p, Position())

    def test_361_years(self):
        # Synthetic stress sequence, not a prediction of future dates.
        lengths = [4 if y % 2 == 0 else 5 for y in range(361)]
        p = Position()
        for n in lengths:
            for edge in range(361 + n):
                p = click(p, edge, n, 1)
        self.assertEqual(p, Position(361**2 + sum(lengths), 361 * 19 * TURN,
                                     361 * TURN + 1, 361 * 722 + 1, 0, 361))
        for n in reversed(lengths):
            for edge in reversed(range(361 + n)):
                p = click(p, edge, n, -1)
        self.assertEqual(p, Position())


if __name__ == "__main__":
    unittest.main()
