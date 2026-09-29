from manim import *

from function_ops_scene_utils import *


class OperationsSurFonctions(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = scene_title("Les opérations sur les fonctions")
        definition = small_text("On choisit le même x, puis on combine f(x) et g(x).", 23, GREY_A)
        definition.next_to(heading, DOWN, buff=0.18)

        x_card = value_card("x = 2", GREEN_TERM, width=1.3)
        f_box = function_box("f", "x ↦ x²", BLUE_TERM)
        g_box = function_box("g", "x ↦ x + 1", ORANGE_TERM)
        boxes = VGroup(f_box, g_box).arrange(DOWN, buff=0.46)
        left_group = VGroup(x_card, boxes).arrange(RIGHT, buff=0.85).shift(LEFT * 3.0 + DOWN * 0.1)

        split_f = Arrow(x_card.get_right(), f_box.get_left(), color=BLUE_TERM, buff=0.08, stroke_width=3)
        split_g = Arrow(x_card.get_right(), g_box.get_left(), color=ORANGE_TERM, buff=0.08, stroke_width=3)
        f_value = value_card("f(2) = 4", BLUE_TERM, width=1.75).next_to(f_box, RIGHT, buff=0.48)
        g_value = value_card("g(2) = 3", ORANGE_TERM, width=1.75).next_to(g_box, RIGHT, buff=0.48)

        operation_rows = VGroup(
            self.operation_row("Somme", "(f + g)(2) = 4 + 3 = 7", GREEN_TERM),
            self.operation_row("Différence", "(f − g)(2) = 4 − 3 = 1", YELLOW_TERM),
            self.operation_row("Produit", "(f · g)(2) = 4 · 3 = 12", BLUE_B),
            self.operation_row("Quotient", "(f / g)(2) = 4 / 3", ORANGE_TERM),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.22).shift(RIGHT * 3.25 + DOWN * 0.2)

        divider = Line([0.8, 1.95, 0], [0.8, -2.35, 0], color=GRID_COLOR, stroke_width=2)
        restriction = small_text("Pour f / g, il faut toujours vérifier que g(x) ≠ 0.", 20, RED_TERM)
        restriction.to_edge(DOWN, buff=0.28)

        self.play(Write(heading), FadeIn(definition, shift=UP * 0.08), run_time=0.9)
        self.play(FadeIn(x_card, scale=0.9), FadeIn(boxes, shift=RIGHT * 0.2), run_time=0.8)
        self.play(GrowArrow(split_f), GrowArrow(split_g), run_time=0.65)
        self.play(FadeIn(f_value, shift=RIGHT * 0.16), FadeIn(g_value, shift=RIGHT * 0.16), run_time=0.7)
        self.play(Create(divider), run_time=0.45)
        for row in operation_rows:
            self.play(FadeIn(row, shift=UP * 0.1), run_time=0.62)
            self.wait(0.35)
        self.play(Write(restriction), run_time=0.75)
        self.wait(1.4)

    def operation_row(self, name, formula, color):
        name_text = small_text(name, 17, color)
        formula_text = small_text(formula, 21, TEXT_COLOR)
        return VGroup(name_text, formula_text).arrange(DOWN, aligned_edge=LEFT, buff=0.03)
