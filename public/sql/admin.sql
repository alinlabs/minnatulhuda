-- Admin Table Schema
DROP TABLE IF EXISTS admin;

CREATE TABLE admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idAccount TEXT UNIQUE NOT NULL,
    nama TEXT NOT NULL,
    telpon TEXT,
    email TEXT,
    password TEXT NOT NULL,
    uniquecode TEXT,
    akses TEXT DEFAULT '["super"]',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO admin (idAccount, nama, telpon, email, password, uniquecode, akses) VALUES 
('MHAC-AD-001', 'Admin Utama', '+6281234567890', 'admin@minnatulhuda.com', 'admin123', 'ADM001', '["super"]'),
('MHAC-AD-002', 'Admin MI', '+6281234567891', 'miadmin@minnatulhuda.com', 'miadmin', 'ADM002', '["mi"]'),
('MHAC-AD-003', 'Admin MTs', '+6281234567892', 'mtsadmin@minnatulhuda.com', 'mtsadmin', 'ADM003', '["mts"]'),
('MHAC-AD-004', 'Admin SMP BP', '+6281234567893', 'smpbpadmin@minnatulhuda.com', 'smpbpadmin', 'ADM004', '["smpbp"]'),
('MHAC-AD-005', 'Admin MA', '+6281234567894', 'maadmin@minnatulhuda.com', 'maadmin', 'ADM005', '["ma"]'),
('MHAC-AD-006', 'Admin SMK', '+6281234567895', 'smkadmin@minnatulhuda.com', 'smkadmin', 'ADM006', '["smk"]');
