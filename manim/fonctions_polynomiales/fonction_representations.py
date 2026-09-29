from manim import *

from functions_scene_utils import (
    BACKGROUND_COLOR,
    BLUE_TERM,
    GREEN_TERM,
    ORANGE_TERM,
    TEXT_COLOR,
    YELLOW_TERM,
    axes,
    expression,
    title,
)


SOFT_PANEL = "#17212f"
GRID_COLOR = "#d7dde8"
WAIT = 0.65


def small_text(content, size=22, color=TEXT_COLOR):
    return Text(content, color=color, font_size=size, weight=BOLD)


def panel(width, height, color=GRID_COLOR, fill=SOFT_PANEL, opacity=0.78):
    return RoundedRectangle(
        corner_radius=0.16,
        width=width,
        height=height,
        color=color,
        fill_color=fill,
        fill_opacity=opacity,
        stroke_width=2,
    )


def value_card(text, color):
    label = small_text(text, 24, WHITE)
    box = RoundedRectangle(
        corner_radius=0.14,
        width=max(0.72, label.width + 0.42),
        height=0.52,
        color=color,
        fill_color=color,
        fill_opacity=0.92,
        stroke_color=WHITE,
        stroke_width=1.3,
    )
    label.move_to(box)
    return VGroup(box, label)


class FonctionRepresentations(Scene):
    def construct(self):
        self.camera.background_color = BACKGROUND_COLOR
        heading = title("Trois façons de voir une fonction")
        self.play(Write(heading), run_time=0.75)
        self.wait(WAIT)

        examples = [(1, 2), (3, 6), (-2, -4), (0.5, 1)]
        black_box = self.black_box_view(examples).next_to(heading, DOWN, buff=0.45)
        self.play(FadeIn(black_box.base, shift=UP * 0.12), run_time=0.8)
        self.wait(WAIT)
        for step in black_box.steps:
            self.play(
                FadeIn(step["entry"], shift=RIGHT * 0.18),
                FadeIn(step["output"], shift=RIGHT * 0.18),
                run_time=0.62,
            )
            self.play(FadeIn(step["memory"], shift=UP * 0.08), run_time=0.35)
            self.wait(WAIT * 0.55)
            self.play(FadeOut(VGroup(step["entry"], step["output"])), run_time=0.28)

        algebra = self.algebra_view().next_to(heading, DOWN, buff=0.45)
        self.play(FadeOut(black_box, shift=LEFT * 0.25), FadeIn(algebra, shift=RIGHT * 0.25), run_time=0.85)
        self.wait(WAIT)

        graph = self.table_graph_view().next_to(heading, DOWN, buff=0.32)
        self.play(FadeOut(algebra, shift=LEFT * 0.25), FadeIn(graph.base, shift=RIGHT * 0.25), run_time=0.85)
        self.wait(WAIT)
        for row, dot in graph.point_steps:
            self.play(FadeIn(row, shift=UP * 0.08), FadeIn(dot, scale=1.15), run_time=0.45)
        self.play(Create(graph.curve), run_time=1.0)
        self.wait(1.4)

    def black_box_view(self, examples):
        box = panel(3.2, 1.65, color=ORANGE_TERM, fill="#352617", opacity=0.86)
        label = VGroup(
            small_text("fonction", 23, ORANGE_TERM),
            small_text("double", 27, ORANGE_TERM),
        ).arrange(DOWN, buff=0.04).move_to(box)
        machine = VGroup(box, label)

        entry_label = small_text("entrée", 20, BLUE_TERM).next_to(machine, LEFT, buff=1.32).shift(UP * 0.52)
        output_label = small_text("sortie", 20, GREEN_TERM).next_to(machine, RIGHT, buff=1.32).shift(UP * 0.52)
        left_arrow = Arrow(entry_label.get_bottom() + DOWN * 0.38, machine.get_left() + LEFT * 0.08, buff=0.05, color=BLUE_TERM)
        right_arrow = Arrow(machine.get_right() + RIGHT * 0.08, output_label.get_bottom() + DOWN * 0.38, buff=0.05, color=GREEN_TERM)
        rule = small_text("On observe ce qui entre et ce qui sort.", 21, TEXT_COLOR).next_to(machine, DOWN, buff=0.36)

        memory_rows = VGroup()
        moving_cards = VGroup()
        steps = []
        for index, (entry, output) in enumerate(examples):
            entry_card = value_card(self.format_number(entry), BLUE_TERM).move_to(entry_label.get_bottom() + DOWN * 0.42)
            output_card = value_card(self.format_number(output), GREEN_TERM).move_to(output_label.get_bottom() + DOWN * 0.42)
            moving_cards.add(entry_card, output_card)
            row = VGroup(
                small_text(self.format_number(entry), 18, BLUE_TERM),
                small_text("→", 18, GREY_A),
                small_text(self.format_number(output), 18, GREEN_TERM),
            ).arrange(RIGHT, buff=0.12)
            row.move_to([-2.95 + index * 1.25, -2.05, 0])
            memory_rows.add(row)
            steps.append({"entry": entry_card, "output": output_card, "memory": row})

        base = VGroup(machine, entry_label, output_label, left_arrow, right_arrow, rule)
        group = VGroup(base, memory_rows, moving_cards)
        group.base = base
        group.steps = steps
        return group

    def algebra_view(self):
        box = panel(9.6, 4.9)
        subtitle = small_text("2. La forme algébrique", 25, YELLOW_TERM).move_to(box.get_top() + DOWN * 0.42)
        formula = expression("f(x) = 2 · x", 38, ORANGE_TERM).next_to(subtitle, DOWN, buff=0.42)

        left = VGroup(
            small_text("x", 32, BLUE_TERM),
            small_text("entrée", 20, BLUE_TERM),
        ).arrange(DOWN, buff=0.08)
        right = VGroup(
            small_text("y = f(x)", 32, GREEN_TERM),
            small_text("sortie", 20, GREEN_TERM),
        ).arrange(DOWN, buff=0.08)
        left.move_to([-1.55, 0.15, 0])
        right.move_to([1.55, 0.15, 0])
        connector = Arrow(left.get_right() + RIGHT * 0.16, right.get_left() + LEFT * 0.16, color=GREY_A)
        relation = VGroup(left, connector, right).next_to(formula, DOWN, buff=0.48)

        example = VGroup(
            small_text("si x = 3", 24, BLUE_TERM),
            small_text("alors y = f(3) = 2 · 3 = 6", 24, GREEN_TERM),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.18).next_to(relation, DOWN, buff=0.42)
        return VGroup(box, subtitle, formula, relation, example)

    def table_graph_view(self):
        subtitle = small_text("3. Le tableau puis le graphique", 24, YELLOW_TERM)
        values = [(-2, -4), (-1, -2), (0, 0), (1, 2), (2, 4), (3, 6)]
        table = self.value_table(values).scale(0.9)

        ax = axes(x_range=(-3, 4, 1), y_range=(-5, 7, 2), x_length=5.5, y_length=3.4)
        coord_labels = self.axis_labels(ax)
        curve = ax.plot(lambda x: 2 * x, x_range=[-2.4, 3.25], color=GREEN_TERM, stroke_width=4)
        dots = VGroup(*[Dot(ax.c2p(x, y), color=ORANGE_TERM, radius=0.06) for x, y in values])

        graph_part = VGroup(ax, coord_labels, curve, dots)
        layout = VGroup(table, graph_part).arrange(RIGHT, buff=0.75)
        subtitle.next_to(layout, UP, buff=0.24)
        base = VGroup(subtitle, table.base, ax, coord_labels)

        point_steps = []
        for row, dot in zip(table.rows, dots):
            point_steps.append((row, dot))

        group = VGroup(base, table.rows, dots, curve)
        group.base = base
        group.point_steps = point_steps
        group.curve = curve
        return group

    def value_table(self, values):
        col_widths = [0.95, 0.95, 0.95]
        row_height = 0.44
        width = sum(col_widths)
        height = row_height * (len(values) + 1)
        left = -width / 2
        top = height / 2

        grid = VGroup(
            panel(width, height, color=GRID_COLOR, fill=SOFT_PANEL, opacity=0.68)
        )
        x = left
        for col_width in col_widths[:-1]:
            x += col_width
            grid.add(Line([x, top, 0], [x, -top, 0], color=GRID_COLOR, stroke_width=1.15))
        y = top
        for _ in range(len(values)):
            y -= row_height
            grid.add(Line([left, y, 0], [-left, y, 0], color=GRID_COLOR, stroke_width=1.15))

        headers = VGroup(
            small_text("x", 18, BLUE_TERM).move_to(self.cell_center(0, 0, col_widths, row_height, len(values) + 1)),
            small_text("f(x)", 18, GREEN_TERM).move_to(self.cell_center(1, 0, col_widths, row_height, len(values) + 1)),
            small_text("(x ; y)", 18, ORANGE_TERM).move_to(self.cell_center(2, 0, col_widths, row_height, len(values) + 1)),
        )

        rows = VGroup()
        for row_index, (x_value, y_value) in enumerate(values, start=1):
            row = VGroup(
                small_text(self.format_number(x_value), 17, BLUE_TERM),
                small_text(self.format_number(y_value), 17, GREEN_TERM),
                small_text(f"({self.format_number(x_value)} ; {self.format_number(y_value)})", 15, ORANGE_TERM),
            )
            for col_index, item in enumerate(row):
                item.move_to(self.cell_center(col_index, row_index, col_widths, row_height, len(values) + 1))
            rows.add(row)

        table = VGroup(grid, headers, rows)
        table.base = VGroup(grid, headers)
        table.rows = rows
        return table

    def axis_labels(self, ax):
        labels = VGroup()
        for x_value in [-2, -1, 0, 1, 2, 3]:
            labels.add(
                small_text(str(x_value), 12, GREY_B).move_to(ax.c2p(x_value, 0) + DOWN * 0.18)
            )
        for y_value in [-4, -2, 2, 4, 6]:
            labels.add(
                small_text(str(y_value), 12, GREY_B).move_to(ax.c2p(0, y_value) + LEFT * 0.22)
            )
        labels.add(small_text("x", 14, BLUE_TERM).move_to(ax.c2p(3.55, 0) + DOWN * 0.18))
        labels.add(small_text("y", 14, GREEN_TERM).move_to(ax.c2p(0, 6.65) + LEFT * 0.22))
        return labels

    def cell_center(self, col, row, col_widths, row_height, row_count):
        x = -sum(col_widths) / 2 + sum(col_widths[:col]) + col_widths[col] / 2
        y = row_height * row_count / 2 - row_height * row - row_height / 2
        return [x, y, 0]

    def format_number(self, value):
        if float(value).is_integer():
            return str(int(value))
        return str(value).replace(".", ",")
