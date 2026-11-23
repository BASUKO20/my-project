# App Navigation Flow

## Overview
This document describes the complete navigation flow from app launch to the main dashboard.

## Flow Diagram

```
App Launch (Splash Screen)
    ↓
Check Onboarding Status
    ↓
    ├─→ [First Time User] → Onboarding Screen (3 slides)
    │                           ↓
    │                       Save "hasSeenOnboarding"
    │                           ↓
    └─→ [Returning User] → Check Authentication
                               ↓
                    ├─→ [Not Authenticated] → Login Screen
                    │                            ↓
                    │                        Login/Register
                    │                            ↓
                    └─→ [Authenticated] ────→ Dashboard (Tabs)
```

## Screen Details

### 1. Splash Screen
- **File**: Native splash configured in `app.json`
- **Duration**: Controlled by `app/_layout.tsx`
- **Purpose**: 
  - Shows app branding while checking initial state
  - Uses `expo-splash-screen` to prevent auto-hide
  - Checks AsyncStorage for onboarding and auth status

### 2. Onboarding (First-time users only)
- **File**: `app/onboarding.tsx`
- **Trigger**: When `hasSeenOnboarding` is not set in AsyncStorage
- **Features**:
  - 3 horizontal swipeable slides
  - Skip button (top-right)
  - Pagination dots
  - "Get Started" button on last slide
- **Slides**:
  1. Browse Resources - Search for rooms and equipment
  2. Book Instantly - Real-time availability
  3. Manage Bookings - Track all reservations
- **Exit**: Saves `hasSeenOnboarding: true` and navigates to login

### 3. Authentication
- **Files**: `app/(auth)/login.tsx`, `app/(auth)/register.tsx`
- **Trigger**: When user is not authenticated
- **Features**:
  - Login with email/password
  - Register new account
  - Form validation
  - Loading states
  - Navigation between login/register

#### Login Screen
- Email and password fields
- Demo credentials shown
- Link to register screen

#### Register Screen
- Student/Faculty ID (optional)
- Name fields (required)
- Email (required)
- Phone (optional)
- Password with confirmation (required)
- Automatically sets role to 'STUDENT'

### 4. Dashboard (Tabs)
- **Files**: `app/(tabs)/_layout.tsx` and screen files
- **Trigger**: When user is authenticated
- **Tabs**:
  1. **Home** (`index.tsx`) - Dashboard overview
  2. **Browse** (`browse.tsx`) - Search resources
  3. **Bookings** (`bookings.tsx`) - User's reservations
  4. **Profile** (`profile.tsx`) - User settings

## Implementation Details

### Root Layout (`app/_layout.tsx`)
The root layout handles all navigation logic:

1. **Splash Screen Management**
   ```typescript
   SplashScreen.preventAutoHideAsync(); // Keep visible during checks
   ```

2. **State Checks** (in order):
   - Load onboarding status from AsyncStorage
   - Load authentication from AuthContext
   - Wait for both to complete

3. **Navigation Logic**:
   ```typescript
   if (!user) {
     if (!hasSeenOnboarding) {
       router.replace('/onboarding');
     } else {
       router.replace('/(auth)/login');
     }
   } else {
     router.replace('/(tabs)');
   }
   ```

4. **Hide Splash**: After navigation is determined

### Authentication Context
- **File**: `contexts/AuthContext.tsx`
- **Provides**:
  - `user`: Current user object or null
  - `loading`: Boolean for auth check in progress
  - `login()`: Login function
  - `register()`: Register function
  - `logout()`: Logout function
- **Storage**: Uses AsyncStorage to persist user session

## Installation & Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. The app requires `expo-splash-screen`:
   ```bash
   npx expo install expo-splash-screen
   ```

3. Start the app:
   ```bash
   npx expo start
   ```

## Testing the Flow

### Test First-Time User Experience:
1. Clear app data/storage
2. Launch app
3. Should see: Splash → Onboarding → Login

### Test Returning User (Not Logged In):
1. Complete onboarding once
2. Close and relaunch app
3. Should see: Splash → Login

### Test Authenticated User:
1. Login successfully
2. Close and relaunch app
3. Should see: Splash → Dashboard (tabs)

### Reset Flow:
To test from scratch, clear AsyncStorage:
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Clear all data
await AsyncStorage.clear();

// Or clear specific items
await AsyncStorage.removeItem('hasSeenOnboarding');
await AsyncStorage.removeItem('user');
```

## Key Features

### ✅ Automatic Navigation
- No manual navigation needed by user
- Smooth transitions between screens
- Proper back-stack management

### ✅ Persistent State
- Onboarding shown only once
- User session persists across app restarts
- Graceful handling of auth changes

### ✅ Protected Routes
- Tabs accessible only when authenticated
- Auth screens only when not authenticated
- Automatic redirects on state changes

### ✅ Clean UX
- Native splash screen integration
- No flashing or layout shifts
- Loading states for all async operations

## Customization

### Change Onboarding Content
Edit `app/onboarding.tsx`:
```typescript
const ONBOARDING_DATA = [
  {
    id: '1',
    title: 'Your Title',
    description: 'Your description',
    icon: 'your-icon-name',
    color: '#YourColor',
  },
  // Add more slides...
];
```

### Change Splash Screen
Edit `app.json`:
```json
{
  "expo": {
    "splash": {
      "image": "./assets/your-splash.png",
      "backgroundColor": "#YourColor"
    }
  }
}
```

### Modify Tab Structure
Edit `app/(tabs)/_layout.tsx` to add/remove/reorder tabs.

## Troubleshooting

### Splash screen stays visible
- Check console for errors in `_layout.tsx`
- Ensure `SplashScreen.hideAsync()` is being called
- Verify AsyncStorage is working

### Navigation loops
- Check navigation logic in `_layout.tsx`
- Ensure `hasSeenOnboarding` is being saved properly
- Verify user object structure from auth

### Auth not persisting
- Check AsyncStorage permissions
- Verify `AuthContext` is loading stored user
- Check network requests in `services/api.ts`
