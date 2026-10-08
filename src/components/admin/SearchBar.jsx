import React, { useState, useEffect } from 'react';

export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
    const [localValue, setLocalValue] = useState(value);

    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    useEffect(() => {
        const timer = setTimeout(() => {
            onChange(localValue);
        }, 300);
        return () => clearTimeout(timer);
    }, [localValue, onChange]);

    const styles = {
        searchBox: {
            display: 'flex',
            alignItems: 'center',
            background: 'white',
            borderRadius: '12px',
            padding: '0 16px',
            border: '1px solid #E5E7EB',
        },
        searchInput: {
            flex: 1,
            padding: '14px 0',
            border: 'none',
            outline: 'none',
            fontSize: '14px',
            background: 'transparent',
        },
        clearBtn: {
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '18px',
            color: '#9CA3AF',
            padding: '0 4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
    };

    return (
        <div style={styles.searchBox}>
            <span style={{ marginRight: '12px', color: '#9CA3AF' }}>🔍</span>
            <input
                type="text"
                placeholder={placeholder}
                value={localValue}
                onChange={(e) => setLocalValue(e.target.value)}
                style={styles.searchInput}
            />
            {localValue && (
                <button
                    style={styles.clearBtn}
                    onClick={() => setLocalValue('')}
                    onMouseOver={(e) => e.target.style.color = '#6B7280'}
                    onMouseOut={(e) => e.target.style.color = '#9CA3AF'}
                >
                    ×
                </button>
            )}
        </div>
    );
}
