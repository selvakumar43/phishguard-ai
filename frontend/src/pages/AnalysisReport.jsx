import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, CheckCircle2, AlertTriangle, ArrowLeft, Download, RefreshCw, Mail, Calendar, User, ExternalLink } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';

export const AnalysisReport = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReport = async () => {
      if (id) {
        // Logged-in user fetching details by ID
        try {
          const data = await api.getDetails(id);
          setReport(data);
        } catch (err) {
          showToast(err.message || 'Failed to retrieve analysis details', 'error');
          navigate('/dashboard');
        } finally {
          setLoading(false);
        }
      } else if (location.state && location.state.result) {
        // Guest user or direct scan result passed via navigation state
        setReport(location.state.result);
        setLoading(false);
      } else {
        // Nothing found, send back to analyze
        showToast('No report context found. Please run a new scan.', 'warning');
        navigate('/analyze');
      }
    };
    loadReport();
  }, [id, location.state, navigate, showToast]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div style={loaderWrapper}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!report) return null;

  const { sender, subject, riskScore, prediction, reasons, urls, createdAt } = report;

  const getPredictionIcon = () => {
    if (prediction === 'Safe') return <CheckCircle2 size={40} color="var(--accent-green)" />;
    if (prediction === 'Suspicious') return <AlertTriangle size={40} color="var(--accent-amber)" />;
    return <ShieldAlert size={40} color="var(--accent-red)" />;
  };

  const getPredictionTheme = () => {
    if (prediction === 'Safe') return { color: 'var(--accent-green)', cardClass: 'glass-card-green' };
    if (prediction === 'Suspicious') return { color: 'var(--accent-amber)', cardClass: 'glass-card-amber' };
    return { color: 'var(--accent-red)', cardClass: 'glass-card-red' };
  };

  const theme = getPredictionTheme();

  const getSeverityBadge = (sev) => {
    if (sev === 'High') return <span className="badge badge-phishing" style={{ fontSize: '0.7rem' }}>High</span>;
    if (sev === 'Medium') return <span className="badge badge-suspicious" style={{ fontSize: '0.7rem' }}>Medium</span>;
    return <span className="badge badge-safe" style={{ fontSize: '0.7rem' }}>Low</span>;
  };

  return (
    <div className="page-container" style={{ maxWidth: '900px' }}>
      {/* Action panel no-print */}
      <div className="no-print" style={actionPanelStyle}>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={handlePrint}>
            <Download size={16} /> Save / Download PDF
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/analyze')}>
            <RefreshCw size={16} /> Analyze Another
          </button>
        </div>
      </div>

      {/* Main Report Document */}
      <div id="printable-report" className="glass-card" style={reportDocStyle}>
        {/* Header */}
        <div style={reportHeaderStyle}>
          <div>
            <h1 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>
              SECURITY INSPECTION REPORT
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
              Reference ID: {id ? `PG-${id.toString().padStart(6, '0')}` : 'GUEST-SCAN'}
            </p>
          </div>
          <div style={badgeWrapper}>
            {getPredictionIcon()}
            <span style={{ fontSize: '1.5rem', fontFamily: 'Outfit, sans-serif', fontWeight: 800, color: theme.color }}>
              {prediction}
            </span>
          </div>
        </div>

        {/* Overview Row */}
        <div style={overviewRow}>
          <div className="glass-card" style={{ flex: 2, padding: '20px' }}>
            <h3 style={sectionTitle}>Email Metadata</h3>
            <div style={metadataGrid}>
              <div style={metaItem}>
                <User size={16} color="var(--text-muted)" />
                <div>
                  <span style={metaLabel}>Sender</span>
                  <span style={metaValue} title={sender}>{sender}</span>
                </div>
              </div>
              <div style={metaItem}>
                <Mail size={16} color="var(--text-muted)" />
                <div>
                  <span style={metaLabel}>Subject</span>
                  <span style={metaValue} title={subject}>{subject}</span>
                </div>
              </div>
              <div style={metaItem}>
                <Calendar size={16} color="var(--text-muted)" />
                <div>
                  <span style={metaLabel}>Scanned At</span>
                  <span style={metaValue}>{new Date(createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ flex: 1, padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <h3 style={{ ...sectionTitle, alignSelf: 'flex-start', marginBottom: '16px' }}>Threat Score</h3>
            <div style={gaugeContainer}>
              <svg width="120" height="120" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke={theme.color}
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 50}`}
                  strokeDashoffset={`${2 * Math.PI * 50 * (1 - riskScore / 100)}`}
                  transform="rotate(-90 60 60)"
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                />
                <text x="60" y="66" textAnchor="middle" fill="var(--text-primary)" fontSize="22" fontWeight="800" fontFamily="Outfit">
                  {riskScore}
                </text>
              </svg>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Risk Weight (0-100)
              </span>
            </div>
          </div>
        </div>

        {/* Reasons Section */}
        <div style={{ marginTop: '24px' }}>
          <h3 style={sectionTitle}>Detection Breakdown</h3>
          <div style={reasonsList}>
            {reasons.map((r, i) => (
              <div key={i} className={`glass-card ${r.severity === 'High' ? 'glass-card-red' : r.severity === 'Medium' ? 'glass-card-amber' : 'glass-card-green'}`} style={reasonItem}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    Rule Indicator #{i + 1}
                  </span>
                  {getSeverityBadge(r.severity)}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4 }}>
                  {r.reason}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Extracted Links */}
        <div style={{ marginTop: '30px' }}>
          <h3 style={sectionTitle}>Extracted Hyperlinks ({urls.length})</h3>
          {urls.length > 0 ? (
            <div style={linksList}>
              {urls.map((u, i) => (
                <div key={i} style={linkRow}>
                  <span style={{ color: u.suspicious ? 'var(--accent-red)' : 'var(--accent-green)', fontWeight: 600, fontSize: '0.85rem', minWidth: '80px' }}>
                    {u.suspicious ? 'SUSPICIOUS' : 'SAFE'}
                  </span>
                  <span style={linkUrlText} title={u.url}>{u.url}</span>
                  <a href={u.url} target="_blank" rel="noopener noreferrer" style={linkRedirectStyle} className="no-print">
                    <ExternalLink size={14} />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div style={emptyLinksBox}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No hyperlinks found in the email text.</p>
            </div>
          )}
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

const actionPanelStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '24px',
};

const reportDocStyle = {
  padding: '40px',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
};

const reportHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid var(--border-default)',
  paddingBottom: '24px',
  marginBottom: '24px',
};

const badgeWrapper = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
};

const overviewRow = {
  display: 'flex',
  gap: '20px',
  flexWrap: 'wrap',
};

const sectionTitle = {
  fontFamily: 'Outfit, sans-serif',
  fontSize: '1rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '16px',
  borderBottom: '1px solid var(--border-default)',
  paddingBottom: '8px',
};

const metadataGrid = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
};

const metaItem = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '12px',
};

const metaLabel = {
  display: 'block',
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.02em',
};

const metaValue = {
  display: 'block',
  fontSize: '0.9rem',
  color: 'var(--text-primary)',
  fontWeight: 500,
  maxWidth: '450px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const gaugeContainer = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
};

const reasonsList = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: '16px',
};

const reasonItem = {
  padding: '16px',
  borderRadius: '8px',
};

const linksList = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  background: 'var(--bg-darker)',
  border: '1px solid var(--border-default)',
  borderRadius: '10px',
  padding: '16px',
};

const linkRow = {
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
  padding: '10px 12px',
  borderRadius: '8px',
  background: 'var(--bg-dark)',
  border: '1px solid var(--border-default)',
};

const linkUrlText = {
  color: 'var(--text-secondary)',
  fontSize: '0.85rem',
  flex: 1,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const linkRedirectStyle = {
  color: 'var(--text-muted)',
  cursor: 'pointer',
  padding: '4px',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'color 0.2s ease',
  textDecoration: 'none',
};

const emptyLinksBox = {
  padding: '24px',
  textAlign: 'center',
  background: 'var(--bg-darker)',
  borderRadius: '10px',
  border: '1px solid var(--border-default)',
};

// CSS print rules
const printStyle = document.createElement('style');
printStyle.textContent = `
@media print {
  body {
    background: #ffffff !important;
    color: #000000 !important;
  }
  .no-print {
    display: none !important;
  }
  .page-container {
    padding: 0 !important;
    max-width: 100% !important;
  }
  #printable-report {
    background: #ffffff !important;
    color: #000000 !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
  .glass-card {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: none !important;
    color: #0f172a !important;
  }
  text {
    fill: #0f172a !important;
  }
  span, p, h1, h2, h3, h4, td, th {
    color: #0f172a !important;
  }
}
@media (max-width: 768px) {
  div[style*="overviewRow"] {
    flex-direction: column !important;
  }
}
`;
document.head.appendChild(printStyle);
