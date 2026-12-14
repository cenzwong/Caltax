from .indexing import points


def permute(a, order):
    return type(a)([a[tuple(t[i] for i in order)] for t in points(a.degree)], a.degree)
