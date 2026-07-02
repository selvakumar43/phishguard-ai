import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, KeyRound, Mail, AlertTriangle, ArrowLeft } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please fill in all fields', 'warning');
      return;
    }

    setLoading(true);
    try {
      await api.login(email, password);
      showToast('Logged in successfully', 'success');
      // Redirect to dashboard
      navigate('/dashboard');
      // Force page layouts update
      window.dispatchEvent(new Event('auth-change'));
    } catch (err) {
      showToast(err.message || 'Login failed. Please check credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!recoveryEmail) {
      showToast('Please enter your email', 'warning');
      return;
    }

    setRecoveryLoading(true);
    setTimeout(() => {
      setRecoveryLoading(false);
      setShowForgotModal(false);
      showToast(`If ${recoveryEmail} is registered, a password recovery email has been sent.`, 'success');
      setRecoveryEmail('');
    }, 1500);
  };

  return (
    <div style={authWrapperStyle}>
      <Link to="/" style={backButtonStyle}>
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="glass-card" style={cardStyle}>
        <div style={logoContainerStyle}>
          <Shield size={36} color="var(--accent-cyan)" className="animate-float" />
          <h2 style={titleStyle}>Welcome to PhishGuard AI</h2>
          <p style={subtitleStyle}>Cybersecurity email inspection portal</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <div style={inputContainerStyle}>
              <Mail size={18} style={iconStyle} />
              <input
                type="email"
                className="input-field"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <div style={labelForgotStyle}>
              <label className="input-label">Password</label>
              <button
                type="button"
                style={forgotLinkStyle}
                onClick={() => setShowForgotModal(true)}
              >
                Forgot Password?
              </button>
            </div>
            <div style={inputContainerStyle}>
              <KeyRound size={18} style={iconStyle} />
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${loading ? 'btn-disabled' : ''}`}
            style={submitBtnStyle}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div style={footerLinkStyle}>
          Don't have an account? <Link to="/register" style={linkTextStyle}>Sign Up</Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div style={modalOverlayStyle}>
          <div className="glass-card" style={modalCardStyle}>
            <h3 style={modalTitleStyle}>Reset Password</h3>
            <p style={modalTextStyle}>
              Enter your email address below and we'll send you instructions to reset your password.
            </p>
            <form onSubmit={handleForgotSubmit}>
              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="name@domain.com"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  required
                />
              </div>
              <div style={modalActionsStyle}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowForgotModal(false)}
                  disabled={recoveryLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`btn btn-primary ${recoveryLoading ? 'btn-disabled' : ''}`}
                  disabled={recoveryLoading}
                >
                  {recoveryLoading ? 'Sending...' : 'Send Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Vanilla Inline Styles
const authWrapperStyle = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'var(--bg-darker)',
  padding: '20px',
  position: 'relative',
};

const backButtonStyle = {
  position: 'absolute',
  top: '30px',
  left: '40px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  color: 'var(--text-secondary)',
  textDecoration: 'none',
  fontFamily: 'Outfit, sans-serif',
  fontSize: '0.9rem',
  fontWeight: 500,
  transition: 'color 0.2s ease',
};

const cardStyle = {
  maxWidth: '450px',
  width: '100%',
  padding: '40px',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
};

const logoContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  marginBottom: '32px',
  textAlign: 'center',
};

const titleStyle = {
  fontSize: '1.5rem',
  fontFamily: 'Outfit, sans-serif',
  fontWeight: 700,
  color: 'var(--text-primary)',
  marginTop: '16px',
};

const subtitleStyle = {
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
  marginTop: '4px',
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

const inputStyle = {
  paddingLeft: '46px',
};

const labelForgotStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const forgotLinkStyle = {
  background: 'none',
  border: 'none',
  color: 'var(--accent-cyan)',
  fontFamily: 'Outfit, sans-serif',
  fontSize: '0.8rem',
  fontWeight: 500,
  cursor: 'pointer',
  padding: '4px 0',
};

const submitBtnStyle = {
  width: '100%',
  padding: '12px',
  marginTop: '10px',
};

const footerLinkStyle = {
  textAlign: 'center',
  marginTop: '24px',
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
};

const linkTextStyle = {
  color: 'var(--accent-cyan)',
  textDecoration: 'none',
  fontWeight: 600,
};

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.3)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: '20px',
  backdropFilter: 'blur(4px)',
};

const modalCardStyle = {
  maxWidth: '420px',
  width: '100%',
  border: '1px solid var(--border-default)',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
};

const modalTitleStyle = {
  fontSize: '1.25rem',
  color: 'var(--text-primary)',
  marginBottom: '8px',
  fontFamily: 'Outfit, sans-serif',
  fontWeight: 600,
};

const modalTextStyle = {
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.5,
  marginBottom: '20px',
};

const modalActionsStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  marginTop: '10px',
};
