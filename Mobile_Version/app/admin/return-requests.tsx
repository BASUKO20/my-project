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

type ReturnRequest = {
  request_id: number;
  user_id?: number;
  student_name?: string;
  resource_title?: string;
  requested_date?: string;
  status?: string;
};

export default function AdminReturnRequestsScreen() {
  const router = useRouter();

  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<ReturnRequest | null>(null);
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    const result = await api.getReturnRequests();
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

  const confirmReturn = async (request: ReturnRequest) => {
    setProcessing(true);
    try {
      const result = await api.processReturnRequest(request.request_id);

      if (!result.success) {
        Alert.alert(
          'Action failed',
          result.error || 'Could not complete the return.'
        );
        return;
      }

      setRequests((current) =>
        current.map((item) =>
          item.request_id === request.request_id
            ? { ...item, status: 'COMPLETED' }
            : item
        )
      );
      setSelected(null);
    } catch {
      Alert.alert('Action failed', 'Network error. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <BackgroundWrapper>
        <AdminHeader
          title="Return Requests"
          subtitle="Books waiting to be checked back in"
          onBack={() => router.back()}
        />

        {!available && !loading ? (
          <View style={styles.banner}>
            <Ionicons name="warning-outline" size={16} color={colors.warning} />
            <Text style={styles.bannerText}>
              Could not reach the return requests service. Pull down to retry.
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
            <LoadingBlock label="Loading return requests..." />
          ) : requests.length === 0 ? (
            <EmptyState
              icon="return-down-back-outline"
              title="No pending return requests"
              message="Nothing is waiting to be checked in right now."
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
                    {request.resource_title || `Request #${request.request_id}`}
                  </Text>
                  <StatusPill status={request.status || 'PENDING'} />
                </View>
                <Text style={styles.cardMeta}>
                  {request.student_name || `User #${request.user_id ?? '?'}`}
                  {request.requested_date
                    ? ` · ${request.requested_date}`
                    : ''}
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
              <Text style={styles.sheetTitle}>Return details</Text>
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
                  <Text style={styles.sheetLabel}>Resource</Text>
                  <Text style={styles.sheetValue} numberOfLines={2}>
                    {selected.resource_title || '—'}
                  </Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Return date</Text>
                  <Text style={styles.sheetValue}>
                    {selected.requested_date || '—'}
                  </Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Status</Text>
                  <StatusPill status={selected.status || 'PENDING'} />
                </View>

                <View style={styles.sheetActions}>
                  <ActionButton
                    label="Confirm Return"
                    icon="checkmark-done"
                    onPress={() => confirmReturn(selected)}
                    loading={processing}
                  />
                </View>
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
  sheetActions: { gap: 10, marginTop: 8 },
});
