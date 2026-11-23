// Platform-agnostic storage utility
// Uses AsyncStorage on mobile, localStorage on web

// Check if we're running on web
const isWeb = typeof window !== 'undefined' && typeof document !== 'undefined';

export const storage = {
  // Get item from storage
  async getItem(key: string): Promise<string | null> {
    if (isWeb) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    } else {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        return await AsyncStorage.getItem(key);
      } catch (e) {
        return null;
      }
    }
  },

  // Set item in storage
  async setItem(key: string, value: string): Promise<void> {
    if (isWeb) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        // silently fail on web
      }
    } else {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem(key, value);
      } catch (e) {
        // silently fail
      }
    }
  },

  // Remove item from storage
  async removeItem(key: string): Promise<void> {
    if (isWeb) {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        // silently fail
      }
    } else {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.removeItem(key);
      } catch (e) {
        // silently fail
      }
    }
  },

  // Clear all storage
  async clear(): Promise<void> {
    if (isWeb) {
      try {
        localStorage.clear();
      } catch (e) {
        // silently fail
      }
    } else {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.clear();
      } catch (e) {
        // silently fail
      }
    }
  }
};