"""Python bindings to the site's JavaScript Solandra library, via Pyodide."""

from js import Object
from pyodide.ffi import to_js
import _solandra as api


def _js(value):
    # JS constructors expect plain objects and arrays, not Python proxies.
    return to_js(value, dict_converter=Object.fromEntries)


def Circle(at, r):
    return api.Circle.new(_js(dict(at=at, r=r)))


def Line(start, end):
    return api.Line.new(_js(start), _js(end))


def Rect(at, w, h, align="topLeft"):
    return api.Rect.new(_js(dict(at=at, w=w, h=h, align=align)))


def RoundedRect(at, w, h, r, align="topLeft"):
    return api.RoundedRect.new(_js(dict(at=at, w=w, h=h, r=r, align=align)))


def Square(at, size, align="topLeft"):
    return api.Square.new(_js(dict(at=at, s=size, align=align)))


def Ellipse(at, w, h):
    return api.Ellipse.new(_js(dict(at=at, w=w, h=h)))


def RegularPolygon(at, r, n, angle=0):
    return api.RegularPolygon.new(_js(dict(at=at, r=r, n=n, a=angle)))


def Star(at, r, n, angle=0, inner=None):
    config = dict(at=at, r=r, n=n, a=angle)
    if inner is not None:
        config["r2"] = inner
    return api.Star.new(_js(config))


def Arc(at, r, start, end):
    return api.Arc.new(_js(dict(at=at, r=r, a=start, a2=end)))


def HollowArc(at, r, inner, start, end):
    return api.HollowArc.new(_js(dict(at=at, r=r, r2=inner, a=start, a2=end)))


def Hatching(at, r, angle, spacing):
    return api.Hatching.new(_js(dict(at=at, r=r, a=angle, delta=spacing)))


def Spiral(at, step, n, rate=0.005, angle=0):
    return api.Spiral.new(_js(dict(at=at, l=step, n=n, rate=rate, a=angle)))


def SimplePath(points, closed=False, smooth=0):
    path = api.SimplePath.withPoints(_js(list(points)))
    if closed:
        path.close()
    if smooth:
        path.chaikin(_js(dict(n=smooth, looped=closed)))
    return path


def polar(center, radius, angle):
    return tuple(api.polarToCartesian(_js(center), radius, angle))


def perlin2(x, y):
    return api.perlin2(x, y)


def fbm2(x, y, octaves=4):
    return api.fbm2(x, y, _js(dict(octaves=octaves)))


def curl2(x, y):
    return tuple(api.curl2(x, y))


def worley2(x, y, feature="f1"):
    return api.worley2(x, y, _js(dict(feature=feature)))


class Canvas:
    def __init__(self, canvas):
        self.raw = canvas
        self.t = canvas.t
        self.center = tuple(canvas.meta.center)
        self.height = canvas.meta.bottom
        self.meta = canvas.meta
        self._width = 0.01

    @property
    def line_width(self):
        return self._width

    @line_width.setter
    def line_width(self, value):
        self.raw.lineWidth = value
        self._width = value

    def background(self, h, s, l, a=1):
        self.raw.background(h, s, l, a)

    def set_fill_color(self, h, s, l, a=1):
        self.raw.setFillColor(h, s, l, a)

    def set_stroke_color(self, h, s, l, a=1):
        self.raw.setStrokeColor(h, s, l, a)

    def fill(self, shape):
        self.raw.fill(shape)

    def draw(self, shape):
        self.raw.draw(shape)

    def fill_text(self, text, at, size, **style):
        self.raw.fillText(_js(dict(at=at, size=size, **style)), str(text))

    def dash(self, pattern, offset=0):
        self.raw.dash = _js(dict(pattern=pattern, offset=offset))

    def random(self):
        return self.raw.random()

    def random_point(self):
        return tuple(self.raw.randomPoint())

    def random_angle(self):
        return self.raw.randomAngle()

    def uniform(self, low, high):
        return low + (high - low) * self.random()

    def randint(self, low, high):
        return self.raw.uniformRandomInt(_js({"from": low, "to": high}))

    def choice(self, items):
        return items[self.randint(0, len(items) - 1)]

    def gaussian(self, mean=0, sd=1):
        return self.raw.gaussian(_js(dict(mean=mean, sd=sd)))

    def poisson(self, mean):
        return self.raw.poisson(mean)

    def tiles(self, n, margin=0, square=False):
        """Return (top left, size, center, index) for each Solandra tile."""
        cells = []
        config = dict(n=n, margin=margin, type="square" if square else "proportionate")
        def add(at, size, center, i):
            cells.append((tuple(at), tuple(size), tuple(center), i))
        self.raw.forTiling(_js(config), add)
        return cells

    def around_circle(self, n, r=0.25, at=None):
        points = []
        config = dict(n=n, r=r, at=at or self.center)
        self.raw.aroundCircle(_js(config), lambda pt, i: points.append(tuple(pt)))
        return points

    def along_path(self, path, n, inclusive=True):
        points = []
        self.raw.alongPath(_js(dict(path=path, n=n, inclusive=inclusive)),
                           lambda pt, angle, i: points.append((tuple(pt), angle)))
        return points

    def poisson_points(self, distance):
        points = []
        self.raw.forPoissonDiskPoints(_js(dict(minDist=distance)),
                                      lambda pt, *_: points.append(tuple(pt)))
        return points

    def _scoped(self, method, argument, draw):
        width = self._width
        try:
            method(argument, draw)
        finally:
            self._width = width

    def with_rotation(self, angle, draw):
        self._scoped(self.raw.withRotation, angle, draw)

    def with_translation(self, offset, draw):
        self._scoped(self.raw.withTranslation, _js(offset), draw)

    def with_clipping(self, shape, draw):
        self._scoped(self.raw.withClipping, shape, draw)

    def with_symmetry(self, n, draw, mode="rotational"):
        self._scoped(self.raw.withSymmetry, _js(dict(n=n, type=mode)), draw)


__all__ = [
    "Circle", "Line", "Rect", "RoundedRect", "Square", "Ellipse", "RegularPolygon",
    "Star", "Arc", "HollowArc", "Hatching", "Spiral", "SimplePath",
    "polar", "perlin2", "fbm2", "curl2", "worley2",
]


def prepare(source):
    program = compile(source, "sketch.py", "exec")
    bindings = {name: globals()[name] for name in __all__}

    def _draw(canvas):
        p = Canvas(canvas)
        exec(program, dict(bindings, __name__="__main__", p=p, s=p))

    return _draw
