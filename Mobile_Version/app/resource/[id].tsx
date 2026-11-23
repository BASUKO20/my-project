import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { colors } from '../../constants/colors';

type Resource = {
  resource_id: number;
  title: string;
  status: string;
  location?: string;
  author?: string;
  description?: string;
  capacity?: number;
  resource_type?: string;
  [key: string]: any;
};

export default function ResourceDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const resourceId = Number(id);
    if (!Number.isInteger(resourceId) || resourceId <= 0) {
      setLoading(false);
      return;
    }
    loadResource(resourceId);
  }, [id]);

  const loadResource = async (resourceId: number) => {
    try {
      const result = await api.getResource(resourceId);
      if (result.success) setResource(result.resource);
      else Alert.alert('Unable to load resource', result.error || 'Please try again.');
    } catch {
      Alert.alert('Network error', 'Could not load this resource.');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!user || !resource) return;
    const normalizedStart = startTime.trim();
    const normalizedEnd = endTime.trim();
    const start = parseBookingTime(normalizedStart);
    const end = parseBookingTime(normalizedEnd);

    if (!normalizedStart || !normalizedEnd || !purpose.trim()) {
      Alert.alert('Missing details', 'Enter start time, end time, and booking purpose.');
      return;
    }
    if (!start || !end) {
      Alert.alert('Invalid time', 'Use the format YYYY-MM-DD HH:MM for both times.');
      return;
    }
    if (start.getTime() < Date.now()) {
      Alert.alert('Invalid start time', 'The booking must start in the future.');
      return;
    }
    if (end <= start) {
      Alert.alert('Invalid time range', 'End time must be after start time.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.createBooking({
        user_id: user.user_id,
        resource_id: resource.resource_id,
        booking_type: 'RESOURCE',
        start_time: normalizedStart,
        end_time: normalizedEnd,
        purpose: purpose.trim(),
        notes: notes.trim(),
      });

      if (result.success) {
        Alert.alert('Booking submitted', 'Your booking request has been created.', [
          { text: 'View bookings', onPress: () => router.replace('/(tabs)/bookings') },
        ]);
      } else {
        Alert.alert('Booking failed', result.error || 'Please try again.');
      }
    } catch {
      Alert.alert('Network error', 'Could not submit your booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!resource) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Resource unavailable</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const unavailable = resource.status !== 'AVAILABLE';

  const getResourceTypeBadgeStyle = (resourceType?: string) => {
    switch (resourceType) {
      case 'ROOM':
        return { backgroundColor: 'rgba(99,102,241,0.2)', textColor: '#A5B4FC' };
      case 'EQUIPMENT':
        return { backgroundColor: 'rgba(20,184,166,0.2)', textColor: '#5EEAD4' };
      case 'FACILITY':
        return { backgroundColor: 'rgba(245,158,11,0.2)', textColor: '#FCD34D' };
      default:
        return { backgroundColor: colors.backgroundTertiary, textColor: colors.textSecondary };
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>RESOURCE DETAILS</Text>
        <Text style={styles.title}>{resource.title}</Text>

        <View style={styles.badgesContainer}>
          <View style={[styles.statusBadge, { backgroundColor: resource.status === 'AVAILABLE' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)' }]}>
            <Text style={[styles.statusBadgeText, { color: resource.status === 'AVAILABLE' ? '#6EE7B7' : '#FCA5A5' }]}>{resource.status}</Text>
          </View>
          {resource.resource_type && (
            <View
              style={[
                styles.typeBadge,
                {
                  backgroundColor: getResourceTypeBadgeStyle(resource.resource_type)
                    .backgroundColor,
                },
              ]}
            >
              <Text
                style={[
                  styles.typeBadgeText,
                  {
                    color: getResourceTypeBadgeStyle(resource.resource_type)
                      .textColor,
                  },
                ]}
              >
                {resource.resource_type}
              </Text>
            </View>
          )}
        </View>

        {resource.description && (
          <Text style={styles.description}>{resource.description}</Text>
        )}

        <Text style={styles.meta}>Location: {resource.location || 'Not specified'}</Text>
        <Text style={styles.meta}>Managed by: {resource.author || 'Resource team'}</Text>

        {resource.capacity && resource.capacity > 0 && (
          <Text style={styles.meta}>Capacity: {resource.capacity}</Text>
        )}

        <Text style={styles.sectionTitle}>Request a booking</Text>
        {unavailable && (
          <Text style={styles.warning}>This resource is currently unavailable.</Text>
        )}

        <Text style={styles.label}>Start time</Text>
        <TextInput
          style={styles.input}
          placeholder="2026-09-24 09:00"
          placeholderTextColor="#9CA3AF"
          value={startTime}
          onChangeText={setStartTime}
          maxLength={16}
        />
        <Text style={styles.helperText}>Format: YYYY-MM-DD HH:MM (e.g. 2026-09-24 09:00)</Text>

        <Text style={styles.label}>End time</Text>
        <TextInput
          style={styles.input}
          placeholder="2026-09-24 11:00"
          placeholderTextColor="#9CA3AF"
          value={endTime}
          onChangeText={setEndTime}
          maxLength={16}
        />
        <Text style={styles.helperText}>Format: YYYY-MM-DD HH:MM (e.g. 2026-09-24 09:00)</Text>
        <Text style={styles.label}>Purpose</Text>
        <TextInput
          style={styles.input}
          placeholder="Why do you need this resource?"
          placeholderTextColor="#9CA3AF"
          value={purpose}
          onChangeText={setPurpose}
          maxLength={200}
        />
        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          placeholder="Additional details"
          placeholderTextColor="#9CA3AF"
          value={notes}
          onChangeText={setNotes}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.button, (unavailable || submitting) && styles.buttonDisabled]}
          onPress={handleBooking}
          disabled={unavailable || submitting}
        >
          {submitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Request booking</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  eyebrow: { color: colors.primary, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { color: colors.text, fontSize: 28, fontWeight: '700', marginTop: 8 },
  badgesContainer: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  statusBadge: {
    backgroundColor: 'rgba(16,185,129,0.2)',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusBadgeText: {
    color: '#6EE7B7',
    fontSize: 12,
    fontWeight: '700',
  },
  typeBadge: {
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  description: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12,
  },
  meta: { color: colors.textSecondary, fontSize: 14, marginTop: 8 },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 32, marginBottom: 14 },
  warning: { color: '#FCA5A5', backgroundColor: 'rgba(239,68,68,0.15)', padding: 12, borderRadius: 8, marginBottom: 12 },
  label: { color: colors.text, fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 5 },
  input: {
    backgroundColor: colors.backgroundTertiary,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    padding: 13,
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  notesInput: { minHeight: 90, textAlignVertical: 'top' },
  button: { backgroundColor: colors.primary, borderRadius: 8, alignItems: 'center', padding: 15, marginTop: 24 },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  emptyTitle: { color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: 12 },
  backLink: { color: colors.primary, fontWeight: '600' },
});

function parseBookingTime(value: string) {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) return null;
  const parsed = new Date(value.replace(' ', 'T'));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
