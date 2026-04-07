import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import CanteenSelection from './pages/CanteenSelection';
import Menu from './pages/Menu';
import OrderStatus from './pages/OrderStatus';
import AdminDashboard from './pages/AdminDashboard';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated) {
    return user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/canteens" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <div className="min-h-screen bg-background text-primaryText font-sans selection:bg-accentBlue selection:text-white">
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/canteens" element={<ProtectedRoute><CanteenSelection /></ProtectedRoute>} />
        <Route path="/order/:canteenId" element={<ProtectedRoute><Menu /></ProtectedRoute>} />
        <Route path="/order-status/:orderId" element={<ProtectedRoute><OrderStatus /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
