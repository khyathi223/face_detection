"""Module 3: Person Identification & Face Verification API Route"""
import os
import json
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from utils.image_utils import save_upload_file, draw_bounding_boxes
from utils.model_utils import detect_persons, detect_faces, get_face_embedding, cosine_similarity

router = APIRouter()

# Path to store registered person embeddings
EMBEDDINGS_FILE = os.path.join("data", "embeddings.json")


def _load_embeddings() -> dict:
    """Load stored face embeddings from JSON file"""
    if os.path.exists(EMBEDDINGS_FILE):
        with open(EMBEDDINGS_FILE, "r") as f:
            return json.load(f)
    return {}


def _save_embeddings(embeddings: dict):
    """Save face embeddings to JSON file"""
    os.makedirs(os.path.dirname(EMBEDDINGS_FILE), exist_ok=True)
    with open(EMBEDDINGS_FILE, "w") as f:
        json.dump(embeddings, f, indent=2)


@router.post("/register-person")
async def register_person_api(
    name: str = Form(..., description="Person's name"),
    files: list[UploadFile] = File(..., description="Face images for registration"),
):
    """
    Register a person with their face images.

    Generates face embeddings from uploaded images and stores them
    for later verification.
    """
    if not name or not name.strip():
        raise HTTPException(status_code=400, detail="Name is required")

    name = name.strip()

    # Validate file types
    allowed_types = ["image/jpeg", "image/png", "image/webp", "image/bmp"]
    for file in files:
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type: {file.content_type}",
            )

    try:
        embeddings = _load_embeddings()

        # Initialize person entry if not exists
        if name not in embeddings:
            embeddings[name] = {"embeddings": [], "image_count": 0}

        new_embeddings = []
        for file in files:
            # Save uploaded file
            input_path = await save_upload_file(file)

            # Get face embedding
            embedding = get_face_embedding(input_path)
            if embedding is not None:
                new_embeddings.append(embedding)
                embeddings[name]["image_count"] += 1

        if not new_embeddings:
            raise HTTPException(
                status_code=400,
                detail="No valid face found in uploaded images. Please upload clear face images.",
            )

        # Store embeddings
        embeddings[name]["embeddings"].extend(new_embeddings)
        _save_embeddings(embeddings)

        return {
            "success": True,
            "message": f"Successfully registered {name} with {len(new_embeddings)} face embedding(s)",
            "name": name,
            "total_embeddings": len(embeddings[name]["embeddings"]),
            "new_embeddings_added": len(new_embeddings),
            "registered_persons": list(embeddings.keys()),
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error registering person: {str(e)}")


@router.post("/verify-person")
async def verify_person_api(
    file: UploadFile = File(..., description="Image for person verification"),
    threshold: float = Form(0.5, description="Matching confidence threshold (0-1)"),
):
    """
    Verify/identify persons in an uploaded image.

    Detects persons and faces, then compares face embeddings against
    registered persons to identify them.
    """
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/webp", "image/bmp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}",
        )

    try:
        # Save uploaded file
        input_path = await save_upload_file(file)

        # Load registered embeddings
        embeddings_db = _load_embeddings()

        # Detect persons using YOLOv8
        persons = detect_persons(input_path)

        # Detect faces using YOLOv8-face
        faces = detect_faces(input_path)

        # Identify each detected face
        identified_persons = []
        all_boxes = []

        # Add person bounding boxes
        for person in persons:
            all_boxes.append({
                "bbox": person["bbox"],
                "label": "Person",
                "confidence": person["confidence"],
                "color": (255, 165, 0),  # Orange
            })

        # Process each face for identification
        for i, face in enumerate(faces):
            # Get face region
            x1, y1, x2, y2 = face["bbox"]

            # Crop face for embedding
            import cv2
            img = cv2.imread(input_path)
            h, w = img.shape[:2]
            pad = 10
            fx1 = max(0, x1 - pad)
            fy1 = max(0, y1 - pad)
            fx2 = min(w, x2 + pad)
            fy2 = min(h, y2 + pad)

            cropped_face = img[fy1:fy2, fx1:fx2]

            # Save cropped face temporarily for embedding
            temp_face_path = os.path.join("outputs", f"temp_face_{i}.jpg")
            cv2.imwrite(temp_face_path, cropped_face)

            # Get embedding for the cropped face
            face_embedding = get_face_embedding(temp_face_path)

            # Compare with registered persons
            best_match = None
            best_score = 0.0

            if face_embedding is not None and embeddings_db:
                for person_name, person_data in embeddings_db.items():
                    for stored_embedding in person_data["embeddings"]:
                        score = cosine_similarity(face_embedding, stored_embedding)
                        if score > best_score:
                            best_score = score
                            best_match = person_name

            # Determine identification result
            if best_match and best_score >= threshold:
                label = best_match
                confidence = best_score
            else:
                label = "Unknown Person"
                confidence = face["confidence"]

            identified_persons.append({
                "face_id": i + 1,
                "bbox": face["bbox"],
                "identified_as": label,
                "confidence": round(confidence, 4),
                "is_known": best_match is not None and best_score >= threshold,
            })

            # Add face box with identification label
            all_boxes.append({
                "bbox": face["bbox"],
                "label": label,
                "confidence": confidence,
                "color": (0, 255, 0) if label != "Unknown Person" else (0, 0, 255),
            })

            # Clean up temp file
            if os.path.exists(temp_face_path):
                os.remove(temp_face_path)

        # Draw all bounding boxes
        if all_boxes:
            detection_path = draw_bounding_boxes(input_path, all_boxes)
            detection_url = f"/outputs/{os.path.basename(detection_path)}"
        else:
            detection_url = None

        original_url = f"/uploads/{os.path.basename(input_path)}"

        return {
            "success": True,
            "message": f"Detected {len(persons)} person(s) and {len(faces)} face(s)",
            "original_image_url": original_url,
            "detection_image_url": detection_url,
            "person_count": len(persons),
            "face_count": len(faces),
            "identified_persons": identified_persons,
            "registered_persons": list(embeddings_db.keys()),
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error verifying person: {str(e)}")


@router.get("/registered-persons")
async def get_registered_persons():
    """Get list of all registered persons"""
    embeddings = _load_embeddings()
    persons = []
    for name, data in embeddings.items():
        persons.append({
            "name": name,
            "embedding_count": data.get("image_count", 0),
        })
    return {
        "success": True,
        "persons": persons,
        "total": len(persons),
    }


@router.delete("/registered-persons/{name}")
async def delete_registered_person(name: str):
    """Delete a registered person by name"""
    embeddings = _load_embeddings()
    if name not in embeddings:
        raise HTTPException(status_code=404, detail=f"Person '{name}' not found")

    del embeddings[name]
    _save_embeddings(embeddings)

    return {
        "success": True,
        "message": f"Person '{name}' deleted successfully",
        "remaining_persons": list(embeddings.keys()),
    }
