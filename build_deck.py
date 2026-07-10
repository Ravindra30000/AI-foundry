"""
AI Foundry — Pitch Deck builder (python-pptx)

Re-run after editing SLIDES content below:
    python build_deck.py

Output: AI_Foundry_Pitch_Deck.pptx (project root)
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.oxml.ns import qn
from PIL import Image
import copy
import os

# ============================================================
# BRAND CONSTANTS
# ============================================================

INK = RGBColor(0x14, 0x16, 0x1A)
PAPER = RGBColor(0xF2, 0xEF, 0xE8)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
EMBER = RGBColor(0xE1, 0x56, 0x2A)
BLUE = RGBColor(0x2B, 0x5F, 0xFF)
MINT = RGBColor(0x00, 0xC2, 0xA8)
STEEL = RGBColor(0x9A, 0xA3, 0xB2)
SLATE = RGBColor(0x1C, 0x23, 0x33)

FONT_SANS = "Geist"          # falls back to Inter / Segoe UI at render time if not installed
FONT_MONO = "JetBrains Mono"  # falls back to Consolas at render time if not installed

SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)
MARGIN = Inches(0.6)

LOGO_PATH = r"C:\Users\91999\Desktop\ai-foundry\design\logo\generated\logo_ink_transparent.png"
_logo_im = Image.open(LOGO_PATH)
LOGO_ASPECT = _logo_im.height / _logo_im.width  # preserve this everywhere; never stretch

TOTAL_SLIDES = 18

# ============================================================
# LOW-LEVEL HELPERS
# ============================================================

def new_deck():
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H
    return prs


def blank_slide(prs, bg=PAPER):
    layout = prs.slide_layouts[6]  # fully blank layout
    slide = prs.slides.add_slide(layout)
    bg_shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, SLIDE_W, SLIDE_H)
    bg_shape.fill.solid()
    bg_shape.fill.fore_color.rgb = bg
    bg_shape.line.fill.background()
    bg_shape.shadow.inherit = False
    # send background to back
    spTree = slide.shapes._spTree
    spTree.remove(bg_shape._element)
    spTree.insert(2, bg_shape._element)
    return slide


def no_shadow(shape):
    shape.shadow.inherit = False
    # Autoshapes carry a <p:style> theme reference (effectRef/lnRef/fillRef/fontRef) that can
    # still paint a shadow even with shadow.inherit = False. Strip it so flat/no-shadow actually holds.
    sp = shape._element
    style = sp.find(qn('p:style'))
    if style is not None:
        sp.remove(style)


def add_rect(slide, x, y, w, h, fill=None, line_color=None, line_w=Pt(1), radius=None):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if radius is not None else MSO_SHAPE.RECTANGLE
    shp = slide.shapes.add_shape(shape_type, x, y, w, h)
    if radius is not None:
        try:
            shp.adjustments[0] = radius
        except Exception:
            pass
    if fill is None:
        shp.fill.background()
    else:
        shp.fill.solid()
        shp.fill.fore_color.rgb = fill
    if line_color is None:
        shp.line.fill.background()
    else:
        shp.line.color.rgb = line_color
        shp.line.width = line_w
    no_shadow(shp)
    return shp


def add_oval(slide, x, y, d, fill=None, line_color=None, line_w=Pt(1)):
    shp = slide.shapes.add_shape(MSO_SHAPE.OVAL, x, y, d, d)
    if fill is None:
        shp.fill.background()
    else:
        shp.fill.solid()
        shp.fill.fore_color.rgb = fill
    if line_color is None:
        shp.line.fill.background()
    else:
        shp.line.color.rgb = line_color
        shp.line.width = line_w
    no_shadow(shp)
    return shp


def add_line(slide, x1, y1, x2, y2, color=STEEL, w=Pt(1), dash=None):
    conn = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, x1, y1, x2, y2)
    conn.line.color.rgb = color
    conn.line.width = w
    if dash:
        ln = conn.line._get_or_add_ln()
        d = ln.makeelement(qn('a:prstDash'), {'val': dash})
        ln.append(d)
    no_shadow(conn)
    return conn


def _set_run(run, text, font=FONT_SANS, size=16, bold=False, italic=False, color=INK):
    run.text = text
    run.font.name = font
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color


def add_text(slide, x, y, w, h, text, font=FONT_SANS, size=16, bold=False, italic=False,
             color=INK, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, line_spacing=1.05,
             space_after=0, wrap=True):
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = wrap
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    p = tf.paragraphs[0]
    p.alignment = align
    p.line_spacing = line_spacing
    p.space_after = Pt(space_after)
    run = p.add_run()
    _set_run(run, text, font, size, bold, italic, color)
    return tb


def add_text_with_accent(slide, x, y, w, h, text, accent, font=FONT_SANS, size=16, bold=False,
                          color=INK, accent_color=EMBER, align=PP_ALIGN.LEFT,
                          anchor=MSO_ANCHOR.TOP, line_spacing=1.05):
    """Render `text`, recoloring the first case-insensitive occurrence of `accent` to accent_color.
    This is how the deck's 1%-ember-rule is applied: exactly one accent phrase per slide."""
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    p = tf.paragraphs[0]
    p.alignment = align
    p.line_spacing = line_spacing

    if accent:
        idx = text.lower().find(accent.lower())
    else:
        idx = -1

    if idx == -1:
        run = p.add_run()
        _set_run(run, text, font, size, bold, False, color)
    else:
        pre, mid, post = text[:idx], text[idx:idx + len(accent)], text[idx + len(accent):]
        if pre:
            _set_run(p.add_run(), pre, font, size, bold, False, color)
        _set_run(p.add_run(), mid, font, size, True, False, accent_color)
        if post:
            _set_run(p.add_run(), post, font, size, bold, False, color)
    return tb


def add_bullets(slide, x, y, w, h, items, accent=None, font=FONT_SANS, size=17,
                 color=INK, accent_color=EMBER, line_spacing=1.12, space_after=10,
                 bullet_char="—"):
    """items: list of strings. Bold sub-phrases can be marked in the source with **like this**."""
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0

    accent_used = [False]  # ensure the ember accent is applied at most ONCE across all bullets (1% rule)

    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.LEFT
        p.line_spacing = line_spacing
        p.space_after = Pt(space_after)

        prefix = f"{bullet_char}  "
        _set_run(p.add_run(), prefix, font, size, False, False, STEEL)

        # split on **bold** markers
        segments = []
        buf = ""
        bold_on = False
        j = 0
        while j < len(item):
            if item[j:j + 2] == "**":
                segments.append((buf, bold_on))
                buf = ""
                bold_on = not bold_on
                j += 2
            else:
                buf += item[j]
                j += 1
        segments.append((buf, bold_on))

        for seg_text, is_bold in segments:
            if not seg_text:
                continue
            if accent and not accent_used[0] and accent.lower() in seg_text.lower():
                idx = seg_text.lower().find(accent.lower())
                pre, mid, post = seg_text[:idx], seg_text[idx:idx + len(accent)], seg_text[idx + len(accent):]
                if pre:
                    _set_run(p.add_run(), pre, font, size, is_bold, False, color)
                _set_run(p.add_run(), mid, font, size, True, False, accent_color)
                if post:
                    _set_run(p.add_run(), post, font, size, is_bold, False, color)
                accent_used[0] = True
            else:
                _set_run(p.add_run(), seg_text, font, size, is_bold, False, color)
    return tb


def add_notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def add_footer(slide, page_num, logo_h=Inches(0.34)):
    logo_w = Emu(int(logo_h / LOGO_ASPECT))
    x = MARGIN
    y = SLIDE_H - Inches(0.4) - logo_h
    slide.shapes.add_picture(LOGO_PATH, x, y, width=logo_w, height=logo_h)

    add_text(
        slide, SLIDE_W - MARGIN - Inches(1.2), SLIDE_H - Inches(0.4) - Inches(0.26),
        Inches(1.2), Inches(0.26),
        f"{page_num:02d} / {TOTAL_SLIDES}",
        font=FONT_MONO, size=11, color=STEEL, align=PP_ALIGN.RIGHT,
    )


def add_eyebrow(slide, text, color=EMBER, y=Inches(0.6)):
    add_text(slide, MARGIN, y, Inches(8), Inches(0.32), text.upper(),
              font=FONT_MONO, size=13, bold=True, color=color, line_spacing=1.0)


def placeholder_box(slide, x, y, w, h, label):
    add_rect(slide, x, y, w, h, fill=WHITE, line_color=STEEL, line_w=Pt(1), radius=0.06)
    add_text(slide, x + Inches(0.1), y, w - Inches(0.2), h, label,
              font=FONT_SANS, size=13, color=STEEL, align=PP_ALIGN.CENTER,
              anchor=MSO_ANCHOR.MIDDLE, italic=True)


def status_dot(slide, cx, cy, status):
    """status: 'done' | 'active' | 'next' -> mint / ember / steel-outline"""
    d = Inches(0.22)
    x, y = cx - d / 2, cy - d / 2
    if status == "done":
        add_oval(slide, x, y, d, fill=MINT)
    elif status == "active":
        add_oval(slide, x, y, d, fill=EMBER)
    else:
        add_oval(slide, x, y, d, fill=WHITE, line_color=STEEL, line_w=Pt(1.5))


# ============================================================
# SLIDE-LAYOUT FUNCTIONS
# ============================================================

def title_slide(prs, headline, sub, accent, notes):
    slide = blank_slide(prs, bg=PAPER)

    logo_h = Inches(0.95)
    logo_w = Emu(int(logo_h / LOGO_ASPECT))
    slide.shapes.add_picture(LOGO_PATH, (SLIDE_W - logo_w) / 2, Inches(1.5), width=logo_w, height=logo_h)

    add_text_with_accent(
        slide, Inches(1.2), Inches(3.0), SLIDE_W - Inches(2.4), Inches(1.6),
        headline, accent, font=FONT_SANS, size=38, bold=True, color=INK,
        align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.TOP, line_spacing=1.08,
    )
    add_text(
        slide, Inches(1.6), Inches(4.55), SLIDE_W - Inches(3.2), Inches(0.8),
        sub, font=FONT_SANS, size=18, italic=True, color=STEEL,
        align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.TOP, line_spacing=1.15,
    )
    add_footer(slide, 1)
    add_notes(slide, notes)
    return slide


def content_slide(prs, page_num, eyebrow, headline, body, accent, notes,
                   bg=PAPER, header_arrow=None, accent_in_body=True):
    """Generic slide: eyebrow, headline (or problem->solution header), bullet body."""
    slide = blank_slide(prs, bg=bg)
    add_eyebrow(slide, eyebrow)

    if header_arrow:
        # header_arrow = (problem_text, solution_text) rendered as "Problem → **Solution.**"
        problem_text, solution_text = header_arrow
        tb = slide.shapes.add_textbox(MARGIN, Inches(1.05), SLIDE_W - 2 * MARGIN, Inches(1.5))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        p.line_spacing = 1.1
        _set_run(p.add_run(), problem_text + "  →  ", FONT_SANS, 22, False, False, STEEL)
        r2 = p.add_run()
        is_accent = accent and accent.lower() in solution_text.lower()
        if is_accent:
            idx = solution_text.lower().find(accent.lower())
            pre, mid, post = solution_text[:idx], solution_text[idx:idx + len(accent)], solution_text[idx + len(accent):]
            if pre:
                _set_run(p.add_run(), pre, FONT_SANS, 30, True, False, INK)
            _set_run(p.add_run(), mid, FONT_SANS, 30, True, False, EMBER)
            if post:
                _set_run(p.add_run(), post, FONT_SANS, 30, True, False, INK)
        else:
            _set_run(r2, solution_text, FONT_SANS, 30, True, False, INK)
        body_y = Inches(2.35)
    else:
        add_text_with_accent(slide, MARGIN, Inches(1.05), SLIDE_W - 2 * MARGIN, Inches(1.3),
                              headline, accent, font=FONT_SANS, size=34, bold=True,
                              color=INK, line_spacing=1.05)
        body_y = Inches(2.55)

    if body:
        add_bullets(slide, MARGIN, body_y, SLIDE_W - 2 * MARGIN - Inches(0.4), Inches(3.6),
                    body, accent=(accent if accent_in_body else None), size=18)

    add_footer(slide, page_num)
    add_notes(slide, notes)
    return slide


def loop_slide(prs, page_num, eyebrow, headline, nodes, accent_node, sub, notes):
    slide = blank_slide(prs, bg=WHITE)
    add_eyebrow(slide, eyebrow)
    add_text(slide, MARGIN, Inches(1.05), SLIDE_W - 2 * MARGIN, Inches(0.9), headline,
              font=FONT_SANS, size=34, bold=True, color=INK, line_spacing=1.05)

    import math
    cx0, cy0, R = SLIDE_W / 2, Inches(4.15), Inches(1.85)
    n = len(nodes)
    pos = []
    for i in range(n):
        a = math.radians(-90 + 360 / n * i)
        pos.append((cx0 + R * math.cos(a), cy0 + Emu(int(R * math.sin(a) * 0.82))))

    d = Inches(0.95)
    for i in range(n):
        x1, y1 = pos[i]
        x2, y2 = pos[(i + 1) % n]
        add_line(slide, x1, y1, x2, y2, color=BLUE, w=Pt(1.75))

    for i, name in enumerate(nodes):
        x, y = pos[i]
        is_accent = name == accent_node
        add_oval(slide, x - d / 2, y - d / 2, d,
                  fill=EMBER if is_accent else INK)
        add_text(slide, x - Inches(0.9), y + Inches(0.58), Inches(1.8), Inches(0.35), name,
                  font=FONT_SANS, size=15, bold=True, color=INK, align=PP_ALIGN.CENTER)

    add_text(slide, cx0 - Inches(0.7), cy0 - Inches(0.15), Inches(1.4), Inches(0.3), "repeat",
              font=FONT_MONO, size=12, italic=True, color=STEEL, align=PP_ALIGN.CENTER)

    add_text(slide, MARGIN, Inches(6.55), SLIDE_W - 2 * MARGIN, Inches(0.35), sub,
              font=FONT_SANS, size=16, italic=True, color=STEEL, align=PP_ALIGN.CENTER)

    add_footer(slide, page_num)
    add_notes(slide, notes)
    return slide


def screenshot_grid_slide(prs, page_num, eyebrow, headline, shots, accent, notes):
    slide = blank_slide(prs, bg=WHITE)
    add_eyebrow(slide, eyebrow)
    add_text(slide, MARGIN, Inches(1.05), SLIDE_W - 2 * MARGIN, Inches(0.9), headline,
              font=FONT_SANS, size=34, bold=True, color=INK, line_spacing=1.05)

    n = len(shots)
    gap = Inches(0.35)
    total_w = SLIDE_W - 2 * MARGIN
    box_w = (total_w - gap * (n - 1)) / n
    box_h = Inches(3.4)
    y = Inches(2.35)
    for i, label in enumerate(shots):
        x = MARGIN + i * (box_w + gap)
        placeholder_box(slide, x, y, box_w, box_h, label)

    add_footer(slide, page_num)
    add_notes(slide, notes)
    return slide


def market_slide(prs, page_num, eyebrow, headline, rows, accent, footnote, notes):
    """rows: list of (tag, value, sub) — TAM/SAM/SOM style."""
    slide = blank_slide(prs, bg=WHITE)
    add_eyebrow(slide, eyebrow)
    add_text(slide, MARGIN, Inches(1.05), SLIDE_W - 2 * MARGIN, Inches(1.1), headline,
              font=FONT_SANS, size=32, bold=True, color=INK, line_spacing=1.05)

    # concentric squircles, left
    cx, cy = Inches(3.6), Inches(4.3)
    sizes = [Inches(3.1), Inches(2.05), Inches(1.05)]
    cols = [STEEL, INK, EMBER]
    for i, sz in enumerate(sizes):
        if i < 2:
            add_rect(slide, cx - sz / 2, cy - sz / 2, sz, sz, fill=None, line_color=cols[i], line_w=Pt(2), radius=0.12)
        else:
            add_rect(slide, cx - sz / 2, cy - sz / 2, sz, sz, fill=cols[i], radius=0.12)
    add_text(slide, cx - Inches(0.5), cy - Inches(0.15), Inches(1.0), Inches(0.3), rows[2][0],
              font=FONT_MONO, size=13, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

    ry = Inches(2.3)
    for i, (tag, value, sub) in enumerate(rows):
        color = STEEL if i == 0 else (INK if i == 1 else EMBER)
        tb = slide.shapes.add_textbox(Inches(7.3), ry, Inches(5.3), Inches(0.5))
        tf = tb.text_frame
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        _set_run(p.add_run(), tag + "  ", FONT_MONO, 14, True, False, color)
        _set_run(p.add_run(), value, FONT_MONO, 24, True, False, INK)
        add_text(slide, Inches(7.3), ry + Inches(0.48), Inches(5.3), Inches(0.4), sub,
                  font=FONT_SANS, size=14, color=STEEL)
        ry += Inches(1.05)

    add_text(slide, MARGIN, Inches(6.55), SLIDE_W - 2 * MARGIN, Inches(0.35), footnote,
              font=FONT_SANS, size=12, italic=True, color=STEEL)

    add_footer(slide, page_num)
    add_notes(slide, notes)
    return slide


def timeline_phase_slide(prs, page_num, eyebrow, headline, milestones, notes):
    """milestones: list of (label, status) where status in done/active/next"""
    slide = blank_slide(prs, bg=PAPER)
    add_eyebrow(slide, eyebrow)
    add_text(slide, MARGIN, Inches(1.05), SLIDE_W - 2 * MARGIN, Inches(1.1), headline,
              font=FONT_SANS, size=30, bold=True, color=INK, line_spacing=1.08)

    n = len(milestones)
    start_x = MARGIN + Inches(0.3)
    end_x = SLIDE_W - MARGIN - Inches(0.3)
    step = (end_x - start_x) / (n - 1)
    y = Inches(4.0)

    add_line(slide, start_x, y, end_x, y, color=STEEL, w=Pt(1.5))

    for i, (label, status) in enumerate(milestones):
        x = start_x + step * i
        status_dot(slide, x, y, status)
        add_text(slide, x - Inches(1.0), y + Inches(0.3), Inches(2.0), Inches(0.7), label,
                  font=FONT_SANS, size=14, bold=(status == "active"), color=INK,
                  align=PP_ALIGN.CENTER, line_spacing=1.1)

    add_footer(slide, page_num)
    add_notes(slide, notes)
    return slide


def closing_slide(prs, page_num, headline, body, accent, notes):
    slide = blank_slide(prs, bg=PAPER)
    add_text_with_accent(slide, MARGIN, Inches(1.0), SLIDE_W - 2 * MARGIN, Inches(1.2),
                          headline, accent, font=FONT_SANS, size=32, bold=True, color=INK,
                          line_spacing=1.08)
    add_bullets(slide, MARGIN, Inches(2.5), SLIDE_W - 2 * MARGIN - Inches(0.4), Inches(3.6),
                body, accent=accent, size=18)
    add_footer(slide, page_num)
    add_notes(slide, notes)
    return slide


def quadrant_slide(prs, page_num, eyebrow, headline, quads, accent, notes, bg=WHITE):
    """quads: list of up to 4 (title, body) tuples, rendered as 2x2 or 1x2/1x3 row of cards."""
    slide = blank_slide(prs, bg=bg)
    add_eyebrow(slide, eyebrow)
    add_text(slide, MARGIN, Inches(1.05), SLIDE_W - 2 * MARGIN, Inches(1.1), headline,
              font=FONT_SANS, size=32, bold=True, color=INK, line_spacing=1.05)

    n = len(quads)
    gap = Inches(0.4)
    total_w = SLIDE_W - 2 * MARGIN
    card_w = (total_w - gap * (n - 1)) / n
    card_h = Inches(3.7)
    y = Inches(2.5)
    for i, (title, body_text) in enumerate(quads):
        x = MARGIN + i * (card_w + gap)
        add_rect(slide, x, y, card_w, card_h, fill=WHITE if bg != WHITE else PAPER,
                  line_color=STEEL, line_w=Pt(1), radius=0.06)
        add_text_with_accent(slide, x + Inches(0.25), y + Inches(0.25), card_w - Inches(0.5), Inches(0.5),
                              title, accent, font=FONT_SANS, size=18, bold=True, color=INK)
        add_text(slide, x + Inches(0.25), y + Inches(0.85), card_w - Inches(0.5), card_h - Inches(1.1),
                  body_text, font=FONT_SANS, size=14, color=STEEL, line_spacing=1.2)

    add_footer(slide, page_num)
    add_notes(slide, notes)
    return slide


# ============================================================
# BUILD
# ============================================================

def build():
    prs = new_deck()

    title_slide(
        prs,
        headline="Prove your AI readiness with real work.",
        sub="AI Foundry — the operating system that measures how good you actually are with AI.",
        accent="Prove",
        notes="Everyone says they know AI. Almost no one can prove it. AI Foundry changes that — we measure real AI capability through the real work you already do. I'm [name], founder of AI Foundry.",
    )

    content_slide(
        prs, 2, "The Problem", "Everyone claims AI skills. Nobody can prove them.",
        body=[
            "**Professionals** say “I know AI” — but a certificate proves you watched a video, not that you can do better work.",
            "**Employers** hire for AI capability on pure guesswork. No signal, no proof.",
            "The result: a market full of claims and zero verification.",
        ],
        accent="prove",
        accent_in_body=False,
        notes="There's a credibility gap at the center of the AI economy. Workers can't prove their AI skill; employers can't verify it. Courses and certificates don't help — they measure attendance, not ability. So the most important skill of this decade is completely unverifiable.",
    )

    content_slide(
        prs, 3, "Why Now", "AI skill is the #1 hiring priority — and the least verifiable.",
        body=[
            "AI is reshaping every knowledge job, fast.",
            "“AI proficiency” now tops hiring wishlists across product, engineering, and marketing.",
            "Yet there's no trusted way to measure or prove it. [PLACEHOLDER: 1 stat on AI-skills demand]",
        ],
        accent="[PLACEHOLDER: 1 stat on AI-skills demand]",
        notes="The timing is now. In under two years AI went from novelty to job requirement. Every company wants AI-capable people; every professional wants to prove they're one. Demand for proof is exploding — and nothing credible exists to meet it. That gap is our opening.",
    )

    content_slide(
        prs, 4, "Our Insight", "You can't measure AI skill with a quiz. Only real work reveals it.",
        body=[
            "Courses test recall. Certificates test attendance.",
            "Real capability shows up only in the work — the spec, the code, the campaign.",
            "So we measure the work itself. That's the wedge no one else has.",
        ],
        accent="real work",
        notes="Here's our core insight. AI skill isn't knowing facts about AI — it's producing better outcomes with it. That only shows up in real work. So instead of testing what you remember, we measure what you actually produce. That one shift is the foundation of everything we build.",
    )

    loop_slide(
        prs, 5, "The Solution", "AI Foundry runs on one loop.",
        nodes=["Assess", "Do", "Measure", "Improve", "Prove"],
        accent_node="Prove",
        sub="One continuous system that turns everyday work into measurable, provable growth.",
        notes="AI Foundry is an operating system built on a single loop. You get assessed, you do real work inside the platform, we measure your capability from that work, we help you improve it, and you walk away with proof — then you do it again. Every part of the product feeds this loop. Let me show you the four engines that power it.",
    )

    content_slide(
        prs, 6, "How We Solve It · Measurement", None,
        header_arrow=("No one can prove AI skill", "The Readiness Engine."),
        body=[
            "We score your **real work** across multiple capability dimensions and levels.",
            "Backed by evidence, not self-report.",
            "Honest by design: we show our confidence range and never fake precision.",
        ],
        accent="real work",
        notes="The first engine is measurement — our Readiness Engine. When you do real work, it scores your capability across multiple dimensions, backed by the actual evidence of what you produced. And it's honest: it shows a confidence range, so the score is trustworthy, not theater. This is what finally makes AI skill measurable.",
    )

    content_slide(
        prs, 7, "How We Solve It · Improvement", None,
        header_arrow=("No honest feedback on real work", "The AI Mentor."),
        body=[
            "A grounded AI coach embedded right in your work.",
            "It guides you to improve — it **never does the work for you.**",
            "Every task becomes a chance to level up.",
        ],
        accent="never does the work for you",
        notes="Knowing your score isn't enough — you need to get better. The second engine is the AI Mentor: a coach embedded in your work that gives specific, honest feedback. The critical line — it coaches, it never ghostwrites. It makes you better; it doesn't do it for you. That's what turns measurement into real improvement.",
    )

    content_slide(
        prs, 8, "How We Solve It · Community & Mentors", None,
        header_arrow=("People improve alone", "Pods + expert mentors."),
        body=[
            "Peer **“pods”** anchored to real work — feedback on actual artifacts, not idle chat.",
            "Human **expert mentors** review real work and accelerate growth.",
            "Learning by doing, together — the fastest way to level up and stay motivated.",
        ],
        accent="together",
        notes="People don't improve in isolation. Our third engine is community — but not a noisy forum. Pods are small groups anchored to real work artifacts, where professionals critique each other's actual AI output. On top of that, human expert mentors review real work directly. This is how people learn faster, stay motivated, and keep coming back — and it's something a pure-software tool can't replicate.",
    )

    content_slide(
        prs, 9, "How We Solve It · Proof", None,
        header_arrow=("No trusted proof to show the market", "The Readiness Portfolio."),
        body=[
            "An evidence-backed portfolio of your real, improved work.",
            "A shareable readiness score employers can trust — and **verify.**",
            "Real work → real proof → real hiring signal.",
        ],
        accent="proof",
        notes="Finally, proof. Everything you do produces an evidence-backed portfolio and a readiness score you can show the world — and that employers can actually verify, because it's tied to real work. This closes the loop: your effort becomes a credential that means something, unlike a certificate that means nothing.",
    )

    screenshot_grid_slide(
        prs, 10, "Product In Action", "This isn't a concept. Here's the product.",
        shots=[
            "[ Screenshot: Today\n— the daily home ]",
            "[ Screenshot: Workspace\n— real work + Mentor ]",
            "[ Screenshot: Readiness score\nwith confidence range ]",
            "[ Screenshot: Portfolio ]",
        ],
        accent="score",
        notes="This isn't a concept deck. Here's the working product: your daily home, the workspace where you do and improve real work with the mentor beside you, your readiness score with its honest confidence range, and the portfolio that proves it.",
    )

    content_slide(
        prs, 11, "The Moat", None,
        header_arrow=("Every piece of real work makes us smarter", "The Readiness Graph."),
        body=[
            "With consent, **anonymized** signals from real work across thousands of professionals sharpen our measurement and recommendations.",
            "The more real work flows through, the better — and harder to copy — we get.",
            "A data flywheel a competitor starting today can't replicate.",
        ],
        accent="smarter",
        notes="Here's why this compounds. Every piece of real work — with consent and fully anonymized — feeds a Readiness Graph that makes our scoring and recommendations smarter over time. A competitor can copy our features, but not the years of real-work data behind our measurement. The more people use us, the wider that moat gets.",
    )

    content_slide(
        prs, 12, "Who It's For", "Built first for the roles AI is reshaping fastest.",
        body=[
            "Launch ICP: **Product Managers, Developers, Marketers.**",
            "High AI-adoption, high career stakes, and clear real-work artifacts to measure.",
            "Expansion path: every knowledge worker → whole teams → companies.",
        ],
        accent="first",
        notes="We start where the pain is sharpest and the work is measurable: PMs, developers, and marketers. These roles are being reshaped by AI right now, the career stakes are high, and their work — specs, code, campaigns — is perfect to measure. From there we expand to every knowledge worker, then to teams and enterprises.",
    )

    market_slide(
        prs, 13, "Market", "A large, fast-growing market where AI upskilling meets hiring.",
        rows=[
            ("TAM", "[PLACEHOLDER]", "global AI-upskilling + professional credentialing + hiring assessment"),
            ("SAM", "[PLACEHOLDER]", "knowledge professionals in our launch roles/geographies"),
            ("SOM", "[PLACEHOLDER]", "reachable in the first [X] years"),
        ],
        accent="[PLACEHOLDER]",
        footnote="Fill with your real, defensible TAM/SAM/SOM figures before presenting.",
        notes="We sit at the intersection of three growing markets — AI upskilling, professional credentialing, and hiring assessment — each large on its own. The tailwind is simple: as AI becomes mandatory, the market for proving AI capability grows with it.",
    )

    content_slide(
        prs, 14, "Business Model", "Simple, honest monetization.",
        body=[
            "**Free** — your first full Loop is always free. No paywall on proving value.",
            "**Pro / Pro+** — deeper practice, unlimited projects, faster guidance. [PLACEHOLDER pricing]",
            "**Later** — enterprise team seats + verified certification.",
        ],
        accent="Free",
        notes="Monetization is straightforward and honest. Your first full loop — assess to proof — is always free, so you feel the value before you pay. Individuals upgrade to Pro and Pro+ for deeper practice. Then enterprise teams pay for team readiness, and verified certification becomes a premium credential. Multiple expanding revenue lines, all from the same loop.",
    )

    content_slide(
        prs, 15, "Go-To-Market", "Bottom-up: professionals first, enterprises next.",
        body=[
            "Individual professionals adopt via community + content + the free Loop.",
            "Public portfolios and pods drive organic word-of-mouth — every proven user is a billboard.",
            "Land in individuals → expand into their teams → sell to their companies.",
        ],
        accent="bottom-up",
        notes="We grow bottom-up. Individual professionals come in through content, community, and the free loop. Their public portfolios pull in peers — every proven user advertises us. Then we expand from individuals into their teams and land enterprise deals from the inside. It's the Figma and Notion motion, applied to AI readiness.",
    )

    timeline_phase_slide(
        prs, 16, "Where We Are Today", "We've de-risked the hard thinking. Now we're building and validating.",
        milestones=[
            ("Ideation", "done"),
            ("Full documentation\n& architecture", "done"),
            ("Prototype\n(~50% built)", "active"),
            ("Market validation\n(live)", "active"),
            ("Launch", "next"),
        ],
        notes="Here's exactly where we are — honestly. The concept is validated, and the entire product, design, and engineering blueprint is already written — the hard thinking is done and de-risked. The prototype is about half-built, and we're actively validating real demand with professionals on social right now. Next milestone: launch. We're not selling an idea — we're mid-build with the full map already drawn.",
    )

    quadrant_slide(
        prs, 17, "Roadmap & Vision", "From a tool for professionals to the global standard for AI readiness.",
        quads=[
            ("Wave 1 — MVP", "PMs, Developers, Marketers."),
            ("Wave 2", "Verified certification + mentor/creator tools."),
            ("Wave 3", "Enterprise team readiness."),
            ("Vision", "The trusted global standard for how AI capability is measured and proven."),
        ],
        accent="standard",
        notes="Our roadmap builds toward one thing. First, nail the individual experience for our three roles. Then add verified certification and open the platform to mentors and creators. Then enterprise team readiness. The end state: when any company or person wants to know how AI-ready someone is, they check AI Foundry — the way you check a credit score today.",
        bg=PAPER,
    )

    closing_slide(
        prs, 18, "We don't teach AI — we measure and prove it, through real work.",
        body=[
            "**Team:** [PLACEHOLDER — founder(s) + key bios: why you're the ones to build this]",
            "**The Ask:** raising [PLACEHOLDER $X] to reach [PLACEHOLDER milestones] over [PLACEHOLDER runway].",
            "Join us in building the **trust layer** for the AI economy.",
        ],
        accent="prove",
        notes="[Introduce yourself and team credibly — your unfair advantage.] We're raising [X] to finish the prototype, launch to our first professionals, and prove the loop with real users over the next [runway]. If you believe the AI economy needs a trust layer — a way to actually prove capability — that's exactly what we're building. We don't teach AI. We measure and prove it, through real work. Thank you.",
    )

    out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "AI_Foundry_Pitch_Deck.pptx")
    prs.save(out_path)
    print(f"Saved: {out_path}")


if __name__ == "__main__":
    build()
