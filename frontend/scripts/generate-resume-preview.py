"""Render the private resume PDF to public preview images + manifest.

Run after replacing private/resume.pdf:
    pip install PyMuPDF
    python scripts/generate-resume-preview.py

Visitors only ever receive these page images; the original PDF stays in
private/ and is served solely by the password-protected download endpoint.
"""

import json
from pathlib import Path

import fitz  # PyMuPDF

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "private" / "resume.pdf"
OUTPUT_DIR = ROOT / "public" / "resume-preview"
DPI = 170
JPEG_QUALITY = 82


def main() -> None:
    if not PDF_PATH.exists():
        raise SystemExit(f"Resume PDF not found: {PDF_PATH}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for stale in OUTPUT_DIR.glob("page-*.jpg"):
        stale.unlink()

    pages = []
    with fitz.open(PDF_PATH) as document:
        for index, page in enumerate(document, start=1):
            pixmap = page.get_pixmap(dpi=DPI)
            target = OUTPUT_DIR / f"page-{index}.jpg"
            target.write_bytes(pixmap.tobytes("jpeg", jpg_quality=JPEG_QUALITY))
            pages.append(f"/resume-preview/page-{index}.jpg")
            print(f"page {index}: {target} ({pixmap.width}x{pixmap.height})")

    manifest = OUTPUT_DIR / "manifest.json"
    manifest.write_text(json.dumps({"pages": pages}, indent=2) + "\n", encoding="utf-8")
    print(f"manifest: {manifest} ({len(pages)} page(s))")


if __name__ == "__main__":
    main()
