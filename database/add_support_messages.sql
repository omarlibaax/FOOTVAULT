-- KICKZONE: the Contact us page and the messages customers send to the admin.
-- Adds one table and longer notifications. Orders, customers and products are kept. Safe to run more than once.
USE kickzone_db;
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS support_messages (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NULL COMMENT 'NULL = sent without an account',
  name         VARCHAR(120)  NOT NULL,
  email        VARCHAR(190)  NOT NULL,
  phone        VARCHAR(30)   NOT NULL DEFAULT '',
  topic        ENUM('problem','order','product','other') NOT NULL DEFAULT 'other',
  order_number VARCHAR(30)   NOT NULL DEFAULT '',
  message      VARCHAR(1000) NOT NULL,
  page         VARCHAR(200)  NOT NULL DEFAULT '' COMMENT 'where the error happened',
  error_text   VARCHAR(300)  NOT NULL DEFAULT '' COMMENT 'the error the customer saw',
  status       ENUM('new','done') NOT NULL DEFAULT 'new',
  reply        VARCHAR(500)  NOT NULL DEFAULT '',
  replied_at   TIMESTAMP NULL DEFAULT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_support_status (status, id),
  KEY idx_support_user (user_id, id),
  CONSTRAINT fk_support_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The admin's answer is sent as a notification, so it needs more room than an order update.
ALTER TABLE notifications MODIFY message VARCHAR(600) NOT NULL;
