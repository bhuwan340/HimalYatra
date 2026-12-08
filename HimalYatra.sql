-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Aug 06, 2026 at 01:12 AM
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
-- Database: `HimalYatra`
--
use `HimalYatra`;
-- --------------------------------------------------------

--
-- Table structure for table `bus_stop`
--

CREATE TABLE `bus_stop` (
  `bus_stop_id` int(11) NOT NULL,
  `adderss` varchar(200) DEFAULT NULL,
  `city` varchar(200) DEFAULT NULL,
  `longitude` decimal(9,6) DEFAULT NULL,
  `latitude` decimal(9,6) DEFAULT NULL,
  `contact_no` bigint(20) DEFAULT NULL,
  `name` varchar(200) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `bus_stop`
--

INSERT INTO `bus_stop` (`bus_stop_id`, `adderss`, `city`, `longitude`, `latitude`, `contact_no`, `name`) VALUES
(20, 'test0', 'test0', -1.000000, 1.000000, 232323, 'test0'),
(21, 'test1', 'test1', -1.000000, 1.000000, 1232323, 'test1'),
(22, 'test3', 'test3', -1.000000, 1.000000, 12323233, 'test3');

-- --------------------------------------------------------

--
-- Table structure for table `destination`
--

CREATE TABLE `destination` (
  `destination_id` int(11) NOT NULL,
  `bus_stop_id` int(11) NOT NULL,
  `destination_name` varchar(200) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `hotels`
--

CREATE TABLE `hotels` (
  `hotel_id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `city` varchar(100) NOT NULL,
  `address` varchar(200) NOT NULL,
  `contact` varchar(15) NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `hotel_category` enum('Luxury','Moderate','Budget') NOT NULL,
  `price_category` enum('High','Medium','Low') NOT NULL,
  `min_price` decimal(10,2) NOT NULL,
  `max_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `rating` decimal(2,1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `hotels`
--

INSERT INTO `hotels` (`hotel_id`, `name`, `city`, `address`, `contact`, `latitude`, `longitude`, `description`, `website`, `hotel_category`, `price_category`, `min_price`, `max_price`, `created_at`, `rating`) VALUES
(5, 'test2', 'lalitpur', 'lalitpur', '243243242', 2.00000000, 2.00000000, 'dfadfadfaf;dfajj;fasdf', 'http://localhost:5173/', 'Luxury', 'High', 67.00, 422.00, '2026-07-17 15:25:22', 0.0),
(6, 'aa', 'aaaa', 'aaaaaa', '23434229', 8.00000000, 11.00000000, 'adfadfladlbadlbhfhadjfaf', 'http://localhost:5173/hero', 'Luxury', 'High', 1.00, 1.00, '2026-07-17 15:31:09', 2.3),
(7, 'MyHotel Temporory', 'Kathmandu', 'Address ', '90455634534534', -1.00000000, 1.00000000, 'fdsfsdfsdfsdf', 'http://localhost:5173/asadasd', 'Luxury', 'High', 3000.00, 2998.00, '2026-07-31 12:41:36', 3.4),
(8, 'MyHotel Temporory', 'Kathmandu', 'Address ', '90455634534534', -1.00000000, 1.00000000, 'fdsfsdfsdfsdf', 'http://localhost:5173/asadasd', 'Luxury', 'High', 3000.00, 2998.00, '2026-07-31 12:42:53', 3.4),
(10, 'test2', 'KTM', 'KTM ', '232', -22.00000000, -6.00000000, 'dfdsfajd;adjff', 'http://localhost:5173/vasjd', 'Luxury', 'High', 23.00, 22.00, '2026-07-31 15:41:23', 0.3);

-- --------------------------------------------------------

--
-- Table structure for table `hotel_images`
--

CREATE TABLE `hotel_images` (
  `image_id` int(11) NOT NULL,
  `hotel_id` int(11) NOT NULL,
  `image_url` varchar(500) NOT NULL,
  `public_id` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `hotel_images`
--

INSERT INTO `hotel_images` (`image_id`, `hotel_id`, `image_url`, `public_id`, `created_at`) VALUES
(11, 5, 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1784301923/hotel-image/xkycd800gue4co0msilb.png', 'hotel-image/xkycd800gue4co0msilb', '2026-07-17 15:25:27'),
(12, 5, 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1784301927/hotel-image/wihk1lrvp3jwihzarpzy.png', 'hotel-image/wihk1lrvp3jwihzarpzy', '2026-07-17 15:25:27'),
(13, 6, 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1784302272/hotel-image/uiy8fhwypmvmsgk0wjzx.png', 'hotel-image/uiy8fhwypmvmsgk0wjzx', '2026-07-17 15:31:15'),
(14, 6, 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1784302274/hotel-image/nxngmp3g4lzllgakydg1.png', 'hotel-image/nxngmp3g4lzllgakydg1', '2026-07-17 15:31:15'),
(15, 8, 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1785501776/hotel-image/smyo4zmu0va7id1ienk8.png', 'hotel-image/smyo4zmu0va7id1ienk8', '2026-07-31 12:42:58'),
(16, 8, 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1785501778/hotel-image/cx4jpocozwaxfd9dxjk3.png', 'hotel-image/cx4jpocozwaxfd9dxjk3', '2026-07-31 12:42:58'),
(17, 10, 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1785512486/hotel-image/ndvc1x01ehlmgwtxsi5l.png', 'hotel-image/ndvc1x01ehlmgwtxsi5l', '2026-07-31 15:41:28'),
(18, 10, 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1785512487/hotel-image/rdhtqv9hlss9wzcwnfyi.png', 'hotel-image/rdhtqv9hlss9wzcwnfyi', '2026-07-31 15:41:28');

-- --------------------------------------------------------

--
-- Table structure for table `hotel_reviews`
--

CREATE TABLE `hotel_reviews` (
  `review_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `hotel_id` int(11) NOT NULL,
  `rating` tinyint(4) NOT NULL CHECK (`rating` between 1 and 5),
  `comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `hotel_reviews`
--

INSERT INTO `hotel_reviews` (`review_id`, `user_id`, `hotel_id`, `rating`, `comment`, `created_at`, `updated_at`) VALUES
(2, 16, 8, 5, 'Very clean rooms and friendly staff.', '2026-08-05 22:43:18', '2026-08-05 22:43:18'),
(3, 16, 10, 5, 'just Testing.', '2026-08-05 22:47:35', '2026-08-05 22:47:35');

-- --------------------------------------------------------

--
-- Table structure for table `otp`
--

CREATE TABLE `otp` (
  `otp_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `otp_code` varchar(6) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `expires_at` timestamp NOT NULL DEFAULT (current_timestamp() + interval 3 hour)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `otp`
--

INSERT INTO `otp` (`otp_id`, `user_id`, `otp_code`, `created_at`, `expires_at`) VALUES
(4, 16, '792337', '2026-08-05 04:43:00', '2026-08-05 07:43:00');

-- --------------------------------------------------------

--
-- Table structure for table `place`
--

CREATE TABLE `place` (
  `place_id` int(11) NOT NULL,
  `name` varchar(200) NOT NULL,
  `address` varchar(200) NOT NULL,
  `longitude` decimal(9,6) NOT NULL,
  `latitude` decimal(9,6) NOT NULL,
  `city` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `rating` decimal(2,1) NOT NULL,
  `category` varchar(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `place`
--

INSERT INTO `place` (`place_id`, `name`, `address`, `longitude`, `latitude`, `city`, `description`, `rating`, `category`) VALUES
(26, 'Chitwon', 'Chitwon', 23.000000, 23.000000, 'Chitwon', 'fdfsdasdfsdfsadf', 0.0, ''),
(27, 'chirtwon', 'chirtwon', 1.000000, 1.000000, 'chirtwon', 'sadasdasdasdasd', 1.0, '');

-- --------------------------------------------------------

--
-- Table structure for table `place_images`
--

CREATE TABLE `place_images` (
  `image_id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `public_id` varchar(255) NOT NULL,
  `image_url` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `place_images`
--

INSERT INTO `place_images` (`image_id`, `place_id`, `public_id`, `image_url`) VALUES
(29, 26, 'place_images/fzm2dpu73r3q6lrwfydm', 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1784176322/place_images/fzm2dpu73r3q6lrwfydm.png'),
(30, 26, 'place_images/o0rvkzdi9pqdebephlys', 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1784176323/place_images/o0rvkzdi9pqdebephlys.png'),
(31, 27, 'place_images/iuzljhlgqzhfrkyjtmro', 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1785513371/place_images/iuzljhlgqzhfrkyjtmro.png'),
(32, 27, 'place_images/fdjaegkynhmlzknqlppr', 'https://res.cloudinary.com/dxs0xfv4d/image/upload/v1785513372/place_images/fdjaegkynhmlzknqlppr.png');

-- --------------------------------------------------------

--
-- Table structure for table `place_reviews`
--

CREATE TABLE `place_reviews` (
  `review_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `rating` tinyint(4) NOT NULL CHECK (`rating` between 1 and 5),
  `comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `settings`
--

CREATE TABLE `settings` (
  `setting_id` int(11) NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` varchar(500) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `settings`
--

INSERT INTO `settings` (`setting_id`, `setting_key`, `setting_value`, `description`, `updated_at`) VALUES
(1, 'site_name', 'HimalYatra', 'Website display name', '2026-08-05 20:18:05'),
(2, 'contact_email', 'namaste@himalyatra.com', 'Public contact email', '2026-08-05 20:18:05'),
(3, 'contact_phone', '+977 1 400 0000', 'Public contact phone', '2026-08-05 20:18:05'),
(4, 'currency', 'NPR', 'Display currency code', '2026-08-05 20:18:05'),
(5, 'currency_symbol', 'रू', 'Display currency symbol', '2026-08-05 20:18:05'),
(6, 'map_tile_url', 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', 'Leaflet tile URL', '2026-08-05 20:18:05'),
(7, 'about_text', 'Plan your Himalayan journey with curated hotels, places and bus routes across Nepal.', 'About section text', '2026-08-05 20:18:05');

-- --------------------------------------------------------

--
-- Table structure for table `trips`
--

CREATE TABLE `trips` (
  `trip_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `trip_name` varchar(100) NOT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `estimated_time` varchar(50) DEFAULT NULL,
  `estimated_budget` decimal(10,2) DEFAULT NULL,
  `status` enum('planned','ongoing','completed','cancelled') DEFAULT 'planned',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `trips`
--

INSERT INTO `trips` (`trip_id`, `user_id`, `trip_name`, `start_date`, `end_date`, `estimated_time`, `estimated_budget`, `status`, `created_at`, `updated_at`) VALUES
(3, 16, 'bhuwon trip', '2026-08-21', '2026-08-26', '7 day', 50000.00, 'planned', '2026-08-05 19:43:38', '2026-08-05 19:43:38');

-- --------------------------------------------------------

--
-- Table structure for table `trip_bus_stops`
--

CREATE TABLE `trip_bus_stops` (
  `id` int(11) NOT NULL,
  `trip_id` int(11) NOT NULL,
  `bus_stop_id` int(11) NOT NULL,
  `stop_order` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `trip_hotels`
--

CREATE TABLE `trip_hotels` (
  `id` int(11) NOT NULL,
  `trip_id` int(11) NOT NULL,
  `hotel_id` int(11) NOT NULL,
  `check_in` date DEFAULT NULL,
  `check_out` date DEFAULT NULL,
  `visit_order` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `trip_hotels`
--

INSERT INTO `trip_hotels` (`id`, `trip_id`, `hotel_id`, `check_in`, `check_out`, `visit_order`) VALUES
(1, 3, 8, '2026-08-04', '2026-08-18', 1);

-- --------------------------------------------------------

--
-- Table structure for table `trip_places`
--

CREATE TABLE `trip_places` (
  `id` int(11) NOT NULL,
  `trip_id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `visit_order` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `trip_places`
--

INSERT INTO `trip_places` (`id`, `trip_id`, `place_id`, `visit_order`) VALUES
(1, 3, 27, 1);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(200) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `country` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `role` enum('user','admin') NOT NULL DEFAULT 'user'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `country`, `created_at`, `role`) VALUES
(7, 'Sushil Nepal', 'nepal000@gmail.com', '$2b$10$yppbo9nfPwARD3N9EzMEQOXbhsAdwClqHDDjGdmfS9685sRBXXRSC', 'Nepal', '2026-07-16 16:43:11', 'user'),
(12, 'Hari', 'Hari', '$2b$10$uNXYYzeOsFNaFCxlEs2Ql.uGl4ULuXzPdvTU2Ct1rbbdNbgXKx5uy', 'Hari', '2026-07-31 12:47:48', 'user'),
(13, 'sushil', 'sushil.241528@ncit.edu.np', '$2b$10$CdokCOZyyQL4IX8uLCHR1.1zyJ/Wh3whmogIlpo1hACN78YeALRaW', 'nepal', '2026-08-02 03:19:59', 'user'),
(16, 'Bhuwon K.C', 'bhuwan.241505@ncit.edu.np', '$2b$10$NMGaWSaeRjqkyB6Isc8kHOixoj1oqTArNUZ/EWRqfEcxMVenKd/PO', 'Nepal', '2026-08-05 04:12:35', 'user'),
(17, 'Sushil Nepal', 'nepalsushil000@gmail.com', '$2b$10$XyIk/5FoaAIRfGJtwmOyeO6Z6YVVZhuCvnl.b/ojWACcmIjQljhKO', 'Nepal', '2026-08-05 22:51:55', 'admin');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `bus_stop`
--
ALTER TABLE `bus_stop`
  ADD PRIMARY KEY (`bus_stop_id`);

--
-- Indexes for table `destination`
--
ALTER TABLE `destination`
  ADD PRIMARY KEY (`destination_id`),
  ADD KEY `fk_destination_bus_stop` (`bus_stop_id`);

--
-- Indexes for table `hotels`
--
ALTER TABLE `hotels`
  ADD PRIMARY KEY (`hotel_id`);

--
-- Indexes for table `hotel_images`
--
ALTER TABLE `hotel_images`
  ADD PRIMARY KEY (`image_id`),
  ADD KEY `hotel_id` (`hotel_id`);

--
-- Indexes for table `hotel_reviews`
--
ALTER TABLE `hotel_reviews`
  ADD PRIMARY KEY (`review_id`),
  ADD UNIQUE KEY `one_review_per_user` (`user_id`,`hotel_id`);

--
-- Indexes for table `otp`
--
ALTER TABLE `otp`
  ADD PRIMARY KEY (`otp_id`),
  ADD KEY `fk_otp_user` (`user_id`);

--
-- Indexes for table `place`
--
ALTER TABLE `place`
  ADD PRIMARY KEY (`place_id`);

--
-- Indexes for table `place_images`
--
ALTER TABLE `place_images`
  ADD PRIMARY KEY (`image_id`),
  ADD KEY `place_id` (`place_id`);

--
-- Indexes for table `place_reviews`
--
ALTER TABLE `place_reviews`
  ADD PRIMARY KEY (`review_id`),
  ADD UNIQUE KEY `one_review_per_user` (`user_id`,`place_id`);

--
-- Indexes for table `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`setting_id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`);

--
-- Indexes for table `trips`
--
ALTER TABLE `trips`
  ADD PRIMARY KEY (`trip_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `trip_bus_stops`
--
ALTER TABLE `trip_bus_stops`
  ADD PRIMARY KEY (`id`),
  ADD KEY `trip_id` (`trip_id`),
  ADD KEY `bus_stop_id` (`bus_stop_id`);

--
-- Indexes for table `trip_hotels`
--
ALTER TABLE `trip_hotels`
  ADD PRIMARY KEY (`id`),
  ADD KEY `trip_id` (`trip_id`),
  ADD KEY `hotel_id` (`hotel_id`);

--
-- Indexes for table `trip_places`
--
ALTER TABLE `trip_places`
  ADD PRIMARY KEY (`id`),
  ADD KEY `trip_id` (`trip_id`),
  ADD KEY `place_id` (`place_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `bus_stop`
--
ALTER TABLE `bus_stop`
  MODIFY `bus_stop_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `destination`
--
ALTER TABLE `destination`
  MODIFY `destination_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `hotels`
--
ALTER TABLE `hotels`
  MODIFY `hotel_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `hotel_images`
--
ALTER TABLE `hotel_images`
  MODIFY `image_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `hotel_reviews`
--
ALTER TABLE `hotel_reviews`
  MODIFY `review_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `otp`
--
ALTER TABLE `otp`
  MODIFY `otp_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `place`
--
ALTER TABLE `place`
  MODIFY `place_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `place_images`
--
ALTER TABLE `place_images`
  MODIFY `image_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `place_reviews`
--
ALTER TABLE `place_reviews`
  MODIFY `review_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `settings`
--
ALTER TABLE `settings`
  MODIFY `setting_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `trips`
--
ALTER TABLE `trips`
  MODIFY `trip_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `trip_bus_stops`
--
ALTER TABLE `trip_bus_stops`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `trip_hotels`
--
ALTER TABLE `trip_hotels`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `trip_places`
--
ALTER TABLE `trip_places`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `destination`
--
ALTER TABLE `destination`
  ADD CONSTRAINT `fk_destination_bus_stop` FOREIGN KEY (`bus_stop_id`) REFERENCES `bus_stop` (`bus_stop_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `hotel_images`
--
ALTER TABLE `hotel_images`
  ADD CONSTRAINT `hotel_images_ibfk_1` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`hotel_id`) ON DELETE CASCADE;

--
-- Constraints for table `otp`
--
ALTER TABLE `otp`
  ADD CONSTRAINT `fk_otp_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_images`
--
ALTER TABLE `place_images`
  ADD CONSTRAINT `place_images_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `place` (`place_id`) ON DELETE CASCADE;

--
-- Constraints for table `trips`
--
ALTER TABLE `trips`
  ADD CONSTRAINT `trips_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `trip_bus_stops`
--
ALTER TABLE `trip_bus_stops`
  ADD CONSTRAINT `trip_bus_stops_ibfk_1` FOREIGN KEY (`trip_id`) REFERENCES `trips` (`trip_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `trip_bus_stops_ibfk_2` FOREIGN KEY (`bus_stop_id`) REFERENCES `bus_stop` (`bus_stop_id`);

--
-- Constraints for table `trip_hotels`
--
ALTER TABLE `trip_hotels`
  ADD CONSTRAINT `trip_hotels_ibfk_1` FOREIGN KEY (`trip_id`) REFERENCES `trips` (`trip_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `trip_hotels_ibfk_2` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`hotel_id`);

--
-- Constraints for table `trip_places`
--
ALTER TABLE `trip_places`
  ADD CONSTRAINT `trip_places_ibfk_1` FOREIGN KEY (`trip_id`) REFERENCES `trips` (`trip_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `trip_places_ibfk_2` FOREIGN KEY (`place_id`) REFERENCES `place` (`place_id`);
COMMIT;


/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
