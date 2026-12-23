"""Why 1+3+5+...+(2n-1) is a square. Twin: white equation on black, terms fade in, box round the answer.
Form: the film is a floor being tiled. Each odd number arrives as an L of tiles that locks round the last square."""
from manim import *

config.background_color = "#C9472B"
CREAM, INK, SUN = "#F6E7C8", "#2A1410", "#F2B632"
S = 0.92


class Floor(Scene):
    def construct(self):
        corner = LEFT * 5.9 + DOWN * 3.15

        def tile(x, y, c):
            return Square(S * 0.94, stroke_width=0, fill_color=c, fill_opacity=1).move_to(corner + RIGHT * (x + 0.5) * S + UP * (y + 0.5) * S)

        first = tile(0, 0, CREAM).scale(5).shift(RIGHT * 3 + UP * 2).rotate(0.5)
        total = Text("1", font="Georgia", weight=BOLD, color=CREAM).scale_to_fit_height(2.1).move_to(RIGHT * 3.6 + UP * 1.2)
        self.add(first, total)
        self.play(Transform(first, tile(0, 0, CREAM)), run_time=0.7, rate_func=rate_functions.ease_in_cubic)
        waits = [0.7, 0.45, 0.2, 0.05, 0.05]
        times = [1.1, 0.8, 0.55, 0.4, 0.35]
        for n in range(2, 7):
            colour = [CREAM, SUN, INK][(n - 1) % 3]
            ell = [tile(n - 1, y, colour) for y in range(n)] + [tile(x, n - 1, colour) for x in range(n - 2, -1, -1)]
            for i, t in enumerate(ell):
                t.save_state()
                t.shift(RIGHT * 7 + UP * (1.5 - i * 0.35)).rotate(1.2)
            new = Text(str(n * n), font="Georgia", weight=BOLD, color=CREAM).scale_to_fit_height(2.1).move_to(total)
            self.play(LaggedStart(*[Restore(t) for t in ell], lag_ratio=0.09, rate_func=rush_into), run_time=times[n - 2])
            self.remove(total)
            total = new
            self.add(total)
            self.wait(waits[n - 2])
        self.wait(0.8)
        line = Text("6 odd numbers,\na 6 by 6 square.", font="Georgia", color=CREAM, line_spacing=0.8).scale_to_fit_width(5).next_to(total, DOWN, buff=0.7)
        self.play(FadeIn(line, shift=UP * 0.2), run_time=0.5)
        self.wait(2)
