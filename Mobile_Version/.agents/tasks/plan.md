# Admin Dashboard Implementation Plan

## Overview
Build a comprehensive admin interface for the mobile app with screens for: resource management, booking approvals, user management, study room management, messaging, book requests, return requests, and book issuance.

---

## Architecture & Design Decisions

### 1. Navigation Structure
**Decision**: Add an `admin` route group at the root Stack level in `_layout.tsx`.
**Rationale**: Keeps admin screens isolated; easier to guard access with a middleware check in `admin/_layout.tsx`. Follows existing pattern of `(auth)`, `(tabs)`, and `resource/[id]`.

### 2. Admin Access Control
**Decision**: Guard via `isAdmin` boolean in AuthContext; check in `admin/_layout.tsx` and redirect non-admins to `/(tabs)` with Alert.
**Rationale**: Prevents URL hacking; consistent with existing auth patterns.

### 3. API Methods vs. Backend Tables
**Decision**: Add stub methods to `api.ts` for admin operations that don't yet exist in the backend (book requests, messages, return requests, issue book). When the backend is ready, these will be updated.
**Rationale**: Allows frontend development to proceed; backend can implement these tables/endpoints on its own schedule. Methods will gracefully handle 404s or not-yet-implemented backend.

### 4. Styling & Components
**Decision**: Use BackgroundWrapper on all screens; follow existing dark theme (colors.ts), use RefreshControl for pull-to-refresh, Modal for add/edit forms, Alert for confirmations.
**Rationale**: Consistent UX; already proven patterns in the codebase.

### 5. Admin Dashboard Hub
**Decision**: Central dashboard (admin/index.tsx) with stats cards and quick-action buttons to each admin screen.
**Rationale**: Clear entry point; admin can see high-level overview and navigate to specific management tasks.

---

## Implementation Plan

### Phase 1: Core Infrastructure (3 items)

- [x] 1. **Export `isAdmin` from AuthContext**
      Add a computed boolean `isAdmin = user?.role === 'ADMIN'` to the AuthContext value and type definition, then export it.
      Files: `contexts/AuthContext.tsx`
      Verify: `npx expo start` — no errors; inspect AuthContext in React DevTools to confirm `isAdmin` exists.

- [x] 2. **Add admin route group to Root Stack**
      Add `<Stack.Screen name="admin" />` to the root Stack in `_layout.tsx`. This enables routing to `/admin` and child screens like `/admin/resources`.
      Files: `app/_layout.tsx`
      Verify: `npx expo start` — check navigation doesn't break; internally verify route is registered.

- [x] 3. **Add admin API stub methods**
      Add the following stub methods to `api.ts`. Each should call the backend endpoint; if the backend hasn't implemented it yet, they will return a stub response or handle 404 gracefully:
      - `getBookRequests()` → GET /api.php?table=book_requests&action=list
      - `approveBookRequest(id, data)` → PUT /api.php?table=book_requests&action=update&id={id}
      - `rejectBookRequest(id)` → DELETE /api.php?table=book_requests&action=delete&id={id}
      - `sendMessage(data: {recipient_id, subject, body})` → POST /api.php?table=messages&action=create
      - `getMessages(userId)` → GET /api.php?table=messages&action=list&user_id={userId}
      - `getReturnRequests()` → GET /api.php?table=return_requests&action=list
      - `processReturnRequest(id, data)` → PUT /api.php?table=return_requests&action=update&id={id}
      - `issueBook(data: {user_id, resource_id, issue_date, due_date})` → POST /api.php?table=issued_books&action=create
      - `getIssuedBooks()` → GET /api.php?table=issued_books&action=list
      - `getAdminStats()` → GET /api.php?table=admin&action=stats (returns totalResources, availableResources, totalUsers, totalBookings, pendingBookings)
      Also add: `updateStudyRoom(id, data)`, `createStudyRoom(data)`, `deleteStudyRoom(id)` to existing study room methods.
      Files: `services/api.ts`
      Verify: Build passes; inspect api.ts to confirm all 13 new methods exist and follow existing patterns.

---

### Phase 2: Profile Screen Update (1 item)

- [x] 4. **Replace Add Resource button with Admin Panel button**
      In `app/(tabs)/profile.tsx`, remove the inline `showAddResourceModal` state and modal UI. Replace the "Add New Resource" button with an "Admin Panel" button that navigates to `/admin` when `isAdmin` is true, and only shows for admins.
      Files: `app/(tabs)/profile.tsx`
      Verify: Run app, log in as admin user, profile screen shows "Admin Panel" button instead of "Add Resource"; tap it and navigate to `/admin` works. Log in as non-admin, button does not appear.

---

### Phase 3: Admin Screen Scaffolding (2 items)

- [x] 5. **Create admin/_layout.tsx (Stack guard)**
      Create `app/admin/_layout.tsx` as a Stack layout with admin access guard. On mount, if user is not admin, show Alert and redirect to `/(tabs)/browse`. Export the Stack with `headerShown: false`.
      Files: `app/admin/_layout.tsx`
      Verify: Log in as non-admin, navigate to `/admin` → Alert appears, redirect to `/(tabs)/browse` works. Log in as admin, navigate to `/admin` → no redirect, can proceed.

- [x] 6. **Create admin/index.tsx (Admin Dashboard)**
      Create the admin dashboard hub with:
      - Stats cards showing: total resources, available resources, total users, total bookings, pending bookings. Call `api.getAdminStats()` on load; if 404 or error, show "Stats unavailable" gracefully.
      - Quick-action button grid (6-9 buttons) to: Resources, Bookings, Users, Study Rooms, Book Requests, Messages, Return Requests, Issue Book.
      - Pull-to-refresh via RefreshControl.
      - Back button (Ionicons 'arrow-back') that calls `router.back()`.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      Files: `app/admin/index.tsx`
      Verify: Run app as admin, navigate to `/admin` → dashboard loads, stats cards appear (or show fallback), buttons navigate correctly to respective screens (`/admin/resources`, `/admin/bookings`, etc.). Pull-to-refresh triggers refresh.

---

### Phase 4: Resource Management (1 item)

- [x] 7. **Create admin/resources.tsx (Resource Management)**
      Create a resource management screen with:
      - List of all resources via `api.getResources('all', '')` or `getAllResources()` call (may need new API method for all).
      - Search bar + filter by status (AVAILABLE, UNAVAILABLE, MAINTENANCE).
      - Pull-to-refresh.
      - Inline add/edit Modal with fields: title, author, isbn, resource_type, description, quantity, available_quantity, location, status.
      - Long-press or swipe on list item to show action buttons: Edit, Delete (with Alert confirmation).
      - Back button to return to admin dashboard.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      - Edit button color: warning (#F59E0B), Delete button color: error (#EF4444).
      Files: `app/admin/resources.tsx`
      Verify: Run app as admin, navigate to `/admin/resources` → list loads. Search works. Add resource modal opens/closes. Edit existing resource; Delete shows confirmation. Pull-to-refresh works.

---

### Phase 5: Booking Management (1 item)

- [x] 8. **Create admin/bookings.tsx (Booking Management)**
      Create a booking management screen with:
      - List all bookings via `api.getAllBookings()`.
      - Filter by status: PENDING, APPROVED, REJECTED, CANCELLED, COMPLETED.
      - Each list item shows: booking_id, user name (from user_id), booking_type, start_time, end_time, status.
      - Tap to view details modal with booking info and action buttons (for PENDING: Approve, Reject).
      - Pull-to-refresh.
      - Back button to return to admin dashboard.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      Files: `app/admin/bookings.tsx`
      Verify: Run app as admin, navigate to `/admin/bookings` → list loads with all bookings. Filter by status works. Tap booking, details appear. Approve/Reject buttons update status via `api.updateBooking()`. Pull-to-refresh works.

---

### Phase 6: User Management (1 item)

- [x] 9. **Create admin/users.tsx (User Management)**
      Create a user management screen with:
      - List all users via `api.getUsers()`.
      - Search by name, email, or student_faculty_id.
      - Each list item shows: user_id, name, email, role, status (ACTIVE, INACTIVE).
      - Tap to view user details modal with account info and action buttons (Enable/Disable account).
      - Disable/Enable updates user status via `api.updateUser()`.
      - Pull-to-refresh.
      - Back button to return to admin dashboard.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      Files: `app/admin/users.tsx`
      Verify: Run app as admin, navigate to `/admin/users` → list loads with all users. Search works. Tap user, details appear. Disable/Enable buttons toggle status. Pull-to-refresh works.

---

### Phase 7: Study Room Management (1 item)

- [x] 10. **Create admin/study-rooms.tsx (Study Room Management)**
      Create a study room management screen with:
      - List all study rooms via `api.getStudyRooms()`.
      - Filter by status (AVAILABLE, UNAVAILABLE, MAINTENANCE).
      - Each list item shows: room_name, location, capacity, status.
      - Long-press or swipe to show action buttons: Edit, Delete.
      - Inline modal for add/edit with fields: room_name, location, capacity, description, status.
      - Delete shows Alert confirmation.
      - Pull-to-refresh.
      - Back button to return to admin dashboard.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      Files: `app/admin/study-rooms.tsx`
      Verify: Run app as admin, navigate to `/admin/study-rooms` → list loads. Filter works. Add/Edit modal opens. Delete shows confirmation and removes room. Pull-to-refresh works.

---

### Phase 8: Book Requests (1 item)

- [x] 11. **Create admin/book-requests.tsx (Book Request Management)**
      Create a book request management screen with:
      - List pending book requests via `api.getBookRequests()` (stub until backend implements book_requests table).
      - Each list item shows: request_id, student name, requested book title, request_date, status.
      - Tap to view request details modal.
      - Action buttons in modal: Approve (status → APPROVED), Reject (status → REJECTED).
      - Approve/Reject calls `api.approveBookRequest()` / `api.rejectBookRequest()`.
      - Pull-to-refresh.
      - Back button to return to admin dashboard.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      - If no book_requests table in backend yet, show empty state: "No pending book requests."
      Files: `app/admin/book-requests.tsx`
      Verify: Run app as admin, navigate to `/admin/book-requests` → list loads (may be empty if backend not ready). If requests exist, approve/reject works. Empty state displays gracefully.

---

### Phase 9: Messaging (1 item)

- [x] 12. **Create admin/messages.tsx (Messaging)**
      Create a messaging screen with:
      - List of sent messages via `api.getMessages(userId)` where userId is the admin's user_id.
      - Each list item shows: recipient name, subject, sent_date, message preview.
      - Button to compose new message (modal or new screen).
      - Compose modal with fields: recipient (dropdown of all users), subject, body.
      - Send button calls `api.sendMessage({recipient_id, subject, body})`.
      - Option to send notification to all users (bulk message) — calls sendMessage with recipient_id = 0 or special flag.
      - Pull-to-refresh.
      - Back button to return to admin dashboard.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      - If backend not ready, show "No messages yet" gracefully.
      Files: `app/admin/messages.tsx`
      Verify: Run app as admin, navigate to `/admin/messages` → list loads (may be empty). Compose button opens modal. Fill in fields, send → calls api.sendMessage(). Empty state displays.

---

### Phase 10: Return Requests (1 item)

- [x] 13. **Create admin/return-requests.tsx (Return Request Management)**
      Create a return request management screen with:
      - List pending return requests via `api.getReturnRequests()` (stub until backend implements return_requests table).
      - Each list item shows: request_id, student name, resource title, return_date_requested, status.
      - Tap to view request details modal.
      - Action button in modal: Confirm Return (status → COMPLETED).
      - Confirm Return calls `api.processReturnRequest(id, {status: 'COMPLETED'})`.
      - Pull-to-refresh.
      - Back button to return to admin dashboard.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      - If no return_requests table in backend yet, show empty state: "No pending return requests."
      Files: `app/admin/return-requests.tsx`
      Verify: Run app as admin, navigate to `/admin/return-requests` → list loads (may be empty). If requests exist, confirm return works. Empty state displays gracefully.

---

### Phase 11: Issue Book (1 item)

- [x] 14. **Create admin/issue-books.tsx (Issue Book)**
      Create a screen to issue books to students with:
      - Form with fields:
        - Student search/select (autocomplete on user list via `api.getUsers()`, search by name/email).
        - Resource search/select (autocomplete on resource list via `api.getResources()`, search by title).
        - Issue date (text input in YYYY-MM-DD format, or date picker if available — NO external library; use TextInput only).
        - Due date (text input in YYYY-MM-DD format).
      - Submit button calls `api.issueBook({user_id, resource_id, issue_date, due_date})`.
      - On success, show success message and reset form.
      - Display list of recently issued books below form via `api.getIssuedBooks()`.
      - Pull-to-refresh.
      - Back button to return to admin dashboard.
      - Wrap with BackgroundWrapper; use colors from constants/colors.ts.
      - If backend not ready, form will fail gracefully with error message.
      Files: `app/admin/issue-books.tsx`
      Verify: Run app as admin, navigate to `/admin/issue-books` → form displays. Search student and resource. Enter dates, submit → calls api.issueBook(). Success message appears; form resets. Recently issued books list loads below.

---

## Backend Endpoints Status

**⚠️ These endpoints do NOT yet exist in the backend API. The frontend stub methods will handle errors gracefully.**

- `book_requests` table & CRUD endpoints (list, get, create, update, delete)
- `messages` table & CRUD endpoints (list, get, create, update, delete)
- `return_requests` table & CRUD endpoints (list, get, create, update, delete)
- `issued_books` table & CRUD endpoints (list, get, create, update, delete)
- `admin` table & `/api.php?table=admin&action=stats` endpoint

**Existing & working:**
- resources, study_rooms, bookings, users (all CRUD operations)
- notifications (for future use)

---

## Notes for Coder

1. **Expo Router v57**: Use `expo-router` conventions; file-based routing maps file names directly to routes. No `navigation.navigate`; use `router.push()`, `router.back()`, `router.replace()`.
2. **No external dependencies**: Do NOT add date pickers, modals, or other libraries. Use React Native's built-in Modal, TextInput, TouchableOpacity, etc.
3. **Dark theme**: All screens must use `BackgroundWrapper` and colors from `constants/colors.ts`. Reference existing screens (browse.tsx, profile.tsx) for styling patterns.
4. **Error handling**: If API calls return 404 or errors, display graceful empty states ("No data available", "Feature not yet available") rather than crashing.
5. **Accessibility**: Use semantic Ionicons names; ensure TouchableOpacity has appropriate labels.
6. **Pull-to-refresh**: Every list screen should have RefreshControl; wire it to the same data-loading function.
7. **Back button**: Every admin screen (except index) should have a back button using `router.back()`.
8. **Admin guard**: The `admin/_layout.tsx` must check `isAdmin` on every entry and Alert + redirect non-admins before screens mount.

---

## Testing Checklist (for QA)

- [x] Login as admin; Admin Panel button appears in profile
- [x] Navigate to `/admin` → dashboard loads with stats and action buttons
- [x] Each button navigates to the correct sub-screen
- [x] All list screens load data, support search/filter, pull-to-refresh
- [ ] Add/Edit/Delete operations work and show confirmation alerts
- [x] Login as non-admin; Admin Panel button does not appear
- [ ] Attempt to navigate to `/admin` → Alert appears, redirected to browse
- [x] All screens respect dark theme and library background
- [x] Back buttons work on all admin screens
- [x] API errors handled gracefully (no crashes on 404)

### QA verification notes (2026-10-27, Expo web @ localhost:8081)

QA harness limitation: the desktop browser window cannot be made visible to Chromium in this
environment, so trusted pointer/screenshot input fails (`UnknownVizError`,
"Screenshot needs a visible tab"). UI actions were therefore driven by invoking the same
React props the gestures would call (`onPress`, `onChangeText`, `RefreshControl.onRefresh`),
with route rendering, live API traffic and console output as the evidence. Native-gesture
confirmation is still recommended on a device build.

- Items 1-4, 6-10: passed. Admin dashboard reported 10 Resources / 10 Available / 13 Users /
  17 Bookings / 1 Pending; all 9 action cards routed correctly; list screens loaded real data
  (Resources 10, Bookings 17, Users 13, Study Rooms 6) and the three new tables showed their
  empty states; filters reduced counts as expected (`Unavailable` → 0, Bookings `Pending` → 1,
  Users `Admins` → 2) and search matched (`Human` → 1 resource, `robin` → 1 user); every list
  screen exposes a `RefreshControl` whose `onRefresh` re-fetched successfully; non-admin profile
  hides Admin Panel; `/admin` as a student redirected to `/browse`; `/admin/does-not-exist`
  rendered the router's Unmatched Route page with no console errors; all 9 screens plus the
  dashboard rendered `librarydownload.jpg` with heading colour `rgb(241, 245, 249)`; back
  buttons returned to `/admin` on 3 screens spot-checked plus direct-route loads; no console
  errors on any screen.
- Item 5: **partially verified — left unticked.** Add Resource and Edit Resource were driven
  through the modal end to end (created resource 11, edited it, confirmed the list refreshed,
  then deleted the test row through the API and restored the catalogue to 10). The delete
  path cannot be exercised on web because `react-native-web`'s `Alert.alert` is a no-op
  (`node_modules/react-native-web/dist/exports/Alert/index.js` → `static alert() {}`), so the
  confirmation dialog and its destructive callback never fire. Source wiring is correct
  (`confirmDelete` in `app/admin/resources.tsx` and `app/admin/study-rooms.tsx` uses
  `Alert.alert` with Cancel/Delete and calls `api.deleteResource` / `api.deleteStudyRoom`), and
  the same endpoints were verified live. Re-check this item on a native build.
- Item 7: **partially verified — left unticked.** The redirect works (student hitting `/admin`
  lands on `/browse`, and the guard is in `app/admin/_layout.tsx`), but the "Access denied"
  alert is suppressed by the same web `Alert` no-op, so the alert itself was not observed.
  Re-check on a native build.

## Follow-up: mobile dashboard load fix (2026-11-15)

- The admin dashboard was stuck on `Loading dashboard...` because `constants/config.ts` hard-coded the old Wi-Fi IP (`192.168.43.103`). The host is now resolved at runtime from `Constants.expoConfig.hostUri` (native) or `window.location.hostname` (web), with `10.40.1.15` only as a production fallback.
- `app/admin/_layout.tsx` again enforces the admin guard (spinner while auth loads, `Alert.alert` + redirect to `/(tabs)/browse` otherwise), and the root layout no longer bounces `/admin` and `/resource` deep links to the tabs home.
- All 10 Quick Action cards were re-run on web against `/admin`; each landed on its route with no `Unmatched Route` and no console errors. The Study Rooms card used an invalid `door` Ionicon and now uses `business`.
- Cold-loading `/admin` as an admin renders the dashboard with live stats; loading `/admin` as a student redirects to `/browse`.
- Separately, 9 legacy bookings (IDs 4, 11-18) hold `status = ''` because MySQL runs without strict mode and the API passed unknown ENUM values straight through. `APIs/api.php` now validates `booking_type` and `status` on create and update (422 on bad input). Backfill of those 9 rows is still pending a decision.

## Follow-up: "Unmatched Route" from the Home tab (2026-11-15)

- **Root cause found.** The Home tab (`app/(tabs)/index.tsx`, native layout) pushed
  `/(admin)`, `/(admin)/resources`, `/(admin)/users`, `/(admin)/bookings`,
  `/(admin)/study-rooms` and `/(admin)/send-notification`. The admin screens live in
  `app/admin` (not a `(admin)` group), so those paths are not real routes and expo-router
  rendered its `+not-found` screen ("Unmatched Route"). Confirmed with expo-router's
  `getStateFromPath`: `/(admin)` and `/(admin)/resources` return `null`, while `/admin`
  resolves to the admin stack.
- This never appeared in web QA because the Home screen has a `Platform.OS === 'web'`
  early-return that only prints the welcome/stat lines, so the Quick Action cards (and their
  broken `onPress` handlers) exist only on native.
- Fixed all six targets to `/admin...`; the served Android bundle no longer contains
  `/(admin)` and now contains `/admin/resources`, `/admin/study-rooms`,
  `/admin/send-notification`.
- `FALLBACK_LAN_IP` in `constants/config.ts` is `192.168.43.103` again (the machine's Wi-Fi
  address flapped back from `10.40.1.15`); it is only used when Expo cannot report the
  dev-server host.
- Verified on the web build (all six Home cards): Admin Dashboard -> `/admin`, Manage Resources ->
  `/admin/resources`, Manage Users -> `/admin/users`, All Bookings -> `/admin/bookings`,
  Study Rooms -> `/admin/study-rooms`, Send Notification -> `/admin/send-notification`. None
  rendered Unmatched Route. To make that check possible, the `Platform.OS === 'web'`
  early-return in `app/(tabs)/index.tsx` (a stripped welcome screen that hid every Quick
  Action) was removed, so web now renders the same screen as the phone.
- Also fixed the `react-native-web` dev warning on the Home screen: `{error && <Text>}` left an
  empty-string child in a `<View>`; now `{error ? <Text> : null}`.
