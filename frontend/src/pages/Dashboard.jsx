import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart2, CheckCircle2, AlertTriangle, ShieldAlert, ChevronRight, Eye } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';
import api from '../api';
import { useToast } from '../components/Toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getDashboardStats();
        setStats(data);
      } catch (err) {
        showToast(err.message || 'Failed to load dashboard statistics', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [showToast]);

  if (loading) {
    return (
      <div style={loaderWrapper}>
        <div className="spinner"></div>
      </div>
    );
  }

  const getPredictionBadge = (pred) => {
    if (pred === 'Safe') return <span className="badge badge-safe">Safe</span>;
    if (pred === 'Suspicious') return <span className="badge badge-suspicious">Suspicious</span>;
    return <span className="badge badge-phishing">Phishing</span>;
  };

  const getRiskScoreColor = (score) => {
    if (score <= 30) return 'var(--accent-green)';
    if (score <= 69) return 'var(--accent-amber)';
    return 'var(--accent-red)';
  };

  // Prepare chart data
  const pieData = stats ? {
    labels: ['Safe', 'Suspicious', 'Phishing'],
    datasets: [
      {
        data: [stats.safeCount, stats.suspiciousCount, stats.phishingCount],
        backgroundColor: [
          'rgba(16, 185, 129, 0.75)',
          'rgba(245, 158, 11, 0.75)',
          'rgba(239, 68, 68, 0.75)'
        ],
        borderColor: [
          '#10b981',
          '#f59e0b',
          '#ef4444'
        ],
        borderWidth: 1.5,
      },
    ],
  } : null;

  const lineData = stats ? {
    labels: stats.dailyStats.map(d => d.date.substring(5)), // MM-DD format
    datasets: [
      {
        label: 'Safe',
        data: stats.dailyStats.map(d => d.safe),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Suspicious',
        data: stats.dailyStats.map(d => d.suspicious),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Phishing',
        data: stats.dailyStats.map(d => d.phishing),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.3,
        fill: true,
      }
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#4b5563',
          font: { family: 'Outfit, sans-serif' }
        }
      }
    },
    scales: {
      x: {
        grid: { color: '#e2e8f0' },
        ticks: { color: '#4b5563', font: { family: 'Outfit, sans-serif' } }
      },
      y: {
        grid: { color: '#e2e8f0' },
        ticks: { color: '#4b5563', font: { family: 'Outfit, sans-serif' } }
      }
    }
  };

  return (
    <div className="page-container">
      {/* Metrics Row */}
      <div style={metricsGrid}>
        <div className="glass-card" style={metricCard}>
          <div style={metricIconContainer}>
            <BarChart2 size={24} color="var(--accent-cyan)" />
          </div>
          <div>
            <p style={metricLabel}>Analyzed Emails</p>
            <h2 style={metricValue}>{stats?.totalAnalyzed || 0}</h2>
          </div>
        </div>

        <div className="glass-card glass-card-green" style={metricCard}>
          <div style={{ ...metricIconContainer, background: 'rgba(16, 185, 129, 0.1)' }}>
            <CheckCircle2 size={24} color="var(--accent-green)" />
          </div>
          <div>
            <p style={metricLabel}>Safe Emails</p>
            <h2 style={metricValue}>{stats?.safeCount || 0}</h2>
          </div>
        </div>

        <div className="glass-card glass-card-amber" style={metricCard}>
          <div style={{ ...metricIconContainer, background: 'rgba(245, 158, 11, 0.1)' }}>
            <AlertTriangle size={24} color="var(--accent-amber)" />
          </div>
          <div>
            <p style={metricLabel}>Suspicious Emails</p>
            <h2 style={metricValue}>{stats?.suspiciousCount || 0}</h2>
          </div>
        </div>

        <div className="glass-card glass-card-red" style={metricCard}>
          <div style={{ ...metricIconContainer, background: 'rgba(239, 68, 68, 0.1)' }}>
            <ShieldAlert size={24} color="var(--accent-red)" />
          </div>
          <div>
            <p style={metricLabel}>High-Risk Threats</p>
            <h2 style={metricValue}>{stats?.highRiskCount || 0}</h2>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      {stats?.totalAnalyzed > 0 ? (
        <div style={chartsWrapper}>
          <div className="glass-card" style={lineChartContainer}>
            <h3 style={chartTitle}>Scan Timeline (Last 7 Days)</h3>
            <div style={chartBody}>
              <Line data={lineData} options={chartOptions} />
            </div>
          </div>
          <div className="glass-card" style={pieChartContainer}>
            <h3 style={chartTitle}>Threat Ratio</h3>
            <div style={chartBody}>
              <Pie data={pieData} options={{
                ...chartOptions,
                scales: { x: { display: false }, y: { display: false } }
              }} />
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card" style={emptyStateCard}>
          <ShieldAlert size={48} color="var(--accent-cyan)" style={{ marginBottom: '16px' }} />
          <h3 style={{ fontFamily: 'Outfit, sans-serif', color: 'var(--text-primary)', marginBottom: '8px' }}>No Data Available</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', maxWidth: '400px' }}>
            You haven't run any phishing email inspections yet. Get started by checking your first email.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/analyze')}>
            Analyze Email
          </button>
        </div>
      )}

      {/* Recent History Table */}
      {stats?.recentAnalyses.length > 0 && (
        <div className="glass-card" style={{ marginTop: '30px' }}>
          <div style={tableHeaderStyle}>
            <h3 style={tableTitle}>Recent Analyses</h3>
            <button className="btn btn-secondary" onClick={() => navigate('/history')}>
              View All Logs
            </button>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Subject</th>
                  <th>Risk Score</th>
                  <th>Classification</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentAnalyses.map((item) => (
                  <tr key={item.id}>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.sender}
                    </td>
                    <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.subject}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 700, color: getRiskScoreColor(item.riskScore) }}>
                          {item.riskScore}%
                        </span>
                        <div style={tinyProgressBarBg}>
                          <div style={{
                            ...tinyProgressBarFill,
                            width: `${item.riskScore}%`,
                            backgroundColor: getRiskScoreColor(item.riskScore)
                          }} />
                        </div>
                      </div>
                    </td>
                    <td>{getPredictionBadge(item.prediction)}</td>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        onClick={() => navigate(`/analysis/${item.id}`)}
                      >
                        <Eye size={14} /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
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

const metricsGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: '20px',
  marginBottom: '30px',
};

const metricCard = {
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
};

const metricIconContainer = {
  width: '48px',
  height: '48px',
  borderRadius: '12px',
  background: 'var(--accent-cyan-glow)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const metricLabel = {
  color: 'var(--text-secondary)',
  fontSize: '0.85rem',
  fontWeight: 500,
};

const metricValue = {
  fontSize: '1.75rem',
  color: 'var(--text-primary)',
  fontFamily: 'Outfit, sans-serif',
  fontWeight: 700,
};

const chartsWrapper = {
  display: 'grid',
  gridTemplateColumns: '2fr 1fr',
  gap: '20px',
};

const lineChartContainer = {
  height: '350px',
  display: 'flex',
  flexDirection: 'column',
};

const pieChartContainer = {
  height: '350px',
  display: 'flex',
  flexDirection: 'column',
};

const chartTitle = {
  fontSize: '1.05rem',
  fontFamily: 'Outfit, sans-serif',
  color: 'var(--text-primary)',
  marginBottom: '16px',
};

const chartBody = {
  flex: 1,
  position: 'relative',
};

const emptyStateCard = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '60px 20px',
  textAlign: 'center',
};

const tableHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
};

const tableTitle = {
  fontSize: '1.1rem',
  fontFamily: 'Outfit, sans-serif',
  color: 'var(--text-primary)',
};

const tinyProgressBarBg = {
  width: '60px',
  height: '4px',
  background: '#e2e8f0',
  borderRadius: '2px',
  overflow: 'hidden',
};

const tinyProgressBarFill = {
  height: '100%',
  borderRadius: '2px',
};

// Add responsive rules for Dashboard charts & grid
const dashboardCSS = document.createElement('style');
dashboardCSS.textContent = `
@media (max-width: 1024px) {
  div[style*="chartsWrapper"] {
    grid-template-columns: 1fr !important;
  }
  div[style*="lineChartContainer"], div[style*="pieChartContainer"] {
    height: 300px !important;
  }
}
`;
document.head.appendChild(dashboardCSS);
