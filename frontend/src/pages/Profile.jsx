import React, { useState, useEffect } from 'react';
import { User, KeyRound, Mail, Calendar, ShieldAlert } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';

export const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit Name state
  const [name, setName] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  // Change Password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.getProfile();
        setProfile(data);
        setName(data.name);
      } catch (err) {
        showToast(err.message || 'Failed to retrieve profile information', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [showToast]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name is required', 'warning');
      return;
    }

    setUpdateLoading(true);
    try {
      const data = await api.updateProfile(name);
      setProfile(data);
      showToast('Profile updated successfully', 'success');
      // Trigger profile updates in sidebar/topbar
      window.dispatchEvent(new Event('auth-change'));
    } catch (err) {
      showToast(err.message || 'Failed to update profile name', 'error');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      showToast('Please fill in all password fields', 'warning');
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast('New password and confirm password do not match', 'warning');
      return;
    }

    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters long', 'warning');
      return;
    }

    setPasswordLoading(true);
    try {
      await api.changePassword(oldPassword, newPassword);
      showToast('Password updated successfully', 'success');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showToast(err.message || 'Failed to change password. Verify your current password.', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={loaderWrapper}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>Account & Settings</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your user profile details and credentials.</p>
      </div>

      <div style={profileGrid}>
        {/* Account Info details */}
        <div className="glass-card" style={infoCard}>
          <h3 style={sectionTitle}>Account Details</h3>
          <div style={detailsList}>
            <div style={detailItem}>
              <Mail size={18} color="var(--text-muted)" />
              <div>
                <span style={detailLabel}>Email Address</span>
                <span style={detailValue}>{profile?.email}</span>
              </div>
            </div>

            <div style={detailItem}>
              <Calendar size={18} color="var(--text-muted)" />
              <div>
                <span style={detailLabel}>Member Since</span>
                <span style={detailValue}>
                  {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                </span>
              </div>
            </div>
          </div>
          <div style={accountSecurityPanel}>
            <ShieldAlert size={20} color="var(--accent-cyan)" />
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Your session is secured using standard JSON Web Token encryption. Please log out when analyzing emails from public networks.
            </p>
          </div>
        </div>

        {/* Update Profile Form */}
        <div style={formStack}>
          <div className="glass-card">
            <h3 style={sectionTitle}>Update Information</h3>
            <form onSubmit={handleUpdateProfile}>
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <div style={inputContainerStyle}>
                  <User size={18} style={iconStyle} />
                  <input
                    type="text"
                    className="input-field"
                    style={inputFieldStyle}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className={`btn btn-primary ${updateLoading ? 'btn-disabled' : ''}`}
                style={saveBtnStyle}
                disabled={updateLoading}
              >
                {updateLoading ? 'Saving...' : 'Save Name'}
              </button>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="glass-card">
            <h3 style={sectionTitle}>Update Password</h3>
            <form onSubmit={handlePasswordSubmit}>
              <div className="input-group">
                <label className="input-label">Current Password</label>
                <div style={inputContainerStyle}>
                  <KeyRound size={18} style={iconStyle} />
                  <input
                    type="password"
                    className="input-field"
                    style={inputFieldStyle}
                    placeholder="••••••••"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">New Password</label>
                <div style={inputContainerStyle}>
                  <KeyRound size={18} style={iconStyle} />
                  <input
                    type="password"
                    className="input-field"
                    style={inputFieldStyle}
                    placeholder="Min 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Confirm New Password</label>
                <div style={inputContainerStyle}>
                  <KeyRound size={18} style={iconStyle} />
                  <input
                    type="password"
                    className="input-field"
                    style={inputFieldStyle}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`btn btn-primary ${passwordLoading ? 'btn-disabled' : ''}`}
                style={saveBtnStyle}
                disabled={passwordLoading}
              >
                {passwordLoading ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// Inline styles
const loaderWrapper = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '400px',
  width: '100%',
};

const profileGrid = {
  display: 'grid',
  gridTemplateColumns: '1fr 2fr',
  gap: '24px',
};

const infoCard = {
  height: 'fit-content',
};

const sectionTitle = {
  fontFamily: 'Outfit, sans-serif',
  fontSize: '1rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '20px',
  borderBottom: '1px solid var(--border-default)',
  paddingBottom: '8px',
};

const detailsList = {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  marginBottom: '24px',
};

const detailItem = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
};

const detailLabel = {
  display: 'block',
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.02em',
};

const detailValue = {
  display: 'block',
  fontSize: '0.95rem',
  color: 'var(--text-primary)',
  fontWeight: 500,
};

const accountSecurityPanel = {
  background: 'var(--accent-cyan-glow)',
  border: '1px solid rgba(79, 70, 229, 0.15)',
  padding: '16px',
  borderRadius: '12px',
  display: 'flex',
  gap: '12px',
  alignItems: 'flex-start',
};

const formStack = {
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
};

const inputContainerStyle = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
};

const iconStyle = {
  position: 'absolute',
  left: '16px',
  color: 'var(--text-muted)',
};

const inputFieldStyle = {
  paddingLeft: '46px',
};

const saveBtnStyle = {
  width: '100%',
  padding: '12px',
};

// Add responsive rules for Profile page layout
const profileCSS = document.createElement('style');
profileCSS.textContent = `
@media (max-width: 900px) {
  div[style*="profileGrid"] {
    grid-template-columns: 1fr !important;
  }
}
`;
document.head.appendChild(profileCSS);
