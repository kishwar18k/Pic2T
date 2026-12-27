from services.ocr_service import extract_text_from_image


image_path = "image.png"

with open(image_path, "rb") as file:
    image_bytes = file.read()

text = extract_text_from_image(image_bytes)

print("\nExtracted Text:")
print("--------------------")
print(text)