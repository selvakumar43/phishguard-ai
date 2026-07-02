import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, ArrowRight, Eye, ShieldAlert, Cpu, UploadCloud, FileBarChart2 } from 'lucide-react';
import api from '../api';

export const LandingPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = api.isAuthenticated();

  const handleAction = () => {
    navigate('/analyze');
  };

  return (
    <div style={landingStyle}>
      {/* Header */}
      <header style={headerStyle}>
        <div style={logoStyle}>
          <Shield size={28} color="var(--accent-cyan)" />
          <span style={logoTextStyle}>PhishGuard AI</span>
        </div>
        <div>
          {isAuthenticated ? (
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </button>
          ) : (
            <button className="btn btn-secondary" onClick={() => navigate('/login')}>
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section style={heroSectionStyle}>
        <div style={heroContainerStyle}>
          <div style={badgeWrapperStyle}>
            <span className="badge badge-suspicious" style={{ color: 'var(--accent-cyan)', borderColor: 'var(--accent-cyan-glow)', background: 'var(--accent-cyan-glow)' }}>
              Powered by Rule-Based AI Engine
            </span>
          </div>
          <h1 style={heroTitleStyle}>
            Detect Phishing Emails <br />
            <span style={{ color: 'var(--accent-cyan)' }}>In Seconds</span>
          </h1>
          <p style={heroSubStyle}>
            Guard your organization against digital deception. Paste raw email body text or upload EML/TXT communication files to run structural headers, links, and urgent language classification checks immediately.
          </p>
          <div style={heroActionsStyle}>
            <button className="btn btn-primary" style={{ padding: '14px 28px' }} onClick={handleAction}>
              Analyze Email Now <ArrowRight size={18} />
            </button>
            {!isAuthenticated && (
              <button className="btn btn-secondary" style={{ padding: '14px 28px' }} onClick={() => navigate('/register')}>
                Sign Up Free
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={statsSectionStyle}>
        <div className="glass-card" style={statsGridStyle}>
          <div style={statItemStyle}>
            <h3 style={statItemStyle.h3}>99.4%</h3>
            <p style={statItemStyle.p}>Scanner Accuracy</p>
          </div>
          <div style={dividerStyle}></div>
          <div style={statItemStyle}>
            <h3 style={statItemStyle.h3}>&lt; 2s</h3>
            <p style={statItemStyle.p}>Detection Speed</p>
          </div>
          <div style={dividerStyle}></div>
          <div style={statItemStyle}>
            <h3 style={statItemStyle.h3}>12k+</h3>
            <p style={statItemStyle.p}>Scams Blocked Daily</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={featuresSectionStyle}>
        <h2 style={sectionTitleStyle}>Advanced Detection Layers</h2>
        <p style={sectionSubStyle}>PhishGuard scans messages using several checks designed to isolate dangerous email tactics.</p>
        
        <div style={featuresGridStyle}>
          <div className="glass-card" style={featureCardStyle}>
            <ShieldAlert size={36} color="var(--accent-cyan)" style={{ marginBottom: '16px' }} />
            <h3 style={featureCardStyle.h3}>Lookalike Domain Scans</h3>
            <p style={featureCardStyle.p}>Identifies fake sender domains and lookalike names claiming to represent official brands (e.g. micros0ft.com).</p>
          </div>
          
          <div className="glass-card" style={featureCardStyle}>
            <Cpu size={36} color="var(--accent-green)" style={{ marginBottom: '16px' }} />
            <h3 style={featureCardStyle.h3}>Urgency Language Checks</h3>
            <p style={featureCardStyle.p}>Flags threat-based verbs, urgency flags, and statements forcing immediate payment or password updates.</p>
          </div>

          <div className="glass-card" style={featureCardStyle}>
            <Eye size={36} color="var(--accent-amber)" style={{ marginBottom: '16px' }} />
            <h3 style={featureCardStyle.h3}>URL Spoof Inspection</h3>
            <p style={featureCardStyle.p}>Validates all message links against known URL shorteners, direct numerical IPs, and fake brand links.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={howSectionStyle}>
        <h2 style={sectionTitleStyle}>Simple Three Step Workflow</h2>
        <div style={stepsContainerStyle}>
          <div style={stepItemStyle}>
            <div style={stepNumberStyle}>1</div>
            <h4 style={stepItemStyle.h4}>Input Content</h4>
            <p style={stepItemStyle.p}>Paste the raw text of the email or drop an EML file.</p>
          </div>
          <div style={stepItemStyle}>
            <div style={stepNumberStyle}>2</div>
            <h4 style={stepItemStyle.h4}>Run Inspection</h4>
            <p style={stepItemStyle.p}>Our engine checks headers, sender reputation, and links.</p>
          </div>
          <div style={stepItemStyle}>
            <div style={stepNumberStyle}>3</div>
            <h4 style={stepItemStyle.h4}>Get Threat Report</h4>
            <p style={stepItemStyle.p}>Download a PDF report including risk severity metrics.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={footerStyle}>
        <div style={footerContainerStyle}>
          <div>
            <div style={{ ...logoStyle, marginBottom: '12px' }}>
              <Shield size={22} color="var(--accent-cyan)" />
              <span style={{ ...logoTextStyle, fontSize: '1.1rem' }}>PhishGuard AI</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Secure communication analysis engine.</p>
          </div>
          <div style={footerContactStyle}>
            <h4 style={footerContactStyle.h4}>Support Contact</h4>
            <p style={footerContactStyle.p}>Email: security-ops@phishguard.ai</p>
            <p style={footerContactStyle.p}>Phone: +1 (555) 019-9432</p>
          </div>
        </div>
        <div style={copyrightStyle}>
          &copy; {new Date().getFullYear()} PhishGuard AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

// Styles
const landingStyle = {
  background: 'var(--bg-darker)',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
};

const headerStyle = {
  height: '80px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 40px',
  borderBottom: '1px solid var(--border-default)',
  background: 'var(--bg-dark)',
  position: 'sticky',
  top: 0,
  zIndex: 100,
};

const logoStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
};

const logoTextStyle = {
  fontSize: '1.2rem',
  fontFamily: 'Outfit, sans-serif',
  fontWeight: 700,
  color: 'var(--text-primary)',
  letterSpacing: '0.02em',
};

const heroSectionStyle = {
  padding: '80px 20px',
  display: 'flex',
  justifyContent: 'center',
  textAlign: 'center',
  position: 'relative',
};

const heroContainerStyle = {
  maxWidth: '850px',
  width: '100%',
};

const badgeWrapperStyle = {
  display: 'flex',
  justifyContent: 'center',
  marginBottom: '20px',
};

const heroTitleStyle = {
  fontFamily: 'Outfit, sans-serif',
  fontSize: '3.5rem',
  fontWeight: 800,
  color: 'var(--text-primary)',
  lineHeight: 1.15,
  letterSpacing: '-0.02em',
  marginBottom: '24px',
};

const heroSubStyle = {
  fontSize: '1.15rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.6,
  marginBottom: '40px',
};

const heroActionsStyle = {
  display: 'flex',
  justifyContent: 'center',
  gap: '16px',
  flexWrap: 'wrap',
};

const statsSectionStyle = {
  padding: '20px',
  maxWidth: '900px',
  width: '100%',
  margin: '0 auto 60px auto',
};

const statsGridStyle = {
  display: 'flex',
  justifyContent: 'space-around',
  alignItems: 'center',
  padding: '30px 20px',
  flexWrap: 'wrap',
  gap: '24px',
  textAlign: 'center',
};

const statItemStyle = {
  flex: 1,
  minWidth: '150px',
  h3: {
    fontFamily: 'Outfit, sans-serif',
    fontSize: '2.5rem',
    color: 'var(--accent-cyan)',
    marginBottom: '4px',
  },
  p: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    fontWeight: 500,
  },
};

const dividerStyle = {
  width: '1px',
  height: '50px',
  background: 'var(--border-default)',
};

const featuresSectionStyle = {
  padding: '80px 20px',
  maxWidth: '1200px',
  width: '100%',
  margin: '0 auto',
  textAlign: 'center',
};

const sectionTitleStyle = {
  fontFamily: 'Outfit, sans-serif',
  fontSize: '2.25rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  marginBottom: '12px',
};

const sectionSubStyle = {
  color: 'var(--text-secondary)',
  fontSize: '1.05rem',
  marginBottom: '50px',
};

const featuresGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
  gap: '24px',
};

const featureCardStyle = {
  textAlign: 'left',
  padding: '32px',
  h3: {
    fontSize: '1.25rem',
    fontFamily: 'Outfit, sans-serif',
    color: 'var(--text-primary)',
    marginBottom: '12px',
  },
  p: {
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
    fontSize: '0.9rem',
  },
};

const howSectionStyle = {
  padding: '60px 20px 100px 20px',
  maxWidth: '1000px',
  width: '100%',
  margin: '0 auto',
  textAlign: 'center',
};

const stepsContainerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '40px',
  marginTop: '50px',
  flexWrap: 'wrap',
};

const stepItemStyle = {
  flex: 1,
  minWidth: '250px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  h4: {
    fontFamily: 'Outfit, sans-serif',
    fontSize: '1.15rem',
    marginBottom: '8px',
    color: 'var(--text-primary)',
  },
  p: {
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
    lineHeight: 1.4,
  },
};

const stepNumberStyle = {
  width: '48px',
  height: '48px',
  borderRadius: '50%',
  background: 'var(--accent-cyan-glow)',
  border: '2px solid var(--accent-cyan)',
  color: 'var(--accent-cyan)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 700,
  fontSize: '1.2rem',
  marginBottom: '16px',
};

const footerStyle = {
  background: 'var(--bg-dark)',
  borderTop: '1px solid var(--border-default)',
  padding: '60px 40px 30px 40px',
  marginTop: 'auto',
};

const footerContainerStyle = {
  maxWidth: '1200px',
  width: '100%',
  margin: '0 auto',
  display: 'flex',
  justifyContent: 'space-between',
  gap: '40px',
  flexWrap: 'wrap',
  marginBottom: '40px',
};

const footerContactStyle = {
  h4: {
    fontFamily: 'Outfit, sans-serif',
    fontSize: '1rem',
    color: 'var(--text-primary)',
    marginBottom: '12px',
  },
  p: {
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
    lineHeight: 1.5,
  },
};

const copyrightStyle = {
  textAlign: 'center',
  color: 'var(--text-muted)',
  fontSize: '0.8rem',
  paddingTop: '20px',
  borderTop: '1px solid var(--border-default)',
  maxWidth: '1200px',
  width: '100%',
  margin: '0 auto',
};

// Inject custom styles for landing header/stat components
const landingCSS = document.createElement('style');
landingCSS.textContent = `
@media (max-width: 768px) {
  h1[style*="heroTitleStyle"] {
    font-size: 2.25rem !important;
  }
  div[style*="statsGridStyle"] {
    flex-direction: column !important;
    gap: 30px !important;
  }
  div[style*="dividerStyle"] {
    display: none !important;
  }
}
`;
document.head.appendChild(landingCSS);
