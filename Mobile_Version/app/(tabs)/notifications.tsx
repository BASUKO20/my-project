import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { emitUnreadCount } from '../../services/notificationEvents';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import { colors } from '../../constants/colors';

type Notification = {
  notification_id: number;
  user_id: number;
  booking_id: number | null;
  title: string;
  message: string;
  is_read: number | string;
  created_at: string;
};

type Filter = 'ALL' | 'UNREAD';

export default function NotificationsScreen() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setError('');
    try {
      const result = await api.getNotifications(user.user_id);
      if (result.success) {
        setNotifications(result.data || []);
      } else {
        setError(result.error || 'Could not load your messages.');
      }
    } catch {
      setError('Network error. Check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Refresh whenever the tab regains focus so new messages appear immediately.
  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications])
  );

  const refresh = () => {
    setRefreshing(true);
    loadNotifications();
  };

  const isUnread = (item: Notification) => Number(item.is_read) === 0;

  const unreadCount = notifications.filter(isUnread).length;

  // Keep the tab bar badge in step with what the student sees here.
  useEffect(() => {
    if (!loading) {
      emitUnreadCount(unreadCount);
    }
  }, [unreadCount, loading]);

  const markAsRead = async (item: Notification) => {
    if (!user || !isUnread(item)) return;

    setBusyId(item.notification_id);
    try {
      const result = await api.markNotificationRead(item.notification_id, user.user_id);
      if (result.success) {
        setNotifications((current) =>
          current.map((entry) =>
            entry.notification_id === item.notification_id
              ? { ...entry, is_read: 1 }
              : entry
          )
        );
      } else {
        setError(result.error || 'Could not mark the message as read.');
      }
    } catch {
      setError('Network error. Could not mark the message as read.');
    } finally {
      setBusyId(null);
    }
  };

  const markAllAsRead = async () => {
    if (!user || unreadCount === 0) return;

    setMarkingAll(true);
    try {
      const result = await api.markAllNotificationsRead(user.user_id);
      if (result.success) {
        setNotifications((current) =>
          current.map((entry) => ({ ...entry, is_read: 1 }))
        );
      } else {
        setError(result.error || 'Could not mark all messages as read.');
      }
    } catch {
      setError('Network error. Could not mark all messages as read.');
    } finally {
      setMarkingAll(false);
    }
  };

  const formatDateTime = (value: string) => {
    if (!value) return '';
    const date = new Date(value.replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const visible =
    filter === 'UNREAD' ? notifications.filter(isUnread) : notifications;

  const renderItem = ({ item }: { item: Notification }) => {
    const unread = isUnread(item);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.card, unread && styles.cardUnread]}
        onPress={() => markAsRead(item)}
        disabled={busyId === item.notification_id}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleWrap}>
            {unread && <View style={styles.unreadDot} />}
            <MaterialCommunityIcons
              name="email-outline"
              size={18}
              color={unread ? colors.primary : colors.textSecondary}
              style={styles.cardIcon}
            />
            <Text style={[styles.cardTitle, unread && styles.cardTitleUnread]}>
              {item.title}
            </Text>
          </View>
          <Text style={styles.cardDate}>{formatDateTime(item.created_at)}</Text>
        </View>

        <Text style={styles.cardMessage}>{item.message}</Text>

        <View style={styles.cardFooter}>
          {item.booking_id ? (
            <Text style={styles.bookingRef}>Booking #{item.booking_id}</Text>
          ) : (
            <Text style={styles.bookingRef}>Library message</Text>
          )}

          {unread ? (
            <Text style={styles.unreadLabel}>
              {busyId === item.notification_id ? 'Saving...' : 'Tap to mark read'}
            </Text>
          ) : (
            <View style={styles.readRow}>
              <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
              <Text style={styles.readLabel}>Read</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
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
        <View style={styles.headerBar}>
          <View>
            <Text style={styles.headerTitle}>Inbox</Text>
            <Text style={styles.headerSubtitle}>
              {unreadCount > 0
                ? `${unreadCount} unread message${unreadCount === 1 ? '' : 's'}`
                : 'No unread messages'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.markAllButton, (unreadCount === 0 || markingAll) && styles.markAllDisabled]}
            onPress={markAllAsRead}
            disabled={unreadCount === 0 || markingAll}
          >
            <Text style={styles.markAllText}>
              {markingAll ? 'Saving...' : 'Mark all read'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.filterBar}>
          {(['ALL', 'UNREAD'] as Filter[]).map((value) => {
            const active = filter === value;
            return (
              <TouchableOpacity
                key={value}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setFilter(value)}
              >
                <Text
                  style={[styles.filterChipText, active && styles.filterChipTextActive]}
                >
                  {value === 'ALL' ? 'All messages' : `Unread (${unreadCount})`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <FlatList
          data={visible}
          keyExtractor={(item) => item.notification_id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={colors.primary}
            />
          }
          ListHeaderComponent={
            error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#FCA5A5" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="mail-open-outline" size={52} color={colors.textLight} />
              <Text style={styles.emptyTitle}>
                {filter === 'UNREAD' ? 'No unread messages' : 'Your inbox is empty'}
              </Text>
              <Text style={styles.emptySubtitle}>
                Booking updates and messages from the library will appear here.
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  headerBar: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  headerSubtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  markAllButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  markAllDisabled: { opacity: 0.45 },
  markAllText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filterChip: {
    backgroundColor: colors.backgroundTertiary,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  filterChipTextActive: { color: colors.white },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
  },
  cardUnread: {
    borderLeftColor: colors.primary,
    borderLeftWidth: 4,
  },
  cardHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitleWrap: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  unreadDot: {
    backgroundColor: colors.primary,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  cardIcon: { marginRight: 2 },
  cardTitle: { color: colors.textSecondary, flex: 1, fontSize: 15, fontWeight: '600' },
  cardTitleUnread: { color: colors.text, fontWeight: '700' },
  cardDate: { color: colors.textLight, fontSize: 11 },
  cardMessage: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 10,
  },
  cardFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  bookingRef: { color: colors.textLight, fontSize: 11, fontWeight: '600' },
  unreadLabel: { color: colors.primaryLight, fontSize: 11, fontWeight: '700' },
  readRow: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  readLabel: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  errorBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    padding: 12,
  },
  errorText: { color: '#FCA5A5', flex: 1, fontSize: 13 },
  emptyState: { alignItems: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    marginTop: 14,
  },
  emptySubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
});
