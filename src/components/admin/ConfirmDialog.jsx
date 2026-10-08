import React from 'react';
import Modal from './Modal';

export default function ConfirmDialog({ 
    isOpen, 
    onClose, 
    onConfirm, 
    title, 
    message, 
    confirmText = 'Delete', 
    cancelText = 'Cancel' 
}) {
    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    const styles = {
        message: {
            fontSize: '14px',
            color: '#6B7280',
            marginBottom: '24px',
        },
        buttons: {
            display: 'flex',
            gap: '12px',
            justifyContent: 'flex-end',
        },
        button: {
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s',
        },
        cancelBtn: {
            background: 'white',
            color: '#374151',
            border: '1px solid #D1D5DB',
        },
        confirmBtn: {
            background: '#EF4444',
            color: 'white',
        },
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="small">
            <div style={styles.message}>{message}</div>
            <div style={styles.buttons}>
                <button
                    style={{ ...styles.button, ...styles.cancelBtn }}
                    onClick={onClose}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#F9FAFB'}
                    onMouseOut={(e) => e.target.style.backgroundColor = 'white'}
                >
                    {cancelText}
                </button>
                <button
                    style={{ ...styles.button, ...styles.confirmBtn }}
                    onClick={handleConfirm}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#DC2626'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#EF4444'}
                >
                    {confirmText}
                </button>
            </div>
        </Modal>
    );
}
