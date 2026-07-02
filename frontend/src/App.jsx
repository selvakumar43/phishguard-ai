import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import api from './api';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { EmailAnalysis } from './pages/EmailAnalysis';
import { AnalysisReport } from './pages/AnalysisReport';
import { History } from './pages/History';
import { Profile } from './pages/Profile';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(api.isAuthenticated());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleAuthChange = () => {
      setIsAuthenticated(api.isAuthenticated());
    };
    window.addEventListener('auth-change', handleAuthChange);
    // Also check on interval to handle token expiration/logout redirects
    const interval = setInterval(handleAuthChange, 1000);

    return () => {
      window.removeEventListener('auth-change', handleAuthChange);
      clearInterval(interval);
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getPageTitle = (pathname) => {
    if (pathname === '/dashboard') return 'Security Dashboard';
    if (pathname === '/analyze') return 'Inspect Threat Vector';
    if (pathname.startsWith('/analysis/')) return 'Threat Report Details';
    if (pathname === '/history') return 'Inspection Logs';
    if (pathname === '/profile') return 'Account Profile Settings';
    return 'PhishGuard AI';
  };

  const isAuthPage = ['/', '/login', '/register'].includes(location.pathname);
  const showSidebar = isAuthenticated && !isAuthPage;

  return (
    <div className="layout-wrapper">
      {showSidebar && (
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      )}
      <div 
        className="main-content" 
        style={{ 
          marginLeft: showSidebar ? 'var(--sidebar-width)' : 0,
          width: showSidebar ? 'calc(100% - var(--sidebar-width))' : '100%'
        }}
      >
        {!isAuthPage && (
          <Topbar
            pageTitle={getPageTitle(location.pathname)}
            toggleSidebar={toggleSidebar}
          />
        )}
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />}
          />
          <Route
            path="/register"
            element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />}
          />
          
          {/* Public Scanner Routes */}
          <Route path="/analyze" element={<EmailAnalysis />} />
          <Route path="/analysis/report" element={<AnalysisReport />} />
          <Route path="/analysis/:id" element={<AnalysisReport />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/history"
            element={isAuthenticated ? <History /> : <Navigate to="/login" />}
          />
          <Route
            path="/profile"
            element={isAuthenticated ? <Profile /> : <Navigate to="/login" />}
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  );
}
