import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLogo from '../components/common/AppLogo';

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
      padding: '20px',
    },
    logoWrapper: {
      marginBottom: '20px',
    },
    subtitle: {
      fontSize: '16px',
      color: 'rgba(255,255,255,0.85)',
      textAlign: 'center',
      marginBottom: '40px',
    },
    loader: {
      width: '44px',
      height: '44px',
      border: '4px solid rgba(255,255,255,0.25)',
      borderTopColor: 'white',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
    },
    version: {
      color: 'rgba(255,255,255,0.4)',
      fontSize: '12px',
      marginTop: '40px',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.logoWrapper}>
        <AppLogo size="large" />
      </div>
      <p style={styles.subtitle}>Manage your library resources efficiently</p>
      <div style={styles.loader}></div>
      <p style={styles.version}>Version 1.0.0</p>

      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}