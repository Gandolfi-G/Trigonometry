from manim import *
from limits_scene_utils import *


class ContinuitePoint(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = title("Quand la fonction est-elle continue ?")
        ax, labels = lesson_axes((-1, 5, 1), (-1, 8, 1), [-1, 0, 1, 2, 3, 4, 5], [3, 4, 5, 6, 7])
        branches = pair_of_branches(ax, 2, lambda x: x + 3, lambda x: x + 3)
        guide = DashedLine(ax.c2p(2, 0), ax.c2p(2, 7), color=GREY_B)
        hole = open_dot(ax.c2p(2, 5), WHITE, radius=0.11)
        point = filled_dot(ax.c2p(2, 7), VALUE_TERM, radius=0.11)
        readings = notes(
            ("À gauche de 2 : limite = 5", LEFT_TERM),
            ("À droite de 2 : limite = 5", RIGHT_TERM),
            ("En 2 : f(2) est indéfinie", VALUE_TERM),
        )
        result = conclusion("La limite vaut 5. Il manque la valeur au point.", YELLOW_TERM)

        self.play(Write(heading), Create(ax), FadeIn(labels))
        self.play(Create(branches), Create(guide), FadeIn(hole))
        self.play(FadeIn(readings), Write(result))
        self.wait(2.4)

        new_value = caption("En 2 : f(2) = 7", 25, VALUE_TERM).align_to(readings[2], LEFT).match_y(readings[2])
        self.play(FadeIn(point, scale=0.6), Transform(readings[2], new_value),
                  Transform(result, conclusion("La limite vaut toujours 5, mais f(2) = 7.", YELLOW_TERM)))
        self.wait(2.4)

        correct_value = caption("En 2 : f(2) = 5", 25, VALUE_TERM).align_to(readings[2], LEFT).match_y(readings[2])
        self.play(FadeOut(point))
        self.play(FadeOut(hole), FadeIn(filled_dot(ax.c2p(2, 5), VALUE_TERM, radius=0.11)),
                  Transform(readings[2], correct_value),
                  Transform(result, conclusion("Limite = valeur au point : continuité en 2.")))
        self.wait(3)
