import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast: addToast }}>
      {children}
      <div style={toastContainerStyle}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            style={{
              ...toastStyle,
              borderLeftColor: getBorderColor(toast.type),
              boxShadow: getBoxShadow(toast.type),
            }}
            onClick={() => removeToast(toast.id)}
          >
            <span style={messageStyle}>{toast.message}</span>
            <span style={closeBtnStyle}>&times;</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const getBorderColor = (type) => {
  if (type === 'error') return '#ef4444';
  if (type === 'warning') return '#f59e0b';
  return '#10b981';
};

const getBoxShadow = (type) => {
  return '0 4px 12px rgba(15, 23, 42, 0.06)';
};

// Vanilla Inline Styles for Toast positioning
const toastContainerStyle = {
  position: 'fixed',
  top: '20px',
  right: '20px',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  zIndex: 9999,
  maxWidth: '350px',
  width: '100%',
};

const toastStyle = {
  background: '#ffffff',
  color: 'var(--text-primary)',
  padding: '16px',
  borderRadius: '8px',
  borderLeft: '4px solid',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  cursor: 'pointer',
  fontFamily: 'var(--font-primary), sans-serif',
  fontSize: '0.9rem',
  animation: 'slideIn 0.3s ease-out',
  border: '1px solid var(--border-default)',
};

const messageStyle = {
  marginRight: '12px',
  lineHeight: 1.4,
};

const closeBtnStyle = {
  fontSize: '1.2rem',
  fontWeight: 'bold',
  color: 'var(--text-muted)',
  lineHeight: 1,
};

// Add slideIn animation using standard style injector
const style = document.createElement('style');
style.textContent = `
@keyframes slideIn {
  from { transform: translateX(120%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
`;
document.head.appendChild(style);
