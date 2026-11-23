import Constants from 'expo-constants';
import { Platform } from 'react-native';

// The API lives in the same XAMPP htdocs folder that serves this project.
// The folder name contains a space, so it must stay URL-encoded.
const API_PATH = '/Resource%20Booking/APIs/api.php';

// Only used when Expo cannot report the dev-server host (production builds).
const FALLBACK_LAN_IP = '192.168.43.103';

/**
 * Work out which machine is serving the bundle.
 *
 * Hard-coding the Wi-Fi IP breaks every time the router hands out a new
 * address, so on a device we reuse the host Expo is already connected to
 * (the Metro server URL). On web we reuse the page's own hostname.
 */
function resolveDevHost(): string | null {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    return window.location.hostname;
  }

  const anyConstants = Constants as unknown as {
    expoConfig?: { hostUri?: string } | null;
    expoGoConfig?: { debuggerHost?: string } | null;
    manifest?: { debuggerHost?: string } | null;
    manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } | null;
  };

  const hostUri =
    anyConstants.expoConfig?.hostUri ??
    anyConstants.expoGoConfig?.debuggerHost ??
    anyConstants.manifest2?.extra?.expoGo?.debuggerHost ??
    anyConstants.manifest?.debuggerHost;

  if (typeof hostUri !== 'string' || hostUri.length === 0) {
    return null;
  }

  // hostUri looks like "192.168.1.5:8081" and may include a scheme.
  return hostUri.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split('/')[0].split(':')[0];
}

export const COMPUTER_LAN_IP = resolveDevHost() ?? FALLBACK_LAN_IP;

export const API_BASE = `http://${COMPUTER_LAN_IP}${API_PATH}`;
