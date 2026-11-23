import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import {
  ActionButton,
  AdminHeader,
  EmptyState,
  FormField,
  LoadingBlock,
  SearchBar,
} from '../../components/admin/AdminUI';
import { colors } from '../../constants/colors';

type Message = {
  message_id?: number;
  recipient_name?: string;
  recipient_id?: number;
  subject?: string;
  body?: string;
  sent_date?: string;
  created_at?: string;
};

type User = {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
};

export default function AdminMessagesScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [composeOpen, setComposeOpen] = useState(false);
  const [recipientId, setRecipientId] = useState<number | null>(null);
  const [recipientSearch, setRecipientSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    const [messagesResult, usersResult] = await Promise.all([
      api.getMessages(user.user_id),
      api.getUsers(),
    ]);
    setMessages(messagesResult.data || []);
    setAvailable(messagesResult.available);
    setUsers(usersResult.data || []);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          await load();
        } catch {
          if (active) setMessages([]);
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

  const recipients = useMemo(() => {
    const term = recipientSearch.trim().toLowerCase();
    return users
      .filter((item) => item.user_id !== user?.user_id)
      .filter((item) => {
        if (!term) return true;
        return [`${item.first_name} ${item.last_name}`, item.email]
          .join(' ')
          .toLowerCase()
          .includes(term);
      })
      .slice(0, 30);
  }, [users, recipientSearch, user]);

  const openCompose = () => {
    setRecipientId(null);
    setRecipientSearch('');
    setSubject('');
    setBody('');
    setFormError('');
    setComposeOpen(true);
  };

  const handleSend = async () => {
    setFormError('');

    if (!subject.trim()) return setFormError('A subject is required.');
    if (!body.trim()) return setFormError('A message is required.');
    if (!user) return setFormError('You need to be signed in.');

    setSending(true);
    try {
      // Everyone goes through the notification broadcast, which the backend
      // already supports. Direct messages await the messages table.
      const result =
        recipientId === null
          ? await api.sendNotification({
              sender_id: user.user_id,
              title: subject.trim(),
              message: body.trim(),
              role: null,
            })
          : await api.sendMessage({
              sender_id: user.user_id,
              recipient_id: recipientId,
              subject: subject.trim(),
              body: body.trim(),
            });

      if (!result.success) {
        setFormError(result.error || 'Could not send the message.');
        return;
      }

      setComposeOpen(false);
      Alert.alert(
        'Sent',
        recipientId === null
          ? 'The message was delivered to every inbox.'
          : 'The message was sent.'
      );
      await load();
    } catch {
      setFormError('Network error. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const recipientLabel = useMemo(() => {
    if (recipientId === null) return 'Everyone';
    const match = users.find((item) => item.user_id === recipientId);
    return match ? `${match.first_name} ${match.last_name}`.trim() : `User #${recipientId}`;
  }, [recipientId, users]);

  return (
    <>
      <BackgroundWrapper>
        <AdminHeader
          title="Messages"
          subtitle="Direct messages and broadcasts"
          onBack={() => router.back()}
        />

        {!available && !loading ? (
          <View style={styles.banner}>
            <Ionicons name="warning-outline" size={16} color={colors.warning} />
            <Text style={styles.bannerText}>
              Could not load your message history. Sending still works; pull down to
              retry the list.
            </Text>
          </View>
        ) : null}

        <View style={styles.toolbar}>
          <ActionButton label="Compose" icon="create" onPress={openCompose} />
        </View>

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
            <LoadingBlock label="Loading messages..." />
          ) : messages.length === 0 ? (
            <EmptyState
              icon="chatbubbles-outline"
              title="No messages yet"
              message="Messages you send will appear here with a delivery record."
            />
          ) : (
            messages.map((message, index) => (
              <View key={message.message_id ?? index} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {message.subject || '(no subject)'}
                  </Text>
                  <Text style={styles.cardDate}>
                    {message.sent_date || message.created_at || ''}
                  </Text>
                </View>
                <Text style={styles.cardMeta}>
                  To {message.recipient_name || `User #${message.recipient_id ?? '?'}`}
                </Text>
                {message.body ? (
                  <Text style={styles.cardPreview} numberOfLines={2}>
                    {message.body}
                  </Text>
                ) : null}
              </View>
            ))
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      </BackgroundWrapper>

      <Modal
        visible={composeOpen}
        animationType="slide"
        onRequestClose={() => setComposeOpen(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setComposeOpen(false)}>
              <Ionicons name="close" size={26} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Message</Text>
            <View style={{ width: 26 }} />
          </View>

          <ScrollView
            contentContainerStyle={styles.modalContent}
            keyboardShouldPersistTaps="handled"
          >
            {formError ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color="#FCA5A5" />
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            ) : null}

            <Text style={styles.fieldLabel}>To</Text>
            <View style={styles.recipientChipRow}>
              <TouchableOpacity
                style={[
                  styles.recipientChip,
                  recipientId === null && styles.recipientChipActive,
                ]}
                onPress={() => setRecipientId(null)}
              >
                <Text
                  style={[
                    styles.recipientChipText,
                    recipientId === null && styles.recipientChipTextActive,
                  ]}
                >
                  Everyone (inbox broadcast)
                </Text>
              </TouchableOpacity>
            </View>

            <SearchBar
              value={recipientSearch}
              onChangeText={setRecipientSearch}
              placeholder="Search a person..."
            />

            <View style={styles.recipientList}>
              {recipients.map((item) => {
                const active = recipientId === item.user_id;
                return (
                  <TouchableOpacity
                    key={item.user_id}
                    style={[styles.recipientRow, active && styles.recipientRowActive]}
                    onPress={() => setRecipientId(item.user_id)}
                  >
                    <View style={styles.recipientBody}>
                      <Text style={styles.recipientName}>
                        {`${item.first_name} ${item.last_name}`.trim()}
                      </Text>
                      <Text style={styles.recipientEmail} numberOfLines={1}>
                        {item.email}
                      </Text>
                    </View>
                    {active ? (
                      <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.selectedLabel}>
              Sending to: <Text style={styles.selectedValue}>{recipientLabel}</Text>
            </Text>

            <FormField
              label="Subject"
              value={subject}
              onChangeText={setSubject}
              placeholder="What is this about?"
              maxLength={120}
            />

            <Text style={styles.fieldLabel}>Message</Text>
            <TextInput
              style={styles.textArea}
              value={body}
              onChangeText={setBody}
              placeholder="Write your message..."
              placeholderTextColor={colors.textLight}
              multiline
              textAlignVertical="top"
              maxLength={2000}
            />

            <View style={styles.modalActions}>
              <ActionButton
                label="Send"
                icon="send"
                onPress={handleSend}
                loading={sending}
              />
              <ActionButton
                label="Cancel"
                variant="neutral"
                onPress={() => setComposeOpen(false)}
                disabled={sending}
              />
            </View>
            <View style={{ height: 32 }} />
          </ScrollView>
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
  toolbar: { paddingHorizontal: 16, paddingTop: 12 },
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
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  cardTitle: { color: colors.text, flex: 1, fontSize: 14, fontWeight: '700' },
  cardDate: { color: colors.textLight, fontSize: 10 },
  cardMeta: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  cardPreview: { color: colors.textLight, fontSize: 12, marginTop: 6 },
  modalContainer: { backgroundColor: colors.background, flex: 1 },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  modalTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  modalContent: { padding: 16 },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  recipientChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  recipientChip: {
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  recipientChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  recipientChipText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  recipientChipTextActive: { color: colors.white },
  recipientList: {
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 10,
    maxHeight: 180,
    overflow: 'hidden',
  },
  recipientRow: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  recipientRowActive: { backgroundColor: 'rgba(16,185,129,0.1)' },
  recipientBody: { flex: 1 },
  recipientName: { color: colors.text, fontSize: 13, fontWeight: '600' },
  recipientEmail: { color: colors.textSecondary, fontSize: 11, marginTop: 1 },
  selectedLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 14,
    marginTop: 12,
  },
  selectedValue: { color: colors.primaryLight, fontWeight: '700' },
  textArea: {
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    minHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
    padding: 10,
  },
  errorText: { color: '#FCA5A5', flex: 1, fontSize: 12 },
  modalActions: { gap: 10, marginTop: 16 },
});
