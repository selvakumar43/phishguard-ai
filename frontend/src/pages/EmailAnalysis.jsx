import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, UploadCloud, ShieldAlert, Cpu, Sparkles, Terminal } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';

export const EmailAnalysis = () => {
  const [activeTab, setActiveTab] = useState('text');
  const [emailText, setEmailText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const scanStatuses = [
    'Parsing email headers and routing paths...',
    'Analyzing sender domain SPF/reputation database...',
    'Extracting hyperlinked URLs from body content...',
    'Performing deep validation on extracted URLs...',
    'Checking payload text against urgency threat lists...',
    'Scanning details for dangerous attachments...',
    'Assembling threat classification report...'
  ];

  // Rotate status text when loading
  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setStatusIndex((prev) => (prev + 1) % scanStatuses.length);
      }, 1200);
    } else {
      setStatusIndex(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleTextScan = async (e) => {
    e.preventDefault();
    if (!emailText.trim()) {
      showToast('Please paste email content first', 'warning');
      return;
    }

    setLoading(true);
    try {
      const result = await api.analyzeText(emailText);
      showToast('Analysis completed', 'success');
      
      if (result.id) {
        navigate(`/analysis/${result.id}`);
      } else {
        navigate('/analysis/report', { state: { result } });
      }
    } catch (err) {
      showToast(err.message || 'Analysis failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileScan = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please upload a file first', 'warning');
      return;
    }

    setLoading(true);
    try {
      const result = await api.analyzeFile(file);
      showToast('File analyzed successfully', 'success');
      
      if (result.id) {
        navigate(`/analysis/${result.id}`);
      } else {
        navigate('/analysis/report', { state: { result } });
      }
    } catch (err) {
      showToast(err.message || 'File analysis failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      const ext = selected.name.split('.').pop().toLowerCase();
      if (ext !== 'eml' && ext !== 'txt') {
        showToast('Only .eml or .txt files are supported', 'warning');
        return;
      }
      setFile(selected);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '800px' }}>
      <div style={titleHeaderStyle}>
        <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>Inspect Email Threats</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Identify spoofed brands, dangerous shorteners, and financial scams.</p>
      </div>

      {loading ? (
        <div className="glass-card" style={loaderCardStyle}>
          <div className="spinner" style={{ marginBottom: '24px' }}></div>
          <h3 style={loaderTitleStyle}>Scanning Threat Vector</h3>
          <p style={loaderStatusText}>
            <Terminal size={14} style={{ marginRight: '6px' }} />
            {scanStatuses[statusIndex]}
          </p>
          <div style={progressBarContainer}>
            <div style={{ ...progressBarFill, width: `${((statusIndex + 1) / scanStatuses.length) * 100}%` }}></div>
          </div>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          {/* Tabs header */}
          <div style={tabsHeaderStyle}>
            <button
              style={{ ...tabBtnStyle, borderBottomColor: activeTab === 'text' ? 'var(--accent-cyan)' : 'transparent', color: activeTab === 'text' ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}
              onClick={() => setActiveTab('text')}
            >
              <Mail size={18} /> Paste Text Content
            </button>
            <button
              style={{ ...tabBtnStyle, borderBottomColor: activeTab === 'file' ? 'var(--accent-cyan)' : 'transparent', color: activeTab === 'file' ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}
              onClick={() => setActiveTab('file')}
            >
              <UploadCloud size={18} /> Upload .eml / .txt File
            </button>
          </div>

          <div style={{ padding: '30px' }}>
            {activeTab === 'text' ? (
              <form onSubmit={handleTextScan}>
                <div className="input-group">
                  <label className="input-label">Email Raw Text Body</label>
                  <textarea
                    className="input-field"
                    style={textareaStyle}
                    placeholder="Paste the entire email message body here. You can also paste the headers if you have them."
                    value={emailText}
                    onChange={(e) => setEmailText(e.target.value)}
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px' }}>
                  <Sparkles size={16} /> Run Phishing Inspection
                </button>
              </form>
            ) : (
              <form onSubmit={handleFileScan}>
                <div className="input-group">
                  <label className="input-label">Email File</label>
                  <div
                    className="dropzone"
                    onClick={() => document.getElementById('file-input').click()}
                    style={dropzoneStyle}
                  >
                    <UploadCloud size={40} color={file ? 'var(--accent-green)' : 'var(--text-muted)'} />
                    {file ? (
                      <div>
                        <p style={fileNameStyle}>{file.name}</p>
                        <p style={fileSizeStyle}>{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    ) : (
                      <div>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>
                          Drag and drop your file here, or click to browse
                        </p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px' }}>
                          Supports .eml raw mails or .txt files (Max 10MB)
                        </p>
                      </div>
                    )}
                    <input
                      id="file-input"
                      type="file"
                      style={{ display: 'none' }}
                      accept=".eml,.txt"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className={`btn btn-primary ${!file ? 'btn-disabled' : ''}`}
                  style={{ width: '100%', padding: '14px' }}
                  disabled={!file}
                >
                  <Sparkles size={16} /> Run File Inspection
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Inline styles
const titleHeaderStyle = {
  marginBottom: '30px',
};

const loaderCardStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '60px 40px',
  textAlign: 'center',
};

const loaderTitleStyle = {
  fontSize: '1.25rem',
  fontFamily: 'Outfit, sans-serif',
  color: 'var(--text-primary)',
  marginBottom: '8px',
};

const loaderStatusText = {
  fontSize: '0.9rem',
  color: 'var(--accent-cyan)',
  display: 'flex',
  alignItems: 'center',
  marginBottom: '20px',
  fontFamily: 'monospace',
};

const progressBarContainer = {
  width: '100%',
  maxWidth: '300px',
  height: '6px',
  background: '#e2e8f0',
  borderRadius: '3px',
  overflow: 'hidden',
};

const progressBarFill = {
  height: '100%',
  background: 'var(--accent-cyan)',
  borderRadius: '3px',
  transition: 'width 0.4s ease-out',
};

const tabsHeaderStyle = {
  display: 'flex',
  borderBottom: '1px solid var(--border-default)',
  background: 'var(--bg-darker)',
};

const tabBtnStyle = {
  flex: 1,
  padding: '16px',
  background: 'none',
  border: 'none',
  borderBottom: '3px solid transparent',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '10px',
  fontFamily: 'Outfit, sans-serif',
  fontWeight: 600,
  fontSize: '0.95rem',
  transition: 'all 0.2s ease',
};

const textareaStyle = {
  height: '240px',
  resize: 'none',
  fontFamily: 'monospace',
  lineHeight: 1.5,
};

const dropzoneStyle = {
  minHeight: '200px',
};

const fileNameStyle = {
  color: 'var(--accent-green)',
  fontWeight: 600,
  fontSize: '0.95rem',
  marginTop: '8px',
};

const fileSizeStyle = {
  color: 'var(--text-secondary)',
  fontSize: '0.8rem',
  marginTop: '2px',
};
