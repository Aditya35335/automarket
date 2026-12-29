CREATE DATABASE automarket;
USE automarket;

CREATE TABLE users(
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100),
email VARCHAR(100),
password VARCHAR(255)
);

CREATE TABLE vehicles(
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100),
price INT,
type VARCHAR(50),
description TEXT,
address TEXT,
phone VARCHAR(20),
image VARCHAR(200),
rating FLOAT DEFAULT 0
);

CREATE TABLE wishlist(
id INT AUTO_INCREMENT PRIMARY KEY,
user_id INT,
vehicle_id INT
);

CREATE TABLE messages(
id INT AUTO_INCREMENT PRIMARY KEY,
vehicle_id INT,
sender VARCHAR(100),
message TEXT
);