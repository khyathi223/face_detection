/** Result card component for displaying image results */
import { FiDownload } from 'react-icons/fi';
import { getImageUrl } from '../services/api';

export default function ResultCard({ title, imageUrl, confidence, label, children }) {
  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = getImageUrl(imageUrl);
    link.download = title || 'result';
    link.click();
  };

  return (
    <div className="card overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-dark-700">
        <div>
          <h4 className="font-semibold text-gray-800 dark:text-gray-200">{title}</h4>
          {label && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
              {label}
            </span>
          )}
        </div>
        {confidence !== undefined && (
          <span className="text-sm font-mono font-semibold text-primary-600 dark:text-primary-400">
            {(confidence * 100).toFixed(1)}%
          </span>
        )}
      </div>

      {/* Image */}
      {imageUrl && (
        <div className="p-4">
          <img
            src={getImageUrl(imageUrl)}
            alt={title}
            className="w-full max-h-80 object-contain rounded-lg bg-gray-50 dark:bg-dark-900"
          />
        </div>
      )}

      {/* Children for extra content */}
      {children && <div className="px-4 pb-4">{children}</div>}

      {/* Download button */}
      {imageUrl && (
        <div className="px-4 pb-4">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            <FiDownload className="w-4 h-4" />
            Download
          </button>
        </div>
      )}
    </div>
  );
}
