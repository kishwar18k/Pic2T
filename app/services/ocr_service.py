import pytesseract

from PIL import (
    Image,
    ImageOps,
    ImageEnhance,
    ImageFilter
)
import os
import shutil
from io import BytesIO
from pytesseract import Output


if os.name == "nt":
    pytesseract.pytesseract.tesseract_cmd = (
        r"C:\Users\ytsub\AppData\Local\Programs\Tesseract-OCR\tesseract.exe"
    )
else:
    pytesseract.pytesseract.tesseract_cmd = (
        shutil.which("tesseract") or "/usr/bin/tesseract"
    )
    

def preprocess_image(image):

    # Correct image orientation
    image = ImageOps.exif_transpose(image)

    # Convert to grayscale
    gray = ImageOps.grayscale(image)

    # Upscale small images
    width, height = gray.size

    if max(width, height) < 1600:
        scale = min(2, 1600 / max(width, height))
        gray = gray.resize(
            (int(width * scale), int(height * scale)),
            Image.Resampling.LANCZOS
        )

    # Generate different preprocessing versions
    images = []

    # Version 1: Original grayscale
    images.append(gray)

    # Version 2: Improved contrast
    contrast = ImageOps.autocontrast(gray)
    images.append(contrast)

    # Version 3: Sharpened image
    sharpened = ImageEnhance.Sharpness(
        contrast
    ).enhance(2)

    images.append(sharpened)

    # Version 4: Binary threshold
    threshold = contrast.point(
        lambda p: 255 if p > 170 else 0
    )

    images.append(threshold)

    # Version 5: Inverted threshold
    images.append(ImageOps.invert(threshold))

    return images


def extract_text_from_image(image_bytes: bytes) -> str:

    image = Image.open(
        BytesIO(image_bytes)
    ).convert("RGB")

    processed_images = preprocess_image(image)

    best_text = ""
    best_confidence = -1

    # Try different preprocessing images
    for processed_image in processed_images:

        # Try different page segmentation modes
        for psm in [6, 11]:

            config = f"--oem 3 --psm {psm}"

            result = pytesseract.image_to_data(
                processed_image,
                lang="eng",
                config=config,
                output_type=Output.DICT
            )

            words = []
            confidences = []

            for i, word in enumerate(result["text"]):

                word = word.strip()

                try:
                    confidence = float(result["conf"][i])
                except ValueError:
                    continue

                if word and confidence >= 0:
                    words.append(word)
                    confidences.append(confidence)

            if not words:
                continue

            # Calculate average OCR confidence
            average_confidence = (
                sum(confidences) / len(confidences)
            )

            # Reconstruct text lines
            lines = {}

            for i, word in enumerate(words):
                # We use corresponding original indexes below
                pass

            # Rebuild using original OCR data
            for i, word in enumerate(result["text"]):

                word = word.strip()

                if not word:
                    continue

                try:
                    confidence = float(result["conf"][i])
                except ValueError:
                    continue

                if confidence < 0:
                    continue

                line_key = (
                    result["block_num"][i],
                    result["par_num"][i],
                    result["line_num"][i]
                )

                lines.setdefault(line_key, []).append(word)

            extracted_text = "\n".join(
                " ".join(line_words)
                for line_words in lines.values()
            )

            if average_confidence > best_confidence:
                best_confidence = average_confidence
                best_text = extracted_text

    return best_text.strip()


if __name__ == "__main__":

    image_path = "image.png"

    with open(image_path, "rb") as file:
        image_bytes = file.read()

    text = extract_text_from_image(image_bytes)

    print("\nExtracted Text:")
    print("--------------------")
    print(text)