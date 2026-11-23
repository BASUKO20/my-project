import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export default function SendNotificationScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [role, setRole] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Error', 'Message is required');
      return;
    }

    setSending(true);
    try {
      const result = await api.sendNotification({
        sender_id: user?.user_id || 0,
        title: title.trim(),
        message: message.trim(),
        role: role || null,
      });

      if (result.success) {
        Alert.alert('Success', 'Notification sent successfully', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Error', result.error || 'Failed to send notification');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Maintenance Scheduled"
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
            editable={!sending}
            maxLength={100}
          />
          <Text style={styles.charCount}>{title.length}/100</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Message *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Write your notification message here..."
            placeholderTextColor="#9CA3AF"
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            editable={!sending}
            maxLength={500}
          />
          <Text style={styles.charCount}>{message.length}/500</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Send To (Optional)</Text>
          <Text style={styles.helperText}>Leave empty to send to all users</Text>
          <View style={styles.roleOptions}>
            {['STUDENT', 'FACULTY', 'ADMIN'].map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.roleOption,
                  role === r && styles.roleOptionActive,
                ]}
                onPress={() => setRole(role === r ? '' : r)}
                disabled={sending}
              >
                <Text
                  style={[
                    styles.roleOptionText,
                    role === r && styles.roleOptionTextActive,
                  ]}
                >
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.previewBox}>
            <Text style={styles.previewTitle}>Preview</Text>
            <View style={styles.preview}>
              <View style={styles.previewHeader}>
                <Ionicons name="notifications" size={20} color="#4F46E5" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.previewNotifTitle}>
                    {title || 'Notification Title'}
                  </Text>
                  <Text style={styles.previewNotifMessage}>
                    {message || 'Your notification message will appear here...'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.sendButton, sending && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={sending}
        >
          {sending ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons name="send" size={18} color="white" />
              <Text style={styles.sendButtonText}>Send Notification</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  helperText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
    color: '#1F2937',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'right',
  },
  roleOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  roleOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  roleOptionActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  roleOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  roleOptionTextActive: {
    color: 'white',
  },
  previewBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  preview: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 12,
  },
  previewHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  previewNotifTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  previewNotifMessage: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    lineHeight: 18,
  },
  sendButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 8,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
