"""Compare model error after an apex perturbation."""

from caltax import Caltax

a = Caltax([1.0, 2.0, 3.0], 1)
c = a * a + Caltax([0.01, 0, 0, 0, 0, 0], 2)
q, r = c.divmod(a)
fit = c.deconvolve(a)
print("Peeling", q.to_vector(), r.to_vector())
print(
    "Least squares",
    fit.quotient.to_vector(),
    fit.residual_norm,
    fit.relative_residual,
    fit.condition,
)
