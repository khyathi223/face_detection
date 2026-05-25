/** Sidebar navigation component */
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiMaximize,
  FiCamera,
  FiUserCheck,
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
  FiCpu,
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { path: '/', label: 'Home', icon: FiHome },
  { path: '/resize', label: 'Image Resizer', icon: FiMaximize },
  { path: '/face-detection', label: 'Face Detection', icon: FiCamera },
  { path: '/face-verification', label: 'Face Verification', icon: FiUserCheck },
];

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-white dark:bg-dark-800 shadow-lg border border-gray-200 dark:border-dark-700"
      >
        {isOpen ? (
          <FiX className="w-6 h-6 text-gray-700 dark:text-gray-300" />
        ) : (
          <FiMenu className="w-6 h-6 text-gray-700 dark:text-gray-300" />
        )}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-40 w-72 bg-white dark:bg-dark-900 border-r border-gray-100 dark:border-dark-800 
        flex flex-col transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-100 dark:border-dark-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/25">
              <FiCpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                FaceVerify
              </h1>
              <p className="text-xs text-gray-400 dark:text-gray-500">YOLO-Powered AI</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-800 hover:text-gray-900 dark:hover:text-gray-200'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Theme toggle */}
        <div className="p-4 border-t border-gray-100 dark:border-dark-800">
          <button
            onClick={toggleDarkMode}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-800 transition-all duration-200"
          >
            <span className="flex items-center gap-3">
              {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </span>
            <div
              className={`w-10 h-6 rounded-full relative transition-colors duration-200 ${
                darkMode ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                  darkMode ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
