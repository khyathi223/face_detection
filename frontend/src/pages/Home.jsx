/** Home page / Dashboard */
import { Link } from 'react-router-dom';
import {
  FiMaximize,
  FiCamera,
  FiUserCheck,
  FiArrowRight,
  FiZap,
  FiShield,
  FiActivity,
} from 'react-icons/fi';

const modules = [
  {
    title: 'Image Resizer',
    description: 'Upload and resize images to any dimensions with high-quality interpolation.',
    icon: FiMaximize,
    path: '/resize',
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-50 dark:bg-blue-900/10',
    iconColor: 'text-blue-500',
    features: ['Upload images', 'Custom dimensions', 'Download output'],
  },
  {
    title: 'Face Detection',
    description: 'Detect human faces using YOLOv8 and get cropped face regions.',
    icon: FiCamera,
    path: '/face-detection',
    color: 'from-purple-500 to-pink-500',
    bgColor: 'bg-purple-50 dark:bg-purple-900/10',
    iconColor: 'text-purple-500',
    features: ['Multi-face support', 'Bounding boxes', 'Crop faces'],
  },
  {
    title: 'Face Verification',
    description: 'Register persons and verify identities using AI-powered face recognition.',
    icon: FiUserCheck,
    path: '/face-verification',
    color: 'from-emerald-500 to-teal-500',
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/10',
    iconColor: 'text-emerald-500',
    features: ['Person registration', 'Identity verification', 'Webcam support'],
  },
];

const stats = [
  { icon: FiZap, label: 'YOLOv8 Models', value: 'Person + Face' },
  { icon: FiShield, label: 'AI Verification', value: 'ArcFace / HOG' },
  { icon: FiActivity, label: 'Real-time', value: 'Processing' },
];

export default function Home() {
  return (
    <div className="page-container">
      {/* Hero section */}
      <div className="text-center py-16 lg:py-24">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-sm font-medium mb-6">
          <FiZap className="w-4 h-4" />
          Powered by YOLOv8 AI
        </div>
        <h1 className="text-4xl lg:text-6xl font-extrabold text-gray-900 dark:text-white mb-6">
          Face Verification
          <br />
          <span className="gradient-text">System using YOLO</span>
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10">
          An advanced AI-powered platform for image resizing, face detection, and person
          identification using state-of-the-art YOLO models and face recognition technology.
        </p>

        {/* Stats */}
        <div className="flex flex-wrap justify-center gap-6 mb-16">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-3 px-6 py-4 card"
            >
              <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-primary-500" />
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-400 dark:text-gray-500">{stat.label}</p>
                <p className="font-semibold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modules grid */}
      <div className="grid md:grid-cols-3 gap-6 mb-16">
        {modules.map((module) => (
          <Link
            key={module.path}
            to={module.path}
            className="card-hover p-6 group cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-12 h-12 rounded-xl ${module.bgColor} flex items-center justify-center`}
              >
                <module.icon className={`w-6 h-6 ${module.iconColor}`} />
              </div>
              <FiArrowRight className="w-5 h-5 text-gray-300 dark:text-gray-600 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {module.title}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
              {module.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {module.features.map((feature) => (
                <span
                  key={feature}
                  className="text-xs px-2 py-1 rounded-lg bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400"
                >
                  {feature}
                </span>
              ))}
            </div>
            {/* Gradient line */}
            <div
              className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${module.color} rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity`}
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
