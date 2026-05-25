# Face Verification System using YOLO

An advanced AI-powered full-stack web application for image resizing, face detection, and person identification using YOLOv8 models and face recognition technology.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | FastAPI (Python) |
| AI Models | YOLOv8 (person + face detection) |
| Face Recognition | InsightFace / ArcFace (with HOG fallback) |
| Image Processing | OpenCV + Pillow |
| API | REST API with multipart form data |

## Project Structure

```
├── backend/
│   ├── main.py                  # FastAPI application entry point
│   ├── requirements.txt         # Python dependencies
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── resize.py            # Module 1: Image Resizer API
│   │   ├── face_detection.py    # Module 2: Face Detection API
│   │   └── face_verification.py # Module 3: Person Verification API
│   ├── models/                  # YOLO model weights (auto-downloaded)
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── image_utils.py       # Image processing utilities
│   │   └── model_utils.py       # YOLO model management
│   ├── uploads/                 # Uploaded images (temp)
│   ├── outputs/                 # Processed output images
│   └── data/                    # Stored face embeddings
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main app with routing
│   │   ├── main.jsx             # Entry point
│   │   ├── index.css            # Tailwind + custom styles
│   │   ├── components/
│   │   │   ├── Layout.jsx       # Main layout with sidebar
│   │   │   ├── Sidebar.jsx      # Navigation sidebar
│   │   │   ├── DragDropUpload.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── ImageResizer.jsx
│   │   │   ├── FaceDetection.jsx
│   │   │   └── FaceVerification.jsx
│   │   ├── services/
│   │   │   └── api.js           # API client
│   │   ├── context/
│   │   │   ├── ThemeContext.jsx  # Dark/light mode
│   │   │   └── ToastContext.jsx  # Notifications
│   │   └── hooks/
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
```

## Modules

### Module 1: Image Resizer
- Upload any image
- Enter custom width and height
- Resize with high-quality Lanczos interpolation
- View original and resized images side by side
- Download resized output

### Module 2: Face Detection & Cropping
- Upload image for face detection
- Detect ONLY human faces using YOLOv8-face model
- Draw bounding boxes around detected faces
- Crop each detected face separately
- Show confidence scores and face count
- Display "No faces detected" when appropriate

### Module 3: Person Identification & Face Verification
- **Registration**: Upload person name + face images to store embeddings
- **Verification**: Upload image to detect persons and identify them
- YOLOv8 for person detection
- ArcFace/InsightFace for face embeddings (HOG fallback)
- Cosine similarity for matching
- Unknown persons labeled as "Unknown Person"
- Confidence scores displayed

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/resize-image` | Resize an image |
| `POST` | `/api/detect-face` | Detect faces in an image |
| `POST` | `/api/register-person` | Register a person with face images |
| `POST` | `/api/verify-person` | Verify/identify persons in an image |
| `GET` | `/api/registered-persons` | List registered persons |
| `DELETE` | `/api/registered-persons/{name}` | Delete a registered person |
| `GET` | `/api/health` | Health check |

## Setup & Installation

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the backend server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The backend will start at `http://localhost:8000`. YOLO models will be auto-downloaded on first use.

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will start at `http://localhost:5173`.

### Quick Start (Both Servers)

Open two terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
venv\Scripts\activate
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Then open `http://localhost:5173` in your browser.

## YOLO Models

- **yolov8n.pt** — Person detection (auto-downloaded by ultralytics)
- **yolov8n-face.pt** — Face detection (place in `backend/models/` or auto-download)

To manually download the face detection model:
```bash
cd backend
python -c "from ultralytics import YOLO; YOLO('yolov8n-face.pt')"
```

## Features

- Dark/Light mode toggle
- Responsive design (mobile + desktop)
- Drag-and-drop image upload
- Image preview before processing
- Loading animations with progress indicators
- Toast notifications for success/error
- Download processed images
- Confidence percentage display
- Error handling throughout

## License

MIT License
