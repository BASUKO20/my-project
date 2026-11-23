<?php
/*
|--------------------------------------------------------------------------
| RESOURCE BOOKING SYSTEM - ALL CRUD FUNCTIONS
|--------------------------------------------------------------------------
| Database: resource_booking_system
| Connection: MySQLi
|
| Each table has 5 CRUD-style functions:
|   1. Create
|   2. Get All
|   3. Get By ID
|   4. Update
|   5. Delete
|
| Additional helper functions can be added later if needed.
|--------------------------------------------------------------------------
*/


// ============================================================================
// DATABASE CONNECTION
// ============================================================================

function DBconnections()
{
    $server   = "localhost";
    $user     = "root";
    $password = "";
    $database = "resource_booking_system";

    // Set connection timeout to 5 seconds to prevent hanging
    $conn = @mysqli_connect($server, $user, $password, $database, 3306, null);

    if (!$conn) {
        // Log error instead of die() to prevent HTML output
        error_log("Database connection failed: " . mysqli_connect_error());
        throw new Exception("Database connection failed: " . mysqli_connect_error());
    }

    mysqli_set_charset($conn, "utf8mb4");

    return $conn;
}


// ============================================================================
// 1. BOOKINGS CRUD
// ============================================================================

function CreateBooking($user_id, $booking_type, $start_time, $end_time, $purpose = null, $notes = null)
{
    $conn = DBconnections();

    $sql = "INSERT INTO bookings
            (user_id, booking_type, start_time, end_time, status, purpose, notes)
            VALUES (?, ?, ?, ?, 'PENDING', ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param(
        $stmt,
        "isssss",
        $user_id,
        $booking_type,
        $start_time,
        $end_time,
        $purpose,
        $notes
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}

function CreateResourceBooking(
    $user_id,
    $resource_id,
    $start_time,
    $end_time,
    $purpose = null,
    $notes = null
) {
    $conn = DBconnections();
    mysqli_begin_transaction($conn);

    $bookingSql = "INSERT INTO bookings
                   (user_id, booking_type, start_time, end_time, status, purpose, notes)
                   VALUES (?, 'RESOURCE', ?, ?, 'PENDING', ?, ?)";
    $bookingStmt = mysqli_prepare($conn, $bookingSql);

    if (!$bookingStmt) {
        mysqli_rollback($conn);
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param(
        $bookingStmt,
        "issss",
        $user_id,
        $start_time,
        $end_time,
        $purpose,
        $notes
    );

    if (!mysqli_stmt_execute($bookingStmt)) {
        mysqli_stmt_close($bookingStmt);
        mysqli_rollback($conn);
        mysqli_close($conn);
        return false;
    }

    $bookingId = mysqli_insert_id($conn);
    mysqli_stmt_close($bookingStmt);

    $itemSql = "INSERT INTO booking_items (booking_id, resource_id, quantity)
                VALUES (?, ?, 1)";
    $itemStmt = mysqli_prepare($conn, $itemSql);

    if (!$itemStmt) {
        mysqli_rollback($conn);
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($itemStmt, "ii", $bookingId, $resource_id);
    $itemCreated = mysqli_stmt_execute($itemStmt);
    mysqli_stmt_close($itemStmt);

    if (!$itemCreated || !mysqli_commit($conn)) {
        mysqli_rollback($conn);
        mysqli_close($conn);
        return false;
    }

    mysqli_close($conn);
    return $bookingId;
}


function GetAllBookings()
{
    $conn = DBconnections();

    $sql = "SELECT * FROM bookings ORDER BY booking_id DESC";
    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}

function GetBookingsByUserId($user_id)
{
    $conn = DBconnections();
    $sql = "SELECT * FROM bookings WHERE user_id = ? ORDER BY booking_id DESC";
    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return [];
    }

    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function GetBookingById($booking_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM bookings WHERE booking_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $booking_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdateBooking(
    $booking_id,
    $user_id,
    $booking_type,
    $start_time,
    $end_time,
    $status,
    $purpose = null,
    $notes = null
) {
    $conn = DBconnections();

    $sql = "UPDATE bookings
            SET user_id = ?,
                booking_type = ?,
                start_time = ?,
                end_time = ?,
                status = ?,
                purpose = ?,
                notes = ?
            WHERE booking_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "issssssi",
        $user_id,
        $booking_type,
        $start_time,
        $end_time,
        $status,
        $purpose,
        $notes,
        $booking_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeleteBooking($booking_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM bookings WHERE booking_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $booking_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// 2. BOOKING_ITEMS CRUD
// ============================================================================

function CreateBookingItem($booking_id, $resource_id, $quantity = 1)
{
    $conn = DBconnections();

    $sql = "INSERT INTO booking_items
            (booking_id, resource_id, quantity)
            VALUES (?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "iii",
        $booking_id,
        $resource_id,
        $quantity
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}


function GetAllBookingItems()
{
    $conn = DBconnections();

    $sql = "SELECT * FROM booking_items ORDER BY booking_item_id DESC";
    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}


function GetBookingItemById($booking_item_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM booking_items WHERE booking_item_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $booking_item_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdateBookingItem($booking_item_id, $booking_id, $resource_id, $quantity)
{
    $conn = DBconnections();

    $sql = "UPDATE booking_items
            SET booking_id = ?,
                resource_id = ?,
                quantity = ?
            WHERE booking_item_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "iiii",
        $booking_id,
        $resource_id,
        $quantity,
        $booking_item_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeleteBookingItem($booking_item_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM booking_items WHERE booking_item_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $booking_item_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// 3. NOTIFICATIONS CRUD
// ============================================================================

function CreateNotification($user_id, $booking_id, $title, $message, $is_read = 0)
{
    $conn = DBconnections();

    $sql = "INSERT INTO notifications
            (user_id, booking_id, title, message, is_read)
            VALUES (?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "iissi",
        $user_id,
        $booking_id,
        $title,
        $message,
        $is_read
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}


function GetAllNotifications()
{
    $conn = DBconnections();

    $sql = "SELECT * FROM notifications ORDER BY notification_id DESC";
    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}


function GetNotificationById($notification_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM notifications WHERE notification_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $notification_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdateNotification(
    $notification_id,
    $user_id,
    $booking_id,
    $title,
    $message,
    $is_read
) {
    $conn = DBconnections();

    $sql = "UPDATE notifications
            SET user_id = ?,
                booking_id = ?,
                title = ?,
                message = ?,
                is_read = ?
            WHERE notification_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "iissii",
        $user_id,
        $booking_id,
        $title,
        $message,
        $is_read,
        $notification_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeleteNotification($notification_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM notifications WHERE notification_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $notification_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


/**
 * Get every notification belonging to one user, newest first.
 */
function GetNotificationsByUserId($user_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM notifications
            WHERE user_id = ?
            ORDER BY created_at DESC, notification_id DESC";
    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return [];
    }

    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $data = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


/**
 * Count unread notifications for a user.
 */
function GetUnreadNotificationCount($user_id)
{
    $conn = DBconnections();

    $sql = "SELECT COUNT(*) AS unread FROM notifications
            WHERE user_id = ? AND is_read = 0";
    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return 0;
    }

    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = mysqli_fetch_assoc($result);

    mysqli_free_result($result);
    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return (int)($row["unread"] ?? 0);
}


/**
 * Mark a single notification as read. Scoped to the owner so a user
 * cannot mark somebody else's notification.
 */
function MarkNotificationAsRead($notification_id, $user_id)
{
    $conn = DBconnections();

    $sql = "UPDATE notifications
            SET is_read = 1
            WHERE notification_id = ? AND user_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($stmt, "ii", $notification_id, $user_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


/**
 * Mark every notification of a user as read.
 */
function MarkAllNotificationsAsRead($user_id)
{
    $conn = DBconnections();

    $sql = "UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0";
    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($stmt, "i", $user_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


/**
 * Find the user IDs that should receive a broadcast message.
 * Optionally restrict to one role and/or exclude the sender.
 */
function GetNotificationRecipientIds($role = null, $exclude_user_id = null)
{
    $conn = DBconnections();

    $sql = "SELECT user_id FROM users WHERE status = 'ACTIVE'";
    $types = "";
    $params = [];

    if ($role !== null) {
        $sql .= " AND role = ?";
        $types .= "s";
        $params[] = $role;
    }

    if ($exclude_user_id !== null) {
        $sql .= " AND user_id != ?";
        $types .= "i";
        $params[] = (int)$exclude_user_id;
    }

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return [];
    }

    if ($types !== "") {
        mysqli_stmt_bind_param($stmt, $types, ...$params);
    }

    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $ids = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $ids[] = (int)$row["user_id"];
    }

    mysqli_free_result($result);
    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $ids;
}


/**
 * Create the same notification for a list of users.
 * Returns the number of notifications created.
 */
function CreateBroadcastNotifications($user_ids, $title, $message, $booking_id = null)
{
    $created = 0;

    foreach ($user_ids as $user_id) {
        $id = CreateNotification((int)$user_id, $booking_id, $title, $message, 0);
        if ($id !== false) {
            $created++;
        }
    }

    return $created;
}


/**
 * Human readable notification title/message for a booking status change.
 */
function GetBookingStatusNotificationText($booking, $status, $note = null)
{
    $typeLabel = ($booking["booking_type"] === "STUDY_ROOM")
        ? "study room booking"
        : "resource booking";

    $start = strtotime($booking["start_time"]);
    $when = $start ? date("D, M j Y g:i A", $start) : $booking["start_time"];

    $titles = [
        "PENDING"   => "Booking Submitted",
        "APPROVED"  => "Booking Approved",
        "REJECTED"  => "Booking Rejected",
        "CANCELLED" => "Booking Cancelled",
        "COMPLETED" => "Booking Completed",
    ];

    $messages = [
        "PENDING"   => "Your {$typeLabel} for {$when} has been received and is waiting for approval.",
        "APPROVED"  => "Good news! Your {$typeLabel} for {$when} has been approved.",
        "REJECTED"  => "Unfortunately your {$typeLabel} for {$when} was not approved.",
        "CANCELLED" => "Your {$typeLabel} for {$when} has been cancelled.",
        "COMPLETED" => "Your {$typeLabel} for {$when} has been marked as completed.",
    ];

    $title = $titles[$status] ?? "Booking Update";
    $message = $messages[$status] ?? "Your {$typeLabel} for {$when} was updated to {$status}.";

    if ($note !== null && trim($note) !== "") {
        $message .= " " . trim($note);
    }

    return ["title" => $title, "message" => $message];
}


/**
 * Create a notification for the owner of a booking after a status change.
 */
function NotifyBookingStatus($booking_id, $status, $note = null)
{
    $booking = GetBookingById($booking_id);

    if (!$booking) {
        return false;
    }

    $text = GetBookingStatusNotificationText($booking, $status, $note);

    return CreateNotification(
        (int)$booking["user_id"],
        (int)$booking_id,
        $text["title"],
        $text["message"],
        0
    );
}


// ============================================================================
// 4. PAYMENTS CRUD
// ============================================================================

function CreatePayment(
    $booking_id,
    $amount,
    $payment_method,
    $payment_status = "PENDING",
    $transaction_reference = null,
    $paid_at = null
) {
    $conn = DBconnections();

    $sql = "INSERT INTO payments
            (booking_id, amount, payment_method, payment_status,
             transaction_reference, paid_at)
            VALUES (?, ?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "idssss",
        $booking_id,
        $amount,
        $payment_method,
        $payment_status,
        $transaction_reference,
        $paid_at
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}


function GetAllPayments()
{
    $conn = DBconnections();

    $sql = "SELECT * FROM payments ORDER BY payment_id DESC";
    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}


function GetPaymentById($payment_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM payments WHERE payment_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $payment_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdatePayment(
    $payment_id,
    $booking_id,
    $amount,
    $payment_method,
    $payment_status,
    $transaction_reference = null,
    $paid_at = null
) {
    $conn = DBconnections();

    $sql = "UPDATE payments
            SET booking_id = ?,
                amount = ?,
                payment_method = ?,
                payment_status = ?,
                transaction_reference = ?,
                paid_at = ?
            WHERE payment_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "idssssi",
        $booking_id,
        $amount,
        $payment_method,
        $payment_status,
        $transaction_reference,
        $paid_at,
        $payment_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeletePayment($payment_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM payments WHERE payment_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $payment_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// 5. RESOURCES CRUD
// ============================================================================

function CreateResource(
    $category_id,
    $title,
    $author = null,
    $isbn = null,
    $resource_type = "OTHER",
    $description = null,
    $quantity = 1,
    $available_quantity = 1,
    $location = null,
    $status = "AVAILABLE"
) {
    $conn = DBconnections();

    $sql = "INSERT INTO resources
            (category_id, title, author, isbn, resource_type, description,
             quantity, available_quantity, location, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
$stmt,
"isssssiiss",
        $category_id,
        $title,
        $author,
        $isbn,
        $resource_type,
        $description,
        $quantity,
        $available_quantity,
        $location,
        $status
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}


function GetAllResources()
{
    $conn = DBconnections();

    $sql = "SELECT * FROM resources ORDER BY resource_id DESC";
    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}


function GetResourceById($resource_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM resources WHERE resource_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $resource_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdateResource(
    $resource_id,
    $category_id,
    $title,
    $author,
    $isbn,
    $resource_type,
    $description,
    $quantity,
    $available_quantity,
    $location,
    $status
) {
    $conn = DBconnections();

    $sql = "UPDATE resources
            SET category_id = ?,
                title = ?,
                author = ?,
                isbn = ?,
                resource_type = ?,
                description = ?,
                quantity = ?,
                available_quantity = ?,
                location = ?,
                status = ?
            WHERE resource_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "isssssiissi",
        $category_id,
        $title,
        $author,
        $isbn,
        $resource_type,
        $description,
        $quantity,
        $available_quantity,
        $location,
        $status,
        $resource_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeleteResource($resource_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM resources WHERE resource_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $resource_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// 6. RESOURCE_CATEGORIES CRUD
// ============================================================================

function CreateResourceCategory($category_name, $description = null)
{
    $conn = DBconnections();

    $sql = "INSERT INTO resource_categories
            (category_name, description)
            VALUES (?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ss",
        $category_name,
        $description
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}


function GetAllResourceCategories()
{
    $conn = DBconnections();

    $sql = "SELECT * FROM resource_categories ORDER BY category_id DESC";
    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}


function GetResourceCategoryById($category_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM resource_categories WHERE category_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $category_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdateResourceCategory($category_id, $category_name, $description = null)
{
    $conn = DBconnections();

    $sql = "UPDATE resource_categories
            SET category_name = ?,
                description = ?
            WHERE category_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ssi",
        $category_name,
        $description,
        $category_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeleteResourceCategory($category_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM resource_categories WHERE category_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $category_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// 7. ROOM_BOOKINGS CRUD
// ============================================================================

function CreateRoomBooking($booking_id, $room_id)
{
    $conn = DBconnections();

    $sql = "INSERT INTO room_bookings
            (booking_id, room_id)
            VALUES (?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ii",
        $booking_id,
        $room_id
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}


function GetAllRoomBookings()
{
    $conn = DBconnections();

    $sql = "SELECT * FROM room_bookings ORDER BY room_booking_id DESC";
    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}


function GetRoomBookingById($room_booking_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM room_bookings WHERE room_booking_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $room_booking_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdateRoomBooking($room_booking_id, $booking_id, $room_id)
{
    $conn = DBconnections();

    $sql = "UPDATE room_bookings
            SET booking_id = ?,
                room_id = ?
            WHERE room_booking_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "iii",
        $booking_id,
        $room_id,
        $room_booking_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeleteRoomBooking($room_booking_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM room_bookings WHERE room_booking_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $room_booking_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// 8. STUDY_ROOMS CRUD
// ============================================================================

function CreateStudyRoom(
    $room_name,
    $location,
    $capacity,
    $description = null,
    $status = "AVAILABLE"
) {
    $conn = DBconnections();

    $sql = "INSERT INTO study_rooms
            (room_name, location, capacity, description, status)
            VALUES (?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ssiss",
        $room_name,
        $location,
        $capacity,
        $description,
        $status
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}


function GetAllStudyRooms()
{
    $conn = DBconnections();

    $sql = "SELECT * FROM study_rooms ORDER BY room_id DESC";
    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}


function GetStudyRoomById($room_id)
{
    $conn = DBconnections();

    $sql = "SELECT * FROM study_rooms WHERE room_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $room_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdateStudyRoom(
    $room_id,
    $room_name,
    $location,
    $capacity,
    $description,
    $status
) {
    $conn = DBconnections();

    $sql = "UPDATE study_rooms
            SET room_name = ?,
                location = ?,
                capacity = ?,
                description = ?,
                status = ?
            WHERE room_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ssissi",
        $room_name,
        $location,
        $capacity,
        $description,
        $status,
        $room_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeleteStudyRoom($room_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM study_rooms WHERE room_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $room_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// 9. USERS CRUD
// ============================================================================

function CreateUser(
    $student_faculty_id,
    $first_name,
    $last_name,
    $email,
    $phone,
    $password_hash,
    $role = "STUDENT",
    $status = "ACTIVE"
) {
    $conn = DBconnections();

    $sql = "INSERT INTO users
            (student_faculty_id, first_name, last_name, email, phone,
             password_hash, role, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ssssssss",
        $student_faculty_id,
        $first_name,
        $last_name,
        $email,
        $phone,
        $password_hash,
        $role,
        $status
    );

    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}


function GetAllUsers()
{
    $conn = DBconnections();

    $sql = "SELECT
                user_id,
                student_faculty_id,
                first_name,
                last_name,
                email,
                phone,
                password_hash,
                role,
                status,
                created_at
            FROM users
            ORDER BY user_id DESC";

    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}


function GetUserById($user_id)
{
    $conn = DBconnections();

    $sql = "SELECT
                user_id,
                student_faculty_id,
                first_name,
                last_name,
                email,
                phone,
                password_hash,
                role,
                status,
                created_at
            FROM users
            WHERE user_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}

function GetUserByEmail($email)
{
    $conn = DBconnections();
    $sql = "SELECT * FROM users WHERE email = ? LIMIT 1";
    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return null;
    }

    mysqli_stmt_bind_param($stmt, "s", $email);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result) ?: null;

    mysqli_free_result($result);
    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}


function UpdateUser(
    $user_id,
    $student_faculty_id,
    $first_name,
    $last_name,
    $email,
    $phone,
    $password_hash,
    $role,
    $status
) {
    $conn = DBconnections();

    $sql = "UPDATE users
            SET student_faculty_id = ?,
                first_name = ?,
                last_name = ?,
                email = ?,
                phone = ?,
                password_hash = ?,
                role = ?,
                status = ?
            WHERE user_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ssssssssi",
        $student_faculty_id,
        $first_name,
        $last_name,
        $email,
        $phone,
        $password_hash,
        $role,
        $status,
        $user_id
    );

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function SetUserStatus($user_id, $status)
{
    $allowed = ["ACTIVE", "INACTIVE", "SUSPENDED"];

    if (!in_array($status, $allowed, true)) {
        return false;
    }

    $conn = DBconnections();

    $sql = "UPDATE users SET status = ? WHERE user_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($stmt, "si", $status, $user_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


function DeleteUser($user_id)
{
    $conn = DBconnections();

    $sql = "DELETE FROM users WHERE user_id = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $user_id);

    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// 10. ADMIN BOOKING MANAGEMENT FUNCTIONS
// ============================================================================

/**
 * Admin: Approve a booking
 * Changes status from PENDING to APPROVED
 */
function AdminApproveBooking($booking_id, $admin_notes = null)
{
    $conn = DBconnections();

    $sql = "UPDATE bookings
            SET status = 'APPROVED',
                notes = CONCAT(COALESCE(notes, ''), ' | Admin: ', COALESCE(?, 'Approved'))
            WHERE booking_id = ? AND status = 'PENDING'";

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($stmt, "si", $admin_notes, $booking_id);
    $success = mysqli_stmt_execute($stmt);
    $affected = mysqli_stmt_affected_rows($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success && $affected > 0;
}

/**
 * Admin: Reject a booking
 * Changes status from PENDING to REJECTED
 */
function AdminRejectBooking($booking_id, $rejection_reason = null)
{
    $conn = DBconnections();

    $sql = "UPDATE bookings
            SET status = 'REJECTED',
                notes = CONCAT(COALESCE(notes, ''), ' | Admin Rejection: ', COALESCE(?, 'Rejected'))
            WHERE booking_id = ? AND status = 'PENDING'";

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($stmt, "si", $rejection_reason, $booking_id);
    $success = mysqli_stmt_execute($stmt);
    $affected = mysqli_stmt_affected_rows($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success && $affected > 0;
}

/**
 * Admin: Get all pending bookings for review
 */
function AdminGetPendingBookings()
{
    $conn = DBconnections();

    $sql = "SELECT
                b.*,
                u.first_name,
                u.last_name,
                u.email,
                u.student_faculty_id,
                u.role
            FROM bookings b
            INNER JOIN users u ON b.user_id = u.user_id
            WHERE b.status = 'PENDING'
            ORDER BY b.created_at ASC";

    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return [];
    }

    $data = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}

/**
 * Admin: Get bookings by status
 */
function AdminGetBookingsByStatus($status)
{
    $conn = DBconnections();

    $sql = "SELECT
                b.*,
                u.first_name,
                u.last_name,
                u.email,
                u.student_faculty_id
            FROM bookings b
            INNER JOIN users u ON b.user_id = u.user_id
            WHERE b.status = ?
            ORDER BY b.created_at DESC";

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return [];
    }

    mysqli_stmt_bind_param($stmt, "s", $status);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $data = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_free_result($result);
    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}

/**
 * Admin: Complete a booking
 * Changes status to COMPLETED
 */
function AdminCompleteBooking($booking_id)
{
    $conn = DBconnections();

    $sql = "UPDATE bookings
            SET status = 'COMPLETED'
            WHERE booking_id = ? AND status IN ('APPROVED', 'PENDING')";

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($stmt, "i", $booking_id);
    $success = mysqli_stmt_execute($stmt);
    $affected = mysqli_stmt_affected_rows($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success && $affected > 0;
}

/**
 * Admin: Get booking statistics
 */
function AdminGetBookingStats()
{
    $conn = DBconnections();

    $sql = "SELECT
                COUNT(*) as total_bookings,
                SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected,
                SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled,
                SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN booking_type = 'RESOURCE' THEN 1 ELSE 0 END) as resource_bookings,
                SUM(CASE WHEN booking_type = 'STUDY_ROOM' THEN 1 ELSE 0 END) as room_bookings
            FROM bookings";

    $result = mysqli_query($conn, $sql);

    if (!$result) {
        mysqli_close($conn);
        return null;
    }

    $data = mysqli_fetch_assoc($result);

    mysqli_free_result($result);
    mysqli_close($conn);

    return $data;
}

/**
 * Admin: Get detailed booking info with all related data
 */
function AdminGetBookingDetails($booking_id)
{
    $conn = DBconnections();

    // Get booking with user info
    $sql = "SELECT
                b.*,
                u.first_name,
                u.last_name,
                u.email,
                u.phone,
                u.student_faculty_id,
                u.role
            FROM bookings b
            INNER JOIN users u ON b.user_id = u.user_id
            WHERE b.booking_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $booking_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $booking = mysqli_fetch_assoc($result);
    mysqli_stmt_close($stmt);

    if (!$booking) {
        mysqli_close($conn);
        return null;
    }

    // Get booking items if resource booking
    if ($booking['booking_type'] === 'RESOURCE') {
        $sql = "SELECT
                    bi.*,
                    r.title,
                    r.author,
                    r.resource_type,
                    r.isbn,
                    rc.category_name
                FROM booking_items bi
                INNER JOIN resources r ON bi.resource_id = r.resource_id
                INNER JOIN resource_categories rc ON r.category_id = rc.category_id
                WHERE bi.booking_id = ?";

        $stmt = mysqli_prepare($conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $booking_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        $items = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $items[] = $row;
        }
        $booking['items'] = $items;
        mysqli_stmt_close($stmt);
    }

    // Get room booking if study room booking
    if ($booking['booking_type'] === 'STUDY_ROOM') {
        $sql = "SELECT
                    rb.*,
                    sr.room_name,
                    sr.location,
                    sr.capacity,
                    sr.description
                FROM room_bookings rb
                INNER JOIN study_rooms sr ON rb.room_id = sr.room_id
                WHERE rb.booking_id = ?";

        $stmt = mysqli_prepare($conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $booking_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        $booking['room'] = mysqli_fetch_assoc($result);
        mysqli_stmt_close($stmt);
    }

    // Get payment info
    $sql = "SELECT * FROM payments WHERE booking_id = ?";
    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $booking_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $booking['payment'] = mysqli_fetch_assoc($result);
    mysqli_stmt_close($stmt);

    mysqli_close($conn);
    return $booking;
}

/**
 * Admin: Update resource availability when booking is approved/completed
 */
function AdminUpdateResourceAvailability($resource_id, $change_quantity)
{
    $conn = DBconnections();

    $sql = "UPDATE resources
            SET available_quantity = available_quantity + (?)
            WHERE resource_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($stmt, "ii", $change_quantity, $resource_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}

/**
 * Admin: Check for conflicting room bookings
 */
function AdminCheckRoomConflict($room_id, $start_time, $end_time, $exclude_booking_id = null)
{
    $conn = DBconnections();

    $sql = "SELECT b.booking_id, b.start_time, b.end_time, b.status
            FROM bookings b
            INNER JOIN room_bookings rb ON b.booking_id = rb.booking_id
            WHERE rb.room_id = ?
            AND b.status IN ('PENDING', 'APPROVED')
            AND (
                (b.start_time < ? AND b.end_time > ?)
                OR (b.start_time < ? AND b.end_time > ?)
                OR (b.start_time >= ? AND b.end_time <= ?)
            )";

    if ($exclude_booking_id !== null) {
        $sql .= " AND b.booking_id != ?";
    }

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return [];
    }

    if ($exclude_booking_id !== null) {
        mysqli_stmt_bind_param($stmt, "issssss", $room_id, $end_time, $start_time,
                                $end_time, $end_time, $start_time, $end_time, $exclude_booking_id);
    } else {
        mysqli_stmt_bind_param($stmt, "isssss", $room_id, $end_time, $start_time,
                                $end_time, $end_time, $start_time, $end_time);
    }

    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $conflicts = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $conflicts[] = $row;
    }

    mysqli_free_result($result);
    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $conflicts;
}


// ============================================================================
// 11. ADMIN FEATURE TABLES
//     book_requests, messages, issued_books, return_requests
// ============================================================================

// ----------------------------------------------------------------------------
// Shared helpers
// ----------------------------------------------------------------------------

/**
 * Move a resource's available stock by $delta, clamped to 0..quantity.
 * Keeps the AVAILABLE/UNAVAILABLE status in sync without touching a
 * manual MAINTENANCE status.
 */
function AdjustResourceAvailability($resource_id, $delta)
{
    $conn = DBconnections();

    $sql = "UPDATE resources
            SET available_quantity = LEAST(quantity, GREATEST(0, available_quantity + (?)))
            WHERE resource_id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    if (!$stmt) {
        mysqli_close($conn);
        return false;
    }

    mysqli_stmt_bind_param($stmt, "ii", $delta, $resource_id);
    $success = mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    if ($success) {
        $sql = "UPDATE resources
                SET status = CASE
                    WHEN available_quantity <= 0 THEN 'UNAVAILABLE'
                    ELSE 'AVAILABLE'
                END
                WHERE resource_id = ?
                  AND status IN ('AVAILABLE', 'UNAVAILABLE')";

        $stmt = mysqli_prepare($conn, $sql);
        if ($stmt) {
            mysqli_stmt_bind_param($stmt, "i", $resource_id);
            mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
        }
    }

    mysqli_close($conn);

    return $success;
}

function NotifyBookRequestStatus($request_id, $status, $note = null)
{
    $request = GetBookRequestById($request_id);

    if (!$request) {
        return false;
    }

    $title = $request["title"];

    $titles = [
        "APPROVED"  => "Book Request Approved",
        "REJECTED"  => "Book Request Declined",
        "FULFILLED" => "Book Request Ready",
    ];

    $messages = [
        "APPROVED"  => "Your request for \"{$title}\" was approved. We will let you know as soon as it is available.",
        "REJECTED"  => "Unfortunately your request for \"{$title}\" was declined.",
        "FULFILLED" => "Good news! \"{$title}\" is now available in the catalogue.",
    ];

    if (!isset($titles[$status])) {
        return false;
    }

    $body = $messages[$status];

    if ($note !== null && trim($note) !== "") {
        $body .= " Note from the library: " . trim($note);
    }

    return CreateNotification((int)$request["user_id"], null, $titles[$status], $body, 0);
}

function NotifyMessageReceived($message_id)
{
    $message = GetMessageById($message_id);

    if (!$message) {
        return false;
    }

    $preview = trim($message["body"]);
    if (strlen($preview) > 120) {
        $preview = substr($preview, 0, 117) . "...";
    }

    return CreateNotification(
        (int)$message["recipient_id"],
        null,
        "New Message: " . $message["subject"],
        $message["sender_name"] . " sent you a message. " . $preview,
        0
    );
}

function NotifyBookIssued($issue_id)
{
    $issue = GetIssuedBookById($issue_id);

    if (!$issue) {
        return false;
    }

    $due = date("D, M j Y", strtotime($issue["due_date"]));

    return CreateNotification(
        (int)$issue["user_id"],
        null,
        "Book Issued",
        "\"{$issue["resource_title"]}\" has been issued to you. Please return it by {$due}.",
        0
    );
}

function NotifyReturnRequestStatus($request_id, $status, $note = null)
{
    $request = GetReturnRequestById($request_id);

    if (!$request) {
        return false;
    }

    $titles = [
        "APPROVED"  => "Return Request Approved",
        "REJECTED"  => "Return Request Declined",
        "COMPLETED" => "Return Confirmed",
    ];

    $title = $request["resource_title"];

    $messages = [
        "APPROVED"  => "Your return of \"{$title}\" has been approved. Please hand it in at the desk.",
        "REJECTED"  => "Your return request for \"{$title}\" was declined.",
        "COMPLETED" => "\"{$title}\" has been checked back in. Thank you!",
    ];

    if (!isset($titles[$status])) {
        return false;
    }

    $body = $messages[$status];

    if ($note !== null && trim($note) !== "") {
        $body .= " " . trim($note);
    }

    return CreateNotification((int)$request["user_id"], null, $titles[$status], $body, 0);
}

// ----------------------------------------------------------------------------
// BOOK_REQUESTS CRUD
// ----------------------------------------------------------------------------

function CreateBookRequest($user_id, $title, $author = null, $isbn = null, $reason = null, $status = "PENDING")
{
    $conn = DBconnections();

    $sql = "INSERT INTO book_requests (user_id, title, author, isbn, reason, status)
            VALUES (?, ?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "isssss", $user_id, $title, $author, $isbn, $reason, $status);
    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}

function GetAllBookRequests($user_id = null)
{
    $conn = DBconnections();

    $sql = "SELECT br.*,
                   CONCAT(u.first_name, ' ', u.last_name) AS student_name,
                   u.email AS student_email
            FROM book_requests br
            JOIN users u ON u.user_id = br.user_id";

    if ($user_id !== null) {
        $sql .= " WHERE br.user_id = ?";
    }

    $sql .= " ORDER BY br.request_id DESC";

    $stmt = mysqli_prepare($conn, $sql);

    if ($user_id !== null) {
        mysqli_stmt_bind_param($stmt, "i", $user_id);
    }

    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $data = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}

function GetBookRequestById($request_id)
{
    $conn = DBconnections();

    $sql = "SELECT br.*,
                   CONCAT(u.first_name, ' ', u.last_name) AS student_name,
                   u.email AS student_email
            FROM book_requests br
            JOIN users u ON u.user_id = br.user_id
            WHERE br.request_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $request_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $row ?: null;
}

function UpdateBookRequest($request_id, $status, $admin_notes = null)
{
    $conn = DBconnections();

    $sql = "UPDATE book_requests
            SET status = ?, admin_notes = ?
            WHERE request_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "ssi", $status, $admin_notes, $request_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}

function DeleteBookRequest($request_id)
{
    $conn = DBconnections();

    $stmt = mysqli_prepare($conn, "DELETE FROM book_requests WHERE request_id = ?");
    mysqli_stmt_bind_param($stmt, "i", $request_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}

// ----------------------------------------------------------------------------
// MESSAGES CRUD
// ----------------------------------------------------------------------------

function CreateMessage($sender_id, $recipient_id, $subject, $body, $is_read = 0)
{
    $conn = DBconnections();

    $sql = "INSERT INTO messages (sender_id, recipient_id, subject, body, is_read)
            VALUES (?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "iissi", $sender_id, $recipient_id, $subject, $body, $is_read);
    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    if ($id !== false) {
        // Deliver it to the inbox the recipient actually reads.
        NotifyMessageReceived((int)$id);
    }

    return $id;
}

function GetAllMessages($user_id = null)
{
    $conn = DBconnections();

    $sql = "SELECT m.*,
                   CONCAT(s.first_name, ' ', s.last_name) AS sender_name,
                   s.email AS sender_email,
                   CONCAT(r.first_name, ' ', r.last_name) AS recipient_name,
                   r.email AS recipient_email
            FROM messages m
            JOIN users s ON s.user_id = m.sender_id
            JOIN users r ON r.user_id = m.recipient_id";

    if ($user_id !== null) {
        $sql .= " WHERE m.sender_id = ? OR m.recipient_id = ?";
    }

    $sql .= " ORDER BY m.message_id DESC";

    $stmt = mysqli_prepare($conn, $sql);

    if ($user_id !== null) {
        mysqli_stmt_bind_param($stmt, "ii", $user_id, $user_id);
    }

    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $data = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}

function GetMessageById($message_id)
{
    $conn = DBconnections();

    $sql = "SELECT m.*,
                   CONCAT(s.first_name, ' ', s.last_name) AS sender_name,
                   CONCAT(r.first_name, ' ', r.last_name) AS recipient_name
            FROM messages m
            JOIN users s ON s.user_id = m.sender_id
            JOIN users r ON r.user_id = m.recipient_id
            WHERE m.message_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $message_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $row ?: null;
}

function UpdateMessage($message_id, $is_read)
{
    $conn = DBconnections();

    $stmt = mysqli_prepare($conn, "UPDATE messages SET is_read = ? WHERE message_id = ?");
    mysqli_stmt_bind_param($stmt, "ii", $is_read, $message_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}

function DeleteMessage($message_id)
{
    $conn = DBconnections();

    $stmt = mysqli_prepare($conn, "DELETE FROM messages WHERE message_id = ?");
    mysqli_stmt_bind_param($stmt, "i", $message_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}

// ----------------------------------------------------------------------------
// ISSUED_BOOKS CRUD (loan ledger)
// ----------------------------------------------------------------------------

function CreateIssuedBook(
    $user_id,
    $resource_id,
    $issue_date,
    $due_date,
    $quantity = 1,
    $issued_by = null,
    $notes = null
) {
    $conn = DBconnections();

    // Reserve the copies first; the WHERE clause makes this atomic so two
    // concurrent issues cannot hand out the same last copy.
    $sql = "UPDATE resources
            SET available_quantity = available_quantity - ?
            WHERE resource_id = ? AND available_quantity >= ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "iii", $quantity, $resource_id, $quantity);
    mysqli_stmt_execute($stmt);
    $reserved = mysqli_stmt_affected_rows($stmt) > 0;
    mysqli_stmt_close($stmt);

    if (!$reserved) {
        mysqli_close($conn);
        return false;
    }

    $sql = "INSERT INTO issued_books
                (user_id, resource_id, quantity, issue_date, due_date, status, issued_by, notes)
            VALUES (?, ?, ?, ?, ?, 'ISSUED', ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param(
        $stmt,
        "iiissis",
        $user_id,
        $resource_id,
        $quantity,
        $issue_date,
        $due_date,
        $issued_by,
        $notes
    );
    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);

    if (!$success) {
        // Give the copies back, otherwise they leak out of the catalogue.
        AdjustResourceAvailability($resource_id, $quantity);
        mysqli_close($conn);
        return false;
    }

    mysqli_close($conn);

    AdjustResourceAvailability($resource_id, 0);

    return $id;
}

function GetAllIssuedBooks($user_id = null)
{
    $conn = DBconnections();

    $sql = "SELECT ib.issue_id,
                   ib.user_id,
                   ib.resource_id,
                   ib.quantity,
                   ib.issue_date,
                   ib.due_date,
                   ib.returned_at,
                   ib.issued_by,
                   ib.notes,
                   ib.created_at,
                   CONCAT(u.first_name, ' ', u.last_name) AS user_name,
                   u.email AS user_email,
                   r.title AS resource_title,
                   CASE
                       WHEN ib.status = 'ISSUED' AND ib.due_date < CURDATE() THEN 'OVERDUE'
                       ELSE ib.status
                   END AS status
            FROM issued_books ib
            JOIN users u ON u.user_id = ib.user_id
            JOIN resources r ON r.resource_id = ib.resource_id";

    if ($user_id !== null) {
        $sql .= " WHERE ib.user_id = ?";
    }

    $sql .= " ORDER BY ib.issue_id DESC";

    $stmt = mysqli_prepare($conn, $sql);

    if ($user_id !== null) {
        mysqli_stmt_bind_param($stmt, "i", $user_id);
    }

    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $data = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}

function GetIssuedBookById($issue_id)
{
    $conn = DBconnections();

    $sql = "SELECT ib.*,
                   CONCAT(u.first_name, ' ', u.last_name) AS user_name,
                   u.email AS user_email,
                   r.title AS resource_title
            FROM issued_books ib
            JOIN users u ON u.user_id = ib.user_id
            JOIN resources r ON r.resource_id = ib.resource_id
            WHERE ib.issue_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $issue_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $row ?: null;
}

function UpdateIssuedBook($issue_id, $issue_date, $due_date, $status, $notes = null)
{
    $current = GetIssuedBookById($issue_id);

    if (!$current) {
        return false;
    }

    $wasReturned = $current["status"] === "RETURNED";
    $nowReturned = $status === "RETURNED";

    if ($nowReturned && !$wasReturned) {
        $returnedAt = date("Y-m-d");
    } elseif (!$nowReturned) {
        $returnedAt = null;
    } else {
        $returnedAt = $current["returned_at"];
    }

    $conn = DBconnections();

    $sql = "UPDATE issued_books
            SET issue_date = ?, due_date = ?, status = ?, returned_at = ?, notes = ?
            WHERE issue_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "sssssi", $issue_date, $due_date, $status, $returnedAt, $notes, $issue_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    if ($success && $nowReturned && !$wasReturned) {
        AdjustResourceAvailability((int)$current["resource_id"], (int)$current["quantity"]);
    } elseif ($success && $wasReturned && !$nowReturned) {
        AdjustResourceAvailability((int)$current["resource_id"], -(int)$current["quantity"]);
    }

    return $success;
}

function MarkIssuedBookReturned($issue_id)
{
    $current = GetIssuedBookById($issue_id);

    if (!$current || $current["status"] === "RETURNED") {
        return false;
    }

    $conn = DBconnections();

    $sql = "UPDATE issued_books
            SET status = 'RETURNED', returned_at = CURDATE()
            WHERE issue_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $issue_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    if ($success) {
        AdjustResourceAvailability((int)$current["resource_id"], (int)$current["quantity"]);
    }

    return $success;
}

function DeleteIssuedBook($issue_id)
{
    $current = GetIssuedBookById($issue_id);

    if (!$current) {
        return false;
    }

    $conn = DBconnections();

    $stmt = mysqli_prepare($conn, "DELETE FROM issued_books WHERE issue_id = ?");
    mysqli_stmt_bind_param($stmt, "i", $issue_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    // Deleting a loan record must not silently consume a copy forever.
    if ($success && $current["status"] !== "RETURNED") {
        AdjustResourceAvailability((int)$current["resource_id"], (int)$current["quantity"]);
    }

    return $success;
}

// ----------------------------------------------------------------------------
// RETURN_REQUESTS CRUD
// ----------------------------------------------------------------------------

function CreateReturnRequest($issue_id, $user_id, $requested_date = null, $reason = null, $status = "PENDING")
{
    $conn = DBconnections();

    $sql = "INSERT INTO return_requests (issue_id, user_id, requested_date, reason, status)
            VALUES (?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "iisss", $issue_id, $user_id, $requested_date, $reason, $status);
    $success = mysqli_stmt_execute($stmt);
    $id = $success ? mysqli_insert_id($conn) : false;

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $id;
}

function GetAllReturnRequests($user_id = null)
{
    $conn = DBconnections();

    $sql = "SELECT rr.*,
                   CONCAT(u.first_name, ' ', u.last_name) AS student_name,
                   u.email AS student_email,
                   r.title AS resource_title,
                   ib.issue_date,
                   ib.due_date,
                   ib.status AS issue_status
            FROM return_requests rr
            JOIN users u ON u.user_id = rr.user_id
            JOIN issued_books ib ON ib.issue_id = rr.issue_id
            JOIN resources r ON r.resource_id = ib.resource_id";

    if ($user_id !== null) {
        $sql .= " WHERE rr.user_id = ?";
    }

    $sql .= " ORDER BY rr.request_id DESC";

    $stmt = mysqli_prepare($conn, $sql);

    if ($user_id !== null) {
        mysqli_stmt_bind_param($stmt, "i", $user_id);
    }

    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $data = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $data;
}

function GetReturnRequestById($request_id)
{
    $conn = DBconnections();

    $sql = "SELECT rr.*,
                   CONCAT(u.first_name, ' ', u.last_name) AS student_name,
                   r.title AS resource_title,
                   ib.issue_date,
                   ib.due_date,
                   ib.status AS issue_status
            FROM return_requests rr
            JOIN users u ON u.user_id = rr.user_id
            JOIN issued_books ib ON ib.issue_id = rr.issue_id
            JOIN resources r ON r.resource_id = ib.resource_id
            WHERE rr.request_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $request_id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $row ?: null;
}

function UpdateReturnRequest($request_id, $status, $admin_notes = null)
{
    $current = GetReturnRequestById($request_id);

    if (!$current) {
        return false;
    }

    $conn = DBconnections();

    $sql = "UPDATE return_requests
            SET status = ?, admin_notes = ?
            WHERE request_id = ?";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "ssi", $status, $admin_notes, $request_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    // Checking the book back in is what actually frees the copy, and only once.
    if (
        $success
        && $status === "COMPLETED"
        && $current["status"] !== "COMPLETED"
        && $current["issue_status"] !== "RETURNED"
    ) {
        MarkIssuedBookReturned((int)$current["issue_id"]);
    }

    return $success;
}

function DeleteReturnRequest($request_id)
{
    $conn = DBconnections();

    $stmt = mysqli_prepare($conn, "DELETE FROM return_requests WHERE request_id = ?");
    mysqli_stmt_bind_param($stmt, "i", $request_id);
    $success = mysqli_stmt_execute($stmt);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);

    return $success;
}


// ============================================================================
// END OF CRUD FILE
// ============================================================================
?>
