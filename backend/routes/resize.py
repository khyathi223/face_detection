"""Module 1: Image Resizer API Route"""
import os
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from utils.image_utils import save_upload_file, resize_image, validate_dimensions

router = APIRouter()


@router.post("/resize-image")
async def resize_image_api(
    file: UploadFile = File(..., description="Image file to resize"),
    width: int = Form(..., description="Target width in pixels"),
    height: int = Form(..., description="Target height in pixels"),
):
    """
    Resize an uploaded image to the specified width and height.

    Returns original and resized dimensions, and paths to both images.
    """
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}. Allowed: {', '.join(allowed_types)}",
        )

    # Validate dimensions
    is_valid, message = validate_dimensions(width, height)
    if not is_valid:
        raise HTTPException(status_code=400, detail=message)

    try:
        # Save uploaded file
        input_path = await save_upload_file(file)

        # Resize image
        result = resize_image(input_path, width, height)

        # Build URLs for frontend
        base_url = "/outputs"
        resized_url = f"{base_url}/{result['output_filename']}"
        original_url = f"/uploads/{os.path.basename(input_path)}"

        return {
            "success": True,
            "message": "Image resized successfully",
            "original_image_url": original_url,
            "resized_image_url": resized_url,
            "original_dimensions": result["original_dimensions"],
            "resized_dimensions": result["resized_dimensions"],
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error resizing image: {str(e)}")
