import React from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, LayoutDashboard, MailSearch, History, User, LogOut, X } from 'lucide-react';
import api from '../api';

export const Sidebar = ({ isOpen, toggleSidebar }) => {
  const handleLogout = () => {
    api.logout();
    if (isOpen) toggleSidebar();
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Analyze Email', path: '/analyze', icon: <MailSearch size={20} /> },
    { name: 'Analysis Logs', path: '/history', icon: <History size={20} /> },
    { name: 'Profile Settings', path: '/profile', icon: <User size={20} /> },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && <div style={overlayStyle} onClick={toggleSidebar}></div>}

      <div style={{ ...sidebarStyle, transform: isOpen ? 'translateX(0)' : '' }}>
        <div style={logoContainerStyle}>
          <Shield size={28} color="var(--accent-cyan)" className="animate-float" />
          <span style={logoTextStyle}>PhishGuard AI</span>
          <button style={closeBtnStyle} onClick={toggleSidebar}>
            <X size={20} />
          </button>
        </div>

        <nav style={navStyle}>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}
              onClick={() => {
                if (window.innerWidth <= 1024) toggleSidebar();
              }}
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div style={footerStyle}>
          <button style={logoutButtonStyle} onClick={handleLogout}>
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
};

// Vanilla Inline Styles for Sidebar
const sidebarStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  bottom: 0,
  width: 'var(--sidebar-width)',
  background: 'var(--bg-dark)',
  borderRight: '1px solid var(--border-default)',
  display: 'flex',
  flexDirection: 'column',
  zIndex: 1000,
  transition: 'transform var(--transition-speed) ease',
};

const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(15, 23, 42, 0.15)',
  backdropFilter: 'blur(4px)',
  zIndex: 999,
};

const logoContainerStyle = {
  height: 'var(--topbar-height)',
  display: 'flex',
  alignItems: 'center',
  padding: '0 24px',
  gap: '12px',
  borderBottom: '1px solid var(--border-default)',
  justifyContent: 'space-between',
};

const logoTextStyle = {
  fontSize: '1.25rem',
  fontFamily: 'Outfit, sans-serif',
  fontWeight: 700,
  letterSpacing: '0.03em',
  color: 'var(--text-primary)',
  flex: 1,
};

const closeBtnStyle = {
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'none',
  padding: '4px',
};

const navStyle = {
  flex: 1,
  padding: '24px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const linkStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
  padding: '12px 16px',
  borderRadius: '8px',
  color: 'var(--text-secondary)',
  textDecoration: 'none',
  fontFamily: 'Outfit, sans-serif',
  fontSize: '0.95rem',
  fontWeight: 500,
  transition: 'all 0.2s ease',
};

const activeLinkStyle = {
  background: 'var(--accent-cyan-glow)',
  color: 'var(--accent-cyan)',
  border: '1px solid rgba(23, 23, 23, 0.12)',
};

const footerStyle = {
  padding: '24px 16px',
  borderTop: '1px solid var(--border-default)',
};

const logoutButtonStyle = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
  padding: '12px 16px',
  borderRadius: '8px',
  background: 'rgba(239, 68, 68, 0.04)',
  border: '1px solid rgba(239, 68, 68, 0.12)',
  color: 'var(--accent-red)',
  cursor: 'pointer',
  fontFamily: 'Outfit, sans-serif',
  fontSize: '0.95rem',
  fontWeight: 500,
  transition: 'all 0.2s ease',
};

// Add responsive rules for sidebar close trigger
const sidebarCSS = document.createElement('style');
sidebarCSS.textContent = `
@media (max-width: 1024px) {
  div[style*="--sidebar-width"] {
    transform: translateX(-100%);
  }
  button[style*="closeBtnStyle"] {
    display: block !important;
  }
}
`;
document.head.appendChild(sidebarCSS);
