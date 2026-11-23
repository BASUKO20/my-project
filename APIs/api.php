<?php
/*
|--------------------------------------------------------------------------
| RESOURCE BOOKING SYSTEM - REST API
|--------------------------------------------------------------------------
| Mobile API for all tables.
| Uses MySQLi and the CRUD functions in all_crud_functions.php.
|
| Base examples:
|   GET    api.php?table=users&action=list
|   GET    api.php?table=users&action=get&id=1
|   POST   api.php?table=users&action=create
|   PUT    api.php?table=users&action=update&id=1
|   DELETE api.php?table=users&action=delete&id=1
|
| Content-Type for POST/PUT: application/json
|--------------------------------------------------------------------------
*/

// Suppress PHP errors from being displayed (they break JSON responses)
error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

// Clear any output buffer to prevent HTML before JSON
if (ob_get_level()) {
    ob_end_clean();
}

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require_once __DIR__ . "/../Functions/functions.php";

function apiResponse($success, $message, $data = null, $status = 200)
{
    http_response_code($status);
    echo json_encode([
        "success" => $success,
        "message" => $message,
        "data" => $data
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody()
{
    $raw = file_get_contents("php://input");
    if ($raw === false || trim($raw) === "") {
        return [];
    }

    $data = json_decode($raw, true);

    if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
        apiResponse(false, "Invalid JSON request body.", null, 400);
    }

    return $data;
}

function required($data, $fields)
{
    foreach ($fields as $field) {
        if (!array_key_exists($field, $data) || $data[$field] === "" || $data[$field] === null) {
            apiResponse(false, "Missing required field: " . $field, null, 422);
        }
    }
}

function getId()
{
    $id = $_GET["id"] ?? null;

    if ($id === null || !ctype_digit((string)$id) || (int)$id <= 0) {
        apiResponse(false, "A valid numeric id is required.", null, 400);
    }

    return (int)$id;
}

function normalizeDateTime($value)
{
    if (!is_string($value)) {
        return null;
    }

    $value = str_replace("T", " ", trim($value));
    if (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/', $value)) {
        $value .= ":00";
    }

    $date = DateTimeImmutable::createFromFormat("!Y-m-d H:i:s", $value);
    $errors = DateTimeImmutable::getLastErrors();

    if (
        !$date ||
        ($errors !== false && ($errors["warning_count"] > 0 || $errors["error_count"] > 0))
    ) {
        return null;
    }

    return $date->format("Y-m-d H:i:s");
}

$table = strtolower(trim($_GET["table"] ?? ""));
$action = strtolower(trim($_GET["action"] ?? ""));

$method = $_SERVER["REQUEST_METHOD"];

if ($table === "auth") {
    if ($method !== "POST" || !in_array($action, ["login", "register"], true)) {
        apiResponse(false, "Auth actions require POST and must be login or register.", null, 405);
    }

    $data = getJsonBody();

    if ($action === "login") {
        required($data, ["email", "password"]);

        if (!is_string($data["email"]) || !is_string($data["password"])) {
            apiResponse(false, "Email and password must be strings.", null, 422);
        }

        $user = GetUserByEmail(trim($data["email"]));
        if (
            !$user ||
            $user["status"] !== "ACTIVE" ||
            !password_verify($data["password"], $user["password_hash"])
        ) {
            apiResponse(false, "Invalid email or password.", null, 401);
        }

        unset($user["password_hash"]);
        apiResponse(true, "Login successful.", $user);
    }

    required($data, ["first_name", "last_name", "email", "password"]);
    if (
        !is_string($data["first_name"]) ||
        !is_string($data["last_name"]) ||
        !is_string($data["email"]) ||
        !is_string($data["password"])
    ) {
        apiResponse(false, "Name, email, and password fields must be strings.", null, 422);
    }

    $firstName = trim($data["first_name"]);
    $lastName = trim($data["last_name"]);
    $email = trim($data["email"]);
    $password = $data["password"];

    if (
        $firstName === "" ||
        $lastName === "" ||
        !filter_var($email, FILTER_VALIDATE_EMAIL) ||
        strlen($password) < 6
    ) {
        apiResponse(false, "A valid email and password of at least 6 characters are required.", null, 422);
    }

    if (GetUserByEmail($email)) {
        apiResponse(false, "An account with this email already exists.", null, 409);
    }

    $userId = CreateUser(
        "WEB" . strtoupper(bin2hex(random_bytes(8))),
        $firstName,
        $lastName,
        $email,
        null,
        password_hash($password, PASSWORD_DEFAULT),
        "STUDENT",
        "ACTIVE"
    );

    if ($userId === false) {
        apiResponse(false, "Failed to create account.", null, 500);
    }

    $user = GetUserById((int)$userId);
    if (!$user) {
        apiResponse(false, "Account was created but could not be loaded.", null, 500);
    }

    unset($user["password_hash"]);
    apiResponse(true, "Account created successfully.", $user, 201);
}

/*
|--------------------------------------------------------------------------
| NOTIFICATIONS - EXTRA ACTIONS
|--------------------------------------------------------------------------
| mark_read      POST    ?table=notifications&action=mark_read&id=5&user_id=1
| mark_all_read  POST    ?table=notifications&action=mark_all_read&user_id=1
| broadcast      POST    ?table=notifications&action=broadcast
|                        body: { sender_id, title, message, role? }
|--------------------------------------------------------------------------
*/
if ($table === "notifications" && in_array($action, ["mark_read", "mark_all_read", "broadcast"], true)) {

    if ($method !== "POST") {
        apiResponse(false, "This notification action requires POST.", null, 405);
    }

    $data = getJsonBody();

    if ($action === "mark_read") {
        $id = getId();
        $userId = (int)($data["user_id"] ?? ($_GET["user_id"] ?? 0));

        if ($userId <= 0) {
            apiResponse(false, "A valid user_id is required.", null, 422);
        }

        if (!MarkNotificationAsRead($id, $userId)) {
            apiResponse(false, "Failed to mark the notification as read.", null, 500);
        }

        apiResponse(true, "Notification marked as read.", ["id" => $id]);
    }

    if ($action === "mark_all_read") {
        $userId = (int)($data["user_id"] ?? ($_GET["user_id"] ?? 0));

        if ($userId <= 0) {
            apiResponse(false, "A valid user_id is required.", null, 422);
        }

        if (!MarkAllNotificationsAsRead($userId)) {
            apiResponse(false, "Failed to mark notifications as read.", null, 500);
        }

        apiResponse(true, "All notifications marked as read.", ["user_id" => $userId]);
    }

    // broadcast
    required($data, ["sender_id", "title", "message"]);

    $sender = GetUserById((int)$data["sender_id"]);
    if (!$sender || strtoupper($sender["role"]) !== "ADMIN") {
        apiResponse(false, "Only an administrator can send a broadcast.", null, 403);
    }

    $title = trim((string)$data["title"]);
    $message = trim((string)$data["message"]);
    $role = isset($data["role"]) && $data["role"] !== "" ? strtoupper((string)$data["role"]) : null;

    if ($title === "" || $message === "") {
        apiResponse(false, "A title and message are required.", null, 422);
    }

    if ($role !== null && !in_array($role, ["STUDENT", "FACULTY", "ADMIN"], true)) {
        apiResponse(false, "Role must be STUDENT, FACULTY, or ADMIN.", null, 422);
    }

    $recipients = GetNotificationRecipientIds($role, (int)$data["sender_id"]);
    $created = CreateBroadcastNotifications($recipients, $title, $message);

    apiResponse(true, "Notification sent to {$created} user(s).", [
        "recipients" => count($recipients),
        "created" => $created
    ]);
}

/*
|--------------------------------------------------------------------------
| USERS - EXTRA ACTIONS
|--------------------------------------------------------------------------
| set_status  POST  ?table=users&action=set_status&id=5
|                   body: { status: ACTIVE|INACTIVE|SUSPENDED }
|
| The generic update needs password_hash, which list responses never expose,
| so account enable/disable gets its own narrow action.
|--------------------------------------------------------------------------
*/
if ($table === "users" && $action === "set_status") {

    if ($method !== "POST") {
        apiResponse(false, "This user action requires POST.", null, 405);
    }

    $id = getId();
    $data = getJsonBody();
    $status = strtoupper(trim((string)($data["status"] ?? "")));

    if (!in_array($status, ["ACTIVE", "INACTIVE", "SUSPENDED"], true)) {
        apiResponse(false, "Status must be ACTIVE, INACTIVE or SUSPENDED.", null, 422);
    }

    if (!GetUserById($id)) {
        apiResponse(false, "User not found.", null, 404);
    }

    if (!SetUserStatus($id, $status)) {
        apiResponse(false, "Failed to update the account status.", null, 500);
    }

    apiResponse(true, "Account status updated.", ["id" => $id, "status" => $status]);
}

$allowedTables = [
    "book_requests",
    "bookings",
    "booking_items",
    "issued_books",
    "messages",
    "notifications",
    "payments",
    "resources",
    "resource_categories",
    "return_requests",
    "room_bookings",
    "study_rooms",
    "users"
];

$allowedActions = ["create", "list", "get", "update", "delete"];

if (!in_array($table, $allowedTables, true)) {
    apiResponse(false, "Invalid table. Allowed tables: " . implode(", ", $allowedTables), null, 400);
}

if (!in_array($action, $allowedActions, true)) {
    apiResponse(false, "Invalid action. Allowed actions: create, list, get, update, delete.", null, 400);
}

try {

    /*
    |--------------------------------------------------------------------------
    | READ ALL
    |--------------------------------------------------------------------------
    */
    if ($action === "list") {

        if ($method !== "GET") {
            apiResponse(false, "The list action requires GET.", null, 405);
        }

        $functions = [
            "book_requests"        => "GetAllBookRequests",
            "bookings"             => "GetAllBookings",
            "booking_items"        => "GetAllBookingItems",
            "issued_books"         => "GetAllIssuedBooks",
            "messages"             => "GetAllMessages",
            "notifications"        => "GetAllNotifications",
            "payments"             => "GetAllPayments",
            "resources"            => "GetAllResources",
            "resource_categories"  => "GetAllResourceCategories",
            "return_requests"      => "GetAllReturnRequests",
            "room_bookings"        => "GetAllRoomBookings",
            "study_rooms"          => "GetAllStudyRooms",
            "users"                => "GetAllUsers"
        ];

        // Tables that support an optional ?user_id= filter.
        $userFilteredTables = [
            "book_requests", "bookings", "issued_books",
            "messages", "notifications", "return_requests"
        ];

        if (in_array($table, $userFilteredTables, true) && isset($_GET["user_id"])) {
            if (!ctype_digit((string)$_GET["user_id"]) || (int)$_GET["user_id"] <= 0) {
                apiResponse(false, "A valid numeric user_id is required.", null, 400);
            }

            $data = call_user_func($functions[$table], (int)$_GET["user_id"]);
        } else {
            $data = call_user_func($functions[$table]);
        }

        if ($table === "users") {
            $data = array_map(function ($user) {
                unset($user["password_hash"]);
                return $user;
            }, $data);
        }

        apiResponse(true, "Records retrieved successfully.", $data);
    }


    /*
    |--------------------------------------------------------------------------
    | READ ONE
    |--------------------------------------------------------------------------
    */
    if ($action === "get") {

        if ($method !== "GET") {
            apiResponse(false, "The get action requires GET.", null, 405);
        }

        $id = getId();

        $functions = [
            "book_requests"        => "GetBookRequestById",
            "bookings"             => "GetBookingById",
            "booking_items"        => "GetBookingItemById",
            "issued_books"         => "GetIssuedBookById",
            "messages"             => "GetMessageById",
            "notifications"        => "GetNotificationById",
            "payments"             => "GetPaymentById",
            "resources"            => "GetResourceById",
            "resource_categories"  => "GetResourceCategoryById",
            "return_requests"      => "GetReturnRequestById",
            "room_bookings"        => "GetRoomBookingById",
            "study_rooms"          => "GetStudyRoomById",
            "users"                => "GetUserById"
        ];

        $data = call_user_func($functions[$table], $id);

        if (!$data) {
            apiResponse(false, "Record not found.", null, 404);
        }

        if ($table === "users") {
            unset($data["password_hash"]);
        }

        apiResponse(true, "Record retrieved successfully.", $data);
    }


    /*
    |--------------------------------------------------------------------------
    | CREATE
    |--------------------------------------------------------------------------
    */
    if ($action === "create") {

        if ($method !== "POST") {
            apiResponse(false, "The create action requires POST.", null, 405);
        }

        $data = getJsonBody();

        switch ($table) {

            case "bookings":
                required($data, ["user_id", "booking_type", "start_time", "end_time"]);

                $startTime = normalizeDateTime($data["start_time"]);
                $endTime = normalizeDateTime($data["end_time"]);
                if ($startTime === null || $endTime === null) {
                    apiResponse(false, "Enter valid start and end dates and times.", null, 422);
                }
                if (strtotime($endTime) <= strtotime($startTime)) {
                    apiResponse(false, "End time must be later than start time.", null, 422);
                }

                // MySQL is not running in strict mode here, so an unknown ENUM
                // value is silently stored as "". Reject it before the write.
                $bookingType = strtoupper(trim((string)$data["booking_type"]));
                if (!in_array($bookingType, ["RESOURCE", "STUDY_ROOM"], true)) {
                    apiResponse(false, "Choose a valid booking type.", null, 422);
                }

                if ($bookingType === "RESOURCE" && !empty($data["resource_id"])) {
                    $id = CreateResourceBooking(
                        (int)$data["user_id"],
                        (int)$data["resource_id"],
                        $startTime,
                        $endTime,
                        $data["purpose"] ?? null,
                        $data["notes"] ?? null
                    );
                } else {
                    $id = CreateBooking(
                        (int)$data["user_id"],
                        $bookingType,
                        $startTime,
                        $endTime,
                        $data["purpose"] ?? null,
                        $data["notes"] ?? null
                    );
                }
                break;

            case "booking_items":
                required($data, ["booking_id", "resource_id"]);

                $id = CreateBookingItem(
                    (int)$data["booking_id"],
                    (int)$data["resource_id"],
                    isset($data["quantity"]) ? (int)$data["quantity"] : 1
                );
                break;

            case "notifications":
                required($data, ["user_id", "title", "message"]);

                $id = CreateNotification(
                    (int)$data["user_id"],
                    isset($data["booking_id"]) && $data["booking_id"] !== ""
                        ? (int)$data["booking_id"] : null,
                    $data["title"],
                    $data["message"],
                    isset($data["is_read"]) ? (int)$data["is_read"] : 0
                );
                break;

            case "payments":
                required($data, ["booking_id", "amount", "payment_method"]);

                $id = CreatePayment(
                    (int)$data["booking_id"],
                    (float)$data["amount"],
                    $data["payment_method"],
                    $data["payment_status"] ?? "PENDING",
                    $data["transaction_reference"] ?? null,
                    $data["paid_at"] ?? null
                );
                break;

            case "resources":
                required($data, ["category_id", "title"]);

                $id = CreateResource(
                    (int)$data["category_id"],
                    $data["title"],
                    $data["author"] ?? null,
                    $data["isbn"] ?? null,
                    $data["resource_type"] ?? "OTHER",
                    $data["description"] ?? null,
                    isset($data["quantity"]) ? (int)$data["quantity"] : 1,
                    isset($data["available_quantity"]) ? (int)$data["available_quantity"] : 1,
                    $data["location"] ?? null,
                    $data["status"] ?? "AVAILABLE"
                );
                break;

            case "resource_categories":
                required($data, ["category_name"]);

                $id = CreateResourceCategory(
                    $data["category_name"],
                    $data["description"] ?? null
                );
                break;

            case "room_bookings":
                required($data, ["booking_id", "room_id"]);

                $id = CreateRoomBooking(
                    (int)$data["booking_id"],
                    (int)$data["room_id"]
                );
                break;

            case "study_rooms":
                required($data, ["room_name", "capacity"]);

                $id = CreateStudyRoom(
                    $data["room_name"],
                    $data["location"] ?? null,
                    (int)$data["capacity"],
                    $data["description"] ?? null,
                    $data["status"] ?? "AVAILABLE"
                );
                break;

            case "book_requests":
                required($data, ["user_id", "title"]);

                if (!GetUserById((int)$data["user_id"])) {
                    apiResponse(false, "The requesting user was not found.", null, 404);
                }

                $id = CreateBookRequest(
                    (int)$data["user_id"],
                    $data["title"],
                    $data["author"] ?? null,
                    $data["isbn"] ?? null,
                    $data["reason"] ?? null,
                    "PENDING"
                );
                break;

            case "messages":
                required($data, ["sender_id", "recipient_id", "subject", "body"]);

                if (!GetUserById((int)$data["sender_id"])) {
                    apiResponse(false, "The sender account was not found.", null, 404);
                }
                if (!GetUserById((int)$data["recipient_id"])) {
                    apiResponse(false, "The recipient account was not found.", null, 404);
                }

                $id = CreateMessage(
                    (int)$data["sender_id"],
                    (int)$data["recipient_id"],
                    $data["subject"],
                    $data["body"],
                    0
                );
                break;

            case "issued_books":
                required($data, ["user_id", "resource_id", "issue_date", "due_date"]);

                if (!GetUserById((int)$data["user_id"])) {
                    apiResponse(false, "The student account was not found.", null, 404);
                }
                if (!GetResourceById((int)$data["resource_id"])) {
                    apiResponse(false, "The resource was not found.", null, 404);
                }

                $issueDate = trim((string)$data["issue_date"]);
                $dueDate = trim((string)$data["due_date"]);

                if (
                    !preg_match('/^\d{4}-\d{2}-\d{2}$/', $issueDate) ||
                    !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dueDate)
                ) {
                    apiResponse(false, "Dates must use the YYYY-MM-DD format.", null, 422);
                }
                if (strtotime($dueDate) <= strtotime($issueDate)) {
                    apiResponse(false, "The due date must be after the issue date.", null, 422);
                }

                $quantity = isset($data["quantity"]) ? (int)$data["quantity"] : 1;
                if ($quantity < 1) {
                    apiResponse(false, "Quantity must be at least 1.", null, 422);
                }

                $id = CreateIssuedBook(
                    (int)$data["user_id"],
                    (int)$data["resource_id"],
                    $issueDate,
                    $dueDate,
                    $quantity,
                    isset($data["issued_by"]) ? (int)$data["issued_by"] : null,
                    $data["notes"] ?? null
                );
                break;

            case "return_requests":
                required($data, ["issue_id", "user_id"]);

                $issue = GetIssuedBookById((int)$data["issue_id"]);
                if (!$issue) {
                    apiResponse(false, "That loan record was not found.", null, 404);
                }
                if ((int)$issue["user_id"] !== (int)$data["user_id"]) {
                    apiResponse(false, "That loan does not belong to this user.", null, 403);
                }
                if ($issue["status"] === "RETURNED") {
                    apiResponse(false, "That loan has already been returned.", null, 409);
                }

                $id = CreateReturnRequest(
                    (int)$data["issue_id"],
                    (int)$data["user_id"],
                    $data["requested_date"] ?? date("Y-m-d"),
                    $data["reason"] ?? null,
                    "PENDING"
                );
                break;

            case "users":
                required($data, [
                    "student_faculty_id",
                    "first_name",
                    "last_name",
                    "email",
                    "password_hash"
                ]);

                $id = CreateUser(
                    $data["student_faculty_id"],
                    $data["first_name"],
                    $data["last_name"],
                    $data["email"],
                    $data["phone"] ?? null,
                    $data["password_hash"],
                    $data["role"] ?? "STUDENT",
                    $data["status"] ?? "ACTIVE"
                );
                break;
        }

        if ($id === false && $table === "issued_books") {
            apiResponse(false, "Not enough copies are available to issue this resource.", null, 409);
        }

        if ($id === false) {
            apiResponse(false, "Failed to create record.", null, 500);
        }

        // Let the owner know their booking request was received.
        if ($table === "bookings") {
            NotifyBookingStatus((int)$id, "PENDING");
        }

        // Drop a confirmation into the borrower's inbox.
        if ($table === "issued_books") {
            NotifyBookIssued((int)$id);
        }

        apiResponse(true, "Record created successfully.", ["id" => (int)$id], 201);
    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE
    |--------------------------------------------------------------------------
    */
    if ($action === "update") {

        if ($method !== "PUT") {
            apiResponse(false, "The update action requires PUT.", null, 405);
        }

        $id = getId();
        $data = getJsonBody();

        // Kept so we can tell whether the booking status actually changed.
        $previousBooking = null;
        $previousBookRequest = null;
        $previousReturnRequest = null;

        switch ($table) {

            case "bookings":
                required($data, ["user_id", "booking_type", "start_time", "end_time", "status"]);

                $startTime = normalizeDateTime($data["start_time"]);
                $endTime = normalizeDateTime($data["end_time"]);
                if ($startTime === null || $endTime === null) {
                    apiResponse(false, "Enter valid start and end dates and times.", null, 422);
                }
                if (strtotime($endTime) <= strtotime($startTime)) {
                    apiResponse(false, "End time must be later than start time.", null, 422);
                }

                // MySQL is not running in strict mode here, so an unknown ENUM
                // value is silently stored as "". Reject it before the write.
                $bookingType = strtoupper(trim((string)$data["booking_type"]));
                if (!in_array($bookingType, ["RESOURCE", "STUDY_ROOM"], true)) {
                    apiResponse(false, "Choose a valid booking type.", null, 422);
                }

                $status = strtoupper(trim((string)$data["status"]));
                if (!in_array($status, ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"], true)) {
                    apiResponse(false, "Choose a valid booking status.", null, 422);
                }

                $previousBooking = GetBookingById($id);

                $success = UpdateBooking(
                    $id,
                    (int)$data["user_id"],
                    $bookingType,
                    $startTime,
                    $endTime,
                    $status,
                    $data["purpose"] ?? null,
                    $data["notes"] ?? null
                );
                break;

            case "booking_items":
                required($data, ["booking_id", "resource_id", "quantity"]);

                $success = UpdateBookingItem(
                    $id,
                    (int)$data["booking_id"],
                    (int)$data["resource_id"],
                    (int)$data["quantity"]
                );
                break;

            case "notifications":
                required($data, ["user_id", "title", "message", "is_read"]);

                $success = UpdateNotification(
                    $id,
                    (int)$data["user_id"],
                    isset($data["booking_id"]) && $data["booking_id"] !== ""
                        ? (int)$data["booking_id"] : null,
                    $data["title"],
                    $data["message"],
                    (int)$data["is_read"]
                );
                break;

            case "payments":
                required($data, ["booking_id", "amount", "payment_method", "payment_status"]);

                $success = UpdatePayment(
                    $id,
                    (int)$data["booking_id"],
                    (float)$data["amount"],
                    $data["payment_method"],
                    $data["payment_status"],
                    $data["transaction_reference"] ?? null,
                    $data["paid_at"] ?? null
                );
                break;

            case "resources":
                required($data, [
                    "category_id", "title", "resource_type",
                    "quantity", "available_quantity", "status"
                ]);

                $success = UpdateResource(
                    $id,
                    (int)$data["category_id"],
                    $data["title"],
                    $data["author"] ?? null,
                    $data["isbn"] ?? null,
                    $data["resource_type"],
                    $data["description"] ?? null,
                    (int)$data["quantity"],
                    (int)$data["available_quantity"],
                    $data["location"] ?? null,
                    $data["status"]
                );
                break;

            case "resource_categories":
                required($data, ["category_name"]);

                $success = UpdateResourceCategory(
                    $id,
                    $data["category_name"],
                    $data["description"] ?? null
                );
                break;

            case "room_bookings":
                required($data, ["booking_id", "room_id"]);

                $success = UpdateRoomBooking(
                    $id,
                    (int)$data["booking_id"],
                    (int)$data["room_id"]
                );
                break;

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
                break;

            case "book_requests":
                required($data, ["status"]);

                if (!in_array($data["status"], ["PENDING", "APPROVED", "REJECTED", "FULFILLED"], true)) {
                    apiResponse(false, "Status must be PENDING, APPROVED, REJECTED or FULFILLED.", null, 422);
                }

                $previousBookRequest = GetBookRequestById($id);
                if (!$previousBookRequest) {
                    apiResponse(false, "Book request not found.", null, 404);
                }

                $success = UpdateBookRequest($id, $data["status"], $data["admin_notes"] ?? null);
                break;

            case "messages":
                required($data, ["is_read"]);

                $success = UpdateMessage($id, (int)$data["is_read"]);
                break;

            case "issued_books":
                required($data, ["issue_date", "due_date", "status"]);

                if (!in_array($data["status"], ["ISSUED", "RETURNED", "OVERDUE"], true)) {
                    apiResponse(false, "Status must be ISSUED, RETURNED or OVERDUE.", null, 422);
                }

                $issueDate = trim((string)$data["issue_date"]);
                $dueDate = trim((string)$data["due_date"]);

                if (
                    !preg_match('/^\d{4}-\d{2}-\d{2}$/', $issueDate) ||
                    !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dueDate)
                ) {
                    apiResponse(false, "Dates must use the YYYY-MM-DD format.", null, 422);
                }
                if (strtotime($dueDate) <= strtotime($issueDate)) {
                    apiResponse(false, "The due date must be after the issue date.", null, 422);
                }

                $success = UpdateIssuedBook(
                    $id,
                    $issueDate,
                    $dueDate,
                    $data["status"],
                    $data["notes"] ?? null
                );
                break;

            case "return_requests":
                required($data, ["status"]);

                if (!in_array($data["status"], ["PENDING", "APPROVED", "REJECTED", "COMPLETED"], true)) {
                    apiResponse(false, "Status must be PENDING, APPROVED, REJECTED or COMPLETED.", null, 422);
                }

                $previousReturnRequest = GetReturnRequestById($id);
                if (!$previousReturnRequest) {
                    apiResponse(false, "Return request not found.", null, 404);
                }

                $success = UpdateReturnRequest($id, $data["status"], $data["admin_notes"] ?? null);
                break;

            case "users":
                required($data, [
                    "student_faculty_id", "first_name", "last_name",
                    "email", "password_hash", "role", "status"
                ]);

                $success = UpdateUser(
                    $id,
                    $data["student_faculty_id"],
                    $data["first_name"],
                    $data["last_name"],
                    $data["email"],
                    $data["phone"] ?? null,
                    $data["password_hash"],
                    $data["role"],
                    $data["status"]
                );
                break;
        }

        if (!$success) {
            apiResponse(false, "Failed to update record.", null, 500);
        }

        // Notify the student/faculty member when the booking status changes.
        if ($table === "bookings" && $previousBooking && $previousBooking["status"] !== $data["status"]) {
            NotifyBookingStatus($id, $data["status"]);
        }

        // Same idea for the request-based screens.
        if ($table === "book_requests" && $previousBookRequest && $previousBookRequest["status"] !== $data["status"]) {
            NotifyBookRequestStatus($id, $data["status"], $data["admin_notes"] ?? null);
        }

        if ($table === "return_requests" && $previousReturnRequest && $previousReturnRequest["status"] !== $data["status"]) {
            NotifyReturnRequestStatus($id, $data["status"], $data["admin_notes"] ?? null);
        }

        apiResponse(true, "Record updated successfully.", ["id" => $id]);
    }


    /*
    |--------------------------------------------------------------------------
    | DELETE
    |--------------------------------------------------------------------------
    */
    if ($action === "delete") {

        if ($method !== "DELETE") {
            apiResponse(false, "The delete action requires DELETE.", null, 405);
        }

        $id = getId();

        $functions = [
            "book_requests"        => "DeleteBookRequest",
            "bookings"             => "DeleteBooking",
            "booking_items"        => "DeleteBookingItem",
            "issued_books"         => "DeleteIssuedBook",
            "messages"             => "DeleteMessage",
            "notifications"        => "DeleteNotification",
            "payments"             => "DeletePayment",
            "resources"            => "DeleteResource",
            "resource_categories"  => "DeleteResourceCategory",
            "return_requests"      => "DeleteReturnRequest",
            "room_bookings"        => "DeleteRoomBooking",
            "study_rooms"          => "DeleteStudyRoom",
            "users"                => "DeleteUser"
        ];

        $success = call_user_func($functions[$table], $id);

        if (!$success) {
            apiResponse(false, "Failed to delete record. It may not exist or may be referenced by another table.", null, 409);
        }

        apiResponse(true, "Record deleted successfully.", ["id" => $id]);
    }

} catch (Throwable $e) {

    error_log($e->__toString());
    apiResponse(
        false,
        "Server error: " . $e->getMessage(),
        null,
        500
    );
}
?>
