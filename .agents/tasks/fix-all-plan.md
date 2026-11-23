# Implementation Plan — Resource Booking: Fix All

> This plan is the canonical reference. FEAT artifacts under
> `.agents/tasks/task-fix-all-resource-booking/` drive the actual workflow steps.
> The plan is reproduced here verbatim so the original build-loop fallback can
> also use it.

---

## WEB FIXES

- [ ] 1. Create `Web_Version/src/pages/Profile.jsx`
      Show user name, email, student_faculty_id, phone, role badge using inline styles
      matching the pattern of `Home.jsx` (no CSS classes, inline style objects).
      Files: `Web_Version/src/pages/Profile.jsx`
      Add route + import to `Web_Version/src/App.js`:
        `<Route path="/profile" element={<><Navbar /><Profile /></>} />`
      Verify: `npm run build` in `Web_Version/` exits 0.

- [ ] 2. Fix `Web_Version/src/pages/ForgotPassword.jsx` — replace fake form with static message.
      Remove the form, setTimeout, error state, loading state, and fake email logic.
      Replace the form section with a static info card:
        "To reset your password, please contact your system administrator."
      Keep the logo (AppLogo), back button (navigate('/login')), title, and all existing
      styles; add a back-to-login Link using `styles.link`.
      Files: `Web_Version/src/pages/ForgotPassword.jsx`
      Verify: `npm run build` exits 0.

- [ ] 3. Add `phone` field to Register form and AuthContext.
      In `Register.jsx`:
        — Add `phone: ''` to formData initial state.
        — Add a Phone Number input (optional, type="tel") after confirmPassword,
          using the same inputGroup/label/input style pattern.
        — Pass `phone: formData.phone` in the register() call.
      In `AuthContext.jsx` register function:
        — Add `phone: userData.phone` to the authRequest payload.
      Files: `Web_Version/src/pages/Register.jsx`,
             `Web_Version/src/context/AuthContext.jsx`
      Verify: `npm run build` exits 0.

- [ ] 4. Fix "View Details" button in `MyBookings.jsx` — inline expand/collapse panel.
      Add `const [expandedId, setExpandedId] = useState(null)` state.
      The "View Details" button onClick toggles:
        `setExpandedId(prev => prev === booking.booking_id ? null : booking.booking_id)`
      Below the `<div style={styles.actions}>` block, render a conditional expanded panel
      when `expandedId === booking.booking_id`, showing:
        Booking ID, Start Time, End/Return Date, Purpose, Notes, Status.
      Use a new `expandedPanel` inline style: white background, border-top, padding 12px 0.
      Files: `Web_Version/src/pages/MyBookings.jsx`
      Verify: `npm run build` exits 0.

- [ ] 5. Create `Web_Version/src/pages/Notifications.jsx` and wire up route + nav links.
      Fetch via `apiRequest('notifications', 'list')`, then filter by `n.user_id === user.user_id`.
      Notification fields: notification_id, user_id, booking_id, title, message, is_read, created_at.
      Show each notification as a card: bell emoji, title (bold), message, timestamp
      (formatDate helper), unread indicator (blue dot if `is_read == 0`).
      Show "No notifications yet" empty state.
      Use inline styles matching `MyBookings.jsx` card patterns (white card, border, borderRadius 12px).
      Add route to `App.js`:
        `<Route path="/notifications" element={<><Navbar /><Notifications /></>} />`
        + import.
      Add to `Navbar.jsx` left nav (after My Bookings link):
        `<Link to="/notifications" style={styles.navLink}>Notifications</Link>`
        `<Link to="/profile" style={styles.navLink}>Profile</Link>`
      Files: `Web_Version/src/pages/Notifications.jsx`,
             `Web_Version/src/App.js`,
             `Web_Version/src/components/common/Navbar.jsx`
      Verify: `npm run build` exits 0.

---

## MOBILE FIXES

- [ ] 6. Add back button to `Mobile_Version/app/resource/[id].tsx`.
      Insert a TouchableOpacity row at the very top of the ScrollView's content
      (before the `<Text style={styles.eyebrow}>` line):
        `<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>`
        `  <Text style={styles.backButtonText}>← Back</Text>`
        `</TouchableOpacity>`
      Add to StyleSheet:
        `backButton: { padding: 8, alignSelf: 'flex-start', marginBottom: 8 }`
        `backButtonText: { color: colors.primary, fontSize: 16 }`
      `useRouter` is already imported.
      Files: `Mobile_Version/app/resource/[id].tsx`
      Verify: `npx tsc --noEmit` in `Mobile_Version/` exits 0.

- [ ] 7. Add convenience date-time helpers to booking form in `Mobile_Version/app/resource/[id].tsx`.
      `@react-native-community/datetimepicker` is NOT in package.json — do NOT use it.
      After each TextInput (start time, end time), add a row of two TouchableOpacity buttons:
        "Set to now" — fills the field with current datetime formatted as "YYYY-MM-DD HH:MM:SS"
        "Tomorrow 9am" — fills with tomorrow's date at 09:00:00 in the same format
      Add a helper `formatDateTimeForAPI(date: Date): string` that produces "YYYY-MM-DD HH:MM:SS".
      Update `parseBookingTime` to also accept the "YYYY-MM-DD HH:MM:SS" format (19-char):
        Change the regex from `^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$` to
        `^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$`
        and truncate to 16 chars before parsing (drop the seconds).
      Add button styles to StyleSheet:
        `quickFillRow: { flexDirection: 'row', gap: 8, marginTop: 4, marginBottom: 8 }`
        `quickFillBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: colors.backgroundTertiary, borderRadius: 6, borderWidth: 1, borderColor: colors.border }`
        `quickFillBtnText: { color: colors.primary, fontSize: 12, fontWeight: '600' }`
      Files: `Mobile_Version/app/resource/[id].tsx`
      Verify: `npx tsc --noEmit` in `Mobile_Version/` exits 0.

- [ ] 8. Fix `Mobile_Version/app/(auth)/forgot-password.tsx` — replace fake form with static screen.
      Remove: useState for email/loading/success, TextInput, ActivityIndicator,
               handleSubmit, validateEmail, KeyboardAvoidingView, ScrollView (keep View wrapper).
      Replace the entire JSX body with:
        — iconBox with 🔐 emoji (keep existing styles.iconBox / styles.iconText)
        — Title "Reset Password" (styles.title with "Password" highlighted via styles.highlight)
        — A message card (styles.successCard) with text:
          "To reset your password, please contact your system administrator.
           Contact your institution's IT support for assistance."
        — A TouchableOpacity back button (styles.backButton) calling `router.replace('/(auth)/login')`
      Keep the StyleSheet intact (unused entries are fine).
      Keep the imports that are still used (View, Text, StyleSheet, TouchableOpacity, useRouter, colors).
      Remove: useState, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert,
               ActivityIndicator, Link (if unused).
      Files: `Mobile_Version/app/(auth)/forgot-password.tsx`
      Verify: `npx tsc --noEmit` in `Mobile_Version/` exits 0.

- [ ] 9. Add "Recent Notifications" section to `Mobile_Version/app/(tabs)/index.tsx`.
      `api.getNotifications(userId)` already exists in `services/api.ts`.
      Add `notifications` state: `const [notifications, setNotifications] = useState<any[]>([])`.
      In `loadData()`, add `api.getNotifications(user.user_id)` to the Promise.all array
      (3rd element). Filter result by `n.user_id === user.user_id`, sort by created_at desc,
      slice to 5, and store in state.
      After the Quick Actions `</View>`, add a "Recent Notifications" section:
        — Section title: `<Text style={styles.sectionTitle}>🔔 Recent Notifications</Text>`
        — Map up to 5 notifications as small cards in a View (paddingHorizontal: 16, gap: 10):
            Bell emoji (🔔) + title (bold, colors.text) + message (colors.textSecondary, fontSize 12)
            + timestamp (colors.textLight, fontSize 11) + unread dot if `is_read == 0`
        — Empty state: `<Text style={styles.emptyNotif}>No notifications yet</Text>`
      Add to StyleSheet:
        `notifCard: { backgroundColor: colors.backgroundTertiary, borderRadius: 10, padding: 12, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }`
        `notifContent: { flex: 1 }`
        `notifTitle: { color: colors.text, fontSize: 14, fontWeight: '600' }`
        `notifMessage: { color: colors.textSecondary, fontSize: 12, marginTop: 2 }`
        `notifTime: { color: colors.textLight, fontSize: 11, marginTop: 4 }`
        `unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 4 }`
        `emptyNotif: { color: colors.textSecondary, fontSize: 14, textAlign: 'center', padding: 16 }`
      Files: `Mobile_Version/app/(tabs)/index.tsx`
      Verify: `npx tsc --noEmit` in `Mobile_Version/` exits 0.

---

## FINAL VERIFICATION

- [ ] 10. Run `npm run build` in `Web_Version/` — must exit 0 with no errors.
       Run `npx tsc --noEmit` in `Mobile_Version/` — must exit 0 with no TypeScript errors.
       Fix any errors found before marking done.
