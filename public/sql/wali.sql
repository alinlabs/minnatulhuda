-- Wali Table Schema
DROP TABLE IF EXISTS wali;

CREATE TABLE wali (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idAccount TEXT UNIQUE NOT NULL,
    nama TEXT NOT NULL,
    telpon TEXT,
    email TEXT,
    password TEXT NOT NULL,
    uniquecode TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO wali (idAccount, nama, telpon, email, password, uniquecode) VALUES 
('MHAC-WS-001', 'Ahmad Wali', '+6281987654321', 'wali@example.com', 'wali123', 'NISN001');
