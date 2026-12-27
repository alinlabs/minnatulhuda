-- Guru Table Schema
DROP TABLE IF EXISTS guru;

CREATE TABLE guru (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idAccount TEXT UNIQUE NOT NULL,
    nama TEXT NOT NULL,
    telpon TEXT,
    email TEXT,
    password TEXT NOT NULL,
    uniquecode TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO guru (idAccount, nama, telpon, email, password, uniquecode) VALUES 
('MHAC-GR-001', 'Teacher Utama', '+628111222333', 'guru@minnatulhuda.com', 'guru123', 'NIP001');
