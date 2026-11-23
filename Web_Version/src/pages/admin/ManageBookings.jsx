import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api';
import { useToast } from '../../components/admin/Toast';
import Modal from '../../components/admin/Modal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import SearchBar from '../../components/admin/SearchBar';
import FilterButtons from '../../components/admin/FilterButtons';
import DataTable from '../../components/admin/DataTable';

export default function ManageBookings() {
    const showToast = useToast();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [sortKey, setSortKey] = useState('booking_id');
    const [sortDir, setSortDir] = useState('desc');
    
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);

    const itemsPerPage = 10;

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const data = await apiRequest('bookings', 'list');
            setBookings(data || []);
        } catch (error) {
            showToast(error.message || 'Failed to load bookings', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (booking) => {
        try {
            await apiRequest('bookings', 'update', {
                id: booking.booking_id,
                body: {
                    user_id: booking.user_id,
                    booking_type: booking.booking_type,
                    start_time: booking.start_time,
                    end_time: booking.end_time,
                    status: 'APPROVED',
                    purpose: booking.purpose,
                    notes: booking.notes,
                },
            });
            showToast('Booking approved successfully', 'success');
            fetchBookings();
        } catch (error) {
            showToast(error.message || 'Failed to approve booking', 'error');
        }
    };

    const handleReject = async (booking) => {
        try {
            await apiRequest('bookings', 'update', {
                id: booking.booking_id,
                body: {
                    user_id: booking.user_id,
                    booking_type: booking.booking_type,
                    start_time: booking.start_time,
                    end_time: booking.end_time,
                    status: 'CANCELLED',
                    purpose: booking.purpose,
                    notes: booking.notes,
                },
            });
            showToast('Booking rejected', 'info');
            fetchBookings();
        } catch (error) {
            showToast(error.message || 'Failed to reject booking', 'error');
        }
    };

    const handleCancel = async (booking) => {
        try {
            await apiRequest('bookings', 'update', {
                id: booking.booking_id,
                body: {
                    user_id: booking.user_id,
                    booking_type: booking.booking_type,
                    start_time: booking.start_time,
                    end_time: booking.end_time,
                    status: 'CANCELLED',
                    purpose: booking.purpose,
                    notes: booking.notes,
                },
            });
            showToast('Booking cancelled', 'info');
            fetchBookings();
        } catch (error) {
            showToast(error.message || 'Failed to cancel booking', 'error');
        }
    };

    const handleDelete = (booking) => {
        setSelectedBooking(booking);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        try {
            await apiRequest('bookings', 'delete', { id: selectedBooking.booking_id });
            showToast('Booking deleted successfully', 'success');
            fetchBookings();
        } catch (error) {
            showToast(error.message || 'Failed to delete booking', 'error');
        }
    };

    const handleViewDetails = (booking) => {
        setSelectedBooking(booking);
        setShowDetailModal(true);
    };

    const handleSort = (key) => {
        if (sortKey === key) {
            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDir('asc');
        }
    };

    // Filter and sort
    const filteredBookings = bookings.filter(booking => {
        const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
        const matchesType = typeFilter === 'all' || booking.booking_type === typeFilter;
        const matchesSearch = 
            booking.purpose?.toLowerCase().includes(search.toLowerCase()) ||
            booking.notes?.toLowerCase().includes(search.toLowerCase()) ||
            String(booking.user_id).includes(search);
        return matchesStatus && matchesType && matchesSearch;
    });

    const sortedBookings = [...filteredBookings].sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
        return 0;
    });

    const totalPages = Math.ceil(sortedBookings.length / itemsPerPage);
    const paginatedBookings = sortedBookings.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    const pendingCount = bookings.filter(b => b.status === 'PENDING').length;

    const getStatusBadge = (status) => {
        const colors = {
            PENDING: '#F59E0B',
            APPROVED: '#10B981',
            COMPLETED: '#6B7280',
            CANCELLED: '#EF4444',
            REJECTED: '#EF4444',
        };
        return (
            <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600',
                backgroundColor: (colors[status] || '#6B7280') + '15',
                color: colors[status] || '#6B7280',
            }}>
                {status}
            </span>
        );
    };

    const getTypeBadge = (type) => {
        const icons = {
            RESOURCE: '📚',
            STUDY_ROOM: '🏠',
            HYBRID: '🔗',
        };
        return <span>{icons[type] || '📌'} {type}</span>;
    };

    const formatDateTime = (datetime) => {
        if (!datetime) return 'N/A';
        return new Date(datetime).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const columns = [
        { key: 'booking_id', label: 'ID', sortable: true },
        { key: 'user_id', label: 'User ID', sortable: true },
        { key: 'booking_type', label: 'Type', sortable: true, render: (row) => getTypeBadge(row.booking_type) },
        { key: 'start_time', label: 'Start Time', sortable: true, render: (row) => formatDateTime(row.start_time) },
        { key: 'end_time', label: 'End Time', sortable: true, render: (row) => formatDateTime(row.end_time) },
        { key: 'status', label: 'Status', sortable: true, render: (row) => getStatusBadge(row.status) },
        {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {row.status === 'PENDING' && (
                        <>
                            <button
                                style={{ ...styles.actionBtn, color: '#10B981' }}
                                onClick={() => handleApprove(row)}
                                onMouseOver={(e) => e.target.style.backgroundColor = '#F0FDF4'}
                                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                            >
                                ✓ Approve
                            </button>
                            <button
                                style={{ ...styles.actionBtn, color: '#EF4444' }}
                                onClick={() => handleReject(row)}
                                onMouseOver={(e) => e.target.style.backgroundColor = '#FEF2F2'}
                                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                            >
                                ✕ Reject
                            </button>
                        </>
                    )}
                    {row.status === 'APPROVED' && (
                        <button
                            style={{ ...styles.actionBtn, color: '#F59E0B' }}
                            onClick={() => handleCancel(row)}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#FFFBEB'}
                            onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                            ⚠ Cancel
                        </button>
                    )}
                    <button
                        style={styles.actionBtn}
                        onClick={() => handleViewDetails(row)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#EFF6FF'}
                        onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                        👁 Details
                    </button>
                    <button
                        style={{ ...styles.actionBtn, color: '#EF4444' }}
                        onClick={() => handleDelete(row)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#FEF2F2'}
                        onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                        🗑️
                    </button>
                </div>
            ),
        },
    ];

    const statusOptions = [
        { value: 'all', label: 'All Status' },
        { value: 'PENDING', label: 'Pending' },
        { value: 'APPROVED', label: 'Approved' },
        { value: 'COMPLETED', label: 'Completed' },
        { value: 'CANCELLED', label: 'Cancelled' },
        { value: 'REJECTED', label: 'Rejected' },
    ];

    const typeOptions = [
        { value: 'all', label: 'All Types' },
        { value: 'RESOURCE', label: 'Resource' },
        { value: 'STUDY_ROOM', label: 'Study Room' },
        { value: 'HYBRID', label: 'Hybrid' },
    ];

    const styles = {
        container: {
            minHeight: '100vh',
            backgroundColor: '#F3F4F6',
        },
        content: {
            maxWidth: '1400px',
            margin: '0 auto',
            padding: '24px 20px',
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
        },
        titleContainer: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
        },
        title: {
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1F2937',
        },
        badge: {
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '600',
            backgroundColor: '#F59E0B15',
            color: '#F59E0B',
        },
        filterSection: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '20px',
        },
        filterRow: {
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
        },
        actionBtn: {
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '12px',
            padding: '4px 8px',
            borderRadius: '4px',
            color: '#4F46E5',
            fontWeight: '500',
            transition: 'background-color 0.2s',
            whiteSpace: 'nowrap',
        },
        detailRow: {
            display: 'flex',
            padding: '12px 0',
            borderBottom: '1px solid #F3F4F6',
        },
        detailLabel: {
            fontWeight: '600',
            color: '#6B7280',
            width: '150px',
            flexShrink: 0,
        },
        detailValue: {
            color: '#1F2937',
            flex: 1,
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <div style={styles.header}>
                    <div style={styles.titleContainer}>
                        <h1 style={styles.title}>📅 Manage Bookings</h1>
                        {pendingCount > 0 && (
                            <span style={styles.badge}>{pendingCount} pending</span>
                        )}
                    </div>
                </div>

                <div style={styles.filterSection}>
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="Search by user ID, purpose, or notes..."
                    />
                    <div style={styles.filterRow}>
                        <FilterButtons
                            options={statusOptions}
                            selected={statusFilter}
                            onChange={setStatusFilter}
                        />
                        <FilterButtons
                            options={typeOptions}
                            selected={typeFilter}
                            onChange={setTypeFilter}
                        />
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={paginatedBookings}
                    loading={loading}
                    onSort={handleSort}
                    sortKey={sortKey}
                    sortDir={sortDir}
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    emptyText="No bookings found"
                />

                <Modal
                    isOpen={showDetailModal}
                    onClose={() => setShowDetailModal(false)}
                    title="Booking Details"
                    size="medium"
                >
                    {selectedBooking && (
                        <div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>Booking ID:</div>
                                <div style={styles.detailValue}>{selectedBooking.booking_id}</div>
                            </div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>User ID:</div>
                                <div style={styles.detailValue}>{selectedBooking.user_id}</div>
                            </div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>Type:</div>
                                <div style={styles.detailValue}>{getTypeBadge(selectedBooking.booking_type)}</div>
                            </div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>Status:</div>
                                <div style={styles.detailValue}>{getStatusBadge(selectedBooking.status)}</div>
                            </div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>Start Time:</div>
                                <div style={styles.detailValue}>{formatDateTime(selectedBooking.start_time)}</div>
                            </div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>End Time:</div>
                                <div style={styles.detailValue}>{formatDateTime(selectedBooking.end_time)}</div>
                            </div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>Purpose:</div>
                                <div style={styles.detailValue}>{selectedBooking.purpose || 'N/A'}</div>
                            </div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>Notes:</div>
                                <div style={styles.detailValue}>{selectedBooking.notes || 'N/A'}</div>
                            </div>
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>Created At:</div>
                                <div style={styles.detailValue}>{formatDateTime(selectedBooking.created_at)}</div>
                            </div>
                        </div>
                    )}
                </Modal>

                <ConfirmDialog
                    isOpen={showDeleteConfirm}
                    onClose={() => setShowDeleteConfirm(false)}
                    onConfirm={confirmDelete}
                    title="Delete Booking"
                    message={`Are you sure you want to delete booking #${selectedBooking?.booking_id}? This action cannot be undone.`}
                />
            </div>
        </div>
    );
}
