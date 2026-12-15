CREATE DATABASE IF NOT EXISTS complaint_management;
USE complaint_management;

CREATE TABLE IF NOT EXISTS users (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 full_name VARCHAR(120) NOT NULL,
 email VARCHAR(180) NOT NULL UNIQUE,
 password VARCHAR(255) NOT NULL,
 role ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS complaints (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 user_id BIGINT NOT NULL,
 title VARCHAR(180) NOT NULL,
 description TEXT NOT NULL,
 location VARCHAR(255),
 category VARCHAR(80) NOT NULL DEFAULT 'OTHER',
 priority VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
 suggested_department VARCHAR(120) NOT NULL DEFAULT 'General Department',
 ai_summary TEXT,
 status ENUM('SUBMITTED','IN_PROGRESS','RESOLVED','REJECTED') NOT NULL DEFAULT 'SUBMITTED',
 admin_remarks TEXT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_user FOREIGN KEY(user_id) REFERENCES users(id),
 INDEX idx_status(status), INDEX idx_priority(priority), INDEX idx_user(user_id)
);

-- Create an account in the app, then promote it:
-- UPDATE users SET role='ADMIN' WHERE email='admin@example.com';

SELECT * FROM users;
SELECT * FROM complaints ORDER BY created_at DESC;
SELECT status, COUNT(*) AS total FROM complaints GROUP BY status;
SELECT category, COUNT(*) AS total FROM complaints GROUP BY category;
SELECT priority, COUNT(*) AS total FROM complaints GROUP BY priority;
