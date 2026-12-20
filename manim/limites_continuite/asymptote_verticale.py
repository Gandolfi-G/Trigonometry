from manim import *
from limits_scene_utils import *


class AsymptoteVerticale(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = title("Limites infinies et asymptote verticale")
        ax, labels = lesson_axes((-3, 5, 1), (-8, 8, 2), [-2, 0, 1, 3, 5], [-8, -4, 4, 8])
        asymptote = DashedLine(ax.c2p(1, -8), ax.c2p(1, 8), color=VALUE_TERM, stroke_width=3)
        self.play(Write(heading), Create(ax), FadeIn(labels))
        self.play(Create(asymptote))
        self.compare(ax, False)
        self.compare(ax, True)

    def compare(self, ax, same_sign):
        if same_sign:
            fn = lambda x: 1 / (x - 1) ** 2
            ends = (1 - 1 / np.sqrt(8), 1 + 1 / np.sqrt(8))
            formula = "f(x) = 1 / (x − 1)²"
            left_limit = "+∞"
            result = "Même divergence des deux côtés : limite +∞ en 1."
        else:
            fn = lambda x: x / (x - 1)
            ends = (1 - 1 / 9, 1 + 1 / 7)
            formula = "f(x) = x / (x − 1)"
            left_limit = "−∞"
            result = "Divergences opposées : pas de limite bilatérale en 1."

        branches = VGroup(
            ax.plot(fn, x_range=[-3, ends[0]], color=LEFT_TERM, stroke_width=5),
            ax.plot(fn, x_range=[ends[1], 5], color=RIGHT_TERM, stroke_width=5),
        )
        info = notes(
            (formula, WHITE),
            ("x = 1 : asymptote verticale", VALUE_TERM),
            (f"x → 1⁻ : f(x) → {left_limit}", LEFT_TERM),
            ("x → 1⁺ : f(x) → +∞", RIGHT_TERM),
        )
        left_x, right_x = ValueTracker(-0.5), ValueTracker(2.5)
        markers = VGroup(
            approach_marker(ax, left_x, fn, LEFT_TERM),
            approach_marker(ax, right_x, fn, RIGHT_TERM),
        )
        final = conclusion(result)
        self.play(Create(branches), FadeIn(VGroup(*info[:2])))
        self.play(FadeIn(markers))
        self.play(left_x.animate.set_value(ends[0]), right_x.animate.set_value(ends[1]), run_time=2.5)
        self.play(FadeOut(markers), FadeIn(VGroup(*info[2:])), Write(final))
        self.wait(3)
        if not same_sign:
            self.play(FadeOut(VGroup(branches, info, final)))
