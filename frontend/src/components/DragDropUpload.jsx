/** Drag-and-drop file upload component */
import { useState, useRef, useCallback } from 'react';
import { FiUploadCloud, FiImage } from 'react-icons/fi';

export default function DragDropUpload({
  onFileSelect,
  accept = 'image/*',
  multiple = false,
  label = 'Drop your image here',
  sublabel = 'or click to browse',
  preview = null,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      if (multiple) {
        onFileSelect(files);
      } else if (files.length > 0) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect, multiple]
  );

  const handleFileChange = useCallback(
    (e) => {
      const files = Array.from(e.target.files);
      if (multiple) {
        onFileSelect(files);
      } else if (files.length > 0) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect, multiple]
  );

  return (
    <div
      className={`upload-zone ${isDragging ? 'upload-zone-active' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileChange}
        className="hidden"
      />

      {preview ? (
        <div className="flex flex-col items-center gap-3">
          <img
            src={preview}
            alt="Preview"
            className="max-h-48 rounded-xl object-contain shadow-sm"
          />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Click or drag to replace
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <FiUploadCloud className="w-8 h-8 text-primary-500" />
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
              {label}
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500">{sublabel}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
            <FiImage className="w-3.5 h-3.5" />
            <span>Supports JPG, PNG, WebP, BMP</span>
          </div>
        </div>
      )}
    </div>
  );
}
