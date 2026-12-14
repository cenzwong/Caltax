import numpy as np

from . import conversion, operators, polynomial
from .convolution import convolve as convolution
from .indexing import coords, index, natural, points, size
from .semiring import STANDARD
from .symmetry import permute


class Caltax:
    def __init__(self, vector, degree):
        self._degree = natural(degree)
        self._v = conversion.packed(vector, degree)

    @property
    def degree(self) -> int:
        return self._degree

    @property
    def size(self) -> int:
        return self._v.size

    @property
    def shape(self):
        return tuple(range(1, self.degree + 2))

    @property
    def dtype(self):
        return self._v.dtype

    @classmethod
    def from_rows(cls, rows):
        if any(len(row) != i + 1 for i, row in enumerate(rows)):
            raise ValueError("wrong row lengths")
        return cls([x for row in rows for x in row], len(rows) - 1)

    @classmethod
    def from_vector(cls, vector, degree):
        return cls(vector, degree)

    @classmethod
    def from_matrix(cls, matrix):
        return cls(*conversion.unpack(matrix))

    @classmethod
    def from_polynomial(cls, expression):
        return cls(*polynomial.coefficients(expression))

    @classmethod
    def zeros(cls, degree):
        return cls(np.zeros(size(degree), dtype=int), degree)

    @classmethod
    def ones(cls, degree):
        return cls(np.ones(size(degree), dtype=int), degree)

    def __getitem__(self, t):
        return self._v.item(index(self.degree, t))

    def to_vector(self):
        return self._v.copy()

    def to_matrix(self):
        a = np.zeros((self.degree + 1,) * 2, dtype=self.dtype)
        a[np.tril_indices(len(a))] = self._v
        return a

    def evaluate(self, x, y, z):
        return sum(
            self[i, j, k] * x**i * y**j * z**k for i, j, k in points(self.degree)
        )

    def to_polynomial(self):
        return self.evaluate(*polynomial.xyz)

    def rotate(self):
        return permute(self, (1, 2, 0))

    def reflect(self):
        return permute(self, (0, 2, 1))

    def convolve(self, other, ring=STANDARD, trace=False):
        return convolution(self, other, ring, trace)

    def multiplication_matrix(self, input_degree):
        return operators.multiplication(self, input_degree)

    def differentiate(self, axis):
        return Caltax(
            operators.derivative(self.degree, axis) @ self._v, max(0, self.degree - 1)
        )

    def argmax(self):
        return coords(self.degree, self._v.argmax())

    def argmin(self):
        return coords(self.degree, self._v.argmin())

    def __eq__(self, other):
        return isinstance(other, Caltax) and np.array_equal(self._v, other._v)

    def _combine(self, b, op):
        if not isinstance(b, Caltax) or self.degree != b.degree:
            raise ValueError("degrees must match")
        return Caltax(op(self._v, b._v), self.degree)

    def __add__(self, b):
        return self._combine(b, np.add)

    def __sub__(self, b):
        return self._combine(b, np.subtract)

    def __mul__(self, b):
        if isinstance(b, Caltax):
            return self.convolve(b)
        if not np.isscalar(b):
            return NotImplemented
        return Caltax(self._v * b, self.degree)

    __rmul__ = __mul__

    def to_svg(self, path=None, **options):
        """Return SVG text and optionally write it to a file. Requires Node."""
        from pathlib import Path

        from .visual import render

        svg = render(self, **options)
        if path is not None:
            Path(path).write_text(svg, encoding="utf-8")
        return svg

    def _repr_svg_(self):
        from shutil import which

        return self.to_svg() if which("node") else None

    def divmod(self, divisor, *, trace=False):
        """Reduced lexicographic division. Optional third result contains snapshots."""
        from .division import peel

        return peel(self, divisor, trace)

    def divide(self, divisor, *, atol=0.0, rtol=0.0):
        """Raise ValueError for a remainder outside tolerance."""
        from .division import agrees

        q, r = self.divmod(divisor)
        if not agrees(self, r, atol, rtol):
            raise ValueError("nonzero remainder")
        return q

    def is_divisible_by(self, divisor, *, atol=0.0, rtol=0.0):
        from .division import agrees

        return agrees(self, self.divmod(divisor)[1], atol, rtol)

    def sqrt(self):
        from .inverse import square_root

        return square_root(self)

    def factor(self):
        from .inverse import factor

        return factor(self)

    def deconvolve(self, divisor, *, method="least_squares"):
        from .inverse import deconvolve

        return deconvolve(self, divisor, method)
