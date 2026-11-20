import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';

export default function AdminDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalResources: 0,
        availableResources: 0,
        totalUsers: 0,
        totalBookings: 0,
        pendingBookings: 0,
        totalStudyRooms: 0,
        totalCategories: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [resources, users, bookings, studyRooms, categories] = await Promise.all([
                apiRequest('resources', 'list'),
                apiRequest('users', 'list'),
                apiRequest('bookings', 'list'),
                apiRequest('study_rooms', 'list'),
                apiRequest('resource_categories', 'list'),
            ]);

            const resourceList = resources || [];
            const userList = users || [];
            const bookingList = bookings || [];
            const studyRoomList = studyRooms || [];
            const categoryList = categories || [];

            setStats({
                totalResources: resourceList.length,
                availableResources: resourceList.filter(r => r.status === 'AVAILABLE').length,
                totalUsers: userList.length,
                totalBookings: bookingList.length,
                pendingBookings: bookingList.filter(b => b.status === 'PENDING').length,
                totalStudyRooms: studyRoomList.length,
                totalCategories: categoryList.length,
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: {
            minHeight: '100vh',
            backgroundColor: '#F3F4F6',
        },
        content: {
            maxWidth: '1200px',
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
        },
        subtitle: {
            color: '#6B7280',
            fontSize: '14px',
        },
        statsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
        },
        statCard: {
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            border: '1px solid #E5E7EB',
        },
        statValue: {
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1F2937',
        },
        statLabel: {
            fontSize: '13px',
            color: '#6B7280',
            marginTop: '4px',
        },
        section: {
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E5E7EB',
            marginBottom: '24px',
        },
        sectionTitle: {
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#1F2937',
            marginBottom: '16px',
        },
        actionsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '16px',
        },
        actionCard: {
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid #E5E7EB',
            textDecoration: 'none',
            color: '#1F2937',
            display: 'block',
            textAlign: 'center',
            transition: 'all 0.3s',
        },
        actionIcon: {
            fontSize: '32px',
            marginBottom: '8px',
        },
        actionTitle: {
            fontSize: '16px',
            fontWeight: '600',
        },
        actionDesc: {
            fontSize: '13px',
            color: '#6B7280',
            marginTop: '4px',
        },
        loadingText: {
            textAlign: 'center',
            padding: '60px 20px',
            color: '#6B7280',
        },
    };

    if (!user || user.role !== 'ADMIN') {
        return (
            <div style={styles.container}>
                <div style={styles.content}>
                    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
                        <h2>Access Denied</h2>
                        <p style={{ color: '#6B7280' }}>You need administrator privileges to access this page.</p>
                        <Link to="/home" style={{ display: 'inline-block', marginTop: '16px', padding: '10px 24px', backgroundColor: '#4F46E5', color: 'white', borderRadius: '8px', textDecoration: 'none' }}>
                            Go to Home
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.content}>
                    <div style={styles.loadingText}>⏳ Loading dashboard...</div>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <div style={styles.header}>
                    <h1 style={styles.title}>📊 Admin Dashboard</h1>
                    <p style={styles.subtitle}>Manage resources, users, and bookings</p>
                </div>

                <div style={styles.statsGrid}>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.totalResources}</div>
                        <div style={styles.statLabel}>📚 Total Resources</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.availableResources}</div>
                        <div style={styles.statLabel}>✅ Available</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.totalUsers}</div>
                        <div style={styles.statLabel}>👤 Total Users</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.totalBookings}</div>
                        <div style={styles.statLabel}>📅 Total Bookings</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.pendingBookings}</div>
                        <div style={styles.statLabel}>⏳ Pending Approvals</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.totalStudyRooms}</div>
                        <div style={styles.statLabel}>🏠 Study Rooms</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.totalCategories}</div>
                        <div style={styles.statLabel}>📂 Categories</div>
                    </div>
                </div>

                <div style={styles.section}>
                    <h3 style={styles.sectionTitle}>⚡ Quick Actions</h3>
                    <div style={styles.actionsGrid}>
                        <Link to="/admin/resources" style={styles.actionCard}>
                            <div style={styles.actionIcon}>📚</div>
                            <div style={styles.actionTitle}>Manage Resources</div>
                            <div style={styles.actionDesc}>Add, edit, or delete resources</div>
                        </Link>
                        <Link to="/admin/users" style={styles.actionCard}>
                            <div style={styles.actionIcon}>👤</div>
                            <div style={styles.actionTitle}>Manage Users</div>
                            <div style={styles.actionDesc}>View and manage user accounts</div>
                        </Link>
                        <Link to="/admin/bookings" style={styles.actionCard}>
                            <div style={styles.actionIcon}>📅</div>
                            <div style={styles.actionTitle}>All Bookings</div>
                            <div style={styles.actionDesc}>View all bookings across the system</div>
                        </Link>
                        <Link to="/admin/study-rooms" style={styles.actionCard}>
                            <div style={styles.actionIcon}>🏠</div>
                            <div style={styles.actionTitle}>Manage Study Rooms</div>
                            <div style={styles.actionDesc}>Add, edit study rooms and availability</div>
                        </Link>
                        <Link to="/admin/categories" style={styles.actionCard}>
                            <div style={styles.actionIcon}>📂</div>
                            <div style={styles.actionTitle}>Resource Categories</div>
                            <div style={styles.actionDesc}>Organize resources by categories</div>
                        </Link>
                        <Link to="/admin/notifications" style={styles.actionCard}>
                            <div style={styles.actionIcon}>📣</div>
                            <div style={styles.actionTitle}>Send Notification</div>
                            <div style={styles.actionDesc}>Message students or faculty in-app</div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}