-- Simulated payments, seven-step delivery tracking and in-app notifications.
-- Adds columns and tables only: existing orders, customers and products are kept.
-- Safe to run more than once. Needs MariaDB 10.4+ (the version in XAMPP).
USE footvault_db;
SET NAMES utf8mb4;

-- evc_demo and waafi_demo are SIMULATED. No payment company is contacted and no money moves.
ALTER TABLE orders
  MODIFY payment_method ENUM('cod','online','evc_demo','waafi_demo') NOT NULL,
  MODIFY order_status   ENUM('pending','confirmed','processing','packed','shipped','out_for_delivery','delivered','cancelled') NOT NULL DEFAULT 'pending';

ALTER TABLE payments
  MODIFY payment_method VARCHAR(30) NOT NULL COMMENT 'cod, evc_demo, waafi_demo or stripe',
  ADD COLUMN IF NOT EXISTS is_demo        TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '1 = simulated, no money moved' AFTER payment_method,
  ADD COLUMN IF NOT EXISTS payer_phone    VARCHAR(30)  NOT NULL DEFAULT '' AFTER amount,
  ADD COLUMN IF NOT EXISTS failure_reason VARCHAR(160) NOT NULL DEFAULT '' AFTER payment_status,
  ADD COLUMN IF NOT EXISTS updated_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- One row for every status an order has had.
CREATE TABLE IF NOT EXISTS order_status_history (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id     INT UNSIGNED NOT NULL,
  order_status ENUM('pending','confirmed','processing','packed','shipped','out_for_delivery','delivered','cancelled') NOT NULL,
  note         VARCHAR(255) NOT NULL DEFAULT '',
  changed_by   INT UNSIGNED NULL COMMENT 'admin who made the change, NULL = customer or system',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_history_order (order_id, id),
  CONSTRAINT fk_history_order FOREIGN KEY (order_id)   REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_history_user  FOREIGN KEY (changed_by) REFERENCES users(id)  ON DELETE SET NULL
) ENGINE=InnoDB;

-- Orders from before this table existed start with their current status.
INSERT INTO order_status_history (order_id, order_status, created_at)
SELECT o.id, o.order_status, o.created_at FROM orders o
WHERE NOT EXISTS (SELECT 1 FROM order_status_history h WHERE h.order_id = o.id);

CREATE TABLE IF NOT EXISTS notifications (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  order_id   INT UNSIGNED NULL,
  title      VARCHAR(120) NOT NULL,
  message    VARCHAR(255) NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notifications_user (user_id, is_read, id),
  CONSTRAINT fk_notifications_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  CONSTRAINT fk_notifications_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;
