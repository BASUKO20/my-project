import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';

export default function Home() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        available: 0,
        total: 0,
        bookings: 0,
        pending: 0
    });

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const data = await apiRequest('resources', 'list');
            const resourceList = data || [];
            setResources(resourceList);
            const available = resourceList.filter(r => r.status === 'AVAILABLE').length;
            setStats(prev => ({ ...prev, available, total: resourceList.length }));
        } catch (error) {
            console.error('Error fetching resources:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const quickActions = [
        { id: 'browse', title: 'Browse Resources', icon: '🔍', description: 'Find and book resources', route: '/browse', color: '#4F46E5' },
        { id: 'rooms', title: 'Study Rooms', icon: '🏠', description: 'Book a study space', route: '/browse?type=STUDY_ROOM', color: '#7C3AED' },
        { id: 'textbooks', title: 'Textbooks', icon: '📚', description: 'Reserve course materials', route: '/browse?type=TEXTBOOK', color: '#EC4899' },
        { id: 'equipment', title: 'Equipment', icon: '💻', description: 'Borrow laptops and more', route: '/browse?type=EQUIPMENT', color: '#10B981' },
        { id: 'bookings', title: 'My Bookings', icon: '📅', description: 'View your reservations', route: '/my-bookings', color: '#F59E0B' },
        { id: 'profile', title: 'My Profile', icon: '👤', description: 'View and edit your profile', route: '/profile', color: '#3B82F6' },
    ];

    const featuredResources = resources.slice(0, 3);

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
            background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
        },
        greeting: {
            fontSize: '28px',
            fontWeight: 'bold',
        },
        userRole: {
            fontSize: '14px',
            opacity: 0.8,
            marginTop: '4px',
        },
        logoutBtn: {
            padding: '10px 24px',
            backgroundColor: 'rgba(255,255,255,0.2)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            transition: 'all 0.3s',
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
            fontSize: '14px',
            color: '#6B7280',
            marginTop: '4px',
        },
        sectionTitle: {
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1F2937',
            marginBottom: '16px',
        },
        actionsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '40px',
        },
        actionCard: {
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid #E5E7EB',
            textDecoration: 'none',
            color: '#1F2937',
            textAlign: 'center',
            transition: 'all 0.3s',
            cursor: 'pointer',
        },
        actionIcon: {
            fontSize: '32px',
            marginBottom: '8px',
        },
        actionTitle: {
            fontSize: '16px',
            fontWeight: '600',
        },
        actionDescription: {
            fontSize: '13px',
            color: '#6B7280',
            marginTop: '4px',
        },
        featuredGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
            marginTop: '16px',
        },
        resourceCard: {
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid #E5E7EB',
        },
        resourceTitle: {
            fontSize: '16px',
            fontWeight: '600',
            color: '#1F2937',
        },
        resourceMeta: {
            fontSize: '13px',
            color: '#6B7280',
            marginTop: '4px',
        },
        resourceStatus: {
            display: 'inline-block',
            padding: '2px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: '500',
            marginTop: '8px',
        },
        resourceLink: {
            display: 'inline-block',
            marginTop: '12px',
            padding: '6px 16px',
            background: '#4F46E5',
            color: 'white',
            borderRadius: '6px',
            textDecoration: 'none',
            fontSize: '13px',
        },
        adminSection: {
            background: '#FEF3C7',
            padding: '20px 24px',
            borderRadius: '12px',
            border: '1px solid #FDE68A',
            marginBottom: '40px',
        },
        adminButton: {
            display: 'inline-block',
            marginTop: '12px',
            padding: '10px 24px',
            background: '#92400E',
            color: 'white',
            borderRadius: '8px',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '500',
        },
    };

    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.content}>
                    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
                        <p>Loading your dashboard...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                {/* Header */}
                <div style={styles.header}>
                    <div>
                        <div style={styles.greeting}>👋 Hello, {user?.first_name || 'User'}!</div>
                        <div style={styles.userRole}>
                            {String(user?.role).toUpperCase() === 'ADMIN' ? 'Administrator' : 'Student'} 
                            {user?.student_faculty_id && ` • ID: ${user.student_faculty_id}`}
                        </div>
                    </div>
                    <button onClick={handleLogout} style={styles.logoutBtn}>
                        Logout
                    </button>
                </div>

                {/* Stats */}
                <div style={styles.statsGrid}>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.available}</div>
                        <div style={styles.statLabel}>Available Resources</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.total}</div>
                        <div style={styles.statLabel}>Total Resources</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>0</div>
                        <div style={styles.statLabel}>My Active Bookings</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{String(user?.role).toUpperCase() === 'ADMIN' ? '👑' : '📖'}</div>
                        <div style={styles.statLabel}>{String(user?.role).toUpperCase() === 'ADMIN' ? 'Administrator' : 'Student'}</div>
                    </div>
                </div>

                {/* Quick Actions */}
                <h2 style={styles.sectionTitle}>⚡ Quick Actions</h2>
                <div style={styles.actionsGrid}>
                    {quickActions.map((action) => (
                        <Link key={action.id} to={action.route} style={styles.actionCard}>
                            <div style={styles.actionIcon}>{action.icon}</div>
                            <div style={styles.actionTitle}>{action.title}</div>
                            <div style={styles.actionDescription}>{action.description}</div>
                        </Link>
                    ))}
                </div>

                {/* Admin Section */}
                {String(user?.role).toUpperCase() === 'ADMIN' && (
                    <div style={styles.adminSection}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#92400E' }}>
                            🔑 Admin Dashboard
                        </h3>
                        <p style={{ color: '#78350F', fontSize: '14px' }}>
                            Manage resources, users, and view all bookings
                        </p>
                        <Link to="/admin" style={styles.adminButton}>
                            Go to Admin Dashboard →
                        </Link>
                    </div>
                )}

                {/* Featured Resources */}
                {featuredResources.length > 0 && (
                    <>
                        <h2 style={styles.sectionTitle}>⭐ Featured Resources</h2>
                        <div style={styles.featuredGrid}>
                            {featuredResources.map((resource) => (
                                <div key={resource.resource_id} style={styles.resourceCard}>
                                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>
                                        {resource.resource_type === 'TEXTBOOK' ? '📚' : 
                                         resource.resource_type === 'EQUIPMENT' ? '💻' : '📖'}
                                    </div>
                                    <div style={styles.resourceTitle}>{resource.title}</div>
                                    <div style={styles.resourceMeta}>By {resource.author || 'Unknown'}</div>
                                    <div style={styles.resourceMeta}>📍 {resource.location || 'No location'}</div>
                                    <div style={{
                                        ...styles.resourceStatus,
                                        backgroundColor: resource.status === 'AVAILABLE' ? '#D1FAE5' : '#FEE2E2',
                                        color: resource.status === 'AVAILABLE' ? '#065F46' : '#991B1B',
                                    }}>
                                        {resource.status}
                                    </div>
                                    <Link to={`/resource/${resource.resource_id}`} style={styles.resourceLink}>
                                        View Details →
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}