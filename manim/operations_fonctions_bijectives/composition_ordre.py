from manim import *

from function_ops_scene_utils import *


class CompositionOrdre(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = scene_title("Composition : l’ordre compte")
        self.play(Write(heading), run_time=0.8)
        self.salary_example(heading)
        self.function_example(heading)
        self.wait(1.4)

    def salary_example(self, heading):
        subtitle = small_text("Exemple : deux augmentations de salaire", 25, YELLOW_TERM)
        subtitle.next_to(heading, DOWN, buff=0.22)
        first, _, _ = pipeline(
            ["S = 3000", "+ 50", "× 1,03", "3141,50"],
            [GREEN_TERM, BLUE_TERM, ORANGE_TERM, GREEN_TERM],
            y=0.75,
            box_width=2.1,
        )
        second, _, _ = pipeline(
            ["S = 3000", "× 1,03", "+ 50", "3140,00"],
            [GREEN_TERM, ORANGE_TERM, BLUE_TERM, GREEN_TERM],
            y=-0.85,
            box_width=2.1,
        )
        first_label = small_text("d’abord +50, puis +3%", 18, GREY_A).next_to(first, UP, buff=0.13)
        second_label = small_text("d’abord +3%, puis +50", 18, GREY_A).next_to(second, UP, buff=0.13)
        conclusion = VGroup(
            small_text("3141,50 ≠ 3140,00", 28, RED_TERM),
            small_text("Changer l’ordre change le résultat.", 21, TEXT_COLOR),
        ).arrange(DOWN, buff=0.12).to_edge(DOWN, buff=0.3)
        salary_group = VGroup(subtitle, first, second, first_label, second_label, conclusion)

        self.play(FadeIn(subtitle, shift=UP * 0.08), run_time=0.55)
        self.reveal_pipeline(first_label, first)
        self.reveal_pipeline(second_label, second)
        self.play(FadeIn(conclusion, shift=UP * 0.12), run_time=0.75)
        self.wait(1.0)
        self.play(FadeOut(salary_group, shift=LEFT * 0.25), run_time=0.8)

    def function_example(self, heading):
        subtitle = small_text("f(x) = x²     et     g(x) = x + 2", 27, YELLOW_TERM)
        subtitle.next_to(heading, DOWN, buff=0.22)
        first, _, _ = pipeline(
            ["x = 2", "f(2) = 4", "g(4) = 6"],
            [GREEN_TERM, BLUE_TERM, ORANGE_TERM],
            y=0.8,
            box_width=2.45,
        )
        second, _, _ = pipeline(
            ["x = 2", "g(2) = 4", "f(4) = 16"],
            [GREEN_TERM, ORANGE_TERM, BLUE_TERM],
            y=-0.95,
            box_width=2.45,
        )
        label_one = small_text("g ∘ f : f agit en premier", 19, GREEN_TERM).next_to(first, UP, buff=0.13)
        label_two = small_text("f ∘ g : g agit en premier", 19, GREEN_TERM).next_to(second, UP, buff=0.13)
        formulas = VGroup(
            small_text("g(f(x)) = x² + 2", 22, BLUE_TERM),
            small_text("f(g(x)) = (x + 2)²", 22, ORANGE_TERM),
        ).arrange(RIGHT, buff=1.25).to_edge(DOWN, buff=0.32)
        function_group = VGroup(subtitle, first, second, label_one, label_two, formulas)

        self.play(FadeIn(subtitle, shift=RIGHT * 0.2), run_time=0.6)
        self.reveal_pipeline(label_one, first)
        self.reveal_pipeline(label_two, second)
        self.play(FadeIn(formulas, shift=UP * 0.12), run_time=0.7)
        self.add(function_group)

    def reveal_pipeline(self, label, group):
        self.play(FadeIn(label), run_time=0.35)
        for item in group:
            if isinstance(item, Arrow):
                self.play(GrowArrow(item), run_time=0.28)
            else:
                self.play(FadeIn(item, shift=RIGHT * 0.1), run_time=0.38)
