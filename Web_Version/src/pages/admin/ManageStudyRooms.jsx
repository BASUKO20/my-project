import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api';
import { useToast } from '../../components/admin/Toast';
import Modal from '../../components/admin/Modal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import FormInput from '../../components/admin/FormInput';
import SearchBar from '../../components/admin/SearchBar';
import FilterButtons from '../../components/admin/FilterButtons';
import DataTable from '../../components/admin/DataTable';

export default function ManageStudyRooms() {
    const showToast = useToast();
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [sortKey, setSortKey] = useState('room_id');
    const [sortDir, setSortDir] = useState('desc');
    
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    
    const [formData, setFormData] = useState({
        room_name: '',
        location: '',
        capacity: '',
        description: '',
        status: '',
    });
    const [formErrors, setFormErrors] = useState({});

    const itemsPerPage = 10;

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const data = await apiRequest('study_rooms', 'list');
            setRooms(data || []);
        } catch (error) {
            showToast(error.message || 'Failed to load study rooms', 'error');
        } finally {
            setLoading(false);
        }
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.room_name.trim()) errors.room_name = 'Room name is required';
        if (formData.room_name.trim().length < 3) errors.room_name = 'Room name must be at least 3 characters';
        if (formData.room_name.trim().length > 100) errors.room_name = 'Room name must not exceed 100 characters';
        if (!formData.location.trim()) errors.location = 'Location is required';
        if (formData.location.trim().length < 3) errors.location = 'Location must be at least 3 characters';
        if (formData.location.trim().length > 150) errors.location = 'Location must not exceed 150 characters';
        if (!formData.capacity || formData.capacity <= 0) errors.capacity = 'Capacity must be greater than 0';
        if (formData.capacity > 100) errors.capacity = 'Capacity must not exceed 100';
        if (formData.description && formData.description.length > 500) errors.description = 'Description must not exceed 500 characters';
        if (!formData.status) errors.status = 'Status is required';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAdd = () => {
        setFormData({
            room_name: '',
            location: '',
            capacity: '',
            description: '',
            status: '',
        });
        setFormErrors({});
        setShowAddModal(true);
    };

    const handleEdit = (room) => {
        setSelectedRoom(room);
        setFormData({
            room_name: room.room_name || '',
            location: room.location || '',
            capacity: room.capacity || '',
            description: room.description || '',
            status: room.status || '',
        });
        setFormErrors({});
        setShowEditModal(true);
    };

    const handleDelete = (room) => {
        setSelectedRoom(room);
        setShowDeleteConfirm(true);
    };

    const handleQuickStatusToggle = async (room) => {
        const newStatus = room.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
        try {
            await apiRequest('study_rooms', 'update', {
                id: room.room_id,
                body: {
                    room_name: room.room_name,
                    location: room.location,
                    capacity: parseInt(room.capacity),
                    description: room.description || '',
                    status: newStatus,
                },
            });
            showToast(`Status changed to ${newStatus}`, 'success');
            fetchRooms();
        } catch (error) {
            showToast(error.message || 'Failed to update status', 'error');
        }
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            showToast('Please fix validation errors', 'error');
            return;
        }

        try {
            const body = {
                room_name: formData.room_name.trim(),
                location: formData.location.trim(),
                capacity: parseInt(formData.capacity),
                description: formData.description.trim() || '',
                status: formData.status,
            };

            if (showEditModal) {
                await apiRequest('study_rooms', 'update', {
                    id: selectedRoom.room_id,
                    body,
                });
                showToast('Study room updated successfully', 'success');
            } else {
                await apiRequest('study_rooms', 'create', { body });
                showToast('Study room created successfully', 'success');
            }
            
            setShowAddModal(false);
            setShowEditModal(false);
            fetchRooms();
        } catch (error) {
            showToast(error.message || 'Operation failed', 'error');
        }
    };

    const confirmDelete = async () => {
        try {
            await apiRequest('study_rooms', 'delete', { id: selectedRoom.room_id });
            showToast('Study room deleted successfully', 'success');
            fetchRooms();
        } catch (error) {
            showToast(error.message || 'Failed to delete study room', 'error');
        }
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
    const filteredRooms = rooms.filter(room => {
        const matchesStatus = statusFilter === 'all' || room.status === statusFilter;
        const matchesSearch = 
            room.room_name?.toLowerCase().includes(search.toLowerCase()) ||
            room.location?.toLowerCase().includes(search.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const sortedRooms = [...filteredRooms].sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
        return 0;
    });

    const totalPages = Math.ceil(sortedRooms.length / itemsPerPage);
    const paginatedRooms = sortedRooms.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    const getStatusBadge = (status) => {
        const colors = {
            AVAILABLE: '#10B981',
            UNAVAILABLE: '#EF4444',
            MAINTENANCE: '#F59E0B',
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

    const getCapacityIndicator = (capacity) => {
        const cap = parseInt(capacity);
        let color = '#6366F1'; // indigo for large
        let size = 'Large';
        
        if (cap < 5) {
            color = '#3B82F6'; // blue for small
            size = 'Small';
        } else if (cap <= 10) {
            color = '#8B5CF6'; // purple for medium
            size = 'Medium';
        }
        
        return (
            <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
            }}>
                <span style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: color,
                }}></span>
                {capacity} ({size})
            </span>
        );
    };

    const columns = [
        { key: 'room_id', label: 'ID', sortable: true },
        { key: 'room_name', label: 'Room Name', sortable: true },
        { key: 'location', label: 'Location', sortable: true },
        { 
            key: 'capacity', 
            label: 'Capacity', 
            sortable: true,
            render: (row) => getCapacityIndicator(row.capacity)
        },
        { key: 'status', label: 'Status', sortable: true, render: (row) => getStatusBadge(row.status) },
        {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        style={{
                            ...styles.actionBtn,
                            fontSize: '11px',
                            padding: '4px 10px',
                            backgroundColor: row.status === 'AVAILABLE' ? '#FEF2F2' : '#ECFDF5',
                            color: row.status === 'AVAILABLE' ? '#EF4444' : '#10B981',
                        }}
                        onClick={() => handleQuickStatusToggle(row)}
                        onMouseOver={(e) => e.target.style.opacity = '0.8'}
                        onMouseOut={(e) => e.target.style.opacity = '1'}
                    >
                        {row.status === 'AVAILABLE' ? '⊗ Mark Unavailable' : '✓ Mark Available'}
                    </button>
                    <button
                        style={styles.actionBtn}
                        onClick={() => handleEdit(row)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#EFF6FF'}
                        onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                        ✏️ Edit
                    </button>
                    <button
                        style={{ ...styles.actionBtn, color: '#EF4444' }}
                        onClick={() => handleDelete(row)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#FEF2F2'}
                        onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                        🗑️ Delete
                    </button>
                </div>
            ),
        },
    ];

    const statusOptions = [
        { value: 'all', label: 'All' },
        { value: 'AVAILABLE', label: 'Available' },
        { value: 'UNAVAILABLE', label: 'Unavailable' },
        { value: 'MAINTENANCE', label: 'Maintenance' },
    ];

    const formStatusOptions = [
        { value: 'AVAILABLE', label: 'Available' },
        { value: 'UNAVAILABLE', label: 'Unavailable' },
        { value: 'MAINTENANCE', label: 'Maintenance' },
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
        title: {
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1F2937',
        },
        addBtn: {
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            background: '#4F46E5',
            color: 'white',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s',
        },
        filterSection: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '20px',
        },
        actionBtn: {
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            padding: '4px 8px',
            borderRadius: '4px',
            color: '#4F46E5',
            fontWeight: '500',
            transition: 'all 0.2s',
        },
        formButtons: {
            display: 'flex',
            gap: '12px',
            justifyContent: 'flex-end',
            marginTop: '24px',
        },
        cancelBtn: {
            padding: '10px 20px',
            borderRadius: '8px',
            border: '1px solid #D1D5DB',
            background: 'white',
            color: '#374151',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
        },
        submitBtn: {
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            background: '#4F46E5',
            color: 'white',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <div style={styles.header}>
                    <h1 style={styles.title}>🏠 Manage Study Rooms</h1>
                    <button
                        style={styles.addBtn}
                        onClick={handleAdd}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#4338CA'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#4F46E5'}
                    >
                        + Add Study Room
                    </button>
                </div>

                <div style={styles.filterSection}>
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="Search by room name or location..."
                    />
                    <FilterButtons
                        options={statusOptions}
                        selected={statusFilter}
                        onChange={setStatusFilter}
                    />
                </div>

                <DataTable
                    columns={columns}
                    data={paginatedRooms}
                    loading={loading}
                    onSort={handleSort}
                    sortKey={sortKey}
                    sortDir={sortDir}
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    emptyText="No study rooms found"
                />

                <Modal
                    isOpen={showAddModal || showEditModal}
                    onClose={() => {
                        setShowAddModal(false);
                        setShowEditModal(false);
                    }}
                    title={showEditModal ? 'Edit Study Room' : 'Add New Study Room'}
                    size="medium"
                >
                    <FormInput
                        label="Room Name"
                        value={formData.room_name}
                        onChange={(e) => setFormData({ ...formData, room_name: e.target.value })}
                        error={formErrors.room_name}
                        required
                        placeholder="e.g., Study Room A"
                    />
                    <FormInput
                        label="Location"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        error={formErrors.location}
                        required
                        placeholder="e.g., Library 3rd Floor"
                    />
                    <FormInput
                        label="Capacity"
                        type="number"
                        value={formData.capacity}
                        onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                        error={formErrors.capacity}
                        required
                        placeholder="Number of people"
                    />
                    <FormInput
                        label="Description"
                        type="textarea"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        error={formErrors.description}
                        rows={3}
                        placeholder="Optional details about the room..."
                    />
                    <FormInput
                        label="Status"
                        type="select"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        options={formStatusOptions}
                        error={formErrors.status}
                        required
                    />
                    <div style={styles.formButtons}>
                        <button
                            style={styles.cancelBtn}
                            onClick={() => {
                                setShowAddModal(false);
                                setShowEditModal(false);
                            }}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#F9FAFB'}
                            onMouseOut={(e) => e.target.style.backgroundColor = 'white'}
                        >
                            Cancel
                        </button>
                        <button
                            style={styles.submitBtn}
                            onClick={handleSubmit}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#4338CA'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#4F46E5'}
                        >
                            {showEditModal ? 'Update' : 'Create'}
                        </button>
                    </div>
                </Modal>

                <ConfirmDialog
                    isOpen={showDeleteConfirm}
                    onClose={() => setShowDeleteConfirm(false)}
                    onConfirm={confirmDelete}
                    title="Delete Study Room"
                    message={`Are you sure you want to delete "${selectedRoom?.room_name}"? This action cannot be undone.`}
                />
            </div>
        </div>
    );
}
