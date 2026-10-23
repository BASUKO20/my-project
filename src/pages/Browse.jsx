import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';

export default function Browse() {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchResources();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter]);

    const fetchResources = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await apiRequest('resources', 'list');
            setResources(data || []);
        } catch (error) {
            setError(error.message || 'Failed to load resources');
        } finally {
            setLoading(false);
        }
    };

    const filteredResources = resources.filter(resource => {
        const matchesType = filter === 'all' || resource.resource_type === filter;
        const matchesSearch = resource.title?.toLowerCase().includes(search.toLowerCase()) ||
                              resource.author?.toLowerCase().includes(search.toLowerCase()) ||
                              resource.location?.toLowerCase().includes(search.toLowerCase());
        return matchesType && matchesSearch;
    });

    const getStatusColor = (status) => {
        switch(status) {
            case 'AVAILABLE': return '#10B981';
            case 'UNAVAILABLE': return '#EF4444';
            case 'MAINTENANCE': return '#F59E0B';
            default: return '#6B7280';
        }
    };

    const getTypeIcon = (type) => {
        switch(type) {
            case 'TEXTBOOK': return '📚';
            case 'BOOK': return '📖';
            case 'EQUIPMENT': return '💻';
            case 'STUDY_ROOM': return '🏠';
            default: return '📌';
        }
    };

    const types = [
        { value: 'all', label: 'All' },
        { value: 'TEXTBOOK', label: 'Textbooks' },
        { value: 'BOOK', label: 'Books' },
        { value: 'EQUIPMENT', label: 'Equipment' },
        { value: 'STUDY_ROOM', label: 'Study Rooms' },
    ];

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
            marginBottom: '4px',
        },
        subtitle: {
            color: '#6B7280',
            fontSize: '14px',
        },
        searchSection: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '24px',
        },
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
            fontSize: '16px',
            background: 'transparent',
        },
        filters: {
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
        resultsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '16px',
            marginTop: '16px',
        },
        resourceCard: {
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #E5E7EB',
            textDecoration: 'none',
            color: 'inherit',
            display: 'block',
            transition: 'all 0.3s',
        },
        cardHeader: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '8px',
        },
        cardTitle: {
            fontSize: '16px',
            fontWeight: '600',
            color: '#1F2937',
        },
        cardMeta: {
            fontSize: '13px',
            color: '#6B7280',
            marginTop: '2px',
        },
        statusBadge: {
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            display: 'inline-block',
        },
        loadingText: {
            textAlign: 'center',
            padding: '60px 20px',
            color: '#6B7280',
        },
        emptyState: {
            textAlign: 'center',
            padding: '60px 20px',
            color: '#6B7280',
        },
        stats: {
            fontSize: '14px',
            color: '#6B7280',
            marginBottom: '12px',
        },
        errorText: {
            color: '#EF4444',
            textAlign: 'center',
            padding: '20px',
        },
        bookBtn: {
            display: 'inline-block',
            marginTop: '12px',
            padding: '6px 16px',
            background: '#4F46E5',
            color: 'white',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: '500',
            textDecoration: 'none',
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <div style={styles.header}>
                    <h1 style={styles.title}>📚 Browse Resources</h1>
                    <p style={styles.subtitle}>Find and book study rooms, textbooks, and equipment</p>
                </div>

                <div style={styles.searchSection}>
                    <div style={styles.searchBox}>
                        <span style={{ marginRight: '12px', color: '#9CA3AF' }}>🔍</span>
                        <input
                            type="text"
                            placeholder="Search by title, author, or location..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={styles.searchInput}
                        />
                    </div>

                    <div style={styles.filters}>
                        {types.map((type) => (
                            <button
                                key={type.value}
                                style={{
                                    ...styles.filterBtn,
                                    ...(filter === type.value ? styles.filterBtnActive : {}),
                                }}
                                onClick={() => setFilter(type.value)}
                            >
                                {type.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={styles.stats}>
                    {loading ? 'Loading...' : `Found ${filteredResources.length} resource${filteredResources.length !== 1 ? 's' : ''}`}
                </div>

                {error && <div style={styles.errorText}>{error}</div>}

                {loading ? (
                    <div style={styles.loadingText}>⏳ Loading resources...</div>
                ) : filteredResources.length > 0 ? (
                    <div style={styles.resultsGrid}>
                        {filteredResources.map((resource) => (
                            <Link key={resource.resource_id} to={`/resource/${resource.resource_id}`} style={styles.resourceCard}>
                                <div style={styles.cardHeader}>
                                    <div>
                                        <div style={styles.cardTitle}>
                                            {getTypeIcon(resource.resource_type)} {resource.title}
                                        </div>
                                        <div style={styles.cardMeta}>By {resource.author || 'Unknown'}</div>
                                        <div style={styles.cardMeta}>📍 {resource.location || 'No location'}</div>
                                    </div>
                                    <span style={{
                                        ...styles.statusBadge,
                                        backgroundColor: getStatusColor(resource.status) + '15',
                                        color: getStatusColor(resource.status),
                                    }}>
                                        {resource.status}
                                    </span>
                                </div>
                                <div style={styles.cardMeta}>
                                    Available: {resource.available_quantity} / {resource.quantity}
                                </div>
                                <span style={styles.bookBtn}>View Details →</span>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div style={styles.emptyState}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                        <h3>No resources found</h3>
                        <p>Try adjusting your search or filters</p>
                    </div>
                )}
            </div>
        </div>
    );
}