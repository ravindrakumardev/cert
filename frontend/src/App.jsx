import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { apiFetch, getAuthToken, setAuthToken } from './utils/api';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyCertificate from './pages/VerifyCertificate';
import Dashboard from './pages/admin/Dashboard';
import TemplateBuilder from './pages/admin/TemplateBuilder';
import IssueCertificate from './pages/admin/IssueCertificate';
import UserDashboard from './pages/user/UserDashboard';
import Home from './pages/Home';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import RefundPolicy from './pages/RefundPolicy';
import UsersPage from './pages/admin/Users';
import PaymentsPage from './pages/admin/Payments';

// Route Guard Component
function ProtectedRoute({ children, allowedRole, user, loading }) {
  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        color: 'var(--text-secondary)',
        fontSize: '1rem',
        fontWeight: 500
      }}>
        Authenticating...
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/dashboard" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch('/auth/me.php');
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
      } else {
        setUser(null);
        setAuthToken(null);
      }
    } catch (err) {
      console.error('Session validation failed:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const getBasename = () => {
    return window.location.pathname.startsWith('/interenship') ? '/interenship' : '';
  };

  return (
    <Router basename={getBasename()}>
      <Routes>
        {/* Student Portal & Login Route */}
        <Route path="/dashboard" element={
          loading ? (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Connecting...</div>
          ) : user ? (
            user.role === 'admin' ? <Navigate to="/admin" replace /> : <UserDashboard />
          ) : (
            <Login onLoginSuccess={handleLoginSuccess} />
          )
        } />
        <Route path="/student-registration" element={
          user ? <Navigate to="/dashboard" replace /> : <Register />
        } />
        
        {/* Public Verification Route */}
        <Route path="/verify" element={<VerifyCertificate />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-conditions" element={<TermsConditions />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        
        {/* Admin Dashboard Protected Routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRole="admin" user={user} loading={loading}>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/templates" element={
          <ProtectedRoute allowedRole="admin" user={user} loading={loading}>
            <TemplateBuilder />
          </ProtectedRoute>
        } />
        <Route path="/admin/issue" element={
          <ProtectedRoute allowedRole="admin" user={user} loading={loading}>
            <IssueCertificate />
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute allowedRole="admin" user={user} loading={loading}>
            <UsersPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/payments" element={
          <ProtectedRoute allowedRole="admin" user={user} loading={loading}>
            <PaymentsPage />
          </ProtectedRoute>
        } />



        {/* Fallbacks */}
        <Route path="/" element={<Home user={user} />} />
        <Route path="/home" element={<Home user={user} />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
