from manim import *

from function_ops_scene_utils import *


class DomaineComposition(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = scene_title("Domaine d’une fonction composée")
        rule = small_text("La sortie de la première fonction doit être acceptée par la seconde.", 23, GREY_A)
        rule.next_to(heading, DOWN, buff=0.18)
        definitions = small_text("f(x) = √x     et     g(x) = x − 2", 28, YELLOW_TERM)
        definitions.next_to(rule, DOWN, buff=0.22)

        self.play(Write(heading), FadeIn(rule), FadeIn(definitions), run_time=0.9)
        self.first_order(definitions)
        self.second_order(definitions)
        self.wait(1.4)

    def first_order(self, definitions):
        label = small_text("g ∘ f : on commence par √x", 23, GREEN_TERM)
        label.next_to(definitions, DOWN, buff=0.35)
        chain, _, _ = pipeline(
            ["x", "f : √x", "g : − 2", "√x − 2"],
            [GREEN_TERM, BLUE_TERM, ORANGE_TERM, GREEN_TERM],
            y=0.35,
            box_width=2.05,
        )
        condition = small_text("Pour calculer √x, il faut x ≥ 0.", 22, BLUE_TERM).next_to(chain, DOWN, buff=0.32)
        domain = number_line_segment(0, 6, GREEN_TERM, "D(g ∘ f) = [0 ; +∞[", y=-2.1)
        first_group = VGroup(label, chain, condition, domain)

        self.play(FadeIn(label, shift=UP * 0.08), run_time=0.45)
        self.reveal_chain(chain)
        self.play(FadeIn(condition, shift=UP * 0.08), run_time=0.55)
        self.play(Create(domain[0]), FadeIn(domain[1]), Create(domain[2]), FadeIn(domain[3]), Write(domain[4]), run_time=1.0)
        self.wait(0.9)
        self.play(FadeOut(first_group, shift=LEFT * 0.25), run_time=0.8)

    def second_order(self, definitions):
        label = small_text("f ∘ g : on commence par x − 2", 23, GREEN_TERM)
        label.next_to(definitions, DOWN, buff=0.35)
        chain, _, _ = pipeline(
            ["x", "g : x − 2", "f : √", "√(x − 2)"],
            [GREEN_TERM, ORANGE_TERM, BLUE_TERM, GREEN_TERM],
            y=0.35,
            box_width=2.05,
        )
        condition = small_text("L’entrée de √ doit vérifier x − 2 ≥ 0, donc x ≥ 2.", 22, BLUE_TERM)
        condition.next_to(chain, DOWN, buff=0.32)
        domain = number_line_segment(2, 6, ORANGE_TERM, "D(f ∘ g) = [2 ; +∞[", y=-2.1)
        conclusion = small_text("Même fonctions, ordre différent, domaine différent.", 20, YELLOW_TERM)
        conclusion.to_edge(DOWN, buff=0.2)

        self.play(FadeIn(label, shift=RIGHT * 0.18), run_time=0.45)
        self.reveal_chain(chain)
        self.play(FadeIn(condition, shift=UP * 0.08), run_time=0.6)
        self.play(Create(domain[0]), FadeIn(domain[1]), Create(domain[2]), FadeIn(domain[3]), Write(domain[4]), run_time=1.0)
        self.play(FadeIn(conclusion, shift=UP * 0.08), run_time=0.55)

    def reveal_chain(self, chain):
        for item in chain:
            if isinstance(item, Arrow):
                self.play(GrowArrow(item), run_time=0.25)
            else:
                self.play(FadeIn(item, shift=RIGHT * 0.1), run_time=0.34)
