CREATE TABLE `categories` (
	`id` varchar(64) NOT NULL,
	`label` varchar(120) NOT NULL,
	`country` varchar(120) NOT NULL,
	`flag` varchar(16) NOT NULL,
	`image` text NOT NULL,
	`isDemo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `favorites` (
	`userId` int NOT NULL,
	`restaurantId` varchar(96) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favorites_user_restaurant_pk` PRIMARY KEY(`userId`,`restaurantId`)
);
--> statement-breakpoint
CREATE TABLE `menu_items` (
	`id` varchar(128) NOT NULL,
	`restaurantId` varchar(96) NOT NULL,
	`name` varchar(191) NOT NULL,
	`section` varchar(64) NOT NULL,
	`price` int NOT NULL,
	`image` text NOT NULL,
	`descriptionKey` varchar(120) NOT NULL,
	`dietaryVerified` boolean NOT NULL DEFAULT false,
	`isDemo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `menu_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reservation_slot_capacity` (
	`restaurantId` varchar(96) NOT NULL,
	`reservationDate` varchar(10) NOT NULL,
	`reservationTime` varchar(5) NOT NULL,
	`capacity` int NOT NULL DEFAULT 20,
	`bookedGuests` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reservation_slot_capacity_pk` PRIMARY KEY(`restaurantId`,`reservationDate`,`reservationTime`)
);
--> statement-breakpoint
CREATE TABLE `reservations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`restaurantId` varchar(96) NOT NULL,
	`reservationDate` varchar(10) NOT NULL,
	`reservationTime` varchar(5) NOT NULL,
	`guests` int NOT NULL,
	`contactName` varchar(191) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(64),
	`requests` text,
	`status` enum('confirmed','cancelled') NOT NULL DEFAULT 'confirmed',
	`activeKey` varchar(255),
	`idempotencyKey` varchar(128) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`cancelledAt` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reservations_id` PRIMARY KEY(`id`),
	CONSTRAINT `reservations_activeKey_unique` UNIQUE(`activeKey`),
	CONSTRAINT `reservations_user_idempotency_unique` UNIQUE(`userId`,`idempotencyKey`)
);
--> statement-breakpoint
CREATE TABLE `restaurants` (
	`id` varchar(96) NOT NULL,
	`categoryId` varchar(64) NOT NULL,
	`name` varchar(191) NOT NULL,
	`cuisine` varchar(120) NOT NULL,
	`image` text NOT NULL,
	`imagesJson` text NOT NULL,
	`priceMin` int NOT NULL,
	`priceMax` int NOT NULL,
	`atmosphere` varchar(64) NOT NULL,
	`dishesJson` text NOT NULL,
	`isDemo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `restaurants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`restaurantId` varchar(96) NOT NULL,
	`rating` int NOT NULL,
	`body` text NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`),
	CONSTRAINT `reviews_one_per_user_restaurant_unique` UNIQUE(`userId`,`restaurantId`)
);
--> statement-breakpoint
ALTER TABLE `favorites` ADD CONSTRAINT `favorites_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `favorites` ADD CONSTRAINT `favorites_restaurantId_restaurants_id_fk` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `menu_items` ADD CONSTRAINT `menu_items_restaurantId_restaurants_id_fk` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `reservation_slot_capacity` ADD CONSTRAINT `reservation_slot_capacity_restaurantId_restaurants_id_fk` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_restaurantId_restaurants_id_fk` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `restaurants` ADD CONSTRAINT `restaurants_categoryId_categories_id_fk` FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_restaurantId_restaurants_id_fk` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX `favorites_restaurant_idx` ON `favorites` (`restaurantId`);--> statement-breakpoint
CREATE INDEX `menu_items_restaurant_section_idx` ON `menu_items` (`restaurantId`,`section`);--> statement-breakpoint
CREATE INDEX `reservation_slot_capacity_date_idx` ON `reservation_slot_capacity` (`reservationDate`,`reservationTime`);--> statement-breakpoint
CREATE INDEX `reservations_user_date_idx` ON `reservations` (`userId`,`reservationDate`,`reservationTime`);--> statement-breakpoint
CREATE INDEX `reservations_restaurant_slot_idx` ON `reservations` (`restaurantId`,`reservationDate`,`reservationTime`);--> statement-breakpoint
CREATE INDEX `reservations_status_idx` ON `reservations` (`status`);--> statement-breakpoint
CREATE INDEX `restaurants_category_idx` ON `restaurants` (`categoryId`);--> statement-breakpoint
CREATE INDEX `restaurants_cuisine_idx` ON `restaurants` (`cuisine`);--> statement-breakpoint
CREATE INDEX `restaurants_price_idx` ON `restaurants` (`priceMin`,`priceMax`);--> statement-breakpoint
CREATE INDEX `reviews_restaurant_status_created_idx` ON `reviews` (`restaurantId`,`status`,`createdAt`);--> statement-breakpoint
CREATE INDEX `reviews_user_created_idx` ON `reviews` (`userId`,`createdAt`);