from manim import *
from limits_scene_utils import *


class LimitesLaterales(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = title("Limites à gauche et à droite")
        self.play(Write(heading))
        self.show_example(
            "Fonction signe en 0", 0, -1, 1, 0,
            (-3, 3, 1), [lambda x: -1, lambda x: 1],
        )
        self.show_example(
            "Partie entière en 2", 2, 1, 2, 2,
            (0, 4, 1), [lambda x: 1, lambda x: 2],
        )

    def show_example(self, name, a, left_y, right_y, value, x_range, functions):
        ax, labels = lesson_axes(x_range, (-2, 4, 1), range(x_range[0], x_range[1] + 1), [-1, 1, 2, 3])
        left, right = functions
        left_end = a - (1 if a == 2 else 2.9)
        right_end = a + (1 if a == 2 else 2.9)
        branches = VGroup(
            ax.plot(left, x_range=[left_end, a], color=LEFT_TERM, stroke_width=5),
            ax.plot(right, x_range=[a, right_end], color=RIGHT_TERM, stroke_width=5),
        )
        endpoints = VGroup(open_dot(ax.c2p(a, left_y), LEFT_TERM, radius=0.11))
        if value != right_y:
            endpoints.add(open_dot(ax.c2p(a, right_y), RIGHT_TERM, radius=0.11))
        if a == 2:
            endpoints.add(filled_dot(ax.c2p(1, 1), LEFT_TERM), open_dot(ax.c2p(3, 2), RIGHT_TERM))
        point = filled_dot(ax.c2p(a, value), VALUE_TERM, radius=0.11)
        answers = notes(
            (name, WHITE),
            (f"x → {a}⁻ : f(x) → {left_y}".replace("-", "−"), LEFT_TERM),
            (f"x → {a}⁺ : f(x) → {right_y}", RIGHT_TERM),
            (f"Valeur au point : f({a}) = {value}", VALUE_TERM),
        )
        left_dot = filled_dot(ax.c2p(a - 0.8, left_y), LEFT_TERM)
        right_dot = filled_dot(ax.c2p(a + 0.8, right_y), RIGHT_TERM)
        result = conclusion(f"Saut en {a} : les limites latérales diffèrent.", ORANGE_TERM)

        self.play(Create(ax), FadeIn(labels), FadeIn(answers[0]))
        self.play(Create(branches), FadeIn(endpoints))
        self.play(FadeIn(left_dot))
        self.play(left_dot.animate.move_to(ax.c2p(a - 0.13, left_y)), FadeIn(answers[1]), run_time=1.65)
        self.play(FadeOut(left_dot), FadeIn(right_dot))
        self.play(right_dot.animate.move_to(ax.c2p(a + 0.13, right_y)), FadeIn(answers[2]), run_time=1.65)
        self.play(FadeOut(right_dot), FadeIn(point), FadeIn(answers[3]))
        self.play(Write(result))
        self.wait(2)
        if a == 0:
            self.play(FadeOut(VGroup(ax, labels, branches, endpoints, point, answers, result)))
