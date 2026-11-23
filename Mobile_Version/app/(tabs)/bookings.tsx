import React, { useState, useEffect } from 'react';
import {
  Alert,
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import { colors } from '../../constants/colors';

type Booking = {
  booking_id: number;
  user_id: number;
  booking_type: string;
  start_time: string;
  end_time: string;
  status: 'ACTIVE' | 'PENDING' | 'APPROVED' | 'COMPLETED' | 'CANCELLED' | 'REJECTED';
  [key: string]: any;
};

type FilterStatus = 'ALL' | 'ACTIVE' | 'PENDING' | 'APPROVED' | 'COMPLETED' | 'CANCELLED';

export default function BookingsScreen() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');

  useEffect(() => {
    if (user) loadBookings();
  }, [user]);

  const loadBookings = async () => {
    if (!user) return;
    setError('');
    try {
      const result = await api.getBookings(user.user_id);
      if (result.success) {
        setBookings(result.bookings || []);
      } else {
        setError(result.error || 'Could not load your bookings.');
      }
    } catch {
      setError('Network error. Check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refreshBookings = () => {
    setRefreshing(true);
    loadBookings();
  };

  const confirmCancellation = (bookingId: number) => {
    Alert.alert('Cancel booking', 'This action cannot be undone.', [
      { text: 'Keep booking', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: () => cancelBooking(bookingId),
      },
    ]);
  };

  const cancelBooking = async (bookingId: number) => {
    setCancellingId(bookingId);
    try {
      // Find the booking to get required fields
      const booking = bookings.find((b) => b.booking_id === bookingId);
      if (!booking) {
        Alert.alert('Error', 'Booking not found');
        return;
      }
      
      const result = await api.cancelBooking(
        bookingId,
        booking.user_id,
        booking.booking_type,
        booking.start_time,
        booking.end_time
      );
      
      if (result.success) {
        setBookings((current) =>
          current.map((b) =>
            b.booking_id === bookingId
              ? { ...b, status: 'CANCELLED' }
              : b
          )
        );
      } else {
        Alert.alert('Cancellation failed', result.message || 'Please try again.');
      }
    } catch {
      Alert.alert('Network error', 'Could not cancel this booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return { backgroundColor: 'rgba(16,185,129,0.2)', textColor: '#6EE7B7' };
      case 'APPROVED':
        return { backgroundColor: 'rgba(16,185,129,0.2)', textColor: '#6EE7B7' };
      case 'PENDING':
        return { backgroundColor: 'rgba(245,158,11,0.2)', textColor: '#FCD34D' };
      case 'COMPLETED':
        return { backgroundColor: 'rgba(100,116,139,0.2)', textColor: colors.textSecondary };
      case 'CANCELLED':
        return { backgroundColor: 'rgba(239,68,68,0.2)', textColor: '#FCA5A5' };
      case 'REJECTED':
        return { backgroundColor: 'rgba(239,68,68,0.2)', textColor: '#FCA5A5' };
      default:
        return { backgroundColor: colors.backgroundTertiary, textColor: colors.textSecondary };
    }
  };

  const filteredBookings: Booking[] =
    filterStatus === 'ALL'
      ? bookings
      : bookings.filter((b) => b.status === filterStatus);

  const renderFilterChip = (status: FilterStatus) => {
    const isActive = filterStatus === status;
    return (
      <TouchableOpacity
        key={status}
        style={[
          styles.filterChip,
          isActive && styles.filterChipActive,
        ]}
        onPress={() => setFilterStatus(status)}
      >
        <Text
          style={[
            styles.filterChipText,
            isActive && styles.filterChipTextActive,
          ]}
        >
          {status}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }: { item: Booking }) => {
    const statusBadge = getStatusBadgeStyle(item.status);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleSection}>
            <MaterialCommunityIcons
              name="calendar"
              size={20}
              color={colors.primary}
              style={styles.cardIcon}
            />
            <Text style={styles.cardTitle}>{item.booking_type}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusBadge.backgroundColor },
            ]}
          >
            <Text
              style={[styles.statusBadgeText, { color: statusBadge.textColor }]}
            >
              {item.status}
            </Text>
          </View>
        </View>
        <Text style={styles.cardMeta}>
          🕐 Start: {item.start_time}
        </Text>
        <Text style={styles.cardMeta}>
          {item.booking_type === 'RESOURCE' ? '📅 Return Date: ' : '🕑 End Time: '}
          {item.end_time}
        </Text>
        {(item.status !== 'CANCELLED' && item.status !== 'COMPLETED' && item.status !== 'REJECTED') && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => confirmCancellation(item.booking_id)}
            disabled={cancellingId === item.booking_id}
          >
            {cancellingId === item.booking_id ? (
              <ActivityIndicator size="small" color="#B91C1C" />
            ) : (
              <Text style={styles.cancelText}>Cancel booking</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  };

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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterBarContent}
      >
        {(['ALL', 'ACTIVE', 'PENDING', 'APPROVED', 'COMPLETED', 'CANCELLED'] as FilterStatus[]).map(renderFilterChip)}
      </ScrollView>
      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.booking_id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refreshBookings} />
        }
        ListHeaderComponent={
          error ? <Text style={styles.errorText}>{error}</Text> : null
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>
              {filterStatus === 'ALL'
                ? 'No bookings'
                : `No ${filterStatus.toLowerCase()} bookings`}
            </Text>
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
  filterBar: { backgroundColor: colors.backgroundSecondary, borderBottomWidth: 1, borderBottomColor: colors.border },
  filterBarContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  filterChip: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.backgroundTertiary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  filterChipTextActive: { color: colors.white },
  listContent: { padding: 16 },
  card: {
    backgroundColor: colors.backgroundTertiary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  cardTitleSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cardIcon: { marginRight: 8 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  cardMeta: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  statusBadge: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  cancelButton: {
    alignItems: 'center',
    borderColor: 'rgba(239,68,68,0.4)',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 14,
    padding: 10,
  },
  cancelText: { color: '#FCA5A5', fontSize: 13, fontWeight: '600' },
  errorText: {
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderRadius: 8,
    color: '#FCA5A5',
    marginBottom: 12,
    padding: 12,
  },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: colors.text, marginTop: 12 },
});