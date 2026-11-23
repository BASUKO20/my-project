import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface AdminStats {
  totalResources: number;
  availableResources: number;
  totalUsers: number;
  totalBookings: number;
  pendingBookings: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const result = await api.getAdminStats();
      if (result.success && result.data) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const StatCard = ({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) => (
    <View style={[styles.statCard, { borderTopColor: color, borderTopWidth: 4 }]}>
      <View style={styles.statHeader}>
        <Ionicons name={icon as any} size={24} color={color} />
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  const QuickAction = ({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) => (
    <TouchableOpacity style={styles.actionButton} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.actionIconBox}>
        <Ionicons name={icon as any} size={28} color="white" />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome Back!</Text>
        <Text style={styles.subGreeting}>{user?.first_name} {user?.last_name}</Text>
      </View>

      {/* Stats Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Overview</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="book"
            label="Resources"
            value={stats?.totalResources || 0}
            color="#4F46E5"
          />
          <StatCard
            icon="checkmark-circle"
            label="Available"
            value={stats?.availableResources || 0}
            color="#10B981"
          />
          <StatCard
            icon="people"
            label="Users"
            value={stats?.totalUsers || 0}
            color="#F59E0B"
          />
          <StatCard
            icon="calendar"
            label="Bookings"
            value={stats?.totalBookings || 0}
            color="#8B5CF6"
          />
          <StatCard
            icon="alert-circle"
            label="Pending"
            value={stats?.pendingBookings || 0}
            color="#EF4444"
          />
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <QuickAction
            icon="cube"
            label="Manage Resources"
            onPress={() => router.push('/admin/resources')}
          />
          <QuickAction
            icon="people"
            label="Manage Users"
            onPress={() => router.push('/admin/users')}
          />
          <QuickAction
            icon="calendar"
            label="All Bookings"
            onPress={() => router.push('/admin/bookings')}
          />
          <QuickAction
            icon="business"
            label="Study Rooms"
            onPress={() => router.push('/admin/study-rooms')}
          />
          <QuickAction
            icon="folder"
            label="Categories"
            onPress={() => router.push('/admin/categories')}
          />
          <QuickAction
            icon="notifications"
            label="Send Notification"
            onPress={() => router.push('/admin/send-notification')}
          />
          <QuickAction
            icon="document-text"
            label="Book Requests"
            onPress={() => router.push('/admin/book-requests')}
          />
          <QuickAction
            icon="return-down-back"
            label="Return Requests"
            onPress={() => router.push('/admin/return-requests')}
          />
          <QuickAction
            icon="download"
            label="Issue Books"
            onPress={() => router.push('/admin/issue-books')}
          />
          <QuickAction
            icon="chatbubbles"
            label="Messages"
            onPress={() => router.push('/admin/messages')}
          />
        </View>
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 12,
    color: '#6B7280',
    fontSize: 14,
  },
  header: {
    backgroundColor: '#4F46E5',
    padding: 24,
    paddingTop: 16,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  subGreeting: {
    fontSize: 14,
    color: '#E0E7FF',
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  statsGrid: {
    gap: 12,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  actionIconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
  },
});
