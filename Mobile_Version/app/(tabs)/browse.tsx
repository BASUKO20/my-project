import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../services/api';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import { colors } from '../../constants/colors';

export default function BrowseScreen() {
  const router = useRouter();
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const resourceTypes = [
    { label: 'All', value: 'all' },
    { label: 'Rooms', value: 'ROOM' },
    { label: 'Equipment', value: 'EQUIPMENT' },
    { label: 'Facilities', value: 'FACILITY' },
  ];

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async (query = search, type = selectedType) => {
    setLoading(true);
    setError('');
    try {
      const result = await api.getResources(type, query.trim());
      if (result.success) {
        setResources(result.resources || []);
      } else {
        setError(result.error || 'Could not load resources.');
      }
    } catch {
      setError('Network error. Check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const selectType = (type: string) => {
    setSelectedType(type);
    loadResources(search, type);
  };

  const refreshResources = () => {
    setRefreshing(true);
    loadResources();
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push(`/resource/${String(item.resource_id)}` as any)
      }
      activeOpacity={0.8}
    >
      <Text style={styles.cardTitle}>📚 {item.title}</Text>
      <Text style={styles.cardMeta}>By {item.author || 'Unknown'}</Text>
      <Text style={styles.cardMeta}>📍 {item.location}</Text>
      <View
        style={[
          styles.badge,
          {
            backgroundColor:
              item.status === 'AVAILABLE' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
          },
        ]}
      >
        <Text
          style={{
            color: item.status === 'AVAILABLE' ? '#6EE7B7' : '#FCA5A5',
            fontSize: 11,
            fontWeight: '600',
          }}
        >
          {item.status}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <BackgroundWrapper>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </BackgroundWrapper>
    );
  }

  return (
    <BackgroundWrapper>
      <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search resources"
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => loadResources()}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchButton} onPress={() => loadResources()}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        horizontal
        data={resourceTypes}
        keyExtractor={(item) => item.value}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.filter, selectedType === item.value && styles.filterActive]}
            onPress={() => selectType(item.value)}
          >
            <Text
              style={[
                styles.filterText,
                selectedType === item.value && styles.filterTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />
      <FlatList
        data={resources}
        keyExtractor={(item) => item.resource_id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refreshResources} />
        }
        ListHeaderComponent={
          error ? <Text style={styles.errorText}>{error}</Text> : null
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 48 }}>📭</Text>
            <Text style={styles.emptyTitle}>
              {error ? 'Unable to load resources' : 'No resources found'}
            </Text>
            {error && (
              <TouchableOpacity style={styles.retryButton} onPress={() => loadResources()}>
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  listContent: { padding: 16 },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    padding: 16,
    paddingBottom: 4,
  },
  searchInput: {
    flex: 1,
    backgroundColor: colors.backgroundTertiary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
  searchButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  searchButtonText: { color: colors.white, fontWeight: '600' },
  filterContent: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  filter: {
    backgroundColor: colors.backgroundTertiary,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  filterTextActive: { color: colors.white },
  errorText: {
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderRadius: 8,
    color: '#FCA5A5',
    marginBottom: 12,
    padding: 12,
  },
  retryButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryText: { color: colors.white, fontWeight: '600' },
  card: {
    backgroundColor: colors.backgroundTertiary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  cardMeta: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: colors.text, marginTop: 12 },
});