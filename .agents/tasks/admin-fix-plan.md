# Admin Dashboard Fix Plan

## Overview
The admin dashboard has 5 critical issues preventing navigation and feature access. The root causes are:
1. Wrong navigation paths using Expo Router route group syntax
2. Wrong primary key field name in TypeScript interface
3. Missing Stack.Screen registrations for 4 admin screens
4. Missing quick action buttons for 4 admin features

The study_rooms table DOES exist in the database (verified in resource_booking_system.sql).

---

## Issues Confirmed

### Issue 1: Wrong Navigation Paths in Admin Dashboard
**File:** `c:\xampp\htdocs\Resource Booking\Mobile_Version\app\admin\index.tsx`

**Problem:** All 6 quick action buttons use Expo Router route group syntax `/(admin)/...` but the actual folder structure is `app/admin/` (no parentheses). This breaks ALL quick action navigation.

**Examples of wrong paths:**
- `router.push('/(admin)/resources')` → should be `/admin/resources`
- `router.push('/(admin)/users')` → should be `/admin/users`
- `router.push('/(admin)/bookings')` → should be `/admin/bookings`
- `router.push('/(admin)/study-rooms')` → should be `/admin/study-rooms`
- `router.push('/(admin)/categories')` → should be `/admin/categories`
- `router.push('/(admin)/send-notification')` → should be `/admin/send-notification`

**Impact:** Users cannot navigate to any admin feature from the dashboard.

---

### Issue 2: Wrong Primary Key Field in StudyRoom Interface
**File:** `c:\xampp\htdocs\Resource Booking\Mobile_Version\app\admin\study-rooms.tsx`

**Problem:** The TypeScript interface uses `study_room_id` but the database schema uses `room_id` as the primary key. The `handleDelete` function passes `room.study_room_id` which resolves to `undefined`, causing delete failures.

**Interface definition (line 13):**
```typescriptreact
interface StudyRoom {
  study_room_id: number;  // ← WRONG: should be room_id
  room_name: string;
  capacity: number;
  location?: string;
  status: string;
  description?: string;
}
```

**Usage in keyExtractor (line 106):**
```typescriptreact
keyExtractor={(item) => item.study_room_id.toString()}  // ← WRONG: should be room_id
```

**Usage in handleDelete (line 49):**
```typescriptreact
const result = await api.deleteStudyRoom(room.study_room_id);  // ← WRONG: should be room_id
```

**Database schema (verified in resource_booking_system.sql, lines 289-307):**
```sql
CREATE TABLE `study_rooms` (
  `room_id` int(11) NOT NULL,  ← PRIMARY KEY IS room_id
  `room_name` varchar(100) NOT NULL,
  `location` varchar(150) DEFAULT NULL,
  `capacity` int(11) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('AVAILABLE','UNAVAILABLE','MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`room_id`),
  ...
)
```

**Impact:** Study room list displays correctly (API returns room_id), but delete operations fail silently because undefined is passed to the API.

---

### Issue 3: Missing Stack.Screen Registrations
**File:** `c:\xampp\htdocs\Resource Booking\Mobile_Version\app\admin\_layout.tsx`

**Problem:** Four screen files exist in `app/admin/` but are not registered in the Stack.Screen array:
- `app/admin/book-requests.tsx`
- `app/admin/return-requests.tsx`
- `app/admin/issue-books.tsx`
- `app/admin/messages.tsx`

**Current registrations (lines 8-39):**
The _layout.tsx registers only 7 screens: index, resources, users, bookings, study-rooms, categories, send-notification.

**Verification:**
Searching for these files confirms they exist as separate .tsx components in the Mobile_Version/app/admin/ directory.

**Impact:** Users cannot navigate to book-requests, return-requests, issue-books, or messages screens even if quick action buttons existed, because React Navigation has no route defined.

---

### Issue 4: Missing Quick Action Buttons (Not in Original Issue List)
**File:** `c:\xampp\htdocs\Resource Booking\Mobile_Version\app\admin\index.tsx`

**Observation:** The dashboard only shows 6 quick action buttons (Manage Resources, Manage Users, All Bookings, Study Rooms, Categories, Send Notification). However, 4 additional admin screens exist:
- Book Requests (admin can view student book requests and approve/reject)
- Return Requests (admin can manage book returns)
- Issue Books (admin can track issued books)
- Messages (admin can send messages to users)

These features are created in the database (book_requests, return_requests, issued_books, messages tables exist) and API endpoints are implemented, but there are no quick action buttons on the dashboard to access them.

**Impact:** While the missing buttons don't break anything, users cannot easily discover or access these features.

---

## Database Status: VERIFIED SAFE

### Study Rooms Table EXISTS
The study_rooms table is defined in `c:\xampp\htdocs\Resource Booking\resource_booking_system.sql` (lines 289-307) and includes sample data (6 study rooms inserted).

Fields match TypeScript usage exactly:
- `room_id` (PRIMARY KEY, int)
- `room_name` (varchar)
- `location` (varchar)
- `capacity` (int)
- `description` (text)
- `status` (enum: AVAILABLE, UNAVAILABLE, MAINTENANCE)
- `created_at` (timestamp)

### Admin Tables Exist
All 4 admin feature tables are created by `c:\xampp\htdocs\Resource Booking\database\2026-10-27_admin_tables.sql`:
- `book_requests` ✓
- `messages` ✓
- `issued_books` ✓
- `return_requests` ✓

---

## API Status: VERIFIED CORRECT

### study_rooms Endpoints
All endpoints in `c:\xampp\htdocs\Resource Booking\APIs\api.php` are properly implemented:

**CREATE (lines 553-565):**
```php
case "study_rooms":
    required($data, ["room_name", "capacity"]);
    $id = CreateStudyRoom(
        $data["room_name"],
        $data["location"] ?? null,
        (int)$data["capacity"],
        $data["description"] ?? null,
        $data["status"] ?? "AVAILABLE"
    );
```

**UPDATE (lines 834-850):**
```php
case "study_rooms":
    required($data, ["room_name", "capacity", "status"]);
    $success = UpdateStudyRoom(
        $id,
        $data["room_name"],
        $data["location"] ?? null,
        (int)$data["capacity"],
        $data["description"] ?? null,
        $data["status"]
    );
```

**DELETE (uses DeleteStudyRoom function)** ✓
**GET ALL/GET ONE** (uses GetAllStudyRooms and GetStudyRoomById) ✓

All function signatures in `c:\xampp\htdocs\Resource Booking\Functions\functions.php` (lines 1363-1497) extract the correct fields and use the correct parameter order.

---

## Implementation Plan

### Fix 1: Correct Navigation Paths (Quick Fix)
**File:** `c:\xampp\htdocs\Resource Booking\Mobile_Version\app\admin\index.tsx`

**Changes needed:** Replace all 6 `router.push()` calls to remove the `/(admin)` syntax and use plain `/admin/...` paths.

| Line(s) | Old Path | New Path |
|---------|----------|----------|
| 89 | `'/(admin)/resources'` | `'/admin/resources'` |
| 94 | `'/(admin)/users'` | `'/admin/users'` |
| 99 | `'/(admin)/bookings'` | `'/admin/bookings'` |
| 104 | `'/(admin)/study-rooms'` | `'/admin/study-rooms'` |
| 109 | `'/(admin)/categories'` | `'/admin/categories'` |
| 114 | `'/(admin)/send-notification'` | `'/admin/send-notification'` |

**Reasoning:** Expo Router v54+ uses parentheses for route groups that should be hidden from the URL (like auth layout wrappers), but admin screens are direct children of the admin layout and should use plain paths. The file structure `app/admin/index.tsx` with `app/admin/_layout.tsx` natively creates `/admin/*` routes without needing the `/(admin)` syntax.

---

### Fix 2: Correct Primary Key Field Name (Critical)
**File:** `c:\xampp\htdocs\Resource Booking\Mobile_Version\app\admin\study-rooms.tsx`

**Changes needed:** Replace all `study_room_id` with `room_id` in three places:

1. **Line 13 - Interface definition:**
   ```typescriptreact
   OLD: study_room_id: number;
   NEW: room_id: number;
   ```

2. **Line 106 - keyExtractor in FlatList:**
   ```typescriptreact
   OLD: keyExtractor={(item) => item.study_room_id.toString()}
   NEW: keyExtractor={(item) => item.room_id.toString()}
   ```

3. **Line 49 - handleDelete delete call:**
   ```typescriptreact
   OLD: const result = await api.deleteStudyRoom(room.study_room_id);
   NEW: const result = await api.deleteStudyRoom(room.room_id);
   ```

**Reasoning:** The database primary key is `room_id` (verified in SQL schema). When the API returns study room records, they use `room_id`, so the TypeScript interface must match to prevent undefined values in operations.

---

### Fix 3: Register Missing Screens
**File:** `c:\xampp\htdocs\Resource Booking\Mobile_Version\app\admin\_layout.tsx`

**Changes needed:** Add 4 new `<Stack.Screen>` entries before the closing `</Stack>` tag:

```typescriptreact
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
```

Insert after the `send-notification` screen (line 40) and before the closing `</Stack>` tag.

**Reasoning:** React Navigation requires all routed screens to be registered in the layout. Even though the .tsx files exist, the Stack Navigator doesn't know how to render them without explicit registration. The screen names must exactly match the filenames (without .tsx).

---

### Fix 4: Add Missing Quick Action Buttons
**File:** `c:\xampp\htdocs\Resource Booking\Mobile_Version\app\admin\index.tsx`

**Changes needed:** Add 4 new `<QuickAction>` components in the Quick Actions section.

Insert after the "Send Notification" button (line 115) and before `</View>` (line 116):

```typescriptreact
          <QuickAction
            icon="document-text"
            label="Book Requests"
            onPress={() => router.push('/admin/book-requests')}
          />
          <QuickAction
            icon="return-down-back"
            label="Return Requests"
            onPress={() => router.push('/admin/return-requests')}
          />
          <QuickAction
            icon="download"
            label="Issue Books"
            onPress={() => router.push('/admin/issue-books')}
          />
          <QuickAction
            icon="chatbubbles"
            label="Messages"
            onPress={() => router.push('/admin/messages')}
          />
```

**Reasoning:** These features are already implemented on the backend (tables, API endpoints, frontend screens) but are hidden from the user. Adding quick action buttons improves discoverability and consistency with the existing 6 buttons. The icons chosen reflect the nature of each feature and follow Material Design conventions used by Ionicons.

---

## Verification

After implementing all fixes, verify each:

### 1. Test Navigation (Fix 1)
- Open admin dashboard
- Tap each of the 6 original quick action buttons
- **Expected:** Each button navigates to its respective screen without error

### 2. Test Study Rooms Delete (Fix 2)
- Navigate to Study Rooms screen
- Tap delete on any room
- Confirm deletion in alert
- **Expected:** Room is deleted, list refreshes, and the delete succeeds (no error alert)

### 3. Test New Screen Registration (Fix 3)
- Tap "Book Requests" button (once added in Fix 4)
- Tap "Return Requests" button
- Tap "Issue Books" button
- Tap "Messages" button
- **Expected:** Each screen loads without navigation errors

### 4. Test New Buttons (Fix 4)
- Open admin dashboard
- Scroll down in Quick Actions section
- **Expected:** Four new buttons are visible: Book Requests, Return Requests, Issue Books, Messages
- **Expected:** All four buttons navigate to their respective screens

---

## Testing Command

Run the Expo mobile app and manually test each feature following the verification steps above. No automated tests are needed because these are UI/navigation fixes (manual testing of navigation in React Native/Expo is the standard practice). The backend APIs are already tested and working.

---

## Summary

| Issue | Severity | Root Cause | Fix |
|-------|----------|-----------|-----|
| All quick actions fail | CRITICAL | Wrong Expo Router syntax `/(admin)` vs `/admin` | Change 6 paths in index.tsx |
| Delete study room fails | CRITICAL | Interface uses `study_room_id` but DB uses `room_id` | Rename field in 3 places in study-rooms.tsx |
| 4 screens unreachable | HIGH | Missing Stack.Screen registrations | Add 4 screens to _layout.tsx |
| 4 features hidden | MEDIUM | No quick action buttons exist | Add 4 buttons to index.tsx |

