from manim import *

from function_ops_scene_utils import *


class BijectiviteRestriction(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = scene_title("Reconnaître une fonction bijective")
        definition = VGroup(
            small_text("Pour chaque y de l’ensemble d’arrivée :", 21, GREY_A),
            small_text("exactement un antécédent x", 25, GREEN_TERM),
        ).arrange(RIGHT, buff=0.2).next_to(heading, DOWN, buff=0.16)
        self.play(Write(heading), FadeIn(definition), run_time=0.9)
        self.affine_case(heading, definition)
        self.square_case(heading, definition)
        self.restricted_case(heading, definition)
        self.wait(1.4)
        self.play(FadeOut(Group(*self.mobjects)), run_time=0.8)
        self.inverse_case()
        self.wait(1.4)

    def base_graph(self, x_range=(-4, 4, 1), y_range=(-2, 7, 1)):
        ax = graph_axes(x_range=x_range, y_range=y_range, x_length=7.1, y_length=4.8)
        ax.shift(DOWN * 0.55)
        labels = axis_labels(ax, [-3, -2, -1, 0, 1, 2, 3], [-1, 1, 2, 3, 4, 5, 6])
        return ax, labels

    def affine_case(self, heading, definition):
        ax, labels = self.base_graph()
        graph = ax.plot(lambda x: 1.25 * x + 1, x_range=[-3.2, 4], color=BLUE_TERM, stroke_width=5)
        formula = small_text("f(x) = 1,25x + 1", 23, BLUE_TERM).next_to(definition, DOWN, buff=0.14)
        levels = VGroup()
        dots = VGroup()
        for y in [-1, 2, 5]:
            line = DashedLine(ax.c2p(-4, y), ax.c2p(4, y), color=ORANGE_TERM, stroke_width=2)
            dot = Dot(ax.c2p((y - 1) / 1.25, y), color=GREEN_TERM, radius=0.075)
            levels.add(line)
            dots.add(dot)
        badge = self.badge("1 intersection à chaque niveau : bijective", GREEN_TERM)
        group = VGroup(ax, labels, graph, formula, levels, dots, badge)

        self.play(FadeIn(formula), Create(ax), FadeIn(labels), Create(graph), run_time=1.0)
        for line, dot in zip(levels, dots):
            self.play(Create(line), FadeIn(dot, scale=1.3), run_time=0.48)
        self.play(FadeIn(badge, shift=UP * 0.1), run_time=0.65)
        self.wait(0.8)
        self.play(FadeOut(group, shift=LEFT * 0.25), run_time=0.8)

    def square_case(self, heading, definition):
        ax, labels = self.base_graph()
        left_graph = ax.plot(lambda x: x * x, x_range=[-2.55, 0], color=BLUE_TERM, stroke_width=5)
        right_graph = ax.plot(lambda x: x * x, x_range=[0, 2.55], color=BLUE_TERM, stroke_width=5)
        graph = VGroup(left_graph, right_graph)
        formula = small_text("f(x) = x², de ℝ vers ℝ", 23, BLUE_TERM).next_to(definition, DOWN, buff=0.14)
        level_four = DashedLine(ax.c2p(-4, 4), ax.c2p(4, 4), color=ORANGE_TERM, stroke_width=2)
        dots = VGroup(
            Dot(ax.c2p(-2, 4), color=RED_TERM, radius=0.075),
            Dot(ax.c2p(2, 4), color=RED_TERM, radius=0.075),
        )
        two_label = small_text("y = 4 a deux antécédents", 19, RED_TERM).next_to(level_four, UP, buff=0.12)
        negative_level = DashedLine(ax.c2p(-4, -1), ax.c2p(4, -1), color=YELLOW_TERM, stroke_width=2)
        none_label = small_text("y = −1 n’en a aucun", 19, YELLOW_TERM).next_to(negative_level, DOWN, buff=0.12)
        badge = self.badge("0 ou 2 antécédents : non bijective", RED_TERM)
        group = VGroup(ax, labels, graph, formula, level_four, dots, two_label, negative_level, none_label, badge)

        self.play(FadeIn(formula), Create(ax), FadeIn(labels), Create(graph), run_time=1.0)
        self.play(Create(level_four), FadeIn(dots), FadeIn(two_label), run_time=0.7)
        self.play(Create(negative_level), FadeIn(none_label), run_time=0.65)
        self.play(FadeIn(badge, shift=UP * 0.1), run_time=0.65)
        self.wait(0.9)
        self.play(FadeOut(VGroup(level_four, dots, two_label, negative_level, none_label, badge)), run_time=0.6)
        self.square_base = VGroup(ax, labels, left_graph, right_graph, formula)

    def restricted_case(self, heading, definition):
        ax, labels, left_graph, right_graph, formula = self.square_base
        new_formula = small_text("f(x) = x², de ℝ₊ vers ℝ₊", 23, GREEN_TERM).move_to(formula)
        cut_boundary = DashedLine(
            ax.c2p(0, -1.4),
            ax.c2p(0, 6.4),
            color=YELLOW_TERM,
            stroke_width=4,
        )
        cut_label = small_text("on coupe au niveau x = 0", 19, YELLOW_TERM).move_to(ax.c2p(-2.35, 5.9))
        cut_arrow = Arrow(
            cut_label.get_bottom() + DOWN * 0.05,
            ax.c2p(0, 0) + UP * 0.1,
            color=YELLOW_TERM,
            buff=0.08,
            stroke_width=3,
        )
        left_note = small_text("partie x < 0 retirée", 19, RED_TERM).move_to(ax.c2p(-2.2, 2.2))
        restriction = small_text(
            "On conserve x ≥ 0 : la branche droite reste exactement au même endroit.",
            19,
            YELLOW_TERM,
        ).next_to(new_formula, DOWN, buff=0.12)
        level = DashedLine(ax.c2p(0, 4), ax.c2p(4, 4), color=ORANGE_TERM, stroke_width=2)
        dot = Dot(ax.c2p(2, 4), color=GREEN_TERM, radius=0.08)
        badge = self.badge("1 antécédent pour chaque y ≥ 0 : bijective", GREEN_TERM)

        self.play(Create(cut_boundary), FadeIn(cut_label), GrowArrow(cut_arrow), run_time=0.8)
        self.play(Indicate(left_graph, color=RED_TERM), FadeIn(left_note), run_time=0.8)
        self.play(
            FadeOut(left_graph),
            right_graph.animate.set_color(GREEN_TERM).set_stroke(width=6),
            Transform(formula, new_formula),
            run_time=1.0,
        )
        self.play(FadeOut(cut_boundary), FadeOut(cut_label), FadeOut(cut_arrow), FadeOut(left_note), run_time=0.45)
        self.play(FadeIn(restriction, shift=UP * 0.08), run_time=0.5)
        self.play(Create(level), FadeIn(dot, scale=1.3), run_time=0.65)
        self.play(FadeIn(badge, shift=UP * 0.1), run_time=0.65)

    def inverse_case(self):
        heading = scene_title("De x² à sa fonction réciproque")
        ax = graph_axes(
            x_range=(-3, 6, 1),
            y_range=(-3, 6, 1),
            x_length=6.15,
            y_length=6.15,
        ).shift(RIGHT * 1.55 + DOWN * 0.57)
        labels = axis_labels(ax, [-2, -1, 0, 1, 2, 3, 4, 5], [-2, -1, 1, 2, 3, 4, 5], size=12)

        left_graph = ax.plot(lambda x: x * x, x_range=[-2.3, 0], color=BLUE_TERM, stroke_width=5)
        right_graph = ax.plot(lambda x: x * x, x_range=[0, 2.3], color=BLUE_TERM, stroke_width=5)
        full_graph = VGroup(left_graph, right_graph)
        direct_label = small_text("y = x²", 25, BLUE_TERM).move_to(ax.c2p(-2.2, 5.25))

        info_box = panel(3.75, 3.05, color=GRID_COLOR, opacity=0.7).move_to(LEFT * 4.65 + UP * 0.15)
        step_label = small_text("Fonction initiale", 22, BLUE_TERM).next_to(info_box.get_top(), DOWN, buff=0.22)
        input_card = value_card("entrée : x", BLUE_TERM, width=2.9, height=0.67, size=19)
        output_card = value_card("sortie : y = x²", ORANGE_TERM, width=2.9, height=0.67, size=19)
        flow_arrow = Arrow(UP * 0.2, DOWN * 0.2, color=GREY_A, stroke_width=3, buff=0)
        mapping = VGroup(input_card, flow_arrow, output_card).arrange(DOWN, buff=0.18)
        mapping.move_to(info_box.get_center() + DOWN * 0.18)

        self.play(Write(heading), FadeIn(info_box), FadeIn(step_label), run_time=0.8)
        self.play(Create(ax), FadeIn(labels), Create(full_graph), FadeIn(direct_label), run_time=1.2)
        self.play(FadeIn(input_card), GrowArrow(flow_arrow), FadeIn(output_card), run_time=0.75)
        self.wait(0.7)

        diagonal = DashedLine(
            ax.c2p(-2.65, -2.65),
            ax.c2p(5.65, 5.65),
            color=YELLOW_TERM,
            stroke_width=3,
            dash_length=0.12,
        )
        diagonal_label = small_text("miroir y = x", 17, YELLOW_TERM).move_to(ax.c2p(4.55, 5.25))
        swap_label = small_text("On échange entrée et sortie", 18, YELLOW_TERM).move_to(step_label)
        new_input_card = value_card("nouvelle entrée : y", ORANGE_TERM, width=2.9, height=0.67, size=18)
        new_output_card = value_card("nouvelle sortie : x", BLUE_TERM, width=2.9, height=0.67, size=18)
        new_input_card.move_to(input_card)
        new_output_card.move_to(output_card)

        inverse_lower = ax.plot(lambda x: -np.sqrt(x), x_range=[0, 5.3], color=ORANGE_TERM, stroke_width=5)
        inverse_upper = ax.plot(lambda x: np.sqrt(x), x_range=[0, 5.3], color=ORANGE_TERM, stroke_width=5)
        inverse_relation = VGroup(inverse_lower, inverse_upper)
        relation_label = small_text("x = y²", 24, ORANGE_TERM).move_to(ax.c2p(5.0, -2.05))

        self.play(Create(diagonal), FadeIn(diagonal_label), Transform(step_label, swap_label), run_time=0.75)
        self.play(
            Transform(input_card, new_input_card),
            Transform(output_card, new_output_card),
            run_time=0.8,
        )
        self.play(
            TransformFromCopy(left_graph, inverse_lower),
            TransformFromCopy(right_graph, inverse_upper),
            full_graph.animate.set_stroke(opacity=0.3),
            FadeIn(relation_label),
            run_time=1.5,
        )

        test_line = DashedLine(ax.c2p(4, -2.6), ax.c2p(4, 2.6), color=RED_TERM, stroke_width=3)
        bad_dots = VGroup(
            Dot(ax.c2p(4, -2), color=RED_TERM, radius=0.085),
            Dot(ax.c2p(4, 2), color=RED_TERM, radius=0.085),
        )
        two_outputs = VGroup(
            small_text("entrée 4", 18, ORANGE_TERM),
            small_text("deux sorties : −2 et 2", 18, RED_TERM),
        ).arrange(DOWN, buff=0.12).move_to(info_box.get_center() + DOWN * 0.18)
        impossible = self.badge("Deux sorties pour une entrée : ce n’est pas une fonction", RED_TERM)

        self.play(
            FadeOut(VGroup(input_card, flow_arrow, output_card)),
            FadeIn(two_outputs),
            Create(test_line),
            FadeIn(bad_dots, scale=1.3),
            run_time=0.9,
        )
        self.play(FadeIn(impossible, shift=UP * 0.1), run_time=0.6)
        self.wait(1.1)

        restart_label = small_text("On restreint avant d’inverser", 18, GREEN_TERM).move_to(step_label)
        restriction_text = VGroup(
            small_text("domaine : x ≥ 0", 20, GREEN_TERM),
            small_text("on garde la branche droite", 17, GREY_A),
        ).arrange(DOWN, buff=0.12).move_to(info_box.get_center() + DOWN * 0.15)
        cut_line = DashedLine(ax.c2p(0, -2.7), ax.c2p(0, 5.65), color=YELLOW_TERM, stroke_width=4)
        cut_label = small_text("coupure en x = 0", 16, YELLOW_TERM).move_to(ax.c2p(-1.55, 3.75))

        self.play(
            FadeOut(VGroup(inverse_relation, relation_label, test_line, bad_dots, impossible, two_outputs)),
            full_graph.animate.set_stroke(opacity=1),
            Transform(step_label, restart_label),
            FadeIn(restriction_text),
            run_time=0.9,
        )
        self.play(Create(cut_line), FadeIn(cut_label), Indicate(left_graph, color=RED_TERM), run_time=0.85)
        self.play(
            FadeOut(left_graph),
            right_graph.animate.set_color(BLUE_TERM).set_stroke(width=6),
            run_time=0.9,
        )
        self.play(FadeOut(cut_line), FadeOut(cut_label), run_time=0.35)

        swap_again = VGroup(
            small_text("entrée x ≥ 0  ↔  sortie y ≥ 0", 18, YELLOW_TERM),
            small_text("une entrée donnera une seule sortie", 17, GREY_A),
        ).arrange(DOWN, buff=0.12).move_to(restriction_text)
        sqrt_graph = ax.plot(lambda x: np.sqrt(x), x_range=[0, 5.3], color=GREEN_TERM, stroke_width=6)
        sqrt_label = small_text("f⁻¹(x) = √x", 25, GREEN_TERM).move_to(ax.c2p(4.7, 2.75))
        direct_restricted_label = small_text("f(x) = x², x ≥ 0", 21, BLUE_TERM).move_to(direct_label)

        self.play(
            Transform(restriction_text, swap_again),
            Transform(direct_label, direct_restricted_label),
            run_time=0.65,
        )
        self.play(
            TransformFromCopy(right_graph, sqrt_graph),
            FadeIn(sqrt_label),
            run_time=1.45,
        )

        good_line = DashedLine(ax.c2p(4, -0.2), ax.c2p(4, 2.6), color=GREEN_TERM, stroke_width=3)
        good_dot = Dot(ax.c2p(4, 2), color=GREEN_TERM, radius=0.09)
        good_label = small_text("entrée 4 → sortie 2", 18, GREEN_TERM).move_to(info_box.get_center() + DOWN * 0.9)
        success = self.badge("La réciproque est une fonction : la fonction racine carrée", GREEN_TERM)
        self.play(Create(good_line), FadeIn(good_dot, scale=1.3), FadeIn(good_label), run_time=0.75)
        self.play(FadeIn(success, shift=UP * 0.1), run_time=0.65)

    def badge(self, content, color):
        text = small_text(content, 21, color)
        box = RoundedRectangle(
            corner_radius=0.12,
            width=text.width + 0.55,
            height=0.62,
            stroke_color=color,
            stroke_width=2,
            fill_color=color,
            fill_opacity=0.12,
        )
        text.move_to(box)
        return VGroup(box, text).to_edge(DOWN, buff=0.2)
