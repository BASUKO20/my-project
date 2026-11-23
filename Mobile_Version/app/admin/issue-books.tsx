import React, { useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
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
  SearchBar,
  StatusPill,
} from '../../components/admin/AdminUI';
import { colors } from '../../constants/colors';

type User = {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  status: string;
};

type Resource = {
  resource_id: number;
  title: string;
  resource_type: string;
  available_quantity: number;
};

type IssuedBook = {
  issue_id?: number;
  user_name?: string;
  resource_title?: string;
  issue_date?: string;
  due_date?: string;
  status?: string;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export default function AdminIssueBooksScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [issued, setIssued] = useState<IssuedBook[]>([]);
  const [issuedAvailable, setIssuedAvailable] = useState(true);

  const [studentSearch, setStudentSearch] = useState('');
  const [resourceSearch, setResourceSearch] = useState('');
  const [studentId, setStudentId] = useState<number | null>(null);
  const [resourceId, setResourceId] = useState<number | null>(null);
  const [issueDate, setIssueDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [usersResult, resourcesResult, issuedResult] = await Promise.all([
      api.getUsers(),
      api.getResources('all', ''),
      api.getIssuedBooks(),
    ]);
    setUsers((usersResult.data || []).filter((item: User) => item.role !== 'ADMIN'));
    setResources(resourcesResult.resources || []);
    setIssued(issuedResult.data || []);
    setIssuedAvailable(issuedResult.available);
  }, []);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          await load();
        } catch {
          // Leave the form usable even if the lists fail to load.
        }
      })();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } catch {
      // Keep current data.
    }
    setRefreshing(false);
  };

  const studentResults = useMemo(() => {
    const term = studentSearch.trim().toLowerCase();
    if (!term) return [];
    return users
      .filter((item) =>
        [`${item.first_name} ${item.last_name}`, item.email, item.role]
          .join(' ')
          .toLowerCase()
          .includes(term)
      )
      .slice(0, 6);
  }, [users, studentSearch]);

  const resourceResults = useMemo(() => {
    const term = resourceSearch.trim().toLowerCase();
    if (!term) return [];
    return resources
      .filter((item) => String(item.title).toLowerCase().includes(term))
      .slice(0, 6);
  }, [resources, resourceSearch]);

  const selectedStudent = users.find((item) => item.user_id === studentId);
  const selectedResource = resources.find((item) => item.resource_id === resourceId);

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!studentId) return setError('Choose a student.');
    if (!resourceId) return setError('Choose a resource.');
    if (!DATE_PATTERN.test(issueDate.trim())) {
      return setError('Issue date must look like YYYY-MM-DD.');
    }
    if (!DATE_PATTERN.test(dueDate.trim())) {
      return setError('Due date must look like YYYY-MM-DD.');
    }
    if (dueDate.trim() <= issueDate.trim()) {
      return setError('The due date must be after the issue date.');
    }

    setSaving(true);
    try {
      const result = await api.issueBook({
        user_id: studentId,
        resource_id: resourceId,
        issue_date: issueDate.trim(),
        due_date: dueDate.trim(),
        issued_by: user?.user_id,
      });

      if (!result.success) {
        setError(result.error || 'Could not issue the book.');
        return;
      }

      setSuccess('Book issued successfully.');
      setStudentId(null);
      setResourceId(null);
      setStudentSearch('');
      setResourceSearch('');
      setIssueDate('');
      setDueDate('');
      await load();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <BackgroundWrapper>
      <AdminHeader
        title="Issue Book"
        subtitle="Lend a resource to a student"
        onBack={() => router.back()}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color="#FCA5A5" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {success ? (
          <View style={styles.successBox}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primaryLight} />
            <Text style={styles.successText}>{success}</Text>
          </View>
        ) : null}

        <Text style={styles.sectionLabel}>Student</Text>
        {selectedStudent ? (
          <View style={styles.selectedCard}>
            <View style={styles.selectedBody}>
              <Text style={styles.selectedName}>
                {`${selectedStudent.first_name} ${selectedStudent.last_name}`.trim()}
              </Text>
              <Text style={styles.selectedMeta}>{selectedStudent.email}</Text>
            </View>
            <TouchableOpacity onPress={() => setStudentId(null)}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <SearchBar
              value={studentSearch}
              onChangeText={setStudentSearch}
              placeholder="Search by name, email or role..."
            />
            {studentResults.map((item) => (
              <TouchableOpacity
                key={item.user_id}
                style={styles.resultRow}
                onPress={() => {
                  setStudentId(item.user_id);
                  setStudentSearch('');
                }}
              >
                <Text style={styles.resultText}>
                  {`${item.first_name} ${item.last_name}`.trim()}
                </Text>
                <Text style={styles.resultMeta}>{item.role}</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        <Text style={styles.sectionLabel}>Resource</Text>
        {selectedResource ? (
          <View style={styles.selectedCard}>
            <View style={styles.selectedBody}>
              <Text style={styles.selectedName}>{selectedResource.title}</Text>
              <Text style={styles.selectedMeta}>
                {selectedResource.resource_type} · {selectedResource.available_quantity}{' '}
                available
              </Text>
            </View>
            <TouchableOpacity onPress={() => setResourceId(null)}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <SearchBar
              value={resourceSearch}
              onChangeText={setResourceSearch}
              placeholder="Search by title..."
            />
            {resourceResults.map((item) => (
              <TouchableOpacity
                key={item.resource_id}
                style={styles.resultRow}
                onPress={() => {
                  setResourceId(item.resource_id);
                  setResourceSearch('');
                }}
              >
                <Text style={styles.resultText} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.resultMeta}>
                  {item.available_quantity} left
                </Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        <View style={styles.dateRow}>
          <View style={styles.dateItem}>
            <FormField
              label="Issue date"
              value={issueDate}
              onChangeText={setIssueDate}
              placeholder="YYYY-MM-DD"
            />
          </View>
          <View style={styles.dateItem}>
            <FormField
              label="Due date"
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="YYYY-MM-DD"
            />
          </View>
        </View>

        <ActionButton
          label="Issue Book"
          icon="checkmark"
          onPress={handleSubmit}
          loading={saving}
        />

        <Text style={styles.sectionLabel}>Recently issued</Text>
        {!issuedAvailable ? (
          <View style={styles.noticeBox}>
            <Ionicons name="warning-outline" size={15} color={colors.warning} />
            <Text style={styles.noticeText}>
              Could not load issued book history. Pull down to retry.
            </Text>
          </View>
        ) : issued.length === 0 ? (
          <EmptyState
            icon="barcode-outline"
            title="No books issued yet"
            message="Issued books will be listed here."
          />
        ) : (
          issued.map((item, index) => (
            <View key={item.issue_id ?? index} style={styles.issuedCard}>
              <View style={styles.issuedTop}>
                <Text style={styles.issuedTitle} numberOfLines={1}>
                  {item.resource_title || 'Resource'}
                </Text>
                {item.status ? <StatusPill status={item.status} /> : null}
              </View>
              <Text style={styles.issuedMeta}>
                {item.user_name || 'Student'} · {item.issue_date || '—'} →{' '}
                {item.due_date || '—'}
              </Text>
            </View>
          ))
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  selectedCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.1)',
    borderColor: colors.primary,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12,
  },
  selectedBody: { flex: 1 },
  selectedName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  selectedMeta: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  resultRow: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  resultText: { color: colors.text, flex: 1, fontSize: 13 },
  resultMeta: { color: colors.textSecondary, fontSize: 11 },
  dateRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  dateItem: { flex: 1 },
  errorBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    padding: 10,
  },
  errorText: { color: '#FCA5A5', flex: 1, fontSize: 12 },
  successBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.15)',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    padding: 10,
  },
  successText: { color: colors.primaryLight, flex: 1, fontSize: 12, fontWeight: '600' },
  noticeBox: {
    alignItems: 'flex-start',
    backgroundColor: 'rgba(245,158,11,0.12)',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  noticeText: { color: colors.textSecondary, flex: 1, fontSize: 12, lineHeight: 17 },
  issuedCard: {
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
    padding: 12,
  },
  issuedTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  issuedTitle: { color: colors.text, flex: 1, fontSize: 13, fontWeight: '700' },
  issuedMeta: { color: colors.textSecondary, fontSize: 11, marginTop: 4 },
});
