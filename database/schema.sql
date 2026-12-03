-- =====================================================
-- DevTasks API
-- Database schema
-- MySQL 9.7+
-- =====================================================

CREATE DATABASE IF NOT EXISTS devtasks
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE devtasks;

-- =====================================================
-- Projects
-- =====================================================

CREATE TABLE IF NOT EXISTS projects (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description TEXT NULL,
    status ENUM('active', 'completed', 'paused')
        NOT NULL DEFAULT 'active',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);