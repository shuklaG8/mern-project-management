import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layout & Route Guards
import SidebarLayout from './layouts/SidebarLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProjectList from './pages/ProjectList';
import ProjectDetails from './pages/ProjectDetails';
import UserManagement from './pages/UserManagement';
import Profile from './pages/Profile';
import StatusUpdates from './pages/StatusUpdates';

// Hooks
import useSocket from './hooks/useSocket';

// Wrapper component to activate real-time websocket listener
const SocketActivator = ({ children }) => {
  useSocket(); // Hooks inside redux context
  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <SocketActivator>
        <Routes>
          {/* Public Routes */}
          <Route path="/login/:role" element={<Login />} />
          <Route path="/login" element={<Navigate to="/login/admin" replace />} />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <SidebarLayout>
                  <Dashboard />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects"
            element={
              <ProtectedRoute>
                <SidebarLayout>
                  <ProjectList />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects/:id"
            element={
              <ProtectedRoute>
                <SidebarLayout>
                  <ProjectDetails />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <SidebarLayout>
                  <Profile />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/updates/:status"
            element={
              <ProtectedRoute>
                <SidebarLayout>
                  <StatusUpdates />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route
            path="/users"
            element={
              <AdminRoute>
                <SidebarLayout>
                  <UserManagement />
                </SidebarLayout>
              </AdminRoute>
            }
          />

          {/* Fallback redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Global Toast Notification Container */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </SocketActivator>
    </Router>
  );
}

export default App;
