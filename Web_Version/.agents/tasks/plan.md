# Implementation Plan: Add CRUD Pages for Study Rooms and Resource Categories

## Project Context

This is a React web application (Create React App) for a university resource booking system. The project follows these patterns:
- **Inline CSS styling** with a consistent color scheme (primary: `#4F46E5`, backgrounds: `#F3F4F6`, borders: `#E5E7EB`, text: `#1F2937`, gray: `#6B7280`)
- **API communication** via `apiRequest(table, action, options)` helper in `src/api.js`
- **Reusable admin components** in `src/components/admin/`: DataTable, Modal, ConfirmDialog, FormInput, SearchBar, FilterButtons, Toast
- **Toast notifications** invoked via `const showToast = useToast()` hook, then `showToast(message, type)`
- **ConfirmDialog** wraps Modal component; takes `isOpen`, `onClose`, `onConfirm`, `title`, `message` props
- **DataTable** columns array with `{ key, label, sortable, render }` objects; render function receives full row object

### Database Tables (verified from schema)
- **study_rooms**: `room_id`, `room_name`, `location`, `capacity`, `description`, `status` (AVAILABLE/UNAVAILABLE/MAINTENANCE)
- **resource_categories**: `category_id`, `category_name`, `description`
- **resources**: already has CRUD page; uses `category_id` foreign key

### API Endpoints (via api.php)
- `apiRequest('study_rooms', 'list')` → GET all
- `apiRequest('study_rooms', 'get', { id })` → GET one
- `apiRequest('study_rooms', 'create', { body })` → POST
- `apiRequest('study_rooms', 'update', { id, body })` → PUT
- `apiRequest('study_rooms', 'delete', { id })` → DELETE
- Same pattern for `resource_categories` table

### Build & Verification Commands
- **Build**: `npm run build` (compiles to `build/` folder)
- **Test**: `npm test` (launches Jest test runner)
- **Dev server**: `npm start` (port 3000, auto-reload)
- **Verification approach**: Manual browser testing since no existing test suite for admin pages

---

## Color Scheme & Style Constants

All admin pages use these inline style values (verified from ManageResources.jsx, ManageUsers.jsx, ManageBookings.jsx):

```javascript
// Common colors
backgroundColor: '#F3F4F6'      // Page background
background: 'white'             // Cards/tables/modals
color: '#1F2937'                // Primary text
color: '#6B7280'                // Secondary text
borderColor: '#E5E7EB'          // Borders
borderColor: '#F3F4F6'          // Subtle borders (table rows)

// Primary button
background: '#4F46E5'           // Normal
background: '#4338CA'           // Hover

// Status badges (inline with 15% opacity background)
AVAILABLE: '#10B981'
UNAVAILABLE: '#EF4444'
MAINTENANCE: '#F59E0B'

// Action buttons
Edit: color: '#4F46E5', hover: backgroundColor: '#EFF6FF'
Delete: color: '#EF4444', hover: backgroundColor: '#FEF2F2'

// Typography
Title: fontSize: '28px', fontWeight: 'bold'
Card/section padding: '24px 20px'
Border radius: '12px' (cards), '8px' (buttons/inputs)
```

---

## Implementation Steps

- [ ] 1. **Create ManageStudyRooms.jsx in src/pages/admin/**
      Implement full CRUD for study_rooms table following ManageResources.jsx pattern.
      - State: rooms array, loading, search, statusFilter, page, sortKey, sortDir, modals (add/edit/delete), selectedRoom, formData, formErrors
      - Fetch: `apiRequest('study_rooms', 'list')` on mount
      - Form fields: room_name (text, required), location (text), capacity (number, required, >= 1), description (textarea), status (select: AVAILABLE/UNAVAILABLE/MAINTENANCE, required)
      - Validation: room_name not empty, capacity > 0, status not empty
      - Table columns: room_id, room_name, location, capacity, status (badge), actions (edit/delete)
      - Filters: SearchBar (by room_name/location), FilterButtons (status: all/AVAILABLE/UNAVAILABLE/MAINTENANCE)
      - DataTable with pagination (10 items per page), sorting, hover effects
      - Modal for add/edit with FormInput components; size="medium"
      - ConfirmDialog for delete confirmation
      - Toast notifications for success/error feedback
      - Same inline style structure as ManageResources.jsx (container, content, header, title, addBtn, filterSection, actionBtn, formButtons, cancelBtn, submitBtn)
      Files: `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\admin\ManageStudyRooms.jsx`
      Verify: Run `npm start`, navigate to http://localhost:3000/admin/study-rooms (route not added yet, will 404 until step 4), confirm no console errors when component is imported

- [ ] 2. **Create ManageCategories.jsx in src/pages/admin/**
      Implement full CRUD for resource_categories table following ManageUsers.jsx pattern.
      - State: categories array, loading, search, page, sortKey, sortDir, modals (add/edit/delete), selectedCategory, formData, formErrors
      - Fetch: `apiRequest('resource_categories', 'list')` on mount
      - Form fields: category_name (text, required, max ~100 chars), description (textarea)
      - Validation: category_name not empty and trimmed
      - Table columns: category_id, category_name, description, actions (edit/delete)
      - Filters: SearchBar only (by category_name/description); no status filter
      - DataTable with pagination (10 items per page), sorting, hover effects
      - Modal for add/edit with FormInput components; size="medium"
      - ConfirmDialog for delete with warning if category has associated resources (note: API may reject delete via foreign key constraint; handle error gracefully)
      - Toast notifications for success/error feedback
      - Same inline style structure as ManageUsers.jsx (container, content, header, titleContainer with title + badge showing count, addBtn, filterSection, actionBtn, formButtons)
      - Badge next to title: `{categories.length} categories` styled with `backgroundColor: '#4F46E515', color: '#4F46E5'`
      Files: `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\admin\ManageCategories.jsx`
      Verify: Run `npm start`, navigate to http://localhost:3000/admin/categories (route not added yet), confirm no console errors when component is imported

- [ ] 3. **Update AdminDashboard.jsx to add two new quick-action cards**
      Add cards for "Manage Study Rooms" and "Manage Categories" in the Quick Actions grid.
      - Insert after the existing 3 cards (resources, users, bookings)
      - Study Rooms card: icon='🏠', title='Manage Study Rooms', desc='Configure available study spaces', link='/admin/study-rooms'
      - Categories card: icon='📂', title='Manage Categories', desc='Organize resource types', link='/admin/categories'
      - Optional: Add stats for study rooms in the stats grid if desired (totalStudyRooms, availableStudyRooms); requires adding `apiRequest('study_rooms', 'list')` to fetchDashboardData Promise.all
      Files: `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\AdminDashboard.jsx`
      Verify: Run `npm start`, navigate to http://localhost:3000/admin, confirm two new cards appear in Quick Actions section, links are present but will 404 until routes added in step 4

- [ ] 4. **Update App.js to register new routes**
      Add two new admin routes with Navbar wrapper.
      - Import statements at top: `import ManageStudyRooms from './pages/admin/ManageStudyRooms';` and `import ManageCategories from './pages/admin/ManageCategories';`
      - Add routes inside `<Routes>` block after existing admin routes:
        ```javascript
        <Route path="/admin/study-rooms" element={<><Navbar /><ManageStudyRooms /></>} />
        <Route path="/admin/categories" element={<><Navbar /><ManageCategories /></>} />
        ```
      - Placement: Insert after the `/admin/bookings` route (line ~21-22 in current App.js)
      Files: `c:\xampp\htdocs\Resource Booking\Web_Version\src\App.js`
      Verify: Run `npm start`, navigate to http://localhost:3000/admin, click "Manage Study Rooms" card → should render ManageStudyRooms page; click "Manage Categories" card → should render ManageCategories page; confirm Navbar is visible on both pages

- [ ] 5. **Manual end-to-end verification of all CRUD operations**
      Test the complete flow for both new pages.
      - **Study Rooms**:
        - Click "Manage Study Rooms" from dashboard
        - Click "+ Add Study Room", fill form (room_name="Test Room", location="Library Third Floor", capacity=8, description="Test room", status=AVAILABLE), submit → toast "Study room created successfully"
        - Verify new room appears in table
        - Click "Edit" on the new room, change capacity to 10, submit → toast "Study room updated successfully"
        - Search by room name, confirm filtering works
        - Filter by status (AVAILABLE), confirm only available rooms shown
        - Sort by capacity column, confirm ascending/descending toggle
        - Click "Delete" on test room, confirm dialog, proceed → toast "Study room deleted successfully", room removed from table
      - **Categories**:
        - Click "Manage Categories" from dashboard
        - Click "+ Add Category", fill form (category_name="Test Category", description="For testing"), submit → toast "Category created successfully"
        - Verify new category appears in table with badge count updated
        - Click "Edit" on new category, change description, submit → toast "Category updated successfully"
        - Search by category name, confirm filtering works
        - Sort by category_name column, confirm sort works
        - Click "Delete" on test category, confirm dialog, proceed → toast "Category deleted successfully" (if no resources assigned) OR error toast if foreign key constraint violated (expected behavior)
      - **Dashboard**:
        - Navigate back to /admin, confirm both new cards are present and clickable
        - If study room stats were added, verify counts are accurate
      Files: All pages created in steps 1-4
      Verify: Complete all manual test cases above; all CRUD operations work without console errors; toasts appear for all actions; table updates reflect backend state; validation prevents invalid submissions; confirm dialogs prevent accidental deletes

---

## Key Implementation Notes

### Toast Invocation Pattern
```javascript
import { useToast } from '../../components/admin/Toast';
const showToast = useToast();
showToast('Operation successful', 'success'); // types: success, error, warning, info
```

### ConfirmDialog Pattern
```javascript
const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
const [selectedItem, setSelectedItem] = useState(null);

const handleDelete = (item) => {
    setSelectedItem(item);
    setShowDeleteConfirm(true);
};

const confirmDelete = async () => {
    try {
        await apiRequest('table_name', 'delete', { id: selectedItem.id_field });
        showToast('Deleted successfully', 'success');
        fetchData(); // Refresh list
    } catch (error) {
        showToast(error.message || 'Failed to delete', 'error');
    }
};

// In JSX:
<ConfirmDialog
    isOpen={showDeleteConfirm}
    onClose={() => setShowDeleteConfirm(false)}
    onConfirm={confirmDelete}
    title="Delete Item"
    message={`Are you sure you want to delete "${selectedItem?.name}"? This action cannot be undone.`}
/>
```

### DataTable Columns with Custom Render
```javascript
const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { 
        key: 'status', 
        label: 'Status', 
        sortable: true, 
        render: (row) => getStatusBadge(row.status) // Custom badge component
    },
    {
        key: 'actions',
        label: 'Actions',
        render: (row) => (
            <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => handleEdit(row)}>✏️ Edit</button>
                <button onClick={() => handleDelete(row)}>🗑️ Delete</button>
            </div>
        ),
    },
];
```

### FormInput Component Usage
```javascript
<FormInput
    label="Field Name"
    type="text"           // text (default), number, email, password, select, textarea
    value={formData.field}
    onChange={(e) => setFormData({ ...formData, field: e.target.value })}
    error={formErrors.field}
    required              // Shows asterisk
    options={[...]}       // For type="select": [{ value: 'x', label: 'X' }]
    rows={3}              // For type="textarea"
/>
```

### Status Badge Helper (reusable pattern)
```javascript
const getStatusBadge = (status) => {
    const colors = {
        AVAILABLE: '#10B981',
        UNAVAILABLE: '#EF4444',
        MAINTENANCE: '#F59E0B',
    };
    return (
        <span style={{
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            backgroundColor: (colors[status] || '#6B7280') + '15',
            color: colors[status] || '#6B7280',
        }}>
            {status}
        </span>
    );
};
```

### Validation Pattern
```javascript
const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.capacity || formData.capacity <= 0) errors.capacity = 'Capacity must be greater than 0';
    if (!formData.status) errors.status = 'Status is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
};

const handleSubmit = async () => {
    if (!validateForm()) {
        showToast('Please fix validation errors', 'error');
        return;
    }
    // ... proceed with API call
};
```

### Filtering & Sorting Pattern
```javascript
// Filter
const filteredItems = items.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
});

// Sort
const sortedItems = [...filteredItems].sort((a, b) => {
    const aVal = a[sortKey];
    const bVal = b[sortKey];
    if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
    return 0;
});

// Paginate
const totalPages = Math.ceil(sortedItems.length / itemsPerPage);
const paginatedItems = sortedItems.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
);
```

---

## Gotchas & Common Pitfalls

1. **Toast context**: Pages must be wrapped by `<ToastProvider>` in App.js (already done at root level)
2. **Modal sizes**: `size` prop accepts "small", "medium", "large" (verify in Modal.jsx if needed)
3. **API error handling**: Always wrap `apiRequest` in try-catch; error.message contains user-friendly text from backend
4. **FormData initialization**: When editing, ensure all form fields have default values (use `|| ''` for optional fields) to prevent controlled/uncontrolled component warnings
5. **Hover effects**: Inline `onMouseOver`/`onMouseOut` handlers must be added to each button for hover state changes (React doesn't support `:hover` in inline styles)
6. **Foreign key constraints**: Deleting a category with associated resources will fail at API level; display the error toast returned from backend
7. **DateTime fields**: Not needed for study_rooms or resource_categories (no datetime fields in those tables)
8. **Emoji icons**: Use emoji directly in JSX strings (e.g., '🏠', '📂') for consistency with existing pages
9. **Route order**: Place new routes BEFORE the catch-all `<Route path="*" element={<Navigate to="/" />} />` route
10. **Sorting nulls**: If any field can be null (e.g., description), sorting may behave unexpectedly; safe to ignore for now as descriptions are non-critical sort keys

---

## File Checklist

Files to create:
- ✅ `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\admin\ManageStudyRooms.jsx`
- ✅ `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\admin\ManageCategories.jsx`

Files to modify:
- ✅ `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\AdminDashboard.jsx`
- ✅ `c:\xampp\htdocs\Resource Booking\Web_Version\src\App.js`

Files to reference (no changes):
- `c:\xampp\htdocs\Resource Booking\Web_Version\src\api.js`
- `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\admin\ManageResources.jsx`
- `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\admin\ManageUsers.jsx`
- `c:\xampp\htdocs\Resource Booking\Web_Version\src\pages\admin\ManageBookings.jsx`
- `c:\xampp\htdocs\Resource Booking\Web_Version\src\components\admin\*.jsx`

---

## Verification Summary

Each step includes specific verification commands. Final verification (step 5) is manual browser testing covering:
- Navigation from dashboard to new pages
- All CRUD operations (create, read, update, delete)
- Form validation (required fields, data types)
- Search and filter functionality
- Sorting and pagination
- Toast notifications for all actions
- Modal open/close behavior
- Confirm dialogs before delete
- Error handling for API failures

**No automated tests** exist for admin pages; verification is manual via dev server (`npm start`).

---

## Design Decisions & Rationale

1. **Table choice**: `study_rooms` and `resource_categories` identified from database schema as missing CRUD pages; both are core to the booking system's expansion per user request ("easy allocation").

2. **Pattern consistency**: Following ManageResources.jsx and ManageUsers.jsx patterns ensures visual consistency, reduces cognitive load for maintainers, and reuses proven component structures.

3. **No API changes needed**: Existing `api.php` uses generic CRUD handler; `study_rooms` and `resource_categories` tables work with existing list/get/create/update/delete actions without backend modifications.

4. **Dashboard integration**: Adding quick-action cards is the canonical entry point for admin functions in this app; users expect consistent navigation patterns.

5. **Validation scope**: Client-side validation focuses on UX (immediate feedback); backend validation is assumed (foreign key constraints, data types). Client prevents obviously invalid submissions; server is source of truth.

6. **Foreign key handling**: Category delete may fail if resources reference it; displaying backend error message is sufficient (admin can reassign resources first). No preemptive check needed (YAGNI).

7. **Study room stats**: Optional enhancement in step 3; not required for CRUD functionality but improves dashboard completeness. Can be skipped if time-constrained.

8. **No auth changes**: Existing admin role check in AdminDashboard.jsx applies to all `/admin/*` routes; new pages inherit same protection pattern via route structure.

---

This plan is ready for implementation. Each step is independently verifiable and leaves the codebase in a working state.
