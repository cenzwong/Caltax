"""Reconstruct a dividend with one extra unit at z squared."""

from caltax import Caltax

a = Caltax([1, 2, 3], 1)
c = Caltax([1, 4, 6, 4, 12, 10], 2)
q, r, steps = c.divmod(a, trace=True)
for step in steps:
    print(step.quotient_coordinate, step.recovered_coefficient)
print("Reduced remainder", r.to_polynomial())
assert a * q + r == c
assert (c - r).sqrt() == a
print("Factors", [(f.to_polynomial(), k) for f, k in (c - r).factor()[1]])
