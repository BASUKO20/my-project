import { useState, useEffect } from 'react';
import { Alert, ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, ScrollView, FlatList, RefreshControl } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import { api } from '../../services/api';
import { colors } from '../../constants/colors';

type UserInfo = {
  label: string;
  value: string | undefined;
  icon: string;
};

interface Notification {
  notification_id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    if (user?.user_id) {
      loadNotifications();
    }
  }, [user?.user_id]);

  const loadNotifications = async () => {
    if (!user?.user_id) return;
    try {
      setLoadingNotifs(true);
      const result = await api.getNotifications(user.user_id);
      if (result.success && result.data) {
        setNotifications(result.data);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoadingNotifs(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadNotifications();
  };

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const infoRows: UserInfo[] = [
    { label: 'Name', value: `${user?.first_name || 'User'} ${user?.last_name || ''}`.trim(), icon: 'account' },
    { label: 'ID', value: user?.student_faculty_id, icon: 'card-account-details' },
    { label: 'Email', value: user?.email, icon: 'email' },
    { label: 'Phone', value: user?.phone, icon: 'phone' },
    { label: 'Role', value: user?.role, icon: 'shield-account' },
  ];

  const renderInfoRow = (info: UserInfo) => (
    <View key={info.label} style={styles.infoRow}>
      <MaterialCommunityIcons
        name={info.icon as any}
        size={18}
        color={colors.primary}
        style={styles.infoIcon}
      />
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{info.label}</Text>
        <Text style={styles.infoValue}>{info.value || 'Not available'}</Text>
      </View>
    </View>
  );

  return (
    <BackgroundWrapper>
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.first_name?.[0] || 'U').toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>
          {user?.first_name || 'User'} {user?.last_name || ''}
        </Text>
        <View style={styles.roleBadge}>
          <Text style={styles.role}>{user?.role || 'STUDENT'}</Text>
        </View>

        <Text style={styles.sectionHeader}>Account</Text>
        {infoRows.map(renderInfoRow)}

        {isAdmin && (
          <>
            <TouchableOpacity
              style={styles.addResourceButton}
              onPress={() => router.push('/admin')}
            >
              <Ionicons name="shield-checkmark" size={20} color="white" />
              <Text style={styles.addResourceText}>Admin Panel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.notifyButton}
              onPress={() => router.push('/admin/send-notification')}
            >
              <Ionicons name="notifications" size={20} color="white" />
              <Text style={styles.addResourceText}>Send Notification</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Notifications Section */}
        <Text style={styles.sectionHeader}>Notifications</Text>
        {loadingNotifs ? (
          <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 16 }} />
        ) : notifications.length > 0 ? (
          <View style={styles.notificationsContainer}>
            {notifications.slice(0, 5).map((notif) => (
              <View
                key={notif.notification_id}
                style={[
                  styles.notificationItem,
                  !notif.is_read && styles.notificationItemUnread,
                ]}
              >
                <View style={styles.notifContent}>
                  <Text style={styles.notifTitle}>{notif.title}</Text>
                  <Text style={styles.notifMessage} numberOfLines={2}>
                    {notif.message}
                  </Text>
                  <Text style={styles.notifTime}>
                    {new Date(notif.created_at).toLocaleDateString()}
                  </Text>
                </View>
                {!notif.is_read && <View style={styles.unreadDot} />}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.noNotifications}>
            <Ionicons name="notifications-off-outline" size={32} color="#D1D5DB" />
            <Text style={styles.noNotifText}>No notifications yet</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <ActivityIndicator color="#B91C1C" />
          ) : (
            <Text style={styles.logoutText}>Log out</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    alignItems: 'center',
    padding: 24,
    paddingTop: 32,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  avatarText: { color: colors.white, fontSize: 36, fontWeight: '700' },
  name: { color: colors.text, fontSize: 24, fontWeight: '700', marginTop: 18 },
  roleBadge: { marginTop: 10 },
  role: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  sectionHeader: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 32,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 8,
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  infoValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '500',
    marginTop: 2,
  },
  addResourceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 24,
    gap: 8,
    width: '100%',
    justifyContent: 'center',
  },
  addResourceText: { color: colors.white, fontSize: 14, fontWeight: '700' },
  notifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundTertiary,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 12,
    gap: 8,
    width: '100%',
    justifyContent: 'center',
  },
  logoutButton: {
    width: '100%',
    alignItems: 'center',
    borderColor: 'rgba(239,68,68,0.3)',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 32,
    padding: 14,
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  logoutText: { color: '#FCA5A5', fontSize: 16, fontWeight: '700' },
  notificationsContainer: {
    width: '100%',
    gap: 12,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#D1D5DB',
  },
  notificationItemUnread: {
    backgroundColor: '#E0E7FF',
    borderLeftColor: colors.primary,
  },
  notifContent: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  notifMessage: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  notifTime: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginLeft: 8,
  },
  noNotifications: {
    alignItems: 'center',
    paddingVertical: 32,
    width: '100%',
  },
  noNotifText: {
    marginTop: 8,
    color: colors.textSecondary,
    fontSize: 14,
  },
});
