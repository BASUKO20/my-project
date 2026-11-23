import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';

export default function ResourceDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [resource, setResource] = useState(null);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState({
        user_id: user?.user_id || '',
        start_time: '',
        end_time: '',
        purpose: '',
        notes: '',
        booking_type: 'RESOURCE'
    });
    const [bookingMessage, setBookingMessage] = useState(null);

    const fetchResource = useCallback(async () => {
        try {
            const data = await apiRequest('resources', 'get', { id });
            setResource(data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchResource();
    }, [fetchResource]);

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!user) {
            alert('Please login to book this resource.');
            navigate('/login');
            return;
        }

        if (!booking.start_time || !booking.end_time) {
            alert('Please select start and end times.');
            return;
        }

        if (new Date(booking.end_time) <= new Date(booking.start_time)) {
            setBookingMessage({ type: 'error', text: '❌ End time must be later than start time.' });
            return;
        }

        try {
            const data = await apiRequest('bookings', 'create', {
                body: {
                    user_id: user.user_id || user.id,
                    resource_id: Number(id),
                    booking_type: 'RESOURCE',
                    start_time: booking.start_time,
                    end_time: booking.end_time,
                    purpose: booking.purpose || 'Resource booking',
                    notes: booking.notes || ''
                },
            });
            setBookingMessage({ type: 'success', text: '✅ Booking created successfully! ID: ' + data.id });
            fetchResource();
        } catch (error) {
            setBookingMessage({ type: 'error', text: '❌ Failed to create booking: ' + error.message });
        }
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'AVAILABLE': return '#10B981';
            case 'UNAVAILABLE': return '#EF4444';
            case 'MAINTENANCE': return '#F59E0B';
            default: return '#6B7280';
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', backgroundColor: '#F3F4F6', padding: '40px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: '32px', marginBottom: '16px' }}>⏳</div>
                <p>Loading resource details...</p>
            </div>
        );
    }

    if (!resource) {
        return (
            <div style={{ minHeight: '100vh', backgroundColor: '#F3F4F6', padding: '40px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>😕</div>
                <h2>Resource not found</h2>
                <p style={{ color: '#6B7280' }}>The resource you're looking for doesn't exist.</p>
                <button onClick={() => navigate('/browse')} style={{ marginTop: '16px', padding: '10px 24px', backgroundColor: '#4F46E5', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                    Browse Resources
                </button>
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
            padding: '24px 20px',
        },
        card: {
            background: 'white',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            border: '1px solid #E5E7EB',
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '12px',
        },
        title: {
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#1F2937',
        },
        type: {
            fontSize: '14px',
            color: '#6B7280',
            marginTop: '4px',
        },
        statusBadge: {
            padding: '6px 16px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '600',
        },
        section: {
            marginTop: '24px',
            paddingTop: '24px',
            borderTop: '1px solid #E5E7EB',
        },
        sectionTitle: {
            fontSize: '16px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px',
        },
        description: {
            color: '#6B7280',
            lineHeight: '1.6',
        },
        infoGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '12px',
            marginTop: '8px',
        },
        infoItem: {
            padding: '8px 12px',
            backgroundColor: '#F9FAFB',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#6B7280',
        },
        infoLabel: {
            display: 'block',
            fontWeight: '500',
            color: '#374151',
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
        },
        formGroup: {
            marginBottom: '16px',
        },
        label: {
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '4px',
        },
        input: {
            width: '100%',
            padding: '10px 14px',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            fontSize: '16px',
        },
        textarea: {
            width: '100%',
            padding: '10px 14px',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            fontSize: '16px',
            minHeight: '80px',
            fontFamily: 'inherit',
        },
        bookBtn: {
            width: '100%',
            padding: '14px',
            backgroundColor: '#4F46E5',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
        },
        bookBtnDisabled: {
            opacity: '0.5',
            cursor: 'not-allowed',
        },
        message: {
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '16px',
        },
        success: {
            backgroundColor: '#D1FAE5',
            color: '#065F46',
        },
        error: {
            backgroundColor: '#FEE2E2',
            color: '#991B1B',
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <div style={styles.card}>
                    <div style={styles.header}>
                        <div>
                            <div style={styles.title}>{resource.title}</div>
                            <div style={styles.type}>{resource.resource_type} • {resource.resource_type === 'TEXTBOOK' ? '📚' : resource.resource_type === 'EQUIPMENT' ? '💻' : '📖'}</div>
                        </div>
                        <span style={{
                            ...styles.statusBadge,
                            backgroundColor: getStatusColor(resource.status) + '15',
                            color: getStatusColor(resource.status),
                        }}>
                            {resource.status}
                        </span>
                    </div>

                    <div style={styles.section}>
                        <h3 style={styles.sectionTitle}>📖 Description</h3>
                        <p style={styles.description}>{resource.description || 'No description available.'}</p>
                    </div>

                    <div style={styles.section}>
                        <h3 style={styles.sectionTitle}>📊 Details</h3>
                        <div style={styles.infoGrid}>
                            <div style={styles.infoItem}>
                                <span style={styles.infoLabel}>Author</span>
                                {resource.author || 'Unknown'}
                            </div>
                            <div style={styles.infoItem}>
                                <span style={styles.infoLabel}>Location</span>
                                {resource.location || 'Not specified'}
                            </div>
                            <div style={styles.infoItem}>
                                <span style={styles.infoLabel}>Available</span>
                                {resource.available_quantity} / {resource.quantity}
                            </div>
                            {resource.isbn && (
                                <div style={styles.infoItem}>
                                    <span style={styles.infoLabel}>ISBN</span>
                                    {resource.isbn}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Booking Form */}
                    {resource.status === 'AVAILABLE' && resource.available_quantity > 0 && (
                        <div style={styles.section}>
                            <h3 style={styles.sectionTitle}>📅 Book This Resource</h3>
                            
                            {bookingMessage && (
                                <div style={{
                                    ...styles.message,
                                    ...(bookingMessage.type === 'success' ? styles.success : styles.error),
                                }}>
                                    {bookingMessage.text}
                                </div>
                            )}

                            <form onSubmit={handleBooking}>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Start Time</label>
                                    <input
                                        type="datetime-local"
                                        style={styles.input}
                                        value={booking.start_time}
                                        onChange={(e) => setBooking({ ...booking, start_time: e.target.value })}
                                        required
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>End Time</label>
                                    <input
                                        type="datetime-local"
                                        style={styles.input}
                                        value={booking.end_time}
                                        onChange={(e) => setBooking({ ...booking, end_time: e.target.value })}
                                        required
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Purpose</label>
                                    <input
                                        type="text"
                                        style={styles.input}
                                        placeholder="Why do you need this resource?"
                                        value={booking.purpose}
                                        onChange={(e) => setBooking({ ...booking, purpose: e.target.value })}
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Additional Notes</label>
                                    <textarea
                                        style={styles.textarea}
                                        placeholder="Any special requirements..."
                                        value={booking.notes}
                                        onChange={(e) => setBooking({ ...booking, notes: e.target.value })}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    style={{
                                        ...styles.bookBtn,
                                        ...(!user ? styles.bookBtnDisabled : {}),
                                    }}
                                    disabled={!user}
                                >
                                    {user ? 'Confirm Booking' : 'Login to Book'}
                                </button>
                            </form>
                        </div>
                    )}

                    {resource.status !== 'AVAILABLE' && (
                        <div style={styles.section}>
                            <div style={{
                                padding: '16px',
                                backgroundColor: '#FEF3C7',
                                borderRadius: '8px',
                                textAlign: 'center',
                                color: '#92400E',
                            }}>
                                <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏳</div>
                                <p><strong>This resource is currently {resource.status}</strong></p>
                                <p style={{ fontSize: '14px' }}>Please check back later or browse other resources.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}