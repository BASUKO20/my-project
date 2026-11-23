import React from 'react';

export default function FilterButtons({ options, selected, onChange }) {
    const styles = {
        container: {
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
        },
        filterBtn: {
            padding: '8px 20px',
            borderRadius: '20px',
            border: '1px solid #E5E7EB',
            background: 'white',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.3s',
        },
        filterBtnActive: {
            background: '#4F46E5',
            color: 'white',
            borderColor: '#4F46E5',
        },
    };

    return (
        <div style={styles.container}>
            {options.map((option) => (
                <button
                    key={option.value}
                    style={{
                        ...styles.filterBtn,
                        ...(selected === option.value ? styles.filterBtnActive : {}),
                    }}
                    onClick={() => onChange(option.value)}
                    onMouseOver={(e) => {
                        if (selected !== option.value) {
                            e.target.style.backgroundColor = '#F9FAFB';
                        }
                    }}
                    onMouseOut={(e) => {
                        if (selected !== option.value) {
                            e.target.style.backgroundColor = 'white';
                        }
                    }}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
