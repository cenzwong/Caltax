from caltax import Caltax
from caltax.optimisation import allocate, cover
from caltax.semiring import BOOLEAN, MAX_PLUS, MIN_PLUS

a = Caltax.from_rows([[1], [2, 3]])
print((a * a).to_vector(), a.multiplication_matrix(1) @ a.to_vector())
print(allocate(10, [7, 4, 2], [[2, 1, 0], [1, 0, 0]], [12, 4]))
print(cover(a, 0, [1], [2, 2, 3]).x)
for ring in (MAX_PLUS, MIN_PLUS):
    scores, path = a.convolve(Caltax([2, 5, 1], 1), ring, trace=True)
    print(scores.to_vector(), path)
print(Caltax([1, 0, 1], 1).convolve(Caltax([0, 1, 0], 1), BOOLEAN).to_vector())
