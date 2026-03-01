-- =============================================
-- Cloud CRUD App — Database Setup
-- =============================================

-- Buat database
CREATE DATABASE IF NOT EXISTS cloud_crud_db;
USE cloud_crud_db;

-- Buat tabel items
CREATE TABLE items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Data contoh (opsional)
INSERT INTO items (name, description, price) VALUES
  ('Laptop Asus', 'Laptop gaming dengan RTX 4060', 15000000.00),
  ('Mouse Logitech', 'Mouse wireless ergonomis', 350000.00),
  ('Keyboard Mechanical', 'Keyboard RGB mechanical blue switch', 750000.00),
  ('Monitor Samsung', 'Monitor 27 inch 4K IPS', 5500000.00),
  ('Headset Sony', 'Headset wireless noise cancelling', 2800000.00);
