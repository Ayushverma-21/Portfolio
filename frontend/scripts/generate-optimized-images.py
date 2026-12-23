"""Generate responsive AVIF and WebP variants for raster portfolio images.

Run after replacing any source raster in public/:
    python scripts/generate-optimized-images.py

The original files stay in public/ as the final <img> fallback, while modern
browsers pick AVIF/WebP through <picture> sources. Widths and output paths
must stay in sync with frontend/src/utils/imageSources.js.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUTPUT = PUBLIC / "images"

# (source relative to public/, output base relative to public/images/, widths)
TARGETS = [
    ("logo.png", "logo", [160, 320, 480]),
    ("logo-ink.png", "logo-ink", [160, 320, 480]),
    ("portrait.png", "portrait", [48, 96, 480, 768, 1024, 1254]),
    ("trackmyfin.png", "trackmyfin", [480, 720, 1050]),
    ("techmart.png", "techmart", [640, 1024, 1536, 1917]),
    (
        "certificates/certifications/eduskills-google-ai-ml.png",
        "certificates/eduskills-google-ai-ml",
        [480, 800, 1200],
    ),
    (
        "certificates/certifications/infosys-foundation-finishing-school-ai-certificate.png",
        "certificates/infosys-foundation-finishing-school-ai-certificate",
        [480, 800, 1200],
    ),
    (
        "certificates/certifications/java-full-stack-virtual-internship.png",
        "certificates/java-full-stack-virtual-internship",
        [480, 720, 910],
    ),
    ("resume-preview/page-1.jpg", "resume-preview/page-1", [640, 900, 1406]),
]

AVIF_QUALITY = 58
WEBP_QUALITY = 82


def resized(image: Image.Image, width: int) -> Image.Image:
    if image.width == width:
        return image.copy()
    height = max(1, round(image.height * width / image.width))
    return image.resize((width, height), Image.Resampling.LANCZOS)


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    total_original = 0
    total_generated = 0
    count = 0

    for source_rel, output_base, widths in TARGETS:
        source_path = PUBLIC / source_rel
        if not source_path.exists():
            raise SystemExit(f"Missing source image: {source_path}")

        with Image.open(source_path) as opened:
            image = opened.convert("RGBA") if opened.mode in ("RGBA", "LA", "P") else opened.convert("RGB")
            original_size = source_path.stat().st_size
            total_original += original_size
            print(f"\n{source_rel} ({image.width}x{image.height}, {original_size:,} B)")

            for width in widths:
                variant = resized(image, width)
                width = min(width, image.width)
                for extension, options in (
                    ("avif", {"quality": AVIF_QUALITY, "speed": 4}),
                    ("webp", {"quality": WEBP_QUALITY, "method": 6}),
                ):
                    target = OUTPUT / f"{output_base}-{width}.{extension}"
                    target.parent.mkdir(parents=True, exist_ok=True)
                    variant.save(target, extension.upper(), **options)
                    size = target.stat().st_size
                    total_generated += size
                    count += 1
                    print(f"  {target.relative_to(PUBLIC)}  {variant.width}x{variant.height}  {size:,} B")

    # 180x180 home-screen icon matching the existing brand favicon.
    favicon_path = PUBLIC / "favicon.png"
    apple_icon_path = PUBLIC / "apple-touch-icon.png"
    if favicon_path.exists():
        with Image.open(favicon_path) as favicon:
            icon = favicon.convert("RGBA").resize((180, 180), Image.Resampling.LANCZOS)
            # Apple touch icons should be opaque; this favicon is already square.
            background = Image.new("RGB", (180, 180), "#b83d20")
            background.paste(icon, mask=icon.getchannel("A"))
            background.save(apple_icon_path, "PNG", optimize=True)
        print(f"\napple-touch-icon.png 180x180  {apple_icon_path.stat().st_size:,} B")

    print(f"\nGenerated {count} responsive files ({total_generated:,} B total).")


if __name__ == "__main__":
    main()
