import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';

export default function MyBookings() {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

   useEffect(() => {
    if (user) {
        fetchBookings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
}, [user]);

    const fetchBookings = async () => {
        try {
            const data = await apiRequest('bookings', 'list', {
                query: { user_id: user.user_id || user.id },
            });
            setBookings(data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (booking) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) return;

        try {
            await apiRequest('bookings', 'update', {
                id: booking.booking_id,
                body: {
                    user_id: Number(booking.user_id),
                    booking_type: booking.booking_type,
                    start_time: booking.start_time,
                    end_time: booking.end_time,
                    status: 'CANCELLED',
                    purpose: booking.purpose,
                    notes: booking.notes,
                },
            });
            alert('✅ Booking cancelled successfully.');
            fetchBookings();
        } catch (error) {
            alert('❌ Failed to cancel booking: ' + error.message);
        }
    };

    // ✅ FIXED: Complete filter function
    const filteredBookings = bookings.filter(booking => {
        if (filter === 'all') return true;
        return booking.status === filter;
    });

    const getStatusColor = (status) => {
        switch(status) {
            case 'PENDING': return '#F59E0B';
            case 'APPROVED': return '#10B981';
            case 'COMPLETED': return '#6B7280';
            case 'CANCELLED': return '#EF4444';
            case 'REJECTED': return '#EF4444';
            default: return '#6B7280';
        }
    };

    const getStatusIcon = (status) => {
        switch(status) {
            case 'PENDING': return '⏳';
            case 'APPROVED': return '✅';
            case 'COMPLETED': return '📋';
            case 'CANCELLED': return '❌';
            case 'REJECTED': return '🚫';
            default: return '📌';
        }
    };

    const formatDate = (datetime) => {
        if (!datetime) return 'N/A';
        const date = new Date(datetime);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const styles = {
        container: {
            minHeight: '100vh',
            backgroundColor: '#F3F4F6',
        },
        content: {
            maxWidth: '900px',
            margin: '0 auto',
            padding: '24px 20px',
        },
        header: {
            marginBottom: '24px',
        },
        title: {
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1F2937',
            marginBottom: '4px',
        },
        subtitle: {
            color: '#6B7280',
            fontSize: '14px',
        },
        filters: {
            display: 'flex',
            gap: '8px',
            marginBottom: '20px',
            flexWrap: 'wrap',
        },
        filterBtn: {
            padding: '8px 20px',
            border: '1px solid #E5E7EB',
            borderRadius: '20px',
            backgroundColor: 'white',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s',
        },
        filterBtnActive: {
            backgroundColor: '#4F46E5',
            color: 'white',
            borderColor: '#4F46E5',
        },
        bookingCard: {
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '12px',
            border: '1px solid #E5E7EB',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
        },
        bookingInfo: {
            flex: 1,
        },
        bookingTitle: {
            fontSize: '16px',
            fontWeight: '600',
            color: '#1F2937',
        },
        bookingMeta: {
            fontSize: '14px',
            color: '#6B7280',
            marginTop: '2px',
        },
        bookingDetails: {
            fontSize: '13px',
            color: '#6B7280',
            marginTop: '4px',
        },
        statusBadge: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: '600',
        },
        actions: {
            display: 'flex',
            gap: '8px',
            marginTop: '8px',
        },
        cancelBtn: {
            padding: '6px 16px',
            backgroundColor: '#FEE2E2',
            color: '#EF4444',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            transition: 'all 0.2s',
        },
        cancelBtnHover: {
            backgroundColor: '#FECACA',
        },
        viewBtn: {
            padding: '6px 16px',
            backgroundColor: '#EEF2FF',
            color: '#4F46E5',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500',
        },
        emptyState: {
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: 'white',
            borderRadius: '12px',
            border: '1px solid #E5E7EB',
        },
        stats: {
            fontSize: '14px',
            color: '#6B7280',
            marginBottom: '12px',
        },
        loadingText: {
            textAlign: 'center',
            padding: '60px 20px',
            color: '#6B7280',
        },
    };

    if (!user) {
        return (
            <div style={styles.container}>
                <div style={styles.content}>
                    <div style={styles.emptyState}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
                        <h3>Please Login</h3>
                        <p>You need to be logged in to view your bookings.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <div style={styles.header}>
                    <h1 style={styles.title}>📅 My Bookings</h1>
                    <p style={styles.subtitle}>View and manage your resource reservations</p>
                </div>

                <div style={styles.filters}>
                    {['all', 'PENDING', 'APPROVED', 'COMPLETED', 'CANCELLED', 'REJECTED'].map((status) => (

                        <button
                            key={status}
                            style={{
                                ...styles.filterBtn,
                                ...(filter === status ? styles.filterBtnActive : {}),
                            }}
                            onClick={() => setFilter(status)}
                        >
                            {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>

                <div style={styles.stats}>
                    {loading ? 'Loading...' : `Showing ${filteredBookings.length} booking${filteredBookings.length !== 1 ? 's' : ''}`}
                </div>

                {loading ? (
                    <div style={styles.loadingText}>⏳ Loading your bookings...</div>
                ) : filteredBookings.length > 0 ? (
                    <div>
                        {filteredBookings.map((booking) => (
                            <div key={booking.booking_id} style={styles.bookingCard}>
                                <div style={styles.bookingInfo}>
                                    <div style={styles.bookingTitle}>
                                        {booking.booking_type === 'RESOURCE' ? '📚' : '🏠'} {booking.booking_type}
                                    </div>
                                    <div style={styles.bookingMeta}>
                                        🕐 Start: {formatDate(booking.start_time)}
                                    </div>
                                    <div style={styles.bookingMeta}>
                                        {booking.booking_type === 'RESOURCE' ? '📅 Return Date: ' : '🕑 End Time: '}
                                        {formatDate(booking.end_time)}
                                    </div>
                                    {booking.purpose && (
                                        <div style={styles.bookingDetails}>
                                            📝 {booking.purpose}
                                        </div>
                                    )}
                                    {booking.user_name && (
                                        <div style={styles.bookingDetails}>
                                            👤 Booked by: {booking.user_name}
                                        </div>
                                    )}
                                    <span style={{
                                        ...styles.statusBadge,
                                        backgroundColor: getStatusColor(booking.status) + '15',
                                        color: getStatusColor(booking.status),
                                    }}>
                                        {getStatusIcon(booking.status)} {booking.status}
                                    </span>
                                </div>
                                
                                <div>
                                    <div style={styles.actions}>
                                        {(booking.status === 'PENDING' || booking.status === 'APPROVED') && (
                                            <button
                                                style={styles.cancelBtn}
                                                onClick={() => handleCancel(booking)}
                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#FECACA'}
                                                onMouseLeave={(e) => e.target.style.backgroundColor = '#FEE2E2'}
                                            >
                                                Cancel
                                            </button>
                                        )}
                                        <button style={styles.viewBtn}>
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={styles.emptyState}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                        <h3>No bookings found</h3>
                        <p>You haven't made any bookings yet.</p>
                        <button 
                            onClick={() => window.location.href = '/browse'} 
                            style={{ marginTop: '16px', padding: '10px 24px', backgroundColor: '#4F46E5', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' }}
                        >
                            Browse Resources →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}



