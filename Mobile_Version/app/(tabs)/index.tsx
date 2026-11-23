import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import { colors } from '../../constants/colors';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    available: 0,
    total: 0,
    bookings: 0,
    activeBookings: 0,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (!user) return;
    setError('');
    try {
      const [resourcesResult, bookingsResult] = await Promise.all([
        api.getResources(),
        api.getBookings(user.user_id),
      ]);

      if (resourcesResult.success && bookingsResult.success) {
        const resources = resourcesResult.resources || [];
        const bookings = bookingsResult.bookings || [];
        const available = resources.filter(
          (r: any) => r.status === 'AVAILABLE'
        ).length;
        const activeBookings = bookings.filter(
          (booking: any) =>
            booking.status !== 'CANCELLED' && booking.status !== 'COMPLETED'
        ).length;
        setStats({
          available,
          total: resources.length,
          bookings: bookings.length,
          activeBookings,
        });
      } else {
        setError('Some dashboard data could not be loaded. Pull to retry.');
      }
    } catch {
      setError('Network error. Pull to refresh and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Hello, {user?.first_name || 'User'}! 👋
        </Text>
        <Text style={styles.role}>
          {user?.role === 'ADMIN' ? 'Administrator' : 'Student'}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.available}</Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.activeBookings}</Text>
          <Text style={styles.statLabel}>Active Bookings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>Resources</Text>
        </View>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Text style={styles.sectionTitle}>⚡ Quick Actions</Text>

      {user?.role === 'ADMIN' ? (
        <View style={styles.adminActionsGrid}>
          <TouchableOpacity
            style={styles.adminActionCard}
            onPress={() => router.push('/admin')}
          >
            <Ionicons name="speedometer" size={24} color="white" />
            <Text style={styles.adminActionTitle}>Admin Dashboard</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionCard}
            onPress={() => router.push('/admin/resources')}
          >
            <Ionicons name="cube" size={24} color="white" />
            <Text style={styles.adminActionTitle}>Manage Resources</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionCard}
            onPress={() => router.push('/admin/users')}
          >
            <Ionicons name="people" size={24} color="white" />
            <Text style={styles.adminActionTitle}>Manage Users</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionCard}
            onPress={() => router.push('/admin/bookings')}
          >
            <Ionicons name="calendar" size={24} color="white" />
            <Text style={styles.adminActionTitle}>All Bookings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionCard}
            onPress={() => router.push('/admin/study-rooms')}
          >
            <Ionicons name="home" size={24} color="white" />
            <Text style={styles.adminActionTitle}>Study Rooms</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionCard}
            onPress={() => router.push('/admin/send-notification')}
          >
            <Ionicons name="notifications" size={24} color="white" />
            <Text style={styles.adminActionTitle}>Send Notification</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(tabs)/browse')}
          >
            <Ionicons name="search" size={28} color={colors.primary} />
            <Text style={styles.actionTitle}>Browse Resources</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(tabs)/bookings')}
          >
            <Ionicons name="calendar" size={28} color={colors.primary} />
            <Text style={styles.actionTitle}>My Bookings</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.backgroundSecondary,
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  greeting: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  role: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  statsRow: { flexDirection: 'row', padding: 16, gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: colors.backgroundTertiary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  errorText: {
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderRadius: 8,
    color: '#FCA5A5',
    marginHorizontal: 16,
    padding: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 24,
  },
  actionCard: {
    flex: 1,
    backgroundColor: colors.backgroundTertiary,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  adminActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  adminActionCard: {
    width: '48%',
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  adminActionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
});
