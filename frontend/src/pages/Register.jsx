import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, User, Mail, KeyRound, ArrowLeft } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast('Please fill in all fields', 'warning');
      return;
    }

    setLoading(true);
    try {
      await api.register(name, email, password);
      showToast('Account registered successfully', 'success');
      navigate('/dashboard');
      // Force layouts refresh
      window.dispatchEvent(new Event('auth-change'));
    } catch (err) {
      showToast(err.message || 'Registration failed. Email might be in use.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={authWrapperStyle}>
      <Link to="/" style={backButtonStyle}>
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="glass-card" style={cardStyle}>
        <div style={logoContainerStyle}>
          <Shield size={36} color="var(--accent-cyan)" className="animate-float" />
          <h2 style={titleStyle}>Join PhishGuard AI</h2>
          <p style={subtitleStyle}>Create your cybersecurity scanner account</p>
        </div>

        <form onSubmit={handleRegister}>
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <div style={inputContainerStyle}>
              <User size={18} style={iconStyle} />
              <input
                type="text"
                className="input-field"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
          </div>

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
            <label className="input-label">Password</label>
            <div style={inputContainerStyle}>
              <KeyRound size={18} style={iconStyle} />
              <input
                type="password"
                className="input-field"
                placeholder="Min 6 characters"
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
            {loading ? 'Registering...' : 'Sign Up'}
          </button>
        </form>

        <div style={footerLinkStyle}>
          Already have an account? <Link to="/login" style={linkTextStyle}>Sign In</Link>
        </div>
      </div>
    </div>
  );
};

// Vanilla Inline Styles (reused from Login)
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
  justifyContent: 'center',
};

const iconStyle = {
  position: 'absolute',
  left: '16px',
  color: 'var(--text-muted)',
};

const inputStyle = {
  paddingLeft: '46px',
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
