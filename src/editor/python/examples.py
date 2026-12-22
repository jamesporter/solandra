# %% Highlights / Prismatic Bloom
# Twist a stack of seven-petalled flowers
from math import cos, sin, tau

p.background(234, 52, 9)
p.line_width = 0.0016
cx, cy = p.center
phase = p.random() + p.t * 0.25

for i in range(120):
    t = i / 119
    points = []

    for j in range(300):
        a = tau * j / 300
        wave = sin(7 * a + 6 * t + phase)
        r = 0.13 + 0.24 * t + 0.09 * wave
        x = cx + r * cos(a)
        y = cy + r * sin(a)
        points.append((x, y))

    hue = 395 - 215 * t
    p.set_stroke_color(hue, 96, 68, 0.85)
    p.draw(SimplePath(points, closed=True))

# %% Highlights / Tiling
p.background(50, 40, 96)
p.line_width = 0.007

for (x, y), (w, h), _, i in p.tiles(20, 0.08):
    p.set_stroke_color(120 + x * 120, 80, 38)
    if p.random() < 1 / 3:
        p.draw(Line((x, y), (x + w, y + h)))
    else:
        p.draw(Line((x + w, y), (x, y + h)))

# %% Highlights / Chaikin
from math import tau

p.background(217, 47, 12)
p.line_width = 0.002

for i in range(32):
    points = [
        polar(p.center, p.uniform(0.13, 0.45), tau * j / 20)
        for j in range(20)
    ]
    p.set_stroke_color(170 + i * 2, 95, 70, 0.7)
    p.draw(SimplePath(points, closed=True, smooth=4))

# %% Highlights / Mondrianish
p.background(45, 40, 95)
p.line_width = 0.012
p.set_stroke_color(215, 20, 9)

def divide(x, y, w, h, depth):
    if depth == 0 or min(w, h) < 0.09:
        tile = Rect((x, y), w, h)
        color = p.choice([(2, 86, 49), (48, 98, 56),
                          (220, 86, 40), (45, 40, 95)])
        p.set_fill_color(*color)
        p.fill(tile)
        p.draw(tile)
        return
    t = p.uniform(0.24, 0.76)
    if w > h:
        divide(x, y, t * w, h, depth - 1)
        divide(x + t * w, y, (1 - t) * w, h, depth - 1)
    else:
        divide(x, y, w, t * h, depth - 1)
        divide(x, y + t * h, w, (1 - t) * h, depth - 1)

divide(0.06, 0.06, 0.88, p.height - 0.12, 5)

# %% Highlights / Bubbles
p.background(210, 56, 15)
p.line_width = 0.002

for i in range(125):
    center = p.random_point()
    bubble = Circle(center, p.uniform(0.01, 0.13))
    hue = 155 + center[0] * 90
    p.set_fill_color(hue, 90, 65, 0.16)
    p.set_stroke_color(hue, 95, 85, 0.7)
    p.fill(bubble)
    p.draw(bubble)

# %% Highlights / More Arcs
p.background(45, 38, 96)

for i in range(100):
    a = p.random_angle()
    r = p.uniform(0.26, 0.45)
    p.set_fill_color(100 + a * 28, 83, 36, 0.22)
    p.fill(HollowArc(p.center, r, 0.18, a, a + p.random()))

# %% Highlights / Color Wheel
from math import radians

p.background(233, 24, 12)
for hue in range(0, 360, 3):
    a = radians(hue)
    for i in range(6):
        r = 0.14 + 0.05 * i
        p.set_fill_color(hue, 90, 88 - 11 * i)
        p.fill(HollowArc(p.center, r + 0.048, r, a, a + 0.05))

# %% Highlights / Sunburst
from math import tau

p.background(8, 84, 56)
for i in range(32):
    a = tau * i / 32
    p.set_fill_color(36 + i / 3, 98, 67)
    p.fill(Arc(p.center, 1.5, a, a + tau / 64))

p.set_fill_color(48, 100, 78)
p.fill(Circle(p.center, 0.19))

# %% Shapes / Flower
from math import tau

p.background(348, 55, 95)
for i in range(12):
    at = polar(p.center, 0.2, tau * i / 12)
    p.set_fill_color(345 + i * 3, 90, 60, 0.48)
    p.fill(Circle(at, 0.17))

p.set_fill_color(46, 100, 56)
p.fill(Circle(p.center, 0.14))

# %% Shapes / Around a Circle
p.background(205, 36, 13)
points = p.around_circle(48, r=0.42)
p.line_width = 0.0025

for i, point in enumerate(points):
    p.set_stroke_color(145 + i * 3, 85, 70)
    p.draw(Line(point, points[3 * i % len(points)]))
    p.set_fill_color(44, 90, 75)
    p.fill(Circle(point, 0.006))

# %% Shapes / Ellipses
p.background(31, 43, 93)
p.line_width = 0.003

for i in range(1, 50):
    p.set_stroke_color(200 + i * 2, 75, 45)
    p.draw(Ellipse(p.center, i / 56, (50 - i) / 56))

# %% Shapes / Rounded Rectangles
p.background(200, 26, 18)

for _, (w, h), at, i in p.tiles(7, margin=0.06):
    for j in range(4):
        k = 0.9 - 0.2 * j
        p.set_fill_color((i % 7) * 40 + j * 12, 78, 76 - j * 11)
        p.fill(RoundedRect(at, w*k, h*k, min(w, h)*k/4, "center"))

# %% Shapes / Polygons
from math import pi

p.background(230, 30, 13)
for _, (w, h), at, i in p.tiles(5, margin=0.05):
    sides = i % 5 + 3
    p.set_fill_color(168 + i * 6, 75, 64)
    p.fill(RegularPolygon(at, 0.43 * min(w, h), sides, i * pi / 12))

# %% Shapes / Stars
p.background(240, 45, 13)
for _, (w, h), at, i in p.tiles(6, margin=0.05):
    radius = min(w, h) * 0.44
    points = p.randint(4, 10)
    p.set_fill_color(22 + i, 100, p.uniform(55, 85))
    p.fill(Star(at, radius, points, p.random_angle()))

# %% Shapes / Hatching
p.background(50, 38, 94)
p.line_width = 0.002

for _, (w, h), at, i in p.tiles(6, margin=0.04):
    p.set_stroke_color(185 + i * 3, 72, 36)
    p.draw(Hatching(at, min(w, h) * 0.44, p.random_angle(), 0.007))

# %% Shapes / Stack Polygons
p.background(224, 35, 12)
for i in range(38):
    radius = 0.45 - i * 0.011
    p.set_fill_color(174 + i * 4, 78, 40 + i)
    p.fill(RegularPolygon(p.center, radius, 6, i * 0.09))

# %% Paths / Spirals
p.background(234, 40, 12)
p.line_width = 0.002

for _, _, at, i in p.tiles(4, margin=0.05):
    p.set_stroke_color(12 + i * 7, 92, 70)
    p.draw(Spiral(at, 0.004, 420, rate=0.0026, angle=i))

# %% Paths / Beads on a Path
from math import sin, tau

p.background(42, 70, 94)
points = [(i / 200, 0.5 + sin(i / 200 * 3 * tau) * 0.3)
          for i in range(201)]
wire = SimplePath(points)

for i, (at, angle) in enumerate(p.along_path(wire, 90)):
    p.set_fill_color(190 + i * 2, 75, 46)
    p.fill(Circle(at, 0.012 + i / 8000))

# %% Paths / Along a Star
p.background(220, 38, 12)
outline = Star(p.center, 0.4, 7)

for i, (at, angle) in enumerate(p.along_path(outline, 140, False)):
    p.set_fill_color(320 + i, 90, 70)
    p.fill(RegularPolygon(at, 0.017, 3, angle))

# %% Paths / Ribbons
from math import sin, cos, tau

p.background(230, 40, 11)
p.line_width = 0.002
for i in range(70):
    t = i / 69
    points = []
    for j in range(151):
        x = j / 150
        y = 0.5 + 0.21 * sin(x * tau + t * 3)
        y += 0.16 * cos(x * 4 - t * 6)
        points.append((x, y * p.height))
    p.set_stroke_color(180 + t * 205, 95, 68)
    p.draw(SimplePath(points))

# %% Patterns / Dashes
from math import tau

p.background(235, 26, 12)
p.line_width = 0.006

for i in range(30):
    r = 0.05 + i * 0.013
    p.dash([tau * r / 20, tau * r / 40], i * 0.015)
    p.set_stroke_color(160 + 4 * i, 80, 72)
    p.draw(Circle(p.center, r))

# %% Patterns / Clipping
p.background(38, 45, 90)

def stripes():
    for i in range(60):
        p.set_fill_color(170 + 3 * i, 80, 40)
        p.fill(Rect((i / 60, 0), 0.012, p.height))

p.with_clipping(Star(p.center, 0.45, 9), stripes)

# %% Patterns / Rosette
p.background(235, 32, 11)
p.line_width = 0.003
cx, cy = p.center

def petal(i, reflected):
    p.set_stroke_color(300 + 5 * i, 86, 70, 0.85)
    p.draw(Ellipse((cx + 0.14, cy), 0.57, 0.14))

p.with_symmetry(24, petal)

# %% Patterns / Kaleidoscope
p.background(225, 50, 13)
cx, cy = p.center

def wing(i, reflected):
    for j in range(10):
        at = (cx + 0.08 + 0.035 * j, cy + j * j / 1200)
        p.set_fill_color(180 + 14 * j, 85, 64, 0.65)
        p.fill(RegularPolygon(at, 0.035, 4, j * 0.15))

p.with_symmetry(10, wing, "kaleidoscope")

# %% Patterns / Transforms
p.background(220, 30, 13)
p.line_width = 0.003

def stack():
    for i in range(60):
        p.set_stroke_color(15 + i, 90, 65)
        size = 0.65 - i * 0.01
        def square():
            p.draw(Square((0, 0), size, "center"))
        p.with_rotation(i * 0.05, square)

p.with_translation(p.center, stack)

# %% Patterns / Dartboard
from math import tau

p.background(45, 30, 90)
for i in range(20):
    angle = tau * i / 20
    for j, r in enumerate([0.44, 0.4, 0.26, 0.22]):
        color = [(10, 76, 47), (166, 68, 29)][i % 2]
        if j % 2:
            color = [(220, 20, 14), (44, 40, 85)][i % 2]
        p.set_fill_color(*color)
        p.fill(Arc(p.center, r, angle, angle + tau / 20))

p.set_fill_color(3, 78, 50)
p.fill(Circle(p.center, 0.04))

# %% Randomness and Noise / Gaussian
p.background(224, 35, 10)
for i in range(1200):
    x = p.gaussian(0.5, 0.15)
    y = p.gaussian(p.height / 2, 0.15)
    p.set_fill_color(180 + 100 * x, 94, 72, 0.38)
    p.fill(Circle((x, y), p.uniform(0.002, 0.018)))

# %% Randomness and Noise / Poisson
p.background(45, 70, 94)
for _, (w, h), at, i in p.tiles(18, 0.06):
    count = p.poisson(4)
    p.set_fill_color(180 + 12 * count, 75, 48)
    p.fill(Circle(at, min(w, h) * count / 19))

# %% Randomness and Noise / Poisson Points
p.background(222, 44, 13)
for x, y in p.poisson_points(0.045):
    p.set_fill_color(190 + 100 * y, 88, 72)
    p.fill(Circle((x, y), 0.008 + 0.014 * x))

# %% Randomness and Noise / Noise Field
from math import cos, sin, tau

p.background(48, 50, 94)
p.line_width = 0.002
for i in range(90):
    x, y = p.random_point()
    points = [(x, y)]
    for j in range(80):
        a = tau * perlin2(4 * x, 4 * y)
        x += 0.006 * cos(a)
        y += 0.006 * sin(a)
        points.append((x, y))
    p.set_stroke_color(165 + i, 68, 34, 0.65)
    p.draw(SimplePath(points))

# %% Randomness and Noise / Fractal Clouds
p.background(218, 55, 42)
for (x, y), (w, h), _, i in p.tiles(42):
    cloud = fbm2(3 * x, 3 * y)
    light = min(100, max(15, 66 + cloud * 90))
    p.set_fill_color(214, 65, light)
    p.fill(Rect((x, y), w + 0.001, h + 0.001))

# %% Randomness and Noise / Curl Streamers
p.background(240, 35, 12)
p.line_width = 0.002

for i in range(90):
    x, y = p.random_point()
    points = [(x, y)]
    for j in range(75):
        dx, dy = curl2(x * 3, y * 3)
        x += dx * 0.003
        y += dy * 0.003
        points.append((x, y))
    p.set_stroke_color(320 + i, 95, 69, 0.7)
    p.draw(SimplePath(points))

# %% Randomness and Noise / Cellular
p.background(238, 33, 13)
for _, (w, h), (x, y), i in p.tiles(44, 0.04):
    d = worley2(x * 7, y * 7)
    p.set_fill_color(190 + d * 120, 88, 68)
    p.fill(Circle((x, y), w * min(0.49, d)))

# %% Randomness and Noise / Bokeh
p.background(234, 37, 10)
for i in range(130):
    x, y = p.random_point()
    hue = p.choice([18, 42, 185, 218])
    p.set_fill_color(hue, 95, 74, p.uniform(0.05, 0.28))
    p.fill(Circle((x, y), p.uniform(0.02, 0.12)))

# %% Animated / Lissajous
from math import cos, sin, tau

p.background(228, 34, 12)
p.line_width = 0.003
cx, cy = p.center

for i in range(15):
    phase = p.t * 0.5 + i * 0.05
    points = []
    for j in range(301):
        a = j * tau / 300
        points.append((cx + 0.39 * sin(3 * a + phase),
                       cy + 0.39 * cos(2 * a)))
    p.set_stroke_color(155 + i * 8, 85, 64)
    p.draw(SimplePath(points))

# %% Animated / Low Resolution
from math import cos, pi

p.background(215, 45, 12)
for _, (w, h), (x, y), i in p.tiles(22, 0.06):
    pulse = cos(3 * pi * x + p.t * 2 - 5 * y)
    p.set_fill_color(190 + pulse * 50, 86, 66)
    p.fill(Circle((x, y), w * (1 + pulse) / 4))

# %% Animated / Blob
from math import sin, tau

p.background(36, 72, 92)
for i in range(9):
    points = []
    for j in range(80):
        a = tau * j / 80
        r = 0.38 - i * 0.036 + 0.05 * sin(5 * a + p.t + i)
        points.append(polar(p.center, r, a))
    p.set_fill_color(336 + i * 9, 80, 45 + 4 * i)
    p.fill(SimplePath(points, closed=True, smooth=2))

# %% Animated / Orbits
from math import tau

p.background(236, 40, 10)
p.line_width = 0.002
for i in range(1, 12):
    r = i * 0.038
    p.set_stroke_color(218, 50, 38)
    p.draw(Circle(p.center, r))
    a = tau * i / 11 + p.t * 4 / i
    p.set_fill_color(185 + i * 18, 89, 68)
    p.fill(Circle(polar(p.center, r, a), 0.019))

# %% Text / Hello World
p.background(208, 78, 85)
p.set_fill_color(223, 62, 27)
p.fill_text("Hello, Python!", p.center, 0.105,
            font="sans-serif", weight="bold")

# %% Text / Circle Labels
p.background(42, 52, 94)
for i, at in enumerate(p.around_circle(12, 0.36)):
    p.set_fill_color(200 + i * 10, 82, 40)
    p.fill_text(i + 1, at, 0.06, weight="bold")

p.set_fill_color(14, 90, 56)
p.fill(Circle(p.center, 0.045))
