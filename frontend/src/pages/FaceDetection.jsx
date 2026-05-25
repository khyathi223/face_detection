/** Module 2: Face Detection & Cropping page */
import { useState, useCallback } from 'react';
import { FiCamera, FiUser, FiCheckCircle } from 'react-icons/fi';
import DragDropUpload from '../components/DragDropUpload';
import ResultCard from '../components/ResultCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { detectFace } from '../services/api';
import { getImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function FaceDetection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const { addToast } = useToast();

  const handleFileSelect = useCallback((selectedFile) => {
    setFile(selectedFile);
    setResult(null);
    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  }, []);

  const handleDetect = async () => {
    if (!file) {
      addToast('Please upload an image first', 'warning');
      return;
    }

    setLoading(true);
    try {
      const data = await detectFace(file);
      setResult(data);
      if (data.face_count > 0) {
        addToast(`Detected ${data.face_count} face(s)!`, 'success');
      } else {
        addToast('No faces detected in the image', 'info');
      }
    } catch (error) {
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        addToast('Request timed out - the AI model may be downloading for the first time. Please try again in a minute.', 'warning');
      } else {
        addToast(error.message || 'Failed to detect faces', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/10 flex items-center justify-center">
            <FiCamera className="w-5 h-5 text-purple-500" />
          </div>
          <h1 className="page-title">Face Detection & Cropping</h1>
        </div>
        <p className="page-subtitle">
          Detect human faces using YOLOv8-face model and crop each face separately.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Upload & Controls */}
        <div className="space-y-6">
          <DragDropUpload
            onFileSelect={handleFileSelect}
            preview={preview}
            label="Drop your image here"
            sublabel="or click to browse"
          />

          <button
            onClick={handleDetect}
            disabled={loading || !file}
            className="btn-primary w-full"
          >
            {loading ? 'Detecting Faces...' : 'Detect Faces'}
          </button>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {loading && <LoadingSpinner text="Running YOLO face detection..." />}

          {result && !loading && (
            <div className="space-y-6 animate-fade-in">
              {/* Detection stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="card p-4 text-center">
                  <FiUser className="w-6 h-6 mx-auto text-purple-500 mb-2" />
                  <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                    {result.face_count}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    Face{result.face_count !== 1 ? 's' : ''} Detected
                  </p>
                </div>
                <div className="card p-4 text-center">
                  <FiCheckCircle className="w-6 h-6 mx-auto text-green-500 mb-2" />
                  <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                    {result.faces.length > 0
                      ? `${(Math.max(...result.faces.map((f) => f.confidence)) * 100).toFixed(1)}%`
                      : 'N/A'}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Best Confidence</p>
                </div>
              </div>

              {/* Original image */}
              <ResultCard title="Original Image" imageUrl={result.original_image_url} />

              {/* Detection image with bounding boxes */}
              {result.detection_image_url && (
                <ResultCard
                  title="Detection Result"
                  imageUrl={result.detection_image_url}
                  label={`${result.face_count} face(s)`}
                />
              )}

              {/* Face details */}
              {result.faces.length > 0 && (
                <div className="card p-4">
                  <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                    Face Details
                  </h4>
                  <div className="space-y-2">
                    {result.faces.map((face) => (
                      <div
                        key={face.face_id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-700 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                            <FiUser className="w-4 h-4 text-purple-500" />
                          </div>
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Face {face.face_id}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-200 dark:bg-dark-600 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-purple-500 rounded-full"
                              style={{ width: `${face.confidence * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
                            {(face.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cropped faces */}
              {result.cropped_faces.length > 0 && (
                <div className="card p-4">
                  <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                    Cropped Faces
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {result.cropped_faces.map((faceUrl, index) => (
                      <div
                        key={index}
                        className="relative group rounded-xl overflow-hidden bg-gray-50 dark:bg-dark-700"
                      >
                        <img
                          src={getImageUrl(faceUrl)}
                          alt={`Face ${index + 1}`}
                          className="w-full h-32 object-cover"
                        />
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 p-2">
                          <p className="text-xs text-white font-medium">Face {index + 1}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No faces message */}
              {result.face_count === 0 && (
                <div className="card p-8 text-center">
                  <FiUser className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                    No faces detected
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                    Try uploading a clearer image with visible faces
                  </p>
                </div>
              )}
            </div>
          )}

          {!result && !loading && (
            <div className="card p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-dark-700 flex items-center justify-center mx-auto mb-4">
                <FiCamera className="w-8 h-8 text-gray-300 dark:text-gray-600" />
              </div>
              <p className="text-gray-400 dark:text-gray-500">
                Upload an image to detect faces
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
