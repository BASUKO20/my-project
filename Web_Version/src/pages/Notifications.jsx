import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';

export default function Notifications() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showUnreadOnly, setShowUnreadOnly] = useState(false);
    const [busyId, setBusyId] = useState(null);

    const loadNotifications = useCallback(async () => {
        if (!user) return;

        setError('');
        try {
            const data = await apiRequest('notifications', 'list', {
                query: { user_id: user.user_id },
            });
            setNotifications(data || []);
        } catch (err) {
            setError(err.message || 'Could not load your notifications.');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadNotifications();
    }, [loadNotifications]);

    const markAsRead = async (notification) => {
        if (Number(notification.is_read) === 1) return;

        setBusyId(notification.notification_id);
        try {
            await apiRequest('notifications', 'mark_read', {
                method: 'POST',
                id: notification.notification_id,
                body: { user_id: user.user_id },
            });
            setNotifications((current) =>
                current.map((item) =>
                    item.notification_id === notification.notification_id
                        ? { ...item, is_read: 1 }
                        : item
                )
            );
        } catch (err) {
            setError(err.message || 'Could not mark the notification as read.');
        } finally {
            setBusyId(null);
        }
    };

    const markAllAsRead = async () => {
        try {
            await apiRequest('notifications', 'mark_all_read', {
                method: 'POST',
                body: { user_id: user.user_id },
            });
            setNotifications((current) => current.map((item) => ({ ...item, is_read: 1 })));
        } catch (err) {
            setError(err.message || 'Could not mark all notifications as read.');
        }
    };

    const unreadCount = notifications.filter((item) => Number(item.is_read) === 0).length;
    const visible = showUnreadOnly
        ? notifications.filter((item) => Number(item.is_read) === 0)
        : notifications;

    const formatDateTime = (value) => {
        if (!value) return '';
        return new Date(value.replace(' ', 'T')).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (!user) {
        return (
            <div style={styles.container}>
                <div style={styles.content}>
                    <p style={styles.emptyText}>
                        Please <Link to="/login">log in</Link> to see your notifications.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <div style={styles.header}>
                    <div>
                        <h1 style={styles.title}>🔔 Notifications</h1>
                        <p style={styles.subtitle}>
                            {unreadCount > 0
                                ? `You have ${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
                                : 'You are all caught up'}
                        </p>
                    </div>
                    <div style={styles.headerActions}>
                        <button
                            type="button"
                            style={{
                                ...styles.filterBtn,
                                ...(showUnreadOnly ? styles.filterBtnActive : {}),
                            }}
                            onClick={() => setShowUnreadOnly((value) => !value)}
                        >
                            {showUnreadOnly ? 'Showing unread' : 'Show unread only'}
                        </button>
                        <button
                            type="button"
                            style={styles.markAllBtn}
                            onClick={markAllAsRead}
                            disabled={unreadCount === 0}
                        >
                            Mark all as read
                        </button>
                    </div>
                </div>

                {error && <div style={styles.errorBox}>{error}</div>}

                {loading ? (
                    <div style={styles.loadingText}>⏳ Loading notifications...</div>
                ) : visible.length === 0 ? (
                    <div style={styles.emptyState}>
                        <div style={styles.emptyIcon}>📭</div>
                        <h3 style={styles.emptyTitle}>
                            {showUnreadOnly ? 'No unread notifications' : 'No notifications yet'}
                        </h3>
                        <p style={styles.emptyText}>
                            Booking updates and messages from the library will appear here.
                        </p>
                    </div>
                ) : (
                    <div style={styles.list}>
                        {visible.map((item) => {
                            const isUnread = Number(item.is_read) === 0;
                            return (
                                <article
                                    key={item.notification_id}
                                    style={{
                                        ...styles.card,
                                        ...(isUnread ? styles.cardUnread : {}),
                                    }}
                                >
                                    <div style={styles.cardHeader}>
                                        <div style={styles.cardTitleWrap}>
                                            {isUnread && <span style={styles.unreadDot} />}
                                            <h3 style={styles.cardTitle}>{item.title}</h3>
                                        </div>
                                        <span style={styles.cardDate}>
                                            {formatDateTime(item.created_at)}
                                        </span>
                                    </div>
                                    <p style={styles.cardMessage}>{item.message}</p>
                                    <div style={styles.cardFooter}>
                                        {item.booking_id ? (
                                            <Link to="/my-bookings" style={styles.cardLink}>
                                                View booking #{item.booking_id}
                                            </Link>
                                        ) : (
                                            <span />
                                        )}
                                        {isUnread ? (
                                            <button
                                                type="button"
                                                style={styles.markReadBtn}
                                                onClick={() => markAsRead(item)}
                                                disabled={busyId === item.notification_id}
                                            >
                                                {busyId === item.notification_id
                                                    ? 'Saving...'
                                                    : 'Mark as read'}
                                            </button>
                                        ) : (
                                            <span style={styles.readLabel}>✓ Read</span>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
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
        maxWidth: '900px',
        margin: '0 auto',
        padding: '24px 20px 60px',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '16px',
        flexWrap: 'wrap',
        marginBottom: '20px',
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
    headerActions: {
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
    },
    filterBtn: {
        backgroundColor: 'white',
        border: '1px solid #D1D5DB',
        borderRadius: '8px',
        color: '#374151',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: '600',
        padding: '9px 14px',
    },
    filterBtnActive: {
        backgroundColor: '#EEF2FF',
        borderColor: '#4F46E5',
        color: '#4F46E5',
    },
    markAllBtn: {
        backgroundColor: '#4F46E5',
        border: 'none',
        borderRadius: '8px',
        color: 'white',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: '600',
        padding: '10px 16px',
    },
    errorBox: {
        backgroundColor: '#FEE2E2',
        border: '1px solid #FCA5A5',
        borderRadius: '8px',
        color: '#991B1B',
        fontSize: '14px',
        marginBottom: '16px',
        padding: '12px 14px',
    },
    loadingText: {
        color: '#6B7280',
        padding: '60px 20px',
        textAlign: 'center',
    },
    emptyState: {
        backgroundColor: 'white',
        border: '1px solid #E5E7EB',
        borderRadius: '12px',
        padding: '48px 24px',
        textAlign: 'center',
    },
    emptyIcon: {
        fontSize: '44px',
        marginBottom: '12px',
    },
    emptyTitle: {
        color: '#1F2937',
        fontSize: '18px',
        margin: 0,
    },
    emptyText: {
        color: '#6B7280',
        fontSize: '14px',
        marginTop: '8px',
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
    },
    card: {
        backgroundColor: 'white',
        border: '1px solid #E5E7EB',
        borderRadius: '12px',
        padding: '18px 20px',
    },
    cardUnread: {
        borderColor: '#C7D2FE',
        boxShadow: 'inset 4px 0 0 #4F46E5',
    },
    cardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
    },
    cardTitleWrap: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    unreadDot: {
        backgroundColor: '#4F46E5',
        borderRadius: '50%',
        display: 'inline-block',
        height: '8px',
        width: '8px',
    },
    cardTitle: {
        color: '#1F2937',
        fontSize: '16px',
        fontWeight: '600',
        margin: 0,
    },
    cardDate: {
        color: '#9CA3AF',
        fontSize: '12px',
    },
    cardMessage: {
        color: '#4B5563',
        fontSize: '14px',
        lineHeight: 1.55,
        margin: '10px 0 14px',
    },
    cardFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
    },
    cardLink: {
        color: '#4F46E5',
        fontSize: '13px',
        fontWeight: '600',
        textDecoration: 'none',
    },
    markReadBtn: {
        backgroundColor: 'transparent',
        border: '1px solid #D1D5DB',
        borderRadius: '6px',
        color: '#374151',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: '600',
        padding: '6px 12px',
    },
    readLabel: {
        color: '#10B981',
        fontSize: '12px',
        fontWeight: '600',
    },
};
