from manim import *


BACKGROUND_COLOR = "#111827"
TEXT_COLOR = WHITE
BLUE_TERM = BLUE_C
GREEN_TERM = GREEN_C
ORANGE_TERM = ORANGE
YELLOW_TERM = YELLOW
RED_TERM = RED_C
LEFT_TERM = ORANGE_TERM
RIGHT_TERM = BLUE_TERM
VALUE_TERM = "#C5A6FF"


def title(text):
    return Text(text, color=TEXT_COLOR, font_size=38, weight=BOLD).to_edge(UP)


def caption(text, font_size=27, color=TEXT_COLOR):
    return Text(text, color=color, font_size=font_size)


def small_caption(text, color=TEXT_COLOR):
    return Text(text, color=color, font_size=22)


def axes(x_range=(-5, 5, 1), y_range=(-4, 4, 1), x_length=7.2, y_length=4.6):
    return Axes(
        x_range=list(x_range),
        y_range=list(y_range),
        x_length=x_length,
        y_length=y_length,
        tips=False,
        axis_config={"color": GREY_A, "stroke_width": 4},
    )


def open_dot(point, color=ORANGE_TERM, radius=0.08):
    return Circle(radius=radius, color=color, stroke_width=4).move_to(point).set_fill(BACKGROUND_COLOR, opacity=1)


def filled_dot(point, color=GREEN_TERM, radius=0.08):
    return Dot(point=point, color=color, radius=radius)


def lesson_axes(x_range, y_range, x_labels, y_labels):
    ax = axes(x_range=x_range, y_range=y_range, x_length=6.9, y_length=4.7)
    ax.move_to(LEFT * 3.12 + DOWN * 0.17)
    ax.set_stroke(width=2.5)
    axis_labels = VGroup()
    for value in x_labels:
        axis_labels.add(caption(str(value).replace("-", "−"), 17).next_to(ax.c2p(value, 0), DOWN, buff=0.12))
    for value in y_labels:
        axis_labels.add(caption(str(value).replace("-", "−"), 17).next_to(ax.c2p(0, value), LEFT, buff=0.12))
    axis_labels.add(caption("x", 19).next_to(ax.x_axis.get_end(), RIGHT, buff=0.1))
    axis_labels.add(caption("y", 19).next_to(ax.y_axis.get_end(), UP, buff=0.1))
    return ax, axis_labels


def notes(*items):
    lines = VGroup(*(caption(text, 25, color) for text, color in items))
    for line in lines:
        if line.width > 5.75:
            line.scale_to_fit_width(5.75)
    return lines.arrange(DOWN, aligned_edge=LEFT, buff=0.28).next_to(
        RIGHT * 0.72 + UP * 1.65, RIGHT, buff=0
    ).align_to(UP * 1.65, UP)


def conclusion(text, color=GREEN_TERM):
    result = caption(text, 27, color)
    if result.width > 12.8:
        result.scale_to_fit_width(12.8)
    return result.to_edge(DOWN, buff=0.33)


def pair_of_branches(ax, a, left, right):
    return VGroup(
        ax.plot(left, x_range=[ax.x_range[0], a], color=LEFT_TERM, stroke_width=5),
        ax.plot(right, x_range=[a, ax.x_range[1]], color=RIGHT_TERM, stroke_width=5),
    )


def approach_marker(ax, tracker, fn, color):
    def draw():
        x = tracker.get_value()
        y = fn(x)
        return VGroup(
            DashedLine(ax.c2p(x, 0), ax.c2p(x, y), color=color, stroke_width=2, dash_length=0.08),
            filled_dot(ax.c2p(x, y), color, radius=0.09),
        )
    return always_redraw(draw)
