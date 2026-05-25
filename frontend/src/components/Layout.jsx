/** Main layout component with sidebar and content area */
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import ToastContainer from './ToastContainer';

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950">
      <Sidebar />
      <main className="lg:ml-72 min-h-screen">
        <div className="pt-16 lg:pt-0">
          <Outlet />
        </div>
      </main>
      <ToastContainer />
    </div>
  );
}
