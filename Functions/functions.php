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
// END OF CRUD FILE
// ============================================================================
?>
