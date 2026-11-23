import React from 'react';

export default function FormInput({
    label,
    type = 'text',
    value,
    onChange,
    error,
    required,
    placeholder,
    options,
    rows = 4,
}) {
    const styles = {
        container: {
            marginBottom: '16px',
        },
        label: {
            display: 'block',
            fontSize: '14px',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '6px',
        },
        required: {
            color: '#EF4444',
            marginLeft: '4px',
        },
        input: {
            width: '100%',
            padding: '10px 12px',
            borderRadius: '8px',
            border: `1px solid ${error ? '#EF4444' : '#E5E7EB'}`,
            fontSize: '14px',
            outline: 'none',
            transition: 'border-color 0.2s',
            boxSizing: 'border-box',
        },
        error: {
            fontSize: '12px',
            color: '#EF4444',
            marginTop: '4px',
        },
    };

    const handleFocus = (e) => {
        if (!error) {
            e.target.style.borderColor = '#4F46E5';
        }
    };

    const handleBlur = (e) => {
        if (!error) {
            e.target.style.borderColor = '#E5E7EB';
        }
    };

    return (
        <div style={styles.container}>
            <label style={styles.label}>
                {label}
                {required && <span style={styles.required}>*</span>}
            </label>
            {type === 'textarea' ? (
                <textarea
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    rows={rows}
                    style={{ ...styles.input, resize: 'vertical', fontFamily: 'inherit' }}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                />
            ) : type === 'select' ? (
                <select
                    value={value}
                    onChange={onChange}
                    style={styles.input}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                >
                    <option value="">Select {label}</option>
                    {options?.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    style={styles.input}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                />
            )}
            {error && <div style={styles.error}>{error}</div>}
        </div>
    );
}
