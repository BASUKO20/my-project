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

$allowedTables = [
    "bookings",
    "booking_items",
    "notifications",
    "payments",
    "resources",
    "resource_categories",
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
            "bookings"             => "GetAllBookings",
            "booking_items"        => "GetAllBookingItems",
            "notifications"        => "GetAllNotifications",
            "payments"             => "GetAllPayments",
            "resources"            => "GetAllResources",
            "resource_categories"  => "GetAllResourceCategories",
            "room_bookings"        => "GetAllRoomBookings",
            "study_rooms"          => "GetAllStudyRooms",
            "users"                => "GetAllUsers"
        ];

        if ($table === "bookings" && isset($_GET["user_id"])) {
            if (!ctype_digit((string)$_GET["user_id"]) || (int)$_GET["user_id"] <= 0) {
                apiResponse(false, "A valid numeric user_id is required.", null, 400);
            }

            $data = GetBookingsByUserId((int)$_GET["user_id"]);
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
            "bookings"             => "GetBookingById",
            "booking_items"        => "GetBookingItemById",
            "notifications"        => "GetNotificationById",
            "payments"             => "GetPaymentById",
            "resources"            => "GetResourceById",
            "resource_categories"  => "GetResourceCategoryById",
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

                if ($data["booking_type"] === "RESOURCE" && !empty($data["resource_id"])) {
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
                        $data["booking_type"],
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

        if ($id === false) {
            apiResponse(false, "Failed to create record.", null, 500);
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

                $success = UpdateBooking(
                    $id,
                    (int)$data["user_id"],
                    $data["booking_type"],
                    $startTime,
                    $endTime,
                    $data["status"],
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
            "bookings"             => "DeleteBooking",
            "booking_items"        => "DeleteBookingItem",
            "notifications"        => "DeleteNotification",
            "payments"             => "DeletePayment",
            "resources"            => "DeleteResource",
            "resource_categories"  => "DeleteResourceCategory",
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
