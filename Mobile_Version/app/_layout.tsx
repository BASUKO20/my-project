import { Stack, useRouter, usePathname } from 'expo-router';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState, useRef } from 'react';
import { storage } from '../utils/storage';
import ErrorBoundary from '../components/ErrorBoundary';

// Keep the splash screen visible while we check auth and onboarding status
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [appReady, setAppReady] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(null);
  const navigationDoneRef = useRef(false);

  // Check if user has completed onboarding
  useEffect(() => {
    async function checkOnboarding() {
      try {
        const value = await storage.getItem('hasSeenOnboarding');
        setHasSeenOnboarding(value === 'true');
      } catch (e) {
        setHasSeenOnboarding(false);
      } finally {
        setAppReady(true);
      }
    }
    checkOnboarding();
  }, []);

  // Handle initial navigation only once
  useEffect(() => {
    if (!appReady || loading || navigationDoneRef.current) {
      return;
    }

    navigationDoneRef.current = true;

    try {
      // Determine where to navigate based on auth and onboarding state
      if (!user) {
        if (!hasSeenOnboarding) {
          router.replace('/onboarding');
        } else {
          router.replace('/(auth)/login');
        }
      } else if (pathname !== '/' && (pathname.startsWith('/admin') || pathname.startsWith('/resource'))) {
        // Keep deep links into these screens instead of bouncing to the tabs home.
      } else {
        router.replace('/(tabs)');
      }
    } catch (e) {
      // A navigation failure must never trap the splash screen; allow a retry
      // on the next state change.
      console.error('Initial navigation failed:', e);
      navigationDoneRef.current = false;
    } finally {
      // Hide splash screen after navigation decision, even if it failed
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [appReady, loading, user, hasSeenOnboarding, pathname]);

  // Safety net: reveal the app even if the checks above stall.
  useEffect(() => {
    const timer = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="resource/[id]" options={{ title: 'Resource Details' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </ErrorBoundary>
  );
}
