/** Main App component with routing */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import ImageResizer from './pages/ImageResizer';
import FaceDetection from './pages/FaceDetection';
import FaceVerification from './pages/FaceVerification';

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="resize" element={<ImageResizer />} />
              <Route path="face-detection" element={<FaceDetection />} />
              <Route path="face-verification" element={<FaceVerification />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
