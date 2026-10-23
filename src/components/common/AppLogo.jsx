import React from 'react';
import { Link } from 'react-router-dom';

export default function AppLogo({ size = 'medium', showText = true }) {
  const sizes = {
    small: { icon: 36, fontSize: 16, padding: 8 },
    medium: { icon: 52, fontSize: 22, padding: 12 },
    large: { icon: 76, fontSize: 28, padding: 18 },
  };

  const styles = {
    container: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      textDecoration: 'none',
    },
    iconContainer: {
      backgroundColor: '#4F46E5',
      borderRadius: '14px',
      width: sizes[size].icon,
      height: sizes[size].icon,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 16px rgba(79, 70, 229, 0.35)',
    },
    iconText: {
      fontSize: sizes[size].icon * 0.5,
    },
    text: {
      fontSize: sizes[size].fontSize,
      fontWeight: 'bold',
      color: '#1F2937',
    },
    highlight: {
      color: '#4F46E5',
    },
  };

  return (
    <Link to="/" style={styles.container}>
      <div style={styles.iconContainer}>
        <span style={styles.iconText}>📚</span>
      </div>
      {showText && (
        <span style={styles.text}>
          Resource<span style={styles.highlight}>Booking</span>
        </span>
      )}
    </Link>
  );
}