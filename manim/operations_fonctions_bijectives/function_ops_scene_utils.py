from manim import *


BACKGROUND_COLOR = "#111827"
PANEL_COLOR = "#17212f"
TEXT_COLOR = WHITE
BLUE_TERM = BLUE_C
ORANGE_TERM = ORANGE
GREEN_TERM = GREEN_C
YELLOW_TERM = YELLOW
RED_TERM = RED_C
GRID_COLOR = "#4b5563"


def scene_title(content):
    return Text(content, color=TEXT_COLOR, font_size=40, weight=BOLD).to_edge(UP, buff=0.24)


def small_text(content, size=22, color=TEXT_COLOR, weight=BOLD):
    return Text(content, color=color, font_size=size, weight=weight)


def panel(width, height, color=GRID_COLOR, opacity=0.82):
    return RoundedRectangle(
        corner_radius=0.16,
        width=width,
        height=height,
        stroke_color=color,
        stroke_width=2,
        fill_color=PANEL_COLOR,
        fill_opacity=opacity,
    )


def value_card(content, color, width=None, height=0.64, size=23):
    label = small_text(content, size, WHITE)
    box_width = width if width is not None else max(1.0, label.width + 0.5)
    box = RoundedRectangle(
        corner_radius=0.12,
        width=box_width,
        height=height,
        stroke_color=WHITE,
        stroke_width=1.2,
        fill_color=color,
        fill_opacity=0.92,
    )
    label.move_to(box)
    return VGroup(box, label)


def function_box(name, rule, color, width=2.15):
    box = RoundedRectangle(
        corner_radius=0.14,
        width=width,
        height=1.1,
        stroke_color=color,
        stroke_width=2.2,
        fill_color=color,
        fill_opacity=0.16,
    )
    labels = VGroup(
        small_text(name, 19, color),
        small_text(rule, 22, TEXT_COLOR),
    ).arrange(DOWN, buff=0.08).move_to(box)
    return VGroup(box, labels)


def graph_axes(x_range=(-5, 5, 1), y_range=(-4, 6, 1), x_length=7.0, y_length=4.7):
    return Axes(
        x_range=list(x_range),
        y_range=list(y_range),
        x_length=x_length,
        y_length=y_length,
        tips=True,
        axis_config={"color": GREY_A, "stroke_width": 3, "tip_width": 0.16, "tip_height": 0.16},
    )


def axis_labels(ax, x_values, y_values, size=13):
    labels = VGroup()
    for value in x_values:
        labels.add(small_text(str(value), size, GREY_B).next_to(ax.c2p(value, 0), DOWN, buff=0.08))
    for value in y_values:
        if value == 0:
            continue
        labels.add(small_text(str(value), size, GREY_B).next_to(ax.c2p(0, value), LEFT, buff=0.08))
    labels.add(small_text("x", size + 2, GREY_A).next_to(ax.x_axis.get_end(), RIGHT, buff=0.05))
    labels.add(small_text("y", size + 2, GREY_A).next_to(ax.y_axis.get_end(), UP, buff=0.05))
    return labels


def pipeline(stages, colors, y=0, box_width=2.25):
    items = VGroup()
    boxes = []
    arrows = []
    for index, (stage, color) in enumerate(zip(stages, colors)):
        box = value_card(stage, color, width=box_width, height=0.82, size=20)
        boxes.append(box)
        items.add(box)
        if index < len(stages) - 1:
            arrow = Arrow(
                LEFT * 0.35,
                RIGHT * 0.35,
                color=GREY_A,
                stroke_width=3,
                buff=0,
                max_tip_length_to_length_ratio=0.3,
            )
            arrows.append(arrow)
            items.add(arrow)
    items.arrange(RIGHT, buff=0.34).move_to([0, y, 0])
    return items, boxes, arrows


def number_line_segment(start, end, color, label, y=-2.2, minimum=-3, maximum=6):
    line = NumberLine(
        x_range=[minimum, maximum, 1],
        length=8.4,
        include_tip=True,
        include_numbers=False,
        color=GREY_A,
        stroke_width=3,
    ).move_to([0, y, 0])
    labels = VGroup()
    for value in range(minimum, maximum + 1):
        labels.add(small_text(str(value), 13, GREY_B).next_to(line.n2p(value), DOWN, buff=0.1))
    segment = Line(line.n2p(start), line.n2p(end), color=color, stroke_width=8)
    closed = Dot(line.n2p(start), color=color, radius=0.075)
    text = small_text(label, 22, color).next_to(line, DOWN, buff=0.48)
    return VGroup(line, labels, segment, closed, text)
