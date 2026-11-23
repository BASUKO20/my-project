# Mobile App Improvement Plan

This plan addresses hardcoded colors, missing design system imports, console logging, and UX improvements in the Expo mobile app.

## Design Decision: Color Standardization
The app uses hardcoded hex color values scattered across components. The `constants/colors.ts` file already defines a centralized color palette. All hardcoded colors will be replaced with their semantic equivalents from the colors constant, ensuring consistency and enabling future theme changes.

## Implementation Steps

- [ ] 1. **Replace hardcoded colors in app/index.tsx**
      Replace `#4F46E5` → `colors.primary`, `#F3F4F6` → `colors.background`, `#6B7280` → `colors.textSecondary`.
      Add import: `import colors from '../constants/colors';`
      Files: `app/index.tsx`
      Verify: `npx expo start --web` loads without errors and styles display correctly.

- [ ] 2. **Replace hardcoded colors in app/(tabs)/index.tsx**
      In adminActionCard style: `backgroundColor:'#4F46E5'` → `colors.primary`, `shadowColor:'#4F46E5'` → `colors.primary`.
      In actionsGrid Icon: `color:'#10B981'` → `colors.primary`.
      Files: `app/(tabs)/index.tsx`
      Verify: `npx expo start --web` loads without errors; admin cards display with correct primary color.

- [ ] 3. **Fix notification styling in app/(tabs)/profile.tsx**
      In notificationItemUnread: `backgroundColor:'#E0E7FF'` → `'rgba(16,185,129,0.15)'`, keep `borderLeftColor: colors.primary`.
      In read notification item: `borderLeftColor:'#D1D5DB'` → `colors.border`.
      In notifTime: `color:'#9CA3AF'` → `colors.textLight`.
      Remove `console.error` from loadNotifications catch block.
      Files: `app/(tabs)/profile.tsx`
      Verify: `npx expo start --web` loads; notifications render with correct colors; no console errors on profile load.

- [ ] 4. **Update placeholder text color in app/(tabs)/browse.tsx**
      In searchInput: `placeholderTextColor='#9CA3AF'` → `colors.textSecondary`.
      Files: `app/(tabs)/browse.tsx`
      Verify: `npx expo start --web` loads; search input placeholder displays with correct secondary text color.

- [ ] 5. **Add back button and fix colors in app/resource/[id].tsx**
      Replace all four TextInput `placeholderTextColor='#9CA3AF'` → `colors.textSecondary`.
      Add back button at top of ScrollView: TouchableOpacity with `onPress={() => router.back()}`, Ionicons left-arrow icon, 'Back' text, styled with `colors.primary`.
      Files: `app/resource/[id].tsx`
      Verify: `npx expo start --web` loads resource detail page; back button appears and navigates correctly; placeholder colors are consistent.

- [ ] 6. **Remove console logging from contexts/AuthContext.tsx**
      At line ~39 in catch block: replace `catch (e) { console.error(e); }` with `catch { /* silently ignore stored-user parse errors */ }`.
      Files: `contexts/AuthContext.tsx`
      Verify: App compiles without errors; no console errors on auth context init.

- [ ] 7. **Remove all console.log() and console.error() calls from app/_layout.tsx**
      Remove ~10 console logging statements across navigation effect and checkOnboarding function. Keep all logic intact.
      Files: `app/_layout.tsx`
      Verify: `npx expo start --web` loads; no console logs appear during navigation; app behavior unchanged.

- [ ] 8. **Update colors in components/ErrorBoundary.tsx**
      Container `backgroundColor: colors.white` → `colors.background`.
      Title `color: '#333'` → `colors.text`.
      Message `color: '#666'` → `colors.textSecondary`.
      Ensure colors import is present.
      Files: `components/ErrorBoundary.tsx`
      Verify: `npx expo start --web` loads; error boundary displays with correct colors if triggered.

- [ ] 9. **Update onboarding slide colors in app/onboarding.tsx**
      In ONBOARDING_DATA, slide id='2': `color:'#10B981'` → `colors.primary`.
      In slide id='3': `color:'#F59E0B'` → `colors.warning`.
      Both colors already imported.
      Files: `app/onboarding.tsx`
      Verify: `npx expo start --web` or `npx expo start --ios` shows onboarding screens with correct slide colors.

## Summary of Changes
- **9 files modified** across layout, authentication, tabs, resource detail, error handling, and onboarding screens.
- **All hardcoded colors replaced** with semantic design tokens from `constants/colors.ts`.
- **Console logging removed** to clean up development output and reduce noise.
- **UX improvement**: back button added to resource detail page for easier navigation.
- **Result**: Consistent design system usage, maintainable color scheme, improved code clarity.
