import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Trash2, ShieldAlert, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';
import { ConfirmationModal } from '../components/ConfirmationModal';

export const History = () => {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const fetchHistory = useCallback(async (currentSearch = '', currentPage = 0) => {
    setLoading(true);
    try {
      const data = await api.getHistory(currentSearch, currentPage, 10);
      setHistory(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (err) {
      showToast(err.message || 'Failed to retrieve logs history', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchHistory(search, page);
  }, [page, fetchHistory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchHistory(search, 0);
  };

  const handleClearSearch = () => {
    setSearch('');
    setPage(0);
    fetchHistory('', 0);
  };

  const openDeleteModal = (id) => {
    setDeleteId(id);
    setModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setModalOpen(false);
    try {
      await api.deleteRecord(deleteId);
      showToast('Record deleted successfully', 'success');
      // If we deleted the last item on the page, go to previous page
      const newPage = history.length === 1 && page > 0 ? page - 1 : page;
      setPage(newPage);
      fetchHistory(search, newPage);
    } catch (err) {
      showToast(err.message || 'Failed to delete record', 'error');
    }
  };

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

  return (
    <div className="page-container">
      <div style={headerSection}>
        <div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>Inspection Logs</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Browse, filter, and inspect your analyzed threat scans history.</p>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="glass-card" style={filterCard}>
        <form onSubmit={handleSearchSubmit} style={searchFormStyle}>
          <div style={inputWrapperStyle}>
            <Search size={18} style={searchIconStyle} />
            <input
              type="text"
              className="input-field"
              placeholder="Search by sender name, subject, or result status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={searchFieldStyle}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={searchBtnStyle}>
            Search
          </button>
          {search && (
            <button type="button" className="btn btn-secondary" onClick={handleClearSearch}>
              Clear
            </button>
          )}
        </form>
      </div>

      {/* Main Table Content */}
      {loading ? (
        <div style={loaderWrapper}>
          <div className="spinner"></div>
        </div>
      ) : history.length > 0 ? (
        <div className="glass-card" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Sender</th>
                  <th>Subject</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.sender}>
                      {item.sender}
                    </td>
                    <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.subject}>
                      {item.subject}
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, color: getRiskScoreColor(item.riskScore) }}>
                        {item.riskScore}%
                      </span>
                    </td>
                    <td>{getPredictionBadge(item.prediction)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={actionsGroup}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          onClick={() => navigate(`/analysis/${item.id}`)}
                          title="View detailed report"
                        >
                          <Eye size={14} /> View Details
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 6px', color: 'var(--accent-red)', border: '1px solid rgba(239, 68, 68, 0.15)', background: 'rgba(239,68,68,0.02)' }}
                          onClick={() => openDeleteModal(item.id)}
                          title="Delete inspection history"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div style={paginationStyle}>
              <span style={pageIndicatorStyle}>
                Showing page {page + 1} of {totalPages} ({totalElements} logs)
              </span>
              <div style={pageControlsStyle}>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px' }}
                  onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                  disabled={page === 0}
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    className={`btn ${page === idx ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', minWidth: '36px' }}
                    onClick={() => setPage(idx)}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px' }}
                  onClick={() => setPage((prev) => Math.min(totalPages - 1, prev + 1))}
                  disabled={page === totalPages - 1}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card" style={emptyStateCard}>
          <ShieldAlert size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <h3 style={{ fontFamily: 'Outfit, sans-serif', color: 'var(--text-primary)', marginBottom: '8px' }}>No Logs Found</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
            {search ? "We couldn't find any analysis matching your search query. Try typing another criteria." : "You haven't run any phishing email inspections yet."}
          </p>
        </div>
      )}

      {/* Confirmation Delete Dialog */}
      <ConfirmationModal
        isOpen={modalOpen}
        title="Delete Inspection Record"
        message="Are you sure you want to permanently delete this email inspection report? This action cannot be undone."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setModalOpen(false)}
      />
    </div>
  );
};

// Inline styles
const headerSection = {
  marginBottom: '30px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const filterCard = {
  padding: '16px 20px',
  marginBottom: '20px',
};

const searchFormStyle = {
  display: 'flex',
  gap: '12px',
  alignItems: 'center',
  width: '100%',
};

const inputWrapperStyle = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  flex: 1,
};

const searchIconStyle = {
  position: 'absolute',
  left: '16px',
  color: 'var(--text-muted)',
};

const searchFieldStyle = {
  paddingLeft: '46px',
  marginBottom: 0,
};

const searchBtnStyle = {
  padding: '12px 24px',
};

const loaderWrapper = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '300px',
  width: '100%',
};

const actionsGroup = {
  display: 'flex',
  gap: '8px',
  justifyContent: 'flex-end',
};

const paginationStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '16px 24px',
  borderTop: '1px solid var(--border-default)',
  background: 'var(--bg-darker)',
  flexWrap: 'wrap',
  gap: '16px',
};

const pageIndicatorStyle = {
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
};

const pageControlsStyle = {
  display: 'flex',
  gap: '6px',
  alignItems: 'center',
};

const emptyStateCard = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '80px 20px',
  textAlign: 'center',
};
