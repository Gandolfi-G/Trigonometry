from manim import *
from limits_scene_utils import *


class IndeterminationFactorisation(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = title("Calculer une limite après une forme 0/0")
        ax, labels = lesson_axes((-1, 5, 1), (-1, 8, 1), [-1, 0, 1, 2, 3, 4, 5], [2, 3, 4, 5, 6, 7])
        graph = pair_of_branches(ax, 2, lambda x: x + 2, lambda x: x + 2)
        hole = open_dot(ax.c2p(2, 4), WHITE, radius=0.11)
        info = notes(
            ("f(x) = (x² − 4) / (x − 2)", WHITE),
            ("En 2 : forme 0/0", YELLOW_TERM),
            ("x² − 4 = (x − 2)(x + 2)", WHITE),
            ("Pour x ≠ 2, f(x) = x + 2.", RIGHT_TERM),
            ("Quand x → 2, f(x) → 4.", GREEN_TERM),
        )
        self.play(Write(heading), FadeIn(info[0]))
        self.play(Write(info[1]))
        self.wait(1)
        self.play(Write(info[2]))
        self.wait(1)
        self.play(Write(info[3]))
        self.play(Create(ax), FadeIn(labels), Create(graph), FadeIn(hole))
        self.play(Write(info[4]), Write(conclusion("Domaine du quotient : tous les réels sauf 2.", VALUE_TERM)))
        self.wait(3)
