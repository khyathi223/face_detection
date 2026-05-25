"""Utility functions for image processing operations"""
import os
import uuid
import cv2
import numpy as np
from PIL import Image
from fastapi import UploadFile


async def save_upload_file(upload_file: UploadFile, directory: str = "uploads") -> str:
    """Save an uploaded file and return the file path"""
    os.makedirs(directory, exist_ok=True)
    file_extension = os.path.splitext(upload_file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(directory, unique_filename)

    contents = await upload_file.read()
    with open(file_path, "wb") as f:
        f.write(contents)

    return file_path


def resize_image(input_path: str, width: int, height: int, output_dir: str = "outputs") -> dict:
    """Resize image using OpenCV/Pillow and return result info"""
    os.makedirs(output_dir, exist_ok=True)

    # Open image with Pillow for better quality
    img = Image.open(input_path)
    original_width, original_height = img.size

    # Resize using Pillow with high-quality resampling
    resized_img = img.resize((width, height), Image.Resampling.LANCZOS)

    # Save resized image
    filename = os.path.basename(input_path)
    name, ext = os.path.splitext(filename)
    output_filename = f"{name}_resized_{width}x{height}{ext}"
    output_path = os.path.join(output_dir, output_filename)
    resized_img.save(output_path, quality=95)

    return {
        "original_dimensions": {"width": original_width, "height": original_height},
        "resized_dimensions": {"width": width, "height": height},
        "output_path": output_path,
        "output_filename": output_filename,
    }


def validate_dimensions(width: int, height: int) -> tuple[bool, str]:
    """Validate image dimensions"""
    if width <= 0 or height <= 0:
        return False, "Width and height must be positive integers"
    if width > 10000 or height > 10000:
        return False, "Dimensions cannot exceed 10000 pixels"
    return True, "Valid dimensions"


def draw_bounding_boxes(image_path: str, boxes: list, output_dir: str = "outputs") -> str:
    """Draw bounding boxes on an image and save it"""
    os.makedirs(output_dir, exist_ok=True)
    img = cv2.imread(image_path)

    for box in boxes:
        x1, y1, x2, y2 = box["bbox"]
        label = box.get("label", "")
        confidence = box.get("confidence", 0)
        color = box.get("color", (0, 255, 0))

        # Draw rectangle
        cv2.rectangle(img, (x1, y1), (x2, y2), color, 2)

        # Draw label background
        label_text = f"{label} {confidence:.1%}" if label else f"{confidence:.1%}"
        (text_width, text_height), baseline = cv2.getTextSize(
            label_text, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2
        )
        cv2.rectangle(
            img,
            (x1, y1 - text_height - 10),
            (x1 + text_width, y1),
            color,
            -1,
        )
        cv2.putText(
            img,
            label_text,
            (x1, y1 - 5),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 0, 0),
            2,
        )

    filename = os.path.basename(image_path)
    name, ext = os.path.splitext(filename)
    output_filename = f"{name}_detected{ext}"
    output_path = os.path.join(output_dir, output_filename)
    cv2.imwrite(output_path, img)

    return output_path


def crop_faces(image_path: str, boxes: list, output_dir: str = "outputs") -> list:
    """Crop faces from an image based on bounding boxes"""
    os.makedirs(output_dir, exist_ok=True)
    img = cv2.imread(image_path)
    cropped_paths = []

    for i, box in enumerate(boxes):
        x1, y1, x2, y2 = box["bbox"]
        # Add small padding
        h, w = img.shape[:2]
        pad = 10
        x1 = max(0, x1 - pad)
        y1 = max(0, y1 - pad)
        x2 = min(w, x2 + pad)
        y2 = min(h, y2 + pad)

        cropped = img[y1:y2, x1:x2]

        filename = os.path.basename(image_path)
        name, ext = os.path.splitext(filename)
        crop_filename = f"{name}_face_{i + 1}{ext}"
        crop_path = os.path.join(output_dir, crop_filename)
        cv2.imwrite(crop_path, cropped)
        cropped_paths.append(crop_filename)

    return cropped_paths


def get_image_dimensions(image_path: str) -> dict:
    """Get image dimensions using Pillow"""
    with Image.open(image_path) as img:
        return {"width": img.size[0], "height": img.size[1]}
