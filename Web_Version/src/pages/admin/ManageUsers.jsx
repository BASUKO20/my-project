import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api';
import { useToast } from '../../components/admin/Toast';
import Modal from '../../components/admin/Modal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import FormInput from '../../components/admin/FormInput';
import SearchBar from '../../components/admin/SearchBar';
import FilterButtons from '../../components/admin/FilterButtons';
import DataTable from '../../components/admin/DataTable';

export default function ManageUsers() {
    const showToast = useToast();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [sortKey, setSortKey] = useState('user_id');
    const [sortDir, setSortDir] = useState('desc');
    
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    
    const [formData, setFormData] = useState({
        student_faculty_id: '',
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: '',
        role: '',
        status: '',
    });
    const [formErrors, setFormErrors] = useState({});

    const itemsPerPage = 10;

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await apiRequest('users', 'list');
            setUsers(data || []);
        } catch (error) {
            showToast(error.message || 'Failed to load users', 'error');
        } finally {
            setLoading(false);
        }
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.student_faculty_id.trim()) errors.student_faculty_id = 'ID is required';
        if (!formData.first_name.trim()) errors.first_name = 'First name is required';
        if (!formData.last_name.trim()) errors.last_name = 'Last name is required';
        if (!formData.email.trim()) errors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Invalid email format';
        }
        if (!formData.role) errors.role = 'Role is required';
        if (!formData.status) errors.status = 'Status is required';
        if (showAddModal && !formData.password.trim()) {
            errors.password = 'Password is required';
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAdd = () => {
        setFormData({
            student_faculty_id: '',
            first_name: '',
            last_name: '',
            email: '',
            phone: '',
            password: '',
            role: '',
            status: '',
        });
        setFormErrors({});
        setShowAddModal(true);
    };

    const handleEdit = (user) => {
        setSelectedUser(user);
        setFormData({
            student_faculty_id: user.student_faculty_id || '',
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            email: user.email || '',
            phone: user.phone || '',
            password: '',
            role: user.role || '',
            status: user.status || '',
        });
        setFormErrors({});
        setShowEditModal(true);
    };

    const handleDelete = (user) => {
        setSelectedUser(user);
        setShowDeleteConfirm(true);
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            showToast('Please fix validation errors', 'error');
            return;
        }

        try {
            const body = {
                student_faculty_id: formData.student_faculty_id,
                first_name: formData.first_name,
                last_name: formData.last_name,
                email: formData.email,
                phone: formData.phone || null,
                role: formData.role,
                status: formData.status,
            };

            // Only include password if it's provided
            if (formData.password.trim()) {
                body.password_hash = formData.password;
            }

            if (showEditModal) {
                await apiRequest('users', 'update', {
                    id: selectedUser.user_id,
                    body,
                });
                showToast('User updated successfully', 'success');
            } else {
                body.password_hash = formData.password;
                await apiRequest('users', 'create', { body });
                showToast('User created successfully', 'success');
            }
            
            setShowAddModal(false);
            setShowEditModal(false);
            fetchUsers();
        } catch (error) {
            showToast(error.message || 'Operation failed', 'error');
        }
    };

    const confirmDelete = async () => {
        try {
            await apiRequest('users', 'delete', { id: selectedUser.user_id });
            showToast('User deleted successfully', 'success');
            fetchUsers();
        } catch (error) {
            showToast(error.message || 'Failed to delete user', 'error');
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
    const filteredUsers = users.filter(user => {
        const matchesRole = roleFilter === 'all' || user.role === roleFilter;
        const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
        const matchesSearch = 
            user.first_name?.toLowerCase().includes(search.toLowerCase()) ||
            user.last_name?.toLowerCase().includes(search.toLowerCase()) ||
            user.email?.toLowerCase().includes(search.toLowerCase()) ||
            user.student_faculty_id?.toLowerCase().includes(search.toLowerCase());
        return matchesRole && matchesStatus && matchesSearch;
    });

    const sortedUsers = [...filteredUsers].sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
        return 0;
    });

    const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
    const paginatedUsers = sortedUsers.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    const getRoleBadge = (role) => {
        const colors = {
            ADMIN: '#EF4444',
            STUDENT: '#4F46E5',
            FACULTY: '#10B981',
        };
        return (
            <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600',
                backgroundColor: (colors[role] || '#6B7280') + '15',
                color: colors[role] || '#6B7280',
            }}>
                {role}
            </span>
        );
    };

    const getStatusBadge = (status) => {
        const colors = {
            ACTIVE: '#10B981',
            INACTIVE: '#6B7280',
            SUSPENDED: '#EF4444',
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

    const columns = [
        { key: 'user_id', label: 'ID', sortable: true },
        { key: 'student_faculty_id', label: 'Student/Faculty ID', sortable: true },
        {
            key: 'name',
            label: 'Name',
            sortable: true,
            render: (row) => `${row.first_name} ${row.last_name}`,
        },
        { key: 'email', label: 'Email', sortable: true },
        { key: 'phone', label: 'Phone', sortable: false },
        { key: 'role', label: 'Role', sortable: true, render: (row) => getRoleBadge(row.role) },
        { key: 'status', label: 'Status', sortable: true, render: (row) => getStatusBadge(row.status) },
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
                        style={{
                            ...styles.actionBtn,
                            color: row.role === 'ADMIN' ? '#9CA3AF' : '#EF4444',
                            cursor: row.role === 'ADMIN' ? 'not-allowed' : 'pointer',
                        }}
                        onClick={() => row.role !== 'ADMIN' && handleDelete(row)}
                        disabled={row.role === 'ADMIN'}
                        onMouseOver={(e) => {
                            if (row.role !== 'ADMIN') {
                                e.target.style.backgroundColor = '#FEF2F2';
                            }
                        }}
                        onMouseOut={(e) => {
                            if (row.role !== 'ADMIN') {
                                e.target.style.backgroundColor = 'transparent';
                            }
                        }}
                    >
                        🗑️ Delete
                    </button>
                </div>
            ),
        },
    ];

    const roleOptions = [
        { value: 'all', label: 'All Roles' },
        { value: 'ADMIN', label: 'Admin' },
        { value: 'STUDENT', label: 'Student' },
        { value: 'FACULTY', label: 'Faculty' },
    ];

    const statusOptions = [
        { value: 'all', label: 'All Status' },
        { value: 'ACTIVE', label: 'Active' },
        { value: 'INACTIVE', label: 'Inactive' },
        { value: 'SUSPENDED', label: 'Suspended' },
    ];

    const roleSelectOptions = [
        { value: 'ADMIN', label: 'Admin' },
        { value: 'STUDENT', label: 'Student' },
        { value: 'FACULTY', label: 'Faculty' },
    ];

    const statusSelectOptions = [
        { value: 'ACTIVE', label: 'Active' },
        { value: 'INACTIVE', label: 'Inactive' },
        { value: 'SUSPENDED', label: 'Suspended' },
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
                    <div style={styles.titleContainer}>
                        <h1 style={styles.title}>👤 Manage Users</h1>
                        <span style={styles.badge}>{users.length} users</span>
                    </div>
                    <button
                        style={styles.addBtn}
                        onClick={handleAdd}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#4338CA'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#4F46E5'}
                    >
                        + Add User
                    </button>
                </div>

                <div style={styles.filterSection}>
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="Search by name, email, or ID..."
                    />
                    <div style={styles.filterRow}>
                        <FilterButtons
                            options={roleOptions}
                            selected={roleFilter}
                            onChange={setRoleFilter}
                        />
                        <FilterButtons
                            options={statusOptions}
                            selected={statusFilter}
                            onChange={setStatusFilter}
                        />
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={paginatedUsers}
                    loading={loading}
                    onSort={handleSort}
                    sortKey={sortKey}
                    sortDir={sortDir}
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    emptyText="No users found"
                />

                <Modal
                    isOpen={showAddModal || showEditModal}
                    onClose={() => {
                        setShowAddModal(false);
                        setShowEditModal(false);
                    }}
                    title={showEditModal ? 'Edit User' : 'Add New User'}
                    size="medium"
                >
                    <FormInput
                        label="Student/Faculty ID"
                        value={formData.student_faculty_id}
                        onChange={(e) => setFormData({ ...formData, student_faculty_id: e.target.value })}
                        error={formErrors.student_faculty_id}
                        required
                    />
                    <FormInput
                        label="First Name"
                        value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                        error={formErrors.first_name}
                        required
                    />
                    <FormInput
                        label="Last Name"
                        value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                        error={formErrors.last_name}
                        required
                    />
                    <FormInput
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        error={formErrors.email}
                        required
                    />
                    <FormInput
                        label="Phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                    <FormInput
                        label={showEditModal ? 'Password (leave blank to keep current)' : 'Password'}
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        error={formErrors.password}
                        required={showAddModal}
                    />
                    <FormInput
                        label="Role"
                        type="select"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        options={roleSelectOptions}
                        error={formErrors.role}
                        required
                    />
                    <FormInput
                        label="Status"
                        type="select"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        options={statusSelectOptions}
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
                    title="Delete User"
                    message={`Are you sure you want to delete user "${selectedUser?.first_name} ${selectedUser?.last_name}"? This action cannot be undone.`}
                />
            </div>
        </div>
    );
}
