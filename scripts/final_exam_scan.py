"""Clean the repeated printing over a study copy of a final-exam page."""
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

# Give dark strokes and their antialiased edges priority over the pale imprint.
LIGHT_INK = [min(255, max(0, (value - 155) * 255 // 42)) for value in range(256)]
CORNER_INK = [min(255, max(0, (value - 85) * 255 // 48)) for value in range(256)]


def clean_scan(bitmap, diagonal, first_page_marks):
    width, height = bitmap.size
    landscape = width > height
    left_edge, right_edge = (.152, .813) if landscape else (.231, .754)
    grayscale = ImageOps.grayscale(bitmap)
    neighboring_ink = grayscale.filter(ImageFilter.MinFilter(3))
    artwork = diagonal.resize(bitmap.size, Image.Resampling.BILINEAR)
    light_ink = neighboring_ink.point(LIGHT_INK)
    opacity = ImageChops.multiply(artwork, light_ink)
    # Stop the corner masks above any long rule through the middle of the sheet.
    top = round(height * .071)
    band = grayscale.crop((round(width * .24), 0, round(width * .76), top + 1))
    for row in range(band.height):
        if sum(band.crop((0, row, band.width, row + 1)).histogram()[:155]) > band.width * .45:
            top = max(0, row - 3)
            break
    for left, right in ((0, round(width * left_edge)), (round(width * right_edge), width)):
        box = (left, 0, right, top + 1)
        opacity.paste(neighboring_ink.crop(box).point(CORNER_INK), box)
    draw = ImageDraw.Draw(opacity)
    for box in first_page_marks:
        pixels = tuple(round(value * size / 10000)
                       for value, size in zip(box, (width, height, width, height)))
        draw.rectangle(pixels, fill=255)
    bitmap.paste('white', (0, 0, width, height), opacity)
    return bitmap
