import React from 'react';
import { Menu, User, LogOut } from 'lucide-react';
import api from '../api';

export const Topbar = ({ pageTitle, toggleSidebar }) => {
  const user = api.getCurrentUser();

  const handleLogout = () => {
    api.logout();
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <header style={topbarStyle}>
      <div style={leftSectionStyle}>
        <button style={menuBtnStyle} onClick={toggleSidebar}>
          <Menu size={22} />
        </button>
        <h1 style={titleStyle}>{pageTitle}</h1>
      </div>

      <div style={rightSectionStyle}>
        {user && (
          <div style={userBadgeContainer}>
            <div style={avatarStyle}>
              {getInitials(user.name)}
            </div>
            <div style={userInfoStyle}>
              <span style={userNameStyle}>{user.name}</span>
              <span style={userEmailStyle}>{user.email}</span>
            </div>
            <button style={logoutIconBtn} onClick={handleLogout} title="Sign Out">
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

// Vanilla Inline Styles
const topbarStyle = {
  height: 'var(--topbar-height)',
  background: 'var(--bg-dark)',
  borderBottom: '1px solid var(--border-default)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 30px',
  position: 'sticky',
  top: 0,
  zIndex: 900,
  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
};

const leftSectionStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
};

const menuBtnStyle = {
  background: 'none',
  border: 'none',
  color: 'var(--text-primary)',
  cursor: 'pointer',
  padding: '6px',
  borderRadius: '8px',
  display: 'none',
};

const titleStyle = {
  fontSize: '1.25rem',
  fontFamily: 'Outfit, sans-serif',
  fontWeight: 600,
  color: 'var(--text-primary)',
};

const rightSectionStyle = {
  display: 'flex',
  alignItems: 'center',
};

const userBadgeContainer = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  background: 'var(--bg-darker)',
  border: '1px solid var(--border-default)',
  padding: '6px 12px 6px 6px',
  borderRadius: '30px',
};

const avatarStyle = {
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  background: 'var(--accent-cyan)',
  color: 'var(--text-dark)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 700,
  fontFamily: 'Outfit, sans-serif',
  fontSize: '0.9rem',
};

const userInfoStyle = {
  display: 'flex',
  flexDirection: 'column',
  fontFamily: 'Outfit, sans-serif',
  lineHeight: 1.2,
};

const userNameStyle = {
  fontSize: '0.85rem',
  fontWeight: 600,
  color: 'var(--text-primary)',
};

const userEmailStyle = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
};

const logoutIconBtn = {
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  padding: '6px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginLeft: '8px',
  transition: 'all 0.2s ease',
};

// Add responsive rules for topbar hamburger
const topbarCSS = document.createElement('style');
topbarCSS.textContent = `
@media (max-width: 1024px) {
  button[style*="menuBtnStyle"] {
    display: block !important;
  }
}
@media (max-width: 640px) {
  div[style*="userInfoStyle"] {
    display: none !important;
  }
  div[style*="userBadgeContainer"] {
    padding: 4px !important;
  }
}
`;
document.head.appendChild(topbarCSS);
