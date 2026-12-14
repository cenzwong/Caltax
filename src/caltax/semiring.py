from collections.abc import Callable
from dataclasses import dataclass
from math import inf
from operator import add, mul
from typing import Any


@dataclass(frozen=True)
class Semiring:
    combine: Callable
    product: Callable
    zero: Any
    one: Any


STANDARD = Semiring(add, mul, 0, 1)
MAX_PLUS = Semiring(max, add, -inf, 0)
MIN_PLUS = Semiring(min, add, inf, 0)
BOOLEAN = Semiring(lambda a, b: bool(a or b), lambda a, b: bool(a and b), False, True)
