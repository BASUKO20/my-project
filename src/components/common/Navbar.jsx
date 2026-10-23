import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AppLogo from './AppLogo';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const styles = {
        navbar: {
            backgroundColor: 'white',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            padding: '12px 0',
            position: 'sticky',
            top: 0,
            zIndex: 100,
        },
        container: {
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        left: {
            display: 'flex',
            alignItems: 'center',
            gap: '32px',
        },
        right: {
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
        },
        navLink: {
            color: '#4B5563',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '500',
            padding: '6px 12px',
            borderRadius: '6px',
            transition: 'all 0.2s',
        },
        userName: {
            fontSize: '14px',
            fontWeight: '500',
            color: '#1F2937',
        },
        userRole: {
            fontSize: '11px',
            padding: '2px 10px',
            borderRadius: '12px',
            backgroundColor: '#EEF2FF',
            color: '#4F46E5',
            fontWeight: '600',
        },
        logoutBtn: {
            background: 'none',
            border: 'none',
            color: '#EF4444',
            cursor: 'pointer',
            fontSize: '14px',
            padding: '6px 12px',
            borderRadius: '6px',
            transition: 'all 0.2s',
        },
        authLinks: {
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
        },
        authLink: {
            color: '#4B5563',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '500',
            padding: '6px 12px',
            borderRadius: '6px',
        },
        authLinkPrimary: {
            backgroundColor: '#4F46E5',
            color: 'white',
            padding: '8px 20px',
            borderRadius: '8px',
        },
    };

    if (!user) {
        return (
            <nav style={styles.navbar}>
                <div style={styles.container}>
                    <div style={styles.left}>
                        <AppLogo size="small" />
                    </div>
                    <div style={styles.authLinks}>
                        <Link to="/login" style={styles.authLink}>Login</Link>
                        <Link to="/register" style={{...styles.authLink, ...styles.authLinkPrimary}}>
                            Sign Up
                        </Link>
                    </div>
                </div>
            </nav>
        );
    }

    return (
        <nav style={styles.navbar}>
            <div style={styles.container}>
                <div style={styles.left}>
                    <AppLogo size="small" />
                    <Link to="/home" style={styles.navLink}>Home</Link>
                    <Link to="/browse" style={styles.navLink}>Browse</Link>
                    <Link to="/my-bookings" style={styles.navLink}>My Bookings</Link>
                    {String(user.role).toUpperCase() === 'ADMIN' && (
                        <Link to="/admin" style={{...styles.navLink, color: '#7C3AED'}}>Admin</Link>
                    )}
                </div>
                <div style={styles.right}>
                    <span style={styles.userName}>👋 {user.first_name || 'User'}</span>
                    <span style={styles.userRole}>{user.role}</span>
                    <button onClick={handleLogout} style={styles.logoutBtn}>
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}