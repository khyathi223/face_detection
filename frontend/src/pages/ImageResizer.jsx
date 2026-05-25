/** Module 1: Image Resizer page */
import { useState, useCallback } from 'react';
import { FiMaximize, FiArrowRight } from 'react-icons/fi';
import DragDropUpload from '../components/DragDropUpload';
import ResultCard from '../components/ResultCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { resizeImage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ImageResizer() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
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

  const handleResize = async () => {
    if (!file) {
      addToast('Please upload an image first', 'warning');
      return;
    }
    if (!width || !height) {
      addToast('Please enter both width and height', 'warning');
      return;
    }
    const w = parseInt(width);
    const h = parseInt(height);
    if (w <= 0 || h <= 0) {
      addToast('Dimensions must be positive integers', 'error');
      return;
    }
    if (w > 10000 || h > 10000) {
      addToast('Dimensions cannot exceed 10000 pixels', 'error');
      return;
    }

    setLoading(true);
    try {
      const data = await resizeImage(file, w, h);
      setResult(data);
      addToast('Image resized successfully!', 'success');
    } catch (error) {
      addToast(error.message || 'Failed to resize image', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/10 flex items-center justify-center">
            <FiMaximize className="w-5 h-5 text-blue-500" />
          </div>
          <h1 className="page-title">Image Resizer</h1>
        </div>
        <p className="page-subtitle">
          Upload an image and resize it to your desired dimensions with high-quality interpolation.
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

          {/* Dimension inputs */}
          <div className="card p-6">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">
              Target Dimensions
            </h3>
            <div className="flex items-end gap-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1.5">
                  Width (px)
                </label>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  placeholder="e.g., 800"
                  className="input-field"
                  min="1"
                  max="10000"
                />
              </div>
              <div className="pb-3 text-gray-400">
                <FiArrowRight className="w-5 h-5 rotate-90 lg:rotate-0" />
              </div>
              <div className="flex-1">
                <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1.5">
                  Height (px)
                </label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="e.g., 600"
                  className="input-field"
                  min="1"
                  max="10000"
                />
              </div>
            </div>

            <button
              onClick={handleResize}
              disabled={loading || !file}
              className="btn-primary w-full mt-6"
            >
              {loading ? 'Resizing...' : 'Resize Image'}
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {loading && <LoadingSpinner text="Resizing image..." />}

          {result && !loading && (
            <div className="space-y-6 animate-fade-in">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="card p-4 text-center">
                  <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Original</p>
                  <p className="text-lg font-bold text-gray-800 dark:text-gray-200">
                    {result.original_dimensions.width} x {result.original_dimensions.height}
                  </p>
                </div>
                <div className="card p-4 text-center">
                  <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Resized</p>
                  <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
                    {result.resized_dimensions.width} x {result.resized_dimensions.height}
                  </p>
                </div>
              </div>

              {/* Original image */}
              <ResultCard title="Original Image" imageUrl={result.original_image_url} />

              {/* Resized image */}
              <ResultCard
                title="Resized Image"
                imageUrl={result.resized_image_url}
                label={`${result.resized_dimensions.width}x${result.resized_dimensions.height}`}
              />
            </div>
          )}

          {!result && !loading && (
            <div className="card p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-dark-700 flex items-center justify-center mx-auto mb-4">
                <FiMaximize className="w-8 h-8 text-gray-300 dark:text-gray-600" />
              </div>
              <p className="text-gray-400 dark:text-gray-500">
                Upload an image and set dimensions to see results
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
