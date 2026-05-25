"""Module 2: Face Detection & Face Cropping API Route"""
import os
from fastapi import APIRouter, UploadFile, File, HTTPException
from utils.image_utils import save_upload_file, draw_bounding_boxes, crop_faces
from utils.model_utils import detect_faces

router = APIRouter()


@router.post("/detect-face")
async def detect_face_api(
    file: UploadFile = File(..., description="Image file for face detection"),
):
    """
    Detect human faces in an uploaded image using YOLOv8-face model.

    Returns:
    - Detection image with bounding boxes
    - Cropped face images
    - Number of faces detected
    - Confidence scores
    """
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/webp", "image/bmp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}. Allowed: {', '.join(allowed_types)}",
        )

    try:
        # Save uploaded file
        input_path = await save_upload_file(file)

        # Detect faces using YOLO model
        faces = detect_faces(input_path)

        if not faces:
            return {
                "success": True,
                "message": "No faces detected",
                "face_count": 0,
                "original_image_url": f"/uploads/{os.path.basename(input_path)}",
                "detection_image_url": None,
                "cropped_faces": [],
                "faces": [],
            }

        # Draw bounding boxes on the image
        detection_path = draw_bounding_boxes(input_path, faces)

        # Crop detected faces
        cropped_filenames = crop_faces(input_path, faces)

        # Build response URLs
        original_url = f"/uploads/{os.path.basename(input_path)}"
        detection_url = f"/outputs/{os.path.basename(detection_path)}"
        cropped_urls = [f"/outputs/{fname}" for fname in cropped_filenames]

        # Prepare face details
        face_details = []
        for i, face in enumerate(faces):
            face_details.append({
                "face_id": i + 1,
                "bbox": face["bbox"],
                "confidence": round(face["confidence"], 4),
            })

        return {
            "success": True,
            "message": f"Detected {len(faces)} face(s)",
            "face_count": len(faces),
            "original_image_url": original_url,
            "detection_image_url": detection_url,
            "cropped_faces": cropped_urls,
            "faces": face_details,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error detecting faces: {str(e)}")
