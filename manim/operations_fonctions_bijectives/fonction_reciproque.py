from manim import *

from function_ops_scene_utils import *


class FonctionReciproque(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = scene_title("Fonction réciproque")
        subtitle = small_text("Une réciproque défait exactement ce que la fonction a fait.", 23, GREY_A)
        subtitle.next_to(heading, DOWN, buff=0.18)
        self.play(Write(heading), FadeIn(subtitle), run_time=0.9)
        self.mapping_view(heading, subtitle)
        self.graph_view(heading, subtitle)
        self.wait(1.5)

    def mapping_view(self, heading, subtitle):
        left = Circle(radius=0.78, color=BLUE_TERM, fill_color=BLUE_TERM, fill_opacity=0.1).shift(LEFT * 3.0)
        right = Circle(radius=0.78, color=ORANGE_TERM, fill_color=ORANGE_TERM, fill_opacity=0.1).shift(RIGHT * 3.0)
        x_label = value_card("x = 1", BLUE_TERM, width=1.15).move_to(left)
        y_label = value_card("y = 3", ORANGE_TERM, width=1.15).move_to(right)
        set_labels = VGroup(
            small_text("A", 23, BLUE_TERM).next_to(left, UP, buff=0.15),
            small_text("B", 23, ORANGE_TERM).next_to(right, UP, buff=0.15),
        )
        forward = CurvedArrow(left.get_top() + UP * 0.06, right.get_top() + UP * 0.06, angle=-0.42, color=GREEN_TERM)
        backward = CurvedArrow(right.get_bottom() + DOWN * 0.06, left.get_bottom() + DOWN * 0.06, angle=-0.42, color=YELLOW_TERM)
        forward_label = small_text("f : 2x + 1", 20, GREEN_TERM).next_to(forward, UP, buff=0.08)
        backward_label = small_text("f⁻¹ : (x − 1) / 2", 20, YELLOW_TERM).next_to(backward, DOWN, buff=0.08)
        identities = VGroup(
            small_text("1  →  3", 25, GREEN_TERM),
            small_text("1  ←  3", 25, YELLOW_TERM),
        ).arrange(DOWN, buff=0.18).to_edge(DOWN, buff=0.38)
        group = VGroup(left, right, x_label, y_label, set_labels, forward, backward, forward_label, backward_label, identities)

        self.play(Create(left), Create(right), FadeIn(set_labels), FadeIn(x_label), FadeIn(y_label), run_time=0.8)
        self.play(Create(forward), FadeIn(forward_label), run_time=0.75)
        self.play(Create(backward), FadeIn(backward_label), run_time=0.75)
        self.play(FadeIn(identities, shift=UP * 0.1), run_time=0.6)
        self.wait(0.8)
        self.play(FadeOut(group, shift=LEFT * 0.25), run_time=0.8)

    def graph_view(self, heading, subtitle):
        formula = VGroup(
            small_text("f(x) = 2x + 1", 21, BLUE_TERM),
            small_text("f⁻¹(x) = (x − 1) / 2", 21, ORANGE_TERM),
        ).arrange(RIGHT, buff=0.9).next_to(subtitle, DOWN, buff=0.1)
        ax = graph_axes(x_range=(-4, 9, 1), y_range=(-4, 9, 1), x_length=6.8, y_length=5.0)
        ax.shift(DOWN * 0.52)
        labels = axis_labels(ax, [-3, -1, 1, 3, 5, 7], [-3, -1, 1, 3, 5, 7])
        forward = ax.plot(lambda x: 2 * x + 1, x_range=[-2.4, 3.8], color=BLUE_TERM, stroke_width=5)
        inverse = ax.plot(lambda x: (x - 1) / 2, x_range=[-4, 8.5], color=ORANGE_TERM, stroke_width=5)
        mirror = DashedLine(ax.c2p(-4, -4), ax.c2p(8.5, 8.5), color=GREY_A, stroke_width=2.5)
        mirror_label = small_text("y = x", 17, GREY_A).move_to(ax.c2p(6.9, 7.4))
        point_f = Dot(ax.c2p(1, 3), color=BLUE_TERM, radius=0.08)
        point_inverse = Dot(ax.c2p(3, 1), color=ORANGE_TERM, radius=0.08)
        labels_points = VGroup(
            small_text("(1 ; 3)", 17, BLUE_TERM).next_to(point_f, UP + LEFT, buff=0.08),
            small_text("(3 ; 1)", 17, ORANGE_TERM).next_to(point_inverse, DOWN + RIGHT, buff=0.08),
        )
        swap_arrow = DoubleArrow(point_f.get_center(), point_inverse.get_center(), color=GREEN_TERM, buff=0.1, stroke_width=2.5)
        identity = small_text("f⁻¹(f(x)) = x     et     f(f⁻¹(x)) = x", 22, GREEN_TERM).to_edge(DOWN, buff=0.18)

        self.play(FadeIn(formula), Create(ax), FadeIn(labels), run_time=0.9)
        self.play(Create(forward), run_time=0.8)
        self.play(Create(mirror), FadeIn(mirror_label), run_time=0.65)
        self.play(Create(inverse), run_time=0.9)
        self.play(FadeIn(point_f), FadeIn(point_inverse), FadeIn(labels_points), GrowArrow(swap_arrow), run_time=0.75)
        self.play(FadeIn(identity, shift=UP * 0.08), run_time=0.65)
