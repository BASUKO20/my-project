import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api';
import { useToast } from '../../components/admin/Toast';
import Modal from '../../components/admin/Modal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import FormInput from '../../components/admin/FormInput';
import SearchBar from '../../components/admin/SearchBar';
import DataTable from '../../components/admin/DataTable';

export default function ManageCategories() {
    const showToast = useToast();
    const [categories, setCategories] = useState([]);
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [sortKey, setSortKey] = useState('category_id');
    const [sortDir, setSortDir] = useState('desc');
    
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    
    const [formData, setFormData] = useState({
        category_name: '',
        description: '',
    });
    const [formErrors, setFormErrors] = useState({});

    const itemsPerPage = 10;

    useEffect(() => {
        fetchCategories();
        fetchResources();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const data = await apiRequest('resource_categories', 'list');
            setCategories(data || []);
        } catch (error) {
            showToast(error.message || 'Failed to load categories', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchResources = async () => {
        try {
            const data = await apiRequest('resources', 'list');
            setResources(data || []);
        } catch (error) {
            console.error('Failed to load resources:', error);
        }
    };

    const getResourceCount = (categoryId) => {
        return resources.filter(r => r.category_id === categoryId).length;
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.category_name.trim()) errors.category_name = 'Category name is required';
        if (formData.category_name.trim().length < 3) errors.category_name = 'Category name must be at least 3 characters';
        if (formData.category_name.trim().length > 100) errors.category_name = 'Category name must not exceed 100 characters';
        if (formData.description && formData.description.length > 500) errors.description = 'Description must not exceed 500 characters';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAdd = () => {
        setFormData({
            category_name: '',
            description: '',
        });
        setFormErrors({});
        setShowAddModal(true);
    };

    const handleEdit = (category) => {
        setSelectedCategory(category);
        setFormData({
            category_name: category.category_name || '',
            description: category.description || '',
        });
        setFormErrors({});
        setShowEditModal(true);
    };

    const handleDelete = (category) => {
        const resourceCount = getResourceCount(category.category_id);
        if (resourceCount > 0) {
            showToast(`Cannot delete category with ${resourceCount} associated resource(s). Please reassign or remove them first.`, 'error');
            return;
        }
        setSelectedCategory(category);
        setShowDeleteConfirm(true);
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            showToast('Please fix validation errors', 'error');
            return;
        }

        try {
            const body = {
                category_name: formData.category_name.trim(),
                description: formData.description.trim() || '',
            };

            if (showEditModal) {
                await apiRequest('resource_categories', 'update', {
                    id: selectedCategory.category_id,
                    body,
                });
                showToast('Category updated successfully', 'success');
            } else {
                await apiRequest('resource_categories', 'create', { body });
                showToast('Category created successfully', 'success');
            }
            
            setShowAddModal(false);
            setShowEditModal(false);
            fetchCategories();
        } catch (error) {
            showToast(error.message || 'Operation failed', 'error');
        }
    };

    const confirmDelete = async () => {
        try {
            await apiRequest('resource_categories', 'delete', { id: selectedCategory.category_id });
            showToast('Category deleted successfully', 'success');
            fetchCategories();
        } catch (error) {
            showToast(error.message || 'Failed to delete category', 'error');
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
    const filteredCategories = categories.filter(category => {
        const matchesSearch = 
            category.category_name?.toLowerCase().includes(search.toLowerCase()) ||
            category.description?.toLowerCase().includes(search.toLowerCase());
        return matchesSearch;
    });

    const sortedCategories = [...filteredCategories].sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
        return 0;
    });

    const totalPages = Math.ceil(sortedCategories.length / itemsPerPage);
    const paginatedCategories = sortedCategories.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    const columns = [
        { key: 'category_id', label: 'ID', sortable: true },
        { key: 'category_name', label: 'Category Name', sortable: true },
        { 
            key: 'description', 
            label: 'Description', 
            sortable: true,
            render: (row) => (
                <span style={{ color: row.description ? '#1F2937' : '#9CA3AF' }}>
                    {row.description || 'No description'}
                </span>
            )
        },
        { 
            key: 'resource_count', 
            label: 'Resources', 
            sortable: false,
            render: (row) => {
                const count = getResourceCount(row.category_id);
                return (
                    <span style={{
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        backgroundColor: count > 0 ? '#4F46E515' : '#F3F4F6',
                        color: count > 0 ? '#4F46E5' : '#6B7280',
                    }}>
                        {count}
                    </span>
                );
            }
        },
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
            fontSize: '13px',
            fontWeight: '600',
            backgroundColor: '#4F46E515',
            color: '#4F46E5',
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
            marginBottom: '20px',
        },
        helperTip: {
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: '#EFF6FF',
            border: '1px solid #BFDBFE',
            color: '#1E40AF',
            fontSize: '13px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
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
                    <div style={styles.titleContainer}>
                        <h1 style={styles.title}>📂 Resource Categories</h1>
                        <span style={styles.badge}>{categories.length} categories</span>
                    </div>
                    <button
                        style={styles.addBtn}
                        onClick={handleAdd}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#4338CA'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#4F46E5'}
                    >
                        + Add Category
                    </button>
                </div>

                {categories.length === 0 && !loading && (
                    <div style={styles.helperTip}>
                        💡 Create categories before adding resources to organize them effectively.
                    </div>
                )}

                <div style={styles.filterSection}>
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="Search by category name or description..."
                    />
                </div>

                <DataTable
                    columns={columns}
                    data={paginatedCategories}
                    loading={loading}
                    onSort={handleSort}
                    sortKey={sortKey}
                    sortDir={sortDir}
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    emptyText="No categories found"
                />

                <Modal
                    isOpen={showAddModal || showEditModal}
                    onClose={() => {
                        setShowAddModal(false);
                        setShowEditModal(false);
                    }}
                    title={showEditModal ? 'Edit Category' : 'Add New Category'}
                    size="medium"
                >
                    <FormInput
                        label="Category Name"
                        value={formData.category_name}
                        onChange={(e) => setFormData({ ...formData, category_name: e.target.value })}
                        error={formErrors.category_name}
                        required
                        placeholder="e.g., Engineering Books"
                    />
                    <FormInput
                        label="Description"
                        type="textarea"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        error={formErrors.description}
                        rows={3}
                        placeholder="Optional description of this category..."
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
                    title="Delete Category"
                    message={`Are you sure you want to delete "${selectedCategory?.category_name}"? This action cannot be undone.`}
                />
            </div>
        </div>
    );
}
