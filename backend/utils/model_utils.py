"""YOLO model management - lazy loading and caching"""
import os
import threading

# Global model references (lazy loaded)
_yolo_person_model = None
_face_detector = None
_face_recognizer = None
_model_lock = threading.Lock()


def get_yolo_person_model():
    """Load and return YOLOv8 person detection model (lazy loaded)"""
    global _yolo_person_model
    if _yolo_person_model is None:
        with _model_lock:
            if _yolo_person_model is None:
                from ultralytics import YOLO
                model_path = os.path.join("models", "yolov8n.pt")
                if os.path.exists(model_path):
                    _yolo_person_model = YOLO(model_path)
                else:
                    # Will auto-download on first use
                    _yolo_person_model = YOLO("yolov8n.pt")
                print("YOLOv8 person model loaded successfully")
    return _yolo_person_model


def get_face_detector():
    """Load and return face detection model (lazy loaded)"""
    global _face_detector
    if _face_detector is None:
        with _model_lock:
            if _face_detector is None:
                from ultralytics import YOLO
                model_path = os.path.join("models", "yolov8n-face.pt")
                if os.path.exists(model_path):
                    _face_detector = YOLO(model_path)
                else:
                    # Try to use yolov8n-face if available, otherwise use default
                    try:
                        _face_detector = YOLO("yolov8n-face.pt")
                    except Exception:
                        # Fallback to using the person model for face detection
                        _face_detector = get_yolo_person_model()
                    print("Face detection model loaded successfully")
    return _face_detector


def get_face_recognizer():
    """Load and return face recognition model using InsightFace (lazy loaded)"""
    global _face_recognizer
    if _face_recognizer is None:
        with _model_lock:
            if _face_recognizer is None:
                try:
                    import insightface
                    from insightface.app import FaceApp
                    _face_recognizer = FaceApp(name="buffalo_l")
                    print("InsightFace recognizer loaded successfully")
                except Exception as e:
                    print(f"Could not load InsightFace: {e}")
                    print("Using fallback face embedding method")
                    _face_recognizer = None
    return _face_recognizer


def detect_persons(image_path: str) -> list:
    """Detect persons in an image using YOLOv8"""
    model = get_yolo_person_model()
    results = model(image_path, conf=0.5)

    persons = []
    for result in results:
        boxes = result.boxes
        for box in boxes:
            cls = int(box.cls[0])
            # COCO class 0 = person
            if cls == 0:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                confidence = float(box.conf[0])
                persons.append({
                    "bbox": [int(x1), int(y1), int(x2), int(y2)],
                    "confidence": confidence,
                    "label": "Person",
                    "color": (255, 165, 0),  # Orange for person
                })

    return persons


def detect_faces(image_path: str) -> list:
    """Detect faces in an image using YOLOv8-face model"""
    model = get_face_detector()
    results = model(image_path, conf=0.5)

    faces = []
    for result in results:
        boxes = result.boxes
        for box in boxes:
            x1, y1, x2, y2 = box.xyxy[0].tolist()
            confidence = float(box.conf[0])
            faces.append({
                "bbox": [int(x1), int(y1), int(x2), int(y2)],
                "confidence": confidence,
                "label": "Face",
                "color": (0, 255, 0),  # Green for face
            })

    # If no faces found with face model, try InsightFace
    if not faces:
        try:
            recognizer = get_face_recognizer()
            if recognizer is not None:
                import cv2
                img = cv2.imread(image_path)
                detected = recognizer.get(img)
                for face in detected:
                    bbox = face.bbox.astype(int)
                    faces.append({
                        "bbox": [int(bbox[0]), int(bbox[1]), int(bbox[2]), int(bbox[3])],
                        "confidence": float(face.det_score),
                        "label": "Face",
                        "color": (0, 255, 0),
                    })
        except Exception:
            pass

    return faces


def get_face_embedding(image_path: str) -> list | None:
    """Get face embedding from an image using InsightFace"""
    try:
        recognizer = get_face_recognizer()
        if recognizer is not None:
            import cv2
            img = cv2.imread(image_path)
            faces = recognizer.get(img)
            if len(faces) > 0:
                # Return the embedding of the first (largest) face
                return faces[0].embedding.tolist()
    except Exception as e:
        print(f"Error getting face embedding: {e}")

    # Fallback: use a simple histogram-based feature vector
    try:
        import cv2
        import numpy as np
        img = cv2.imread(image_path)
        if img is not None:
            # Resize to standard size
            img = cv2.resize(img, (112, 112))
            # Convert to grayscale
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            # Compute HOG-like features
            win_size = (112, 112)
            block_size = (16, 16)
            block_stride = (8, 8)
            cell_size = (8, 8)
            nbins = 9
            hog = cv2.HOGDescriptor(win_size, block_size, block_stride, cell_size, nbins)
            features = hog.compute(gray)
            return features.flatten().tolist()[:512]  # Limit to 512 dimensions
    except Exception as e:
        print(f"Error computing fallback features: {e}")

    return None


def cosine_similarity(embedding1: list, embedding2: list) -> float:
    """Compute cosine similarity between two embeddings"""
    import numpy as np
    a = np.array(embedding1)
    b = np.array(embedding2)

    # Ensure same length
    min_len = min(len(a), len(b))
    a = a[:min_len]
    b = b[:min_len]

    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)

    if norm_a == 0 or norm_b == 0:
        return 0.0

    return float(np.dot(a, b) / (norm_a * norm_b))
