from manim import *
from limits_scene_utils import *


class LimiteTrou(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = title("Un trou peut avoir une limite")
        ax, labels = lesson_axes((-1, 5, 1), (-1, 8, 1), [-1, 0, 1, 2, 3, 4, 5], [3, 4, 5, 6, 7])
        def fn(x):
            return x + 3

        branches = pair_of_branches(ax, 2, fn, fn)
        hole = open_dot(ax.c2p(2, 5), WHITE, radius=0.105)
        guides = VGroup(
            DashedLine(ax.c2p(2, 0), ax.c2p(2, 5), color=GREY_B),
            DashedLine(ax.c2p(0, 5), ax.c2p(2, 5), color=GREEN_TERM),
        )
        explanation = notes(
            ("f(x) = (x² + x − 6) / (x − 2)", WHITE),
            ("Pour x ≠ 2 : f(x) = x + 3", WHITE),
            ("En 2 : le quotient est indéfini", VALUE_TERM),
        )
        left_x = ValueTracker(0.6)
        right_x = ValueTracker(3.4)
        markers = VGroup(
            approach_marker(ax, left_x, fn, LEFT_TERM),
            approach_marker(ax, right_x, fn, RIGHT_TERM),
        )
        readings = notes(
            ("À gauche de 2", LEFT_TERM),
            ("x = 1,9 → 1,99", LEFT_TERM),
            ("f(x) = 4,9 → 4,99", LEFT_TERM),
            ("À droite de 2", RIGHT_TERM),
            ("x = 2,1 → 2,01", RIGHT_TERM),
            ("f(x) = 5,1 → 5,01", RIGHT_TERM),
        )

        self.play(Write(heading), Create(ax), FadeIn(labels))
        self.play(Create(branches), FadeIn(hole), FadeIn(explanation))
        self.play(Create(guides))
        self.wait(1.2)
        self.play(FadeOut(explanation), FadeIn(markers), FadeIn(VGroup(*readings[:3])))
        self.play(left_x.animate.set_value(1.9), run_time=1.8)
        self.play(FadeIn(VGroup(*readings[3:])), right_x.animate.set_value(2.1), run_time=1.8)
        self.play(left_x.animate.set_value(1.99), right_x.animate.set_value(2.01), run_time=0.75)
        self.play(FadeOut(markers))
        self.play(Write(conclusion("Les deux côtés tendent vers 5. Le point (2 ; 5) reste exclu.")))
        self.wait(2.5)
