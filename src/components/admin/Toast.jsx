import React, { useState, useEffect, createContext, useContext } from 'react';

const ToastContext = createContext();

export function useToast() {
    return useContext(ToastContext);
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const showToast = (message, type = 'info') => {
        const id = Date.now() + Math.random();
        const newToast = { id, message, type };
        setToasts(prev => [...prev, newToast]);

        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    };

    return (
        <ToastContext.Provider value={showToast}>
            {children}
            <ToastContainer toasts={toasts} />
        </ToastContext.Provider>
    );
}

function ToastContainer({ toasts }) {
    const getTypeColor = (type) => {
        switch(type) {
            case 'success': return '#10B981';
            case 'error': return '#EF4444';
            case 'warning': return '#F59E0B';
            case 'info': return '#4F46E5';
            default: return '#6B7280';
        }
    };

    const getTypeIcon = (type) => {
        switch(type) {
            case 'success': return '✓';
            case 'error': return '✕';
            case 'warning': return '⚠';
            case 'info': return 'ℹ';
            default: return '•';
        }
    };

    const styles = {
        container: {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxWidth: '400px',
        },
        toast: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'white',
            padding: '12px 16px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            border: '1px solid #E5E7EB',
            animation: 'slideIn 0.3s ease-out',
        },
        icon: {
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 'bold',
            flexShrink: 0,
        },
        message: {
            flex: 1,
            fontSize: '14px',
            color: '#1F2937',
        },
    };

    return (
        <div style={styles.container}>
            {toasts.map(toast => (
                <div key={toast.id} style={styles.toast}>
                    <div style={{
                        ...styles.icon,
                        backgroundColor: getTypeColor(toast.type) + '15',
                        color: getTypeColor(toast.type),
                    }}>
                        {getTypeIcon(toast.type)}
                    </div>
                    <div style={styles.message}>{toast.message}</div>
                </div>
            ))}
        </div>
    );
}

export default ToastContainer;
