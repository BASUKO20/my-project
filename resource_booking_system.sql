-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Sep 29, 2026 at 09:19 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `resource_booking_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `bookings`
--

CREATE TABLE `bookings` (
  `booking_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `booking_type` enum('RESOURCE','STUDY_ROOM') NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','CANCELLED','COMPLETED') NOT NULL DEFAULT 'PENDING',
  `purpose` varchar(255) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ;

--
-- Dumping data for table `bookings`
--

INSERT INTO `bookings` (`booking_id`, `user_id`, `booking_type`, `start_time`, `end_time`, `status`, `purpose`, `notes`, `created_at`) VALUES
(1, 1, 'RESOURCE', '2026-08-28 09:00:00', '2026-08-28 12:00:00', 'APPROVED', 'Database assignment', 'Need the database textbook', '2026-08-27 09:14:56'),
(2, 2, 'RESOURCE', '2026-08-28 10:00:00', '2026-08-28 14:00:00', 'APPROVED', 'Computer Networks research', 'For networking assignment', '2026-08-27 09:14:56'),
(3, 3, 'STUDY_ROOM', '2026-08-29 09:00:00', '2026-08-29 11:00:00', 'APPROVED', 'Group discussion', 'Group project meeting', '2026-08-27 09:14:56'),
(4, 4, 'STUDY_ROOM', '2026-08-29 14:00:00', '2026-08-29 16:00:00', 'PENDING', 'Exam preparation', 'Preparing for final examinations', '2026-08-27 09:14:56'),
(5, 5, 'RESOURCE', '2026-08-30 08:00:00', '2026-08-30 12:00:00', 'APPROVED', 'Teaching preparation', 'Faculty research', '2026-08-27 09:14:56'),
(6, 6, 'STUDY_ROOM', '2026-08-30 13:00:00', '2026-08-30 15:00:00', 'APPROVED', 'Faculty meeting', 'Department meeting', '2026-08-27 09:14:56'),
(7, 1, 'RESOURCE', '2026-08-31 09:00:00', '2026-08-31 11:00:00', 'COMPLETED', 'Research', 'Completed successfully', '2026-08-27 09:14:56'),
(8, 2, 'STUDY_ROOM', '2026-08-31 15:00:00', '2026-08-31 17:00:00', 'CANCELLED', 'Group study', 'Booking cancelled by student', '2026-08-27 09:14:56');

-- --------------------------------------------------------

--
-- Table structure for table `booking_items`
--

CREATE TABLE `booking_items` (
  `booking_item_id` int(11) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `resource_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `booking_items`
--

INSERT INTO `booking_items` (`booking_item_id`, `booking_id`, `resource_id`, `quantity`) VALUES
(1, 1, 1, 1),
(2, 2, 3, 1),
(3, 5, 4, 1),
(4, 5, 5, 1),
(5, 7, 2, 1),
(6, 7, 10, 1);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `notification_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `booking_id` int(11) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`notification_id`, `user_id`, `booking_id`, `title`, `message`, `is_read`, `created_at`) VALUES
(1, 1, 1, 'Booking Approved', 'Your Database Systems textbook booking has been approved.', 0, '2026-08-27 09:18:19'),
(2, 2, 2, 'Booking Approved', 'Your Computer Networks textbook booking has been approved.', 1, '2026-08-27 09:18:19'),
(3, 3, 3, 'Room Booking Approved', 'Your Study Room 1 booking has been approved.', 0, '2026-08-27 09:18:19'),
(4, 4, 4, 'Booking Pending', 'Your Study Room 2 booking is waiting for approval.', 0, '2026-08-27 09:18:19'),
(5, 5, 5, 'Resource Booking Approved', 'Your requested textbooks have been approved.', 1, '2026-08-27 09:18:19'),
(6, 6, 6, 'Room Booking Approved', 'Your Computer Study Room booking has been approved.', 0, '2026-08-27 09:18:19'),
(7, 1, 7, 'Booking Completed', 'Your previous resource booking has been completed.', 1, '2026-08-27 09:18:19'),
(8, 2, 8, 'Booking Cancelled', 'Your study room booking has been cancelled.', 0, '2026-08-27 09:18:19');

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `payment_id` int(11) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` enum('CASH','MOBILE_MONEY','CARD','BANK_TRANSFER') NOT NULL,
  `payment_status` enum('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  `transaction_reference` varchar(100) DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`payment_id`, `booking_id`, `amount`, `payment_method`, `payment_status`, `transaction_reference`, `paid_at`) VALUES
(9, 1, 5000.00, 'MOBILE_MONEY', 'PAID', 'MTN20260828001', '2026-08-28 08:30:00'),
(10, 2, 3000.00, 'MOBILE_MONEY', 'PAID', 'AIRTEL20260828002', '2026-08-28 09:15:00'),
(11, 3, 10000.00, 'CASH', 'PAID', 'CASH20260829003', '2026-08-29 08:30:00'),
(12, 4, 10000.00, 'MOBILE_MONEY', 'PENDING', 'MTN20260829004', NULL),
(13, 5, 5000.00, 'BANK_TRANSFER', 'PAID', 'BANK20260830005', '2026-08-30 07:30:00'),
(14, 6, 15000.00, 'CARD', 'PAID', 'CARD20260830006', '2026-08-30 12:30:00'),
(15, 7, 3000.00, 'MOBILE_MONEY', 'PAID', 'MTN20260831007', '2026-08-31 08:30:00'),
(16, 8, 10000.00, 'CASH', 'REFUNDED', 'CASH20260831008', '2026-08-31 14:30:00');

-- --------------------------------------------------------

--
-- Table structure for table `resources`
--

CREATE TABLE `resources` (
  `resource_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `author` varchar(255) DEFAULT NULL,
  `isbn` varchar(30) DEFAULT NULL,
  `resource_type` enum('BOOK','TEXTBOOK','EQUIPMENT','OTHER') NOT NULL,
  `description` text DEFAULT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `available_quantity` int(11) NOT NULL DEFAULT 1,
  `location` varchar(150) DEFAULT NULL,
  `status` enum('AVAILABLE','UNAVAILABLE','MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `resources`
--

INSERT INTO `resources` (`resource_id`, `category_id`, `title`, `author`, `isbn`, `resource_type`, `description`, `quantity`, `available_quantity`, `location`, `status`, `created_at`) VALUES
(1, 1, 'Database Systems', 'Thomas Connolly', '9780132943260', 'TEXTBOOK', 'A textbook covering database design and management', 5, 5, 'Shelf A1', 'AVAILABLE', '2026-08-27 09:13:16'),
(2, 1, 'Introduction to Algorithms', 'Thomas H. Cormen', '9780262033848', 'BOOK', 'Reference book for algorithms and data structures', 3, 3, 'Shelf A2', 'AVAILABLE', '2026-08-27 09:13:16'),
(3, 1, 'Computer Networks', 'Andrew S. Tanenbaum', '9780132126953', 'TEXTBOOK', 'Textbook covering computer networking concepts', 4, 4, 'Shelf A3', 'AVAILABLE', '2026-08-27 09:13:16'),
(4, 2, 'Principles of Management', 'Stephen Robbins', '9780134523859', 'TEXTBOOK', 'Introduction to management principles', 6, 6, 'Shelf B1', 'AVAILABLE', '2026-08-27 09:13:16'),
(5, 2, 'Financial Accounting', 'Jerry Weygandt', '9781118334262', 'TEXTBOOK', 'Fundamentals of financial accounting', 4, 4, 'Shelf B2', 'AVAILABLE', '2026-08-27 09:13:16'),
(6, 3, 'Engineering Mechanics', 'R.C. Hibbeler', '9780133918922', 'TEXTBOOK', 'Engineering mechanics and applications', 3, 3, 'Shelf C1', 'AVAILABLE', '2026-08-27 09:13:16'),
(7, 3, 'Electrical Engineering Equipment', 'James Anderson', NULL, 'EQUIPMENT', 'Electronic equipment available for student projects', 2, 2, 'Engineering Lab', 'AVAILABLE', '2026-08-27 09:13:16'),
(8, 4, 'Human Anatomy', 'Elaine Marieb', '9780323596047', 'TEXTBOOK', 'Comprehensive human anatomy textbook', 5, 5, 'Shelf D1', 'AVAILABLE', '2026-08-27 09:13:16'),
(9, 5, 'Academic Writing Guide', 'John McWhorter', NULL, 'BOOK', 'Reference material for academic writing', 8, 8, 'Shelf E1', 'AVAILABLE', '2026-08-27 09:13:16'),
(10, 5, 'Research Methods', 'Catherine Dawson', '9781845284898', 'BOOK', 'Introduction to research methods', 5, 5, 'Shelf E2', 'AVAILABLE', '2026-08-27 09:13:16');

-- --------------------------------------------------------

--
-- Table structure for table `resource_categories`
--

CREATE TABLE `resource_categories` (
  `category_id` int(11) NOT NULL,
  `category_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `resource_categories`
--

INSERT INTO `resource_categories` (`category_id`, `category_name`, `description`) VALUES
(1, 'Computer Science', 'Books and textbooks related to computer science and information technology'),
(2, 'Business', 'Books related to business, accounting, finance and management'),
(3, 'Engineering', 'Engineering books and technical learning materials'),
(4, 'Medicine', 'Medical and health science textbooks'),
(5, 'General Studies', 'General academic and reference materials');

-- --------------------------------------------------------

--
-- Table structure for table `room_bookings`
--

CREATE TABLE `room_bookings` (
  `room_booking_id` int(11) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `room_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `room_bookings`
--

INSERT INTO `room_bookings` (`room_booking_id`, `booking_id`, `room_id`) VALUES
(1, 3, 1),
(2, 4, 2),
(3, 6, 3),
(4, 8, 4);

-- --------------------------------------------------------

--
-- Table structure for table `study_rooms`
--

CREATE TABLE `study_rooms` (
  `room_id` int(11) NOT NULL,
  `room_name` varchar(100) NOT NULL,
  `location` varchar(150) DEFAULT NULL,
  `capacity` int(11) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('AVAILABLE','UNAVAILABLE','MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `study_rooms`
--

INSERT INTO `study_rooms` (`room_id`, `room_name`, `location`, `capacity`, `description`, `status`, `created_at`) VALUES
(1, 'Study Room 1', 'Library First Floor', 4, 'Small room suitable for individual or small group study', 'AVAILABLE', '2026-08-27 09:13:57'),
(2, 'Study Room 2', 'Library First Floor', 6, 'Medium-sized group study room', 'AVAILABLE', '2026-08-27 09:13:57'),
(3, 'Study Room 3', 'Library First Floor', 10, 'Large group discussion and study room', 'AVAILABLE', '2026-08-27 09:13:57'),
(4, 'Study Room 4', 'Library Second Floor', 8, 'Quiet study room for students and faculty', 'AVAILABLE', '2026-08-27 09:13:57'),
(5, 'Study Room 5', 'Library Second Floor', 4, 'Private study room', 'AVAILABLE', '2026-08-27 09:13:57'),
(6, 'Computer Study Room', 'Library Second Floor', 12, 'Study room equipped with computers', 'AVAILABLE', '2026-08-27 09:13:57');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `student_faculty_id` varchar(50) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('STUDENT','FACULTY','ADMIN') NOT NULL DEFAULT 'STUDENT',
  `status` enum('ACTIVE','INACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `student_faculty_id`, `first_name`, `last_name`, `email`, `phone`, `password_hash`, `role`, `status`, `created_at`) VALUES
(1, 'STU001', 'John', 'Doe', 'john.doe@university.ac.ug', '0701000001', 'hash_password_001', 'STUDENT', 'ACTIVE', '2026-08-27 09:11:40'),
(2, 'STU002', 'Mary', 'Namakula', 'mary.namakula@university.ac.ug', '0701000002', 'hash_password_002', 'STUDENT', 'ACTIVE', '2026-08-27 09:11:40'),
(3, 'STU003', 'Peter', 'Okello', 'peter.okello@university.ac.ug', '0701000003', 'hash_password_003', 'STUDENT', 'ACTIVE', '2026-08-27 09:11:40'),
(4, 'STU004', 'Sarah', 'Achieng', 'sarah.achieng@university.ac.ug', '0701000004', 'hash_password_004', 'STUDENT', 'ACTIVE', '2026-08-27 09:11:40'),
(5, 'FAC001', 'Jane', 'Smith', 'jane.smith@university.ac.ug', '0702000001', 'hash_password_005', 'FACULTY', 'ACTIVE', '2026-08-27 09:11:40'),
(6, 'FAC002', 'David', 'Mugisha', 'david.mugisha@university.ac.ug', '0702000002', 'hash_password_006', 'FACULTY', 'ACTIVE', '2026-08-27 09:11:40'),
(7, 'ADM001', 'Robert', 'Kato', 'robert.kato@university.ac.ug', '0703000001', 'hash_password_007', 'ADMIN', 'ACTIVE', '2026-08-27 09:11:40'),
(8, '2401002143 ', 'Basuko ', 'Brendah', 'basukobrendah6@gmail.com', '0743448496', '$2y$10$Hmu74LC4ZGdBISIypDyrPuwxA5pa0F0mTJgZDHP0fHKlzHitptSFi', 'STUDENT', 'ACTIVE', '2026-09-22 13:04:22');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `bookings`
--
ALTER TABLE `bookings`
  ADD PRIMARY KEY (`booking_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `booking_items`
--
ALTER TABLE `booking_items`
  ADD PRIMARY KEY (`booking_item_id`),
  ADD KEY `booking_id` (`booking_id`),
  ADD KEY `resource_id` (`resource_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`notification_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `booking_id` (`booking_id`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`payment_id`),
  ADD UNIQUE KEY `transaction_reference` (`transaction_reference`),
  ADD KEY `booking_id` (`booking_id`);

--
-- Indexes for table `resources`
--
ALTER TABLE `resources`
  ADD PRIMARY KEY (`resource_id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `resource_categories`
--
ALTER TABLE `resource_categories`
  ADD PRIMARY KEY (`category_id`),
  ADD UNIQUE KEY `category_name` (`category_name`);

--
-- Indexes for table `room_bookings`
--
ALTER TABLE `room_bookings`
  ADD PRIMARY KEY (`room_booking_id`),
  ADD UNIQUE KEY `booking_id` (`booking_id`,`room_id`),
  ADD KEY `room_id` (`room_id`);

--
-- Indexes for table `study_rooms`
--
ALTER TABLE `study_rooms`
  ADD PRIMARY KEY (`room_id`),
  ADD UNIQUE KEY `room_name` (`room_name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `student_faculty_id` (`student_faculty_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `bookings`
--
ALTER TABLE `bookings`
  MODIFY `booking_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `booking_items`
--
ALTER TABLE `booking_items`
  MODIFY `booking_item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `notification_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `payment_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `resources`
--
ALTER TABLE `resources`
  MODIFY `resource_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `resource_categories`
--
ALTER TABLE `resource_categories`
  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `room_bookings`
--
ALTER TABLE `room_bookings`
  MODIFY `room_booking_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `study_rooms`
--
ALTER TABLE `study_rooms`
  MODIFY `room_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `bookings`
--
ALTER TABLE `bookings`
  ADD CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `booking_items`
--
ALTER TABLE `booking_items`
  ADD CONSTRAINT `booking_items_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `booking_items_ibfk_2` FOREIGN KEY (`resource_id`) REFERENCES `resources` (`resource_id`) ON UPDATE CASCADE;

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `resources`
--
ALTER TABLE `resources`
  ADD CONSTRAINT `resources_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `resource_categories` (`category_id`) ON UPDATE CASCADE;

--
-- Constraints for table `room_bookings`
--
ALTER TABLE `room_bookings`
  ADD CONSTRAINT `room_bookings_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `room_bookings_ibfk_2` FOREIGN KEY (`room_id`) REFERENCES `study_rooms` (`room_id`) ON UPDATE CASCADE;
--
-- Admin feature tables: book_requests, messages, issued_books, return_requests
--

CREATE TABLE `book_requests` (
  `request_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `author` varchar(255) DEFAULT NULL,
  `isbn` varchar(30) DEFAULT NULL,
  `reason` text DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','FULFILLED') NOT NULL DEFAULT 'PENDING',
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`request_id`),
  KEY `idx_book_requests_user` (`user_id`),
  KEY `idx_book_requests_status` (`status`),
  CONSTRAINT `book_requests_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `messages` (
  `message_id` int(11) NOT NULL AUTO_INCREMENT,
  `sender_id` int(11) NOT NULL,
  `recipient_id` int(11) NOT NULL,
  `subject` varchar(150) NOT NULL,
  `body` text NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`message_id`),
  KEY `idx_messages_sender` (`sender_id`),
  KEY `idx_messages_recipient` (`recipient_id`),
  CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`recipient_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `issued_books` (
  `issue_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `resource_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `issue_date` date NOT NULL,
  `due_date` date NOT NULL,
  `returned_at` date DEFAULT NULL,
  `status` enum('ISSUED','RETURNED','OVERDUE') NOT NULL DEFAULT 'ISSUED',
  `issued_by` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`issue_id`),
  KEY `idx_issued_books_user` (`user_id`),
  KEY `idx_issued_books_resource` (`resource_id`),
  KEY `idx_issued_books_status` (`status`),
  CONSTRAINT `issued_books_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `issued_books_ibfk_2` FOREIGN KEY (`resource_id`) REFERENCES `resources` (`resource_id`) ON UPDATE CASCADE,
  CONSTRAINT `issued_books_ibfk_3` FOREIGN KEY (`issued_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `return_requests` (
  `request_id` int(11) NOT NULL AUTO_INCREMENT,
  `issue_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `requested_date` date DEFAULT NULL,
  `reason` text DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','COMPLETED') NOT NULL DEFAULT 'PENDING',
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`request_id`),
  KEY `idx_return_requests_issue` (`issue_id`),
  KEY `idx_return_requests_user` (`user_id`),
  KEY `idx_return_requests_status` (`status`),
  CONSTRAINT `return_requests_ibfk_1` FOREIGN KEY (`issue_id`) REFERENCES `issued_books` (`issue_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `return_requests_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
