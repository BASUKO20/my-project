import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';

/**
 * Small shared building blocks for the admin screens.
 * Keeps headers, filters and empty states identical across the group.
 */

export function AdminHeader({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Ionicons name="arrow-back" size={22} color={colors.text} />
      </TouchableOpacity>
      <View style={styles.headerTextWrap}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.searchWrap}>
      <Ionicons name="search" size={18} color={colors.textSecondary} />
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textLight}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')}>
          <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.chipRow}>
      {options.map((option) => {
        const active = value === option.value;
        return (
          <TouchableOpacity
            key={option.value}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function EmptyState({
  icon = 'file-tray-outline',
  title,
  message,
}: {
  icon?: string;
  title: string;
  message?: string;
}) {
  return (
    <View style={styles.emptyWrap}>
      <Ionicons name={icon as any} size={44} color={colors.textLight} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
    </View>
  );
}

export function LoadingBlock({ label = 'Loading...' }: { label?: string }) {
  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

const STATUS_TONES: Record<string, { bg: string; text: string }> = {
  AVAILABLE: { bg: 'rgba(16,185,129,0.15)', text: '#34D399' },
  APPROVED: { bg: 'rgba(16,185,129,0.15)', text: '#34D399' },
  ACTIVE: { bg: 'rgba(16,185,129,0.15)', text: '#34D399' },
  COMPLETED: { bg: 'rgba(16,185,129,0.15)', text: '#34D399' },
  PENDING: { bg: 'rgba(245,158,11,0.15)', text: '#FBBF24' },
  MAINTENANCE: { bg: 'rgba(245,158,11,0.15)', text: '#FBBF24' },
  REJECTED: { bg: 'rgba(239,68,68,0.15)', text: '#FCA5A5' },
  CANCELLED: { bg: 'rgba(239,68,68,0.15)', text: '#FCA5A5' },
  INACTIVE: { bg: 'rgba(239,68,68,0.15)', text: '#FCA5A5' },
  SUSPENDED: { bg: 'rgba(239,68,68,0.15)', text: '#FCA5A5' },
  UNAVAILABLE: { bg: 'rgba(148,163,184,0.15)', text: '#CBD5E1' },
};

export function StatusPill({ status }: { status: string }) {
  const tone = STATUS_TONES[String(status).toUpperCase()] ?? {
    bg: 'rgba(148,163,184,0.15)',
    text: '#CBD5E1',
  };
  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }]}>
      <Text style={[styles.pillText, { color: tone.text }]}>
        {String(status).replace(/_/g, ' ')}
      </Text>
    </View>
  );
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  maxLength,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
  multiline?: boolean;
  maxLength?: number;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textLight}
        keyboardType={keyboardType}
        multiline={multiline}
        maxLength={maxLength}
        textAlignVertical={multiline ? 'top' : 'center'}
        autoCapitalize="none"
      />
    </View>
  );
}

export function ActionButton({
  label,
  icon,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
}: {
  label: string;
  icon?: string;
  onPress: () => void;
  variant?: 'primary' | 'warning' | 'danger' | 'neutral';
  loading?: boolean;
  disabled?: boolean;
}) {
  const background =
    variant === 'danger'
      ? colors.error
      : variant === 'warning'
      ? colors.warning
      : variant === 'neutral'
      ? colors.backgroundTertiary
      : colors.primary;

  return (
    <TouchableOpacity
      style={[
        styles.actionButton,
        { backgroundColor: background },
        variant === 'neutral' && styles.actionButtonNeutral,
        (disabled || loading) && styles.actionButtonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <>
          {icon ? <Ionicons name={icon as any} size={16} color={colors.white} /> : null}
          <Text style={styles.actionButtonText}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 20,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  headerTextWrap: { flex: 1 },
  headerTitle: { color: colors.text, fontSize: 19, fontWeight: '700' },
  headerSubtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  searchWrap: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 16,
    paddingHorizontal: 12,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  chip: {
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: colors.white },
  emptyWrap: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  emptyMessage: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    textAlign: 'center',
  },
  loadingWrap: { alignItems: 'center', paddingVertical: 48 },
  loadingText: { color: colors.textSecondary, fontSize: 13, marginTop: 12 },
  pill: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  pillText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  field: { marginBottom: 12 },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputMultiline: { minHeight: 90 },
  actionButton: {
    alignItems: 'center',
    borderRadius: 9,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  actionButtonNeutral: { borderColor: colors.border, borderWidth: 1 },
  actionButtonDisabled: { opacity: 0.6 },
  actionButtonText: { color: colors.white, fontSize: 13, fontWeight: '700' },
});
