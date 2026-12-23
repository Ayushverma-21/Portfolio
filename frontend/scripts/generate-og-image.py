"""Create the branded 1200x630 social preview image.

Run after changing the portrait, brand palette, or display copy:
    python scripts/generate-og-image.py

Output: public/og-image.png (served at https://www.ayushverma.me/og-image.png).
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUTPUT = PUBLIC / "og-image.png"
PORTRAIT = PUBLIC / "portrait.png"

WIDTH, HEIGHT = 1200, 630
FONT_DIR = Path("C:/Windows/Fonts")

DISPLAY_FONTS = ["georgiab.ttf", "georgia.ttf", "timesbd.ttf"]
SANS_FONTS = ["segoeuib.ttf", "arialbd.ttf"]
SANS_REGULAR_FONTS = ["segoeui.ttf", "arial.ttf"]


def load_font(candidates, size):
    for name in candidates:
        path = FONT_DIR / name
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def lerp(start, end, t):
    return tuple(round(a + (b - a) * t) for a, b in zip(start, end))


def make_gradient():
    # Matches the hero palette: deep burnt -> burnt orange.
    left = (168, 51, 18)
    right = (200, 70, 27)
    image = Image.new("RGB", (WIDTH, HEIGHT), left)
    pixels = image.load()
    for x in range(WIDTH):
        t = x / (WIDTH - 1)
        # Slightly diagonal feel by blending a vertical darkening overlay.
        base = lerp(left, right, t)
        for y in range(HEIGHT):
            shade = 1.0 - (y / HEIGHT) * 0.10
            pixels[x, y] = tuple(max(0, min(255, round(c * shade))) for c in base)
    return image


def draw_tracked_text(draw, xy, text, font, fill, tracking=0):
    x, y = xy
    for char in text:
        draw.text((x, y), char, font=font, fill=fill)
        width = draw.textlength(char, font=font)
        x += width + tracking
    return x


def main():
    if not PORTRAIT.exists():
        raise SystemExit(f"Missing portrait: {PORTRAIT}")

    canvas = make_gradient().convert("RGBA")

    # Soft radial glow behind the portrait.
    glow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_draw.ellipse((650, -160, 1290, 620), fill=(255, 210, 160, 42))
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    canvas = Image.alpha_composite(canvas, glow)

    draw = ImageDraw.Draw(canvas)

    # Large low-opacity monogram/watermark, echoing the hero watermark.
    watermark_font = load_font(DISPLAY_FONTS, 430)
    watermark_layer = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    watermark_draw = ImageDraw.Draw(watermark_layer)
    watermark_draw.text((555, 108), "AV", font=watermark_font, fill=(255, 255, 255, 20))
    canvas = Image.alpha_composite(canvas, watermark_layer)
    draw = ImageDraw.Draw(canvas)

    # Inset hairline frame for a finished editorial badge feel.
    draw.rounded_rectangle((28, 28, WIDTH - 28, HEIGHT - 28), radius=18, outline=(255, 255, 255, 58), width=2)

    # Left editorial block.
    left_x = 76
    eyebrow_font = load_font(SANS_FONTS, 18)
    draw_tracked_text(draw, (left_x, 78), "SOFTWARE ENGINEER", eyebrow_font, (255, 238, 226, 228), tracking=4.2)

    name_font = load_font(DISPLAY_FONTS, 104)
    draw.text((left_x - 4, 112), "AYUSH", font=name_font, fill=(255, 255, 255, 255))
    draw.text((left_x - 4, 214), "VERMA", font=name_font, fill=(255, 255, 255, 255))

    # Accent rule.
    draw.rounded_rectangle((left_x, 344, left_x + 108, 349), radius=2, fill=(255, 236, 222, 235))

    role_font = load_font(SANS_FONTS, 30)
    draw.text((left_x, 374), "Java Developer & Full-Stack Engineer", font=role_font, fill=(255, 247, 241, 255))

    stack_font = load_font(SANS_REGULAR_FONTS, 22)
    draw.text(
        (left_x, 422),
        "Java  ·  Spring Boot  ·  React  ·  REST APIs  ·  AWS",
        font=stack_font,
        fill=(255, 239, 228, 228),
    )

    # Bottom line: preferred domain + portfolio label.
    draw.line((left_x, 526, 520, 526), fill=(255, 255, 255, 58), width=2)
    domain_font = load_font(SANS_FONTS, 23)
    draw.text((left_x, 546), "www.ayushverma.me", font=domain_font, fill=(255, 255, 255, 255))
    label_font = load_font(SANS_FONTS, 17)
    label = "PORTFOLIO"
    label_width = sum(draw.textlength(c, font=label_font) for c in label) + 4.0 * (len(label) - 1)
    draw_tracked_text(draw, (520 - label_width, 550), label, label_font, (255, 232, 216, 205), tracking=4.0)

    # Portrait: existing transparent headshot, right-aligned to the bottom edge.
    with Image.open(PORTRAIT) as raw_portrait:
        portrait = raw_portrait.convert("RGBA")
        target_height = 610
        scale = target_height / portrait.height
        target_width = round(portrait.width * scale)
        portrait = portrait.resize((target_width, target_height), Image.Resampling.LANCZOS)
        portrait_x = WIDTH - target_width - 28
        portrait_y = HEIGHT - target_height + 18

        shadow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        shadow_draw = ImageDraw.Draw(shadow)
        # Soft floor shadow behind the right side.
        shadow_draw.ellipse((705, 520, 1210, 655), fill=(72, 20, 6, 125))
        shadow = shadow.filter(ImageFilter.GaussianBlur(34))
        canvas = Image.alpha_composite(canvas, shadow)
        canvas.alpha_composite(portrait, (portrait_x, portrait_y))

    # Slight overall bottom vignette for text legibility against the portrait.
    vignette = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    vignette_draw = ImageDraw.Draw(vignette)
    for y in range(470, HEIGHT):
        alpha = round(((y - 470) / (HEIGHT - 470)) ** 1.6 * 42)
        vignette_draw.line((0, y, WIDTH, y), fill=(70, 18, 5, alpha))
    canvas = Image.alpha_composite(canvas, vignette)

    canvas.convert("RGB").save(OUTPUT, "PNG", optimize=True)
    print(f"Wrote {OUTPUT} ({WIDTH}x{HEIGHT}, {OUTPUT.stat().st_size:,} B)")


if __name__ == "__main__":
    main()
