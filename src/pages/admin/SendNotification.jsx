import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api';
import { useToast } from '../../components/admin/Toast';
import FormInput from '../../components/admin/FormInput';

const AUDIENCES = [
    { value: 'ALL', label: 'Everyone (students, faculty and staff)' },
    { value: 'STUDENT', label: 'Students only' },
    { value: 'FACULTY', label: 'Faculty only' },
];

export default function SendNotification() {
    const { user } = useAuth();
    const showToast = useToast();

    const [formData, setFormData] = useState({
        title: '',
        message: '',
        role: 'ALL',
    });
    const [formErrors, setFormErrors] = useState({});
    const [sending, setSending] = useState(false);
    const [lastResult, setLastResult] = useState(null);

    const isAdmin = String(user?.role).toUpperCase() === 'ADMIN';

    const handleChange = (field) => (event) => {
        setFormData((current) => ({ ...current, [field]: event.target.value }));
    };

    const validate = () => {
        const errors = {};
        const title = formData.title.trim();
        const message = formData.message.trim();

        if (!title) errors.title = 'A title is required';
        if (title.length > 255) errors.title = 'Title must not exceed 255 characters';
        if (!message) errors.message = 'A message is required';
        if (message.length > 2000) errors.message = 'Message must not exceed 2000 characters';

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validate()) {
            showToast('Please fix the highlighted fields', 'error');
            return;
        }

        setSending(true);
        setLastResult(null);

        try {
            const result = await apiRequest('notifications', 'broadcast', {
                method: 'POST',
                body: {
                    sender_id: user.user_id,
                    title: formData.title.trim(),
                    message: formData.message.trim(),
                    role: formData.role === 'ALL' ? null : formData.role,
                },
            });

            setLastResult(result);
            showToast(
                `Notification sent to ${result?.created ?? 0} user(s)`,
                'success'
            );
            setFormData({ title: '', message: '', role: 'ALL' });
            setFormErrors({});
        } catch (error) {
            showToast(error.message || 'Failed to send the notification', 'error');
        } finally {
            setSending(false);
        }
    };

    if (!isAdmin) {
        return (
            <div style={styles.container}>
                <div style={styles.content}>
                    <div style={styles.deniedBox}>
                        <div style={{ fontSize: '44px', marginBottom: '12px' }}>🔒</div>
                        <h2 style={{ margin: 0 }}>Access Denied</h2>
                        <p style={{ color: '#6B7280' }}>
                            Only administrators can send notifications.
                        </p>
                        <Link to="/home" style={styles.primaryLink}>
                            Go to Home
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <div style={styles.header}>
                    <div>
                        <h1 style={styles.title}>📣 Send a Notification</h1>
                        <p style={styles.subtitle}>
                            Send an in-app message to students, faculty, or everyone.
                        </p>
                    </div>
                    <Link to="/admin" style={styles.backLink}>
                        ← Back to dashboard
                    </Link>
                </div>

                <div style={styles.grid}>
                    <form style={styles.card} onSubmit={handleSubmit}>
                        <FormInput
                            label="Title"
                            value={formData.title}
                            onChange={handleChange('title')}
                            error={formErrors.title}
                            placeholder="e.g., Library closed on Friday"
                            required
                        />

                        <FormInput
                            label="Audience"
                            type="select"
                            value={formData.role}
                            onChange={handleChange('role')}
                            options={AUDIENCES}
                        />

                        <FormInput
                            label="Message"
                            type="textarea"
                            value={formData.message}
                            onChange={handleChange('message')}
                            error={formErrors.message}
                            placeholder="Write the message students should receive..."
                            rows={7}
                            required
                        />

                        <div style={styles.formFooter}>
                            <button
                                type="submit"
                                style={{
                                    ...styles.sendBtn,
                                    ...(sending ? styles.sendBtnDisabled : {}),
                                }}
                                disabled={sending}
                            >
                                {sending ? 'Sending...' : '📤 Send notification'}
                            </button>
                            <span style={styles.helperText}>
                                {formData.message.trim().length}/2000 characters
                            </span>
                        </div>
                    </form>

                    <aside style={styles.card}>
                        <h3 style={styles.previewTitle}>Preview</h3>
                        <div style={styles.previewBox}>
                            <div style={styles.previewHeader}>
                                <span style={styles.previewDot} />
                                <strong style={styles.previewTitleText}>
                                    {formData.title.trim() || 'Notification title'}
                                </strong>
                            </div>
                            <p style={styles.previewMessage}>
                                {formData.message.trim() ||
                                    'Your message will appear here. Students see it in the Notifications inbox and get an unread badge.'}
                            </p>
                            <span style={styles.previewMeta}>Just now</span>
                        </div>

                        <div style={styles.infoBox}>
                            <strong>Who receives this?</strong>
                            <p style={{ margin: '6px 0 0' }}>
                                {formData.role === 'STUDENT'
                                    ? 'All active students.'
                                    : formData.role === 'FACULTY'
                                        ? 'All active faculty members.'
                                        : 'Every active account (students, faculty and staff).'}
                            </p>
                            <p style={{ margin: '8px 0 0', color: '#6B7280', fontSize: '13px' }}>
                                Your own account is excluded from the broadcast.
                            </p>
                        </div>

                        {lastResult && (
                            <div style={styles.successBox}>
                                ✅ Sent to {lastResult.created} of {lastResult.recipients} recipient(s).
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#F3F4F6',
    },
    content: {
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '24px 20px 60px',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '16px',
        flexWrap: 'wrap',
        marginBottom: '24px',
    },
    title: {
        margin: 0,
        fontSize: '28px',
        fontWeight: 'bold',
        color: '#1F2937',
    },
    subtitle: {
        margin: '6px 0 0',
        color: '#6B7280',
        fontSize: '14px',
    },
    backLink: {
        color: '#4F46E5',
        fontSize: '14px',
        fontWeight: '600',
        textDecoration: 'none',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
        gap: '20px',
        alignItems: 'start',
    },
    card: {
        background: 'white',
        border: '1px solid #E5E7EB',
        borderRadius: '12px',
        padding: '24px',
    },
    formFooter: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexWrap: 'wrap',
        marginTop: '8px',
    },
    sendBtn: {
        backgroundColor: '#4F46E5',
        border: 'none',
        borderRadius: '8px',
        color: 'white',
        cursor: 'pointer',
        fontSize: '15px',
        fontWeight: '600',
        padding: '12px 22px',
    },
    sendBtnDisabled: {
        opacity: 0.6,
        cursor: 'not-allowed',
    },
    helperText: {
        color: '#9CA3AF',
        fontSize: '12px',
    },
    previewTitle: {
        color: '#1F2937',
        fontSize: '16px',
        margin: '0 0 14px',
    },
    previewBox: {
        backgroundColor: '#F9FAFB',
        border: '1px solid #E5E7EB',
        borderRadius: '10px',
        padding: '16px',
        boxShadow: 'inset 4px 0 0 #4F46E5',
    },
    previewHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    previewDot: {
        backgroundColor: '#4F46E5',
        borderRadius: '50%',
        display: 'inline-block',
        height: '8px',
        width: '8px',
    },
    previewTitleText: {
        color: '#1F2937',
        fontSize: '15px',
    },
    previewMessage: {
        color: '#4B5563',
        fontSize: '14px',
        lineHeight: 1.55,
        margin: '10px 0',
        wordBreak: 'break-word',
    },
    previewMeta: {
        color: '#9CA3AF',
        fontSize: '12px',
    },
    infoBox: {
        backgroundColor: '#EEF2FF',
        border: '1px solid #C7D2FE',
        borderRadius: '10px',
        color: '#3730A3',
        fontSize: '14px',
        marginTop: '16px',
        padding: '14px 16px',
    },
    successBox: {
        backgroundColor: '#D1FAE5',
        border: '1px solid #6EE7B7',
        borderRadius: '10px',
        color: '#065F46',
        fontSize: '14px',
        fontWeight: '600',
        marginTop: '16px',
        padding: '12px 16px',
    },
    deniedBox: {
        background: 'white',
        border: '1px solid #E5E7EB',
        borderRadius: '12px',
        padding: '60px 24px',
        textAlign: 'center',
    },
    primaryLink: {
        backgroundColor: '#4F46E5',
        borderRadius: '8px',
        color: 'white',
        display: 'inline-block',
        marginTop: '16px',
        padding: '10px 24px',
        textDecoration: 'none',
    },
};
