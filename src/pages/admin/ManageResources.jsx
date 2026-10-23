import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api';
import { useToast } from '../../components/admin/Toast';
import Modal from '../../components/admin/Modal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import FormInput from '../../components/admin/FormInput';
import SearchBar from '../../components/admin/SearchBar';
import FilterButtons from '../../components/admin/FilterButtons';
import DataTable from '../../components/admin/DataTable';

export default function ManageResources() {
    const showToast = useToast();
    const [resources, setResources] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [sortKey, setSortKey] = useState('resource_id');
    const [sortDir, setSortDir] = useState('desc');
    
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedResource, setSelectedResource] = useState(null);
    
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        isbn: '',
        resource_type: '',
        description: '',
        category_id: '',
        quantity: '',
        available_quantity: '',
        location: '',
        status: '',
    });
    const [formErrors, setFormErrors] = useState({});

    const itemsPerPage = 10;

    useEffect(() => {
        fetchResources();
        fetchCategories();
    }, []);

    const fetchResources = async () => {
        setLoading(true);
        try {
            const data = await apiRequest('resources', 'list');
            setResources(data || []);
        } catch (error) {
            showToast(error.message || 'Failed to load resources', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await apiRequest('resource_categories', 'list');
            setCategories(data || []);
        } catch (error) {
            console.error('Failed to load categories:', error);
        }
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.title.trim()) errors.title = 'Title is required';
        if (!formData.resource_type) errors.resource_type = 'Resource type is required';
        if (!formData.status) errors.status = 'Status is required';
        if (!formData.quantity || formData.quantity <= 0) errors.quantity = 'Quantity must be greater than 0';
        if (formData.available_quantity < 0) errors.available_quantity = 'Available quantity cannot be negative';
        if (parseInt(formData.available_quantity) > parseInt(formData.quantity)) {
            errors.available_quantity = 'Available quantity cannot exceed total quantity';
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAdd = () => {
        setFormData({
            title: '',
            author: '',
            isbn: '',
            resource_type: '',
            description: '',
            category_id: '',
            quantity: '',
            available_quantity: '',
            location: '',
            status: '',
        });
        setFormErrors({});
        setShowAddModal(true);
    };

    const handleEdit = (resource) => {
        setSelectedResource(resource);
        setFormData({
            title: resource.title || '',
            author: resource.author || '',
            isbn: resource.isbn || '',
            resource_type: resource.resource_type || '',
            description: resource.description || '',
            category_id: resource.category_id || '',
            quantity: resource.quantity || '',
            available_quantity: resource.available_quantity || '',
            location: resource.location || '',
            status: resource.status || '',
        });
        setFormErrors({});
        setShowEditModal(true);
    };

    const handleDelete = (resource) => {
        setSelectedResource(resource);
        setShowDeleteConfirm(true);
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            showToast('Please fix validation errors', 'error');
            return;
        }

        try {
            const body = {
                ...formData,
                quantity: parseInt(formData.quantity),
                available_quantity: parseInt(formData.available_quantity),
                category_id: formData.category_id ? parseInt(formData.category_id) : null,
            };

            if (showEditModal) {
                await apiRequest('resources', 'update', {
                    id: selectedResource.resource_id,
                    body,
                });
                showToast('Resource updated successfully', 'success');
            } else {
                await apiRequest('resources', 'create', { body });
                showToast('Resource created successfully', 'success');
            }
            
            setShowAddModal(false);
            setShowEditModal(false);
            fetchResources();
        } catch (error) {
            showToast(error.message || 'Operation failed', 'error');
        }
    };

    const confirmDelete = async () => {
        try {
            await apiRequest('resources', 'delete', { id: selectedResource.resource_id });
            showToast('Resource deleted successfully', 'success');
            fetchResources();
        } catch (error) {
            showToast(error.message || 'Failed to delete resource', 'error');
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
    const filteredResources = resources.filter(resource => {
        const matchesType = typeFilter === 'all' || resource.resource_type === typeFilter;
        const matchesSearch = 
            resource.title?.toLowerCase().includes(search.toLowerCase()) ||
            resource.author?.toLowerCase().includes(search.toLowerCase()) ||
            resource.location?.toLowerCase().includes(search.toLowerCase());
        return matchesType && matchesSearch;
    });

    const sortedResources = [...filteredResources].sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
        return 0;
    });

    const totalPages = Math.ceil(sortedResources.length / itemsPerPage);
    const paginatedResources = sortedResources.slice(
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

    const getTypeBadge = (type) => {
        const icons = {
            TEXTBOOK: '📚',
            BOOK: '📖',
            EQUIPMENT: '💻',
            STUDY_ROOM: '🏠',
        };
        return <span>{icons[type] || '📌'} {type}</span>;
    };

    const columns = [
        { key: 'resource_id', label: 'ID', sortable: true },
        { key: 'title', label: 'Title', sortable: true },
        { key: 'author', label: 'Author', sortable: true },
        { key: 'resource_type', label: 'Type', sortable: true, render: (row) => getTypeBadge(row.resource_type) },
        { key: 'status', label: 'Status', sortable: true, render: (row) => getStatusBadge(row.status) },
        { key: 'quantity', label: 'Qty', sortable: true },
        { key: 'available_quantity', label: 'Available', sortable: true },
        { key: 'location', label: 'Location', sortable: true },
        {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
                <div style={{ display: 'flex', gap: '8px' }}>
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

    const typeOptions = [
        { value: 'all', label: 'All' },
        { value: 'TEXTBOOK', label: 'Textbooks' },
        { value: 'BOOK', label: 'Books' },
        { value: 'EQUIPMENT', label: 'Equipment' },
        { value: 'STUDY_ROOM', label: 'Study Rooms' },
    ];

    const resourceTypeOptions = [
        { value: 'TEXTBOOK', label: 'Textbook' },
        { value: 'BOOK', label: 'Book' },
        { value: 'EQUIPMENT', label: 'Equipment' },
        { value: 'STUDY_ROOM', label: 'Study Room' },
    ];

    const statusOptions = [
        { value: 'AVAILABLE', label: 'Available' },
        { value: 'UNAVAILABLE', label: 'Unavailable' },
        { value: 'MAINTENANCE', label: 'Maintenance' },
    ];

    const categoryOptions = categories.map(cat => ({
        value: cat.category_id,
        label: cat.category_name,
    }));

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
            transition: 'background-color 0.2s',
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
                    <h1 style={styles.title}>📚 Manage Resources</h1>
                    <button
                        style={styles.addBtn}
                        onClick={handleAdd}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#4338CA'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#4F46E5'}
                    >
                        + Add Resource
                    </button>
                </div>

                <div style={styles.filterSection}>
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="Search by title, author, or location..."
                    />
                    <FilterButtons
                        options={typeOptions}
                        selected={typeFilter}
                        onChange={setTypeFilter}
                    />
                </div>

                <DataTable
                    columns={columns}
                    data={paginatedResources}
                    loading={loading}
                    onSort={handleSort}
                    sortKey={sortKey}
                    sortDir={sortDir}
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    emptyText="No resources found"
                />

                <Modal
                    isOpen={showAddModal || showEditModal}
                    onClose={() => {
                        setShowAddModal(false);
                        setShowEditModal(false);
                    }}
                    title={showEditModal ? 'Edit Resource' : 'Add New Resource'}
                    size="large"
                >
                    <FormInput
                        label="Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        error={formErrors.title}
                        required
                    />
                    <FormInput
                        label="Author"
                        value={formData.author}
                        onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    />
                    <FormInput
                        label="ISBN"
                        value={formData.isbn}
                        onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                    />
                    <FormInput
                        label="Resource Type"
                        type="select"
                        value={formData.resource_type}
                        onChange={(e) => setFormData({ ...formData, resource_type: e.target.value })}
                        options={resourceTypeOptions}
                        error={formErrors.resource_type}
                        required
                    />
                    <FormInput
                        label="Description"
                        type="textarea"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                    />
                    <FormInput
                        label="Category"
                        type="select"
                        value={formData.category_id}
                        onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                        options={categoryOptions}
                    />
                    <FormInput
                        label="Quantity"
                        type="number"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        error={formErrors.quantity}
                        required
                    />
                    <FormInput
                        label="Available Quantity"
                        type="number"
                        value={formData.available_quantity}
                        onChange={(e) => setFormData({ ...formData, available_quantity: e.target.value })}
                        error={formErrors.available_quantity}
                        required
                    />
                    <FormInput
                        label="Location"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                    <FormInput
                        label="Status"
                        type="select"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        options={statusOptions}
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
                    title="Delete Resource"
                    message={`Are you sure you want to delete "${selectedResource?.title}"? This action cannot be undone.`}
                />
            </div>
        </div>
    );
}
