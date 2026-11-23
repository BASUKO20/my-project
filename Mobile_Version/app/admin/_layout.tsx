import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { colors } from '../../constants/colors';

export default function AdminLayout() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user || !isAdmin) {
      Alert.alert('Access denied', 'Only administrators can open this area.');
      router.replace('/(tabs)/browse');
    }
  }, [loading, user, isAdmin, router]);

  if (loading || !isAdmin) {
    return (
      <View style={styles.guard}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#4F46E5',
        },
        headerTintColor: 'white',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        headerBackTitle: 'Back',
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Admin Dashboard',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="resources"
        options={{
          title: 'Manage Resources',
        }}
      />
      <Stack.Screen
        name="users"
        options={{
          title: 'Manage Users',
        }}
      />
      <Stack.Screen
        name="bookings"
        options={{
          title: 'All Bookings',
        }}
      />
      <Stack.Screen
        name="study-rooms"
        options={{
          title: 'Study Rooms',
        }}
      />
      <Stack.Screen
        name="categories"
        options={{
          title: 'Resource Categories',
        }}
      />
      <Stack.Screen
        name="send-notification"
        options={{
          title: 'Send Notification',
        }}
      />
      <Stack.Screen
        name="book-requests"
        options={{
          title: 'Book Requests',
        }}
      />
      <Stack.Screen
        name="return-requests"
        options={{
          title: 'Return Requests',
        }}
      />
      <Stack.Screen
        name="issue-books"
        options={{
          title: 'Issue Books',
        }}
      />
      <Stack.Screen
        name="messages"
        options={{
          title: 'Messages',
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  guard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
