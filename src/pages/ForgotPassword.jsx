import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppLogo from '../components/common/AppLogo';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email) {
      setError('Please enter your email address');
      setLoading(false);
      return;
    }

    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: '#F3F4F6',
      padding: '20px',
    },
    card: {
      backgroundColor: 'white',
      padding: '40px',
      borderRadius: '16px',
      boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
      maxWidth: '420px',
      width: '100%',
    },
    backBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      fontSize: '14px',
      color: '#6B7280',
      marginBottom: '20px',
      padding: 0,
    },
    logoContainer: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '16px',
    },
    icon: {
      textAlign: 'center',
      fontSize: '48px',
      marginBottom: '8px',
    },
    title: {
      textAlign: 'center',
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#1F2937',
      marginBottom: '4px',
    },
    subtitle: {
      textAlign: 'center',
      fontSize: '14px',
      color: '#6B7280',
      marginBottom: '24px',
    },
    error: {
      backgroundColor: '#FEE2E2',
      color: '#EF4444',
      padding: '12px',
      borderRadius: '8px',
      marginBottom: '16px',
      fontSize: '14px',
    },
    success: {
      backgroundColor: '#D1FAE5',
      color: '#065F46',
      padding: '20px',
      borderRadius: '8px',
      textAlign: 'center',
      marginBottom: '16px',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    },
    label: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#374151',
    },
    input: {
      padding: '12px 14px',
      border: '1px solid #E5E7EB',
      borderRadius: '8px',
      fontSize: '16px',
      transition: 'border-color 0.3s',
    },
    submitBtn: {
      padding: '14px',
      backgroundColor: '#4F46E5',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.3s',
    },
    submitBtnDisabled: {
      opacity: '0.6',
      cursor: 'not-allowed',
    },
    loginLink: {
      textAlign: 'center',
      marginTop: '16px',
      fontSize: '14px',
      color: '#6B7280',
    },
    link: {
      color: '#4F46E5',
      textDecoration: 'none',
      fontWeight: '600',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <button style={styles.backBtn} onClick={() => navigate('/login')}>
          ← Back to Login
        </button>

        <div style={styles.logoContainer}>
          <AppLogo size="small" />
        </div>

        <div style={styles.icon}>🔐</div>
        <h2 style={styles.title}>Forgot Password?</h2>
        <p style={styles.subtitle}>
          Enter your email address and we'll send you a link to reset your password
        </p>

        {error && <div style={styles.error}>{error}</div>}

        {submitted ? (
          <div style={styles.success}>
            <div style={{ fontSize: '40px', marginBottom: '8px' }}>✅</div>
            <h3 style={{ marginBottom: '4px' }}>Check Your Email</h3>
            <p style={{ color: '#065F46', fontSize: '14px' }}>
              We've sent a password reset link to {email}
            </p>
            <Link to="/login" style={{ ...styles.link, display: 'block', marginTop: '12px' }}>
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#4F46E5'}
                onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
                required
              />
            </div>

            <button
              type="submit"
              style={{
                ...styles.submitBtn,
                ...(loading ? styles.submitBtnDisabled : {}),
              }}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p style={styles.loginLink}>
          Remember your password? <Link to="/login" style={styles.link}>Login</Link>
        </p>
      </div>
    </div>
  );
}