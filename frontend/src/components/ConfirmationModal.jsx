import React from 'react';

export const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div style={overlayStyle}>
      <div className="glass-card" style={modalStyle}>
        <h3 style={titleStyle}>{title}</h3>
        <p style={messageStyle}>{message}</p>
        <div style={actionsStyle}>
          <button className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.3)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9998,
  padding: '20px',
  backdropFilter: 'blur(4px)',
};

const modalStyle = {
  maxWidth: '450px',
  width: '100%',
  border: '1px solid var(--border-default)',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
  animation: 'scaleUp 0.2s ease-out',
};

const titleStyle = {
  fontSize: '1.25rem',
  color: 'var(--text-primary)',
  marginBottom: '12px',
  fontFamily: 'Outfit, sans-serif',
  fontWeight: 600,
};

const messageStyle = {
  fontSize: '0.95rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.5,
  marginBottom: '24px',
};

const actionsStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
};

// Add scaleUp keyframes
const style = document.createElement('style');
style.textContent = `
@keyframes scaleUp {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
`;
document.head.appendChild(style);
