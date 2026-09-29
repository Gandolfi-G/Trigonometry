from manim import *

from function_ops_scene_utils import *


class SommeGraphique(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = scene_title("Construire la courbe de f + g")
        formula = VGroup(
            small_text("à chaque x :", 21, GREY_A),
            small_text("hauteur finale = f(x) + g(x)", 28, GREEN_TERM),
        ).arrange(RIGHT, buff=0.22).next_to(heading, DOWN, buff=0.14)

        ax = graph_axes(x_range=(-5, 5, 1), y_range=(-2, 6, 1), x_length=9.6, y_length=4.75)
        ax.shift(DOWN * 0.55)
        labels = axis_labels(ax, [-4, -2, 0, 2, 4], [-1, 1, 2, 3, 4, 5])
        f = lambda x: 0.25 * x * x - 1
        g = lambda x: 0.6 * x + 1.5
        total = lambda x: f(x) + g(x)
        f_graph = ax.plot(f, x_range=[-4.5, 4.5], color=BLUE_TERM, stroke_width=4)
        g_graph = ax.plot(g, x_range=[-4.5, 4.5], color=ORANGE_TERM, stroke_width=4)
        sum_graph = ax.plot(total, x_range=[-4.5, 4.5], color=GREEN_TERM, stroke_width=5)
        graph_labels = VGroup(
            small_text("f", 20, BLUE_TERM).move_to(ax.c2p(-3.6, f(-3.6)) + UP * 0.2),
            small_text("g", 20, ORANGE_TERM).move_to(ax.c2p(3.7, g(3.7)) + DOWN * 0.2),
            small_text("f + g", 20, GREEN_TERM).move_to(ax.c2p(2.7, total(2.7)) + UP * 0.22),
        )

        self.play(Write(heading), FadeIn(formula), run_time=0.9)
        self.play(Create(ax), FadeIn(labels), run_time=0.75)
        self.play(Create(f_graph), FadeIn(graph_labels[0]), run_time=0.9)
        self.play(Create(g_graph), FadeIn(graph_labels[1]), run_time=0.9)

        positive_caption = small_text(
            "Deux valeurs positives : les deux hauteurs font monter le point.",
            20,
            GREEN_TERM,
        ).to_edge(DOWN, buff=0.2)
        positive = self.signed_height(ax, f, g, total, 3)
        self.play(FadeIn(positive_caption, shift=UP * 0.08), run_time=0.5)
        self.reveal_height(positive)
        self.wait(0.8)
        self.play(FadeOut(positive), FadeOut(positive_caption), run_time=0.65)

        negative_caption = VGroup(
            small_text("Attention : f(1) = −0,75 est négatif.", 21, BLUE_TERM),
            small_text("La flèche bleue descend : on retire 0,75 à la hauteur de g.", 20, YELLOW_TERM),
        ).arrange(DOWN, buff=0.05).to_edge(DOWN, buff=0.16)
        negative = self.signed_height(ax, f, g, total, 1)
        self.play(FadeIn(negative_caption, shift=UP * 0.08), run_time=0.55)
        self.reveal_height(negative)
        self.wait(1.0)
        self.play(FadeOut(negative), FadeOut(negative_caption), run_time=0.65)

        signed_rule = small_text(
            "On additionne des hauteurs signées : une valeur négative enlève de la hauteur.",
            20,
            YELLOW_TERM,
        ).to_edge(DOWN, buff=0.18)
        constructions = VGroup()
        self.play(FadeIn(signed_rule, shift=UP * 0.08), run_time=0.5)
        for x in [-3, -1, 1, 3]:
            step = self.compact_height(ax, f, g, total, x)
            constructions.add(step)
            self.play(Create(step[0]), Create(step[1]), FadeIn(step[2], scale=1.25), FadeIn(step[3]), run_time=0.55)

        self.play(Create(sum_graph), FadeIn(graph_labels[2]), run_time=1.15)
        self.play(FadeOut(constructions), FadeOut(signed_rule), run_time=0.65)
        final_note = small_text("En répétant cette construction pour chaque x, on obtient la courbe verte.", 20, GREEN_TERM)
        final_note.to_edge(DOWN, buff=0.2)
        self.play(FadeIn(final_note, shift=UP * 0.08), run_time=0.55)
        self.wait(1.5)

    def signed_height(self, ax, f, g, total, x):
        gx = g(x)
        sx = total(x)
        base = ax.c2p(x, 0)
        g_end = ax.c2p(x, gx)
        sum_end = ax.c2p(x, sx)
        g_arrow = Arrow(
            base,
            g_end,
            buff=0,
            color=ORANGE_TERM,
            stroke_width=7,
            max_tip_length_to_length_ratio=0.16,
        )
        f_arrow = Arrow(
            g_end,
            sum_end,
            buff=0,
            color=BLUE_TERM,
            stroke_width=7,
            max_tip_length_to_length_ratio=0.24,
        )
        g_label = small_text(f"g({x}) = {self.decimal(gx)}", 17, ORANGE_TERM)
        g_label.next_to(g_arrow, LEFT, buff=0.12)
        f_label = small_text(f"f({x}) = {self.signed_decimal(f(x))}", 17, BLUE_TERM)
        f_label.next_to(f_arrow, RIGHT, buff=0.12)
        result = Dot(sum_end, color=GREEN_TERM, radius=0.085)
        result_label = small_text(f"somme = {self.decimal(sx)}", 17, GREEN_TERM)
        result_label.next_to(result, RIGHT, buff=0.16)
        x_label = small_text(f"x = {x}", 16, GREY_B).next_to(base, DOWN, buff=0.13)
        return VGroup(g_arrow, g_label, f_arrow, f_label, result, result_label, x_label)

    def reveal_height(self, construction):
        self.play(GrowArrow(construction[0]), FadeIn(construction[1]), FadeIn(construction[6]), run_time=0.72)
        self.play(GrowArrow(construction[2]), FadeIn(construction[3]), run_time=0.72)
        self.play(FadeIn(construction[4], scale=1.35), FadeIn(construction[5]), run_time=0.55)

    def compact_height(self, ax, f, g, total, x):
        gx = g(x)
        sx = total(x)
        base = ax.c2p(x, 0)
        g_end = ax.c2p(x, gx)
        sum_end = ax.c2p(x, sx)
        g_segment = Line(base, g_end, color=ORANGE_TERM, stroke_width=6)
        f_segment = Line(g_end, sum_end, color=BLUE_TERM, stroke_width=6)
        dot = Dot(sum_end, color=GREEN_TERM, radius=0.075)
        x_label = small_text(f"x = {x}", 15, GREY_B).next_to(base, DOWN, buff=0.16)
        return VGroup(g_segment, f_segment, dot, x_label)

    def decimal(self, value):
        rounded = round(value, 2)
        if float(rounded).is_integer():
            return str(int(rounded))
        return str(rounded).replace(".", ",")

    def signed_decimal(self, value):
        prefix = "+" if value >= 0 else "−"
        return f"{prefix}{self.decimal(abs(value))}"
