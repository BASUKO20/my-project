import React, { useCallback, useState } from 'react';
import {
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { api } from '../../services/api';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import {
  ActionButton,
  AdminHeader,
  EmptyState,
  LoadingBlock,
  StatusPill,
} from '../../components/admin/AdminUI';
import { colors } from '../../constants/colors';

type BookRequest = {
  request_id: number;
  user_id?: number;
  student_name?: string;
  student_email?: string;
  title?: string;
  author?: string | null;
  isbn?: string | null;
  reason?: string | null;
  created_at?: string;
  status?: string;
  admin_notes?: string | null;
};

export default function AdminBookRequestsScreen() {
  const router = useRouter();

  const [requests, setRequests] = useState<BookRequest[]>([]);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<BookRequest | null>(null);
  const [acting, setActing] = useState<'APPROVED' | 'REJECTED' | null>(null);

  const load = useCallback(async () => {
    const result = await api.getBookRequests();
    setRequests(result.data || []);
    setAvailable(result.available);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          await load();
        } catch {
          if (active) setRequests([]);
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } catch {
      // Keep current list.
    }
    setRefreshing(false);
  };

  const decide = async (request: BookRequest, approved: boolean) => {
    setActing(approved ? 'APPROVED' : 'REJECTED');
    try {
      const result = approved
        ? await api.approveBookRequest(request.request_id)
        : await api.rejectBookRequest(request.request_id);

      if (!result.success) {
        Alert.alert('Action failed', result.error || 'Could not update the request.');
        return;
      }

      const nextStatus = approved ? 'APPROVED' : 'REJECTED';
      setRequests((current) =>
        current.map((item) =>
          item.request_id === request.request_id
            ? { ...item, status: nextStatus }
            : item
        )
      );
      setSelected(null);
    } catch {
      Alert.alert('Action failed', 'Network error. Please try again.');
    } finally {
      setActing(null);
    }
  };

  return (
    <>
      <BackgroundWrapper>
        <AdminHeader
          title="Book Requests"
          subtitle="Student requests for new titles"
          onBack={() => router.back()}
        />

        {!available && !loading ? (
          <View style={styles.banner}>
            <Ionicons name="warning-outline" size={16} color={colors.warning} />
            <Text style={styles.bannerText}>
              Could not reach the book requests service. Pull down to retry.
            </Text>
          </View>
        ) : null}

        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        >
          {loading ? (
            <LoadingBlock label="Loading requests..." />
          ) : requests.length === 0 ? (
            <EmptyState
              icon="book-outline"
              title="No pending book requests"
              message="Students have not requested any new titles yet."
            />
          ) : (
            requests.map((request) => (
              <TouchableOpacity
                key={request.request_id}
                style={styles.card}
                onPress={() => setSelected(request)}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {request.title || `Request #${request.request_id}`}
                  </Text>
                  <StatusPill status={request.status || 'PENDING'} />
                </View>
                <Text style={styles.cardMeta}>
                  {request.student_name || `User #${request.user_id ?? '?'}`}
                  {request.author ? ` · ${request.author}` : ''}
                </Text>
                <Text style={styles.cardMeta}>
                  Requested {request.created_at ? request.created_at.slice(0, 10) : '—'}
                </Text>
              </TouchableOpacity>
            ))
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      </BackgroundWrapper>

      <Modal
        visible={selected !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Request details</Text>
              <TouchableOpacity onPress={() => setSelected(null)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {selected ? (
              <ScrollView contentContainerStyle={styles.sheetContent}>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Request</Text>
                  <Text style={styles.sheetValue}>#{selected.request_id}</Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Student</Text>
                  <Text style={styles.sheetValue}>
                    {selected.student_name || `User #${selected.user_id ?? '?'}`}
                  </Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Title</Text>
                  <Text style={styles.sheetValue} numberOfLines={2}>
                    {selected.title || '—'}
                  </Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Author</Text>
                  <Text style={styles.sheetValue} numberOfLines={1}>
                    {selected.author || '—'}
                  </Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Requested</Text>
                  <Text style={styles.sheetValue}>
                    {selected.created_at ? selected.created_at.slice(0, 10) : '—'}
                  </Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Status</Text>
                  <StatusPill status={selected.status || 'PENDING'} />
                </View>

                {selected.reason ? (
                  <View style={styles.sheetBlock}>
                    <Text style={styles.sheetLabel}>Student's reason</Text>
                    <Text style={styles.sheetBody}>{selected.reason}</Text>
                  </View>
                ) : null}

                <View style={styles.sheetActions}>
                  <ActionButton
                    label="Approve"
                    icon="checkmark"
                    onPress={() => decide(selected, true)}
                    loading={acting === 'APPROVED'}
                    disabled={acting !== null || selected.status !== 'PENDING'}
                  />
                  <ActionButton
                    label="Reject"
                    icon="close"
                    variant="danger"
                    onPress={() => decide(selected, false)}
                    loading={acting === 'REJECTED'}
                    disabled={acting !== null || selected.status !== 'PENDING'}
                  />
                </View>
                <Text style={styles.sheetHint}>
                  {selected.status === 'PENDING'
                    ? 'The student is notified in their inbox as soon as you decide.'
                    : 'This request has already been decided.'}
                </Text>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'flex-start',
    backgroundColor: 'rgba(245,158,11,0.12)',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 4,
    padding: 12,
  },
  bannerText: { color: colors.textSecondary, flex: 1, fontSize: 12, lineHeight: 17 },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingTop: 12 },
  card: {
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    padding: 12,
  },
  cardTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  cardTitle: { color: colors.text, flex: 1, fontSize: 14, fontWeight: '700' },
  cardMeta: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  overlay: {
    backgroundColor: 'rgba(2,6,23,0.7)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.backgroundSecondary,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    maxHeight: '85%',
  },
  sheetHeader: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  sheetTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  sheetContent: { padding: 16 },
  sheetRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sheetLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  sheetValue: { color: colors.text, flexShrink: 1, fontSize: 14, textAlign: 'right' },
  sheetBlock: { marginBottom: 14 },
  sheetBody: { color: colors.text, fontSize: 14, lineHeight: 20, marginTop: 5 },
  sheetActions: { gap: 10, marginTop: 8 },
  sheetHint: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 10,
    textAlign: 'center',
  },
});
