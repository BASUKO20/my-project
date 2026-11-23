import React from 'react';

export default function DataTable({
    columns,
    data,
    loading,
    onSort,
    sortKey,
    sortDir,
    currentPage,
    totalPages,
    onPageChange,
    emptyText = 'No data found',
}) {
    const styles = {
        tableContainer: {
            background: 'white',
            borderRadius: '12px',
            border: '1px solid #E5E7EB',
            overflow: 'hidden',
        },
        tableWrapper: {
            overflowX: 'auto',
        },
        table: {
            width: '100%',
            borderCollapse: 'collapse',
        },
        thead: {
            background: '#F9FAFB',
        },
        th: {
            padding: '12px 16px',
            textAlign: 'left',
            fontSize: '13px',
            fontWeight: '600',
            color: '#6B7280',
            borderBottom: '1px solid #E5E7EB',
            whiteSpace: 'nowrap',
        },
        thSortable: {
            cursor: 'pointer',
            userSelect: 'none',
        },
        td: {
            padding: '12px 16px',
            fontSize: '14px',
            color: '#1F2937',
            borderBottom: '1px solid #F3F4F6',
        },
        row: {
            transition: 'background-color 0.2s',
        },
        loadingRow: {
            textAlign: 'center',
            padding: '40px',
            color: '#6B7280',
        },
        emptyRow: {
            textAlign: 'center',
            padding: '40px',
            color: '#6B7280',
        },
        footer: {
            padding: '12px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #E5E7EB',
            fontSize: '14px',
            color: '#6B7280',
        },
        pageInfo: {
            fontSize: '14px',
        },
        pageButtons: {
            display: 'flex',
            gap: '8px',
        },
        pageBtn: {
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid #E5E7EB',
            background: 'white',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            transition: 'all 0.2s',
        },
        pageBtnDisabled: {
            opacity: 0.5,
            cursor: 'not-allowed',
        },
        sortIcon: {
            marginLeft: '4px',
            fontSize: '12px',
        },
    };

    const handleSort = (columnKey) => {
        if (onSort) {
            onSort(columnKey);
        }
    };

    return (
        <div style={styles.tableContainer}>
            <div style={styles.tableWrapper}>
                <table style={styles.table}>
                    <thead style={styles.thead}>
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    style={{
                                        ...styles.th,
                                        ...(column.sortable ? styles.thSortable : {}),
                                    }}
                                    onClick={() => column.sortable && handleSort(column.key)}
                                    onMouseOver={(e) => {
                                        if (column.sortable) {
                                            e.target.style.color = '#4F46E5';
                                        }
                                    }}
                                    onMouseOut={(e) => {
                                        if (column.sortable) {
                                            e.target.style.color = '#6B7280';
                                        }
                                    }}
                                >
                                    {column.label}
                                    {column.sortable && sortKey === column.key && (
                                        <span style={styles.sortIcon}>
                                            {sortDir === 'asc' ? '▲' : '▼'}
                                        </span>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={columns.length} style={styles.loadingRow}>
                                    ⏳ Loading...
                                </td>
                            </tr>
                        ) : data.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} style={styles.emptyRow}>
                                    {emptyText}
                                </td>
                            </tr>
                        ) : (
                            data.map((row, rowIndex) => (
                                <tr
                                    key={rowIndex}
                                    style={styles.row}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    {columns.map((column) => (
                                        <td key={column.key} style={styles.td}>
                                            {column.render ? column.render(row) : row[column.key]}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {!loading && data.length > 0 && totalPages > 1 && (
                <div style={styles.footer}>
                    <div style={styles.pageInfo}>
                        Page {currentPage} of {totalPages}
                    </div>
                    <div style={styles.pageButtons}>
                        <button
                            style={{
                                ...styles.pageBtn,
                                ...(currentPage === 1 ? styles.pageBtnDisabled : {}),
                            }}
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            onMouseOver={(e) => {
                                if (currentPage !== 1) {
                                    e.target.style.backgroundColor = '#F9FAFB';
                                }
                            }}
                            onMouseOut={(e) => {
                                if (currentPage !== 1) {
                                    e.target.style.backgroundColor = 'white';
                                }
                            }}
                        >
                            ← Previous
                        </button>
                        <button
                            style={{
                                ...styles.pageBtn,
                                ...(currentPage === totalPages ? styles.pageBtnDisabled : {}),
                            }}
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            onMouseOver={(e) => {
                                if (currentPage !== totalPages) {
                                    e.target.style.backgroundColor = '#F9FAFB';
                                }
                            }}
                            onMouseOut={(e) => {
                                if (currentPage !== totalPages) {
                                    e.target.style.backgroundColor = 'white';
                                }
                            }}
                        >
                            Next →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
