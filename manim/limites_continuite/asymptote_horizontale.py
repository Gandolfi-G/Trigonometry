from manim import *
from limits_scene_utils import *


class AsymptoteHorizontale(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = title("Asymptotes à l’infini")
        ax, labels = lesson_axes((-20, 20, 5), (-2, 2, 1), [-20, -10, 0, 10, 20], [-2, -1, 1, 2])
        fn = lambda x: (x - 1) / (x * x + 2)
        graph = ax.plot(fn, x_range=[-20, 20], color=RIGHT_TERM, stroke_width=5)
        line = DashedLine(ax.c2p(-20, 0), ax.c2p(20, 0), color=VALUE_TERM, stroke_width=3)
        info = notes(
            ("f(x) = (x − 1) / (x² + 2)", WHITE),
            ("À gauche et à droite : f(x) → 0", GREEN_TERM),
            ("Asymptote horizontale : y = 0", VALUE_TERM),
            ("La courbe traverse y = 0 en x = 1.", WHITE),
        )
        left_x, right_x = ValueTracker(-3), ValueTracker(3)
        markers = VGroup(
            approach_marker(ax, left_x, fn, LEFT_TERM),
            approach_marker(ax, right_x, fn, RIGHT_TERM),
        )
        self.play(Write(heading), Create(ax), FadeIn(labels))
        self.play(Create(graph), Create(line), FadeIn(info[0]))
        self.play(FadeIn(markers))
        self.play(left_x.animate.set_value(-18), right_x.animate.set_value(18), run_time=2.6)
        self.play(FadeIn(VGroup(*info[1:])))
        self.wait(2.7)
        self.play(FadeOut(VGroup(ax, labels, graph, line, info, markers)))

        ax, labels = lesson_axes((0, 20, 5), (0, 24, 4), [0, 5, 10, 15, 20], [4, 8, 12, 16, 20, 24])
        fn = lambda x: x + 1 + 4 / (x - 2)
        graph = ax.plot(fn, x_range=[2.2, 20, 0.035], color=RIGHT_TERM, stroke_width=5, use_smoothing=False)
        line = DashedLine(ax.c2p(0, 1), ax.c2p(20, 21), color=VALUE_TERM, stroke_width=3)
        x = ValueTracker(3.2)
        gap = always_redraw(lambda: VGroup(
            Line(ax.c2p(x.get_value(), x.get_value() + 1), ax.c2p(x.get_value(), fn(x.get_value())),
                 color=YELLOW_TERM, stroke_width=4),
            filled_dot(ax.c2p(x.get_value(), fn(x.get_value())), RIGHT_TERM),
        ))
        info = notes(
            ("f(x) = (x² − x + 2) / (x − 2)", WHITE),
            ("f(x) = x + 1 + 4 / (x − 2)", WHITE),
            ("La hauteur f(x) tend vers +∞.", RIGHT_TERM),
            ("L’écart avec x + 1 tend vers 0.", YELLOW_TERM),
            ("Asymptote oblique : y = x + 1", VALUE_TERM),
        )
        self.play(Create(ax), FadeIn(labels), FadeIn(VGroup(*info[:2])))
        self.play(Create(line), Create(graph), FadeIn(gap))
        self.play(x.animate.set_value(18), run_time=3)
        self.play(FadeIn(VGroup(*info[2:])))
        self.wait(3)
