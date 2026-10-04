-- Darshna Vishrolia portfolio demonstration
-- Fictional data only. Run in a fresh SQLite session. Creates a temporary table.
-- Monetary values are USD. Counts refer to the sample, not an employer's data.
CREATE TEMP TABLE demo_kyc_consolidation ("id" TEXT, "branch" TEXT, "document" TEXT, "name" TEXT, "dob" TEXT);
INSERT INTO demo_kyc_consolidation VALUES
('CID-001', 'North', 'DEMO-001', 'Sample Customer 01', '1985-04-12'),
('CID-101', 'East', ' demo-001 ', 'sample customer 01 ', '1985-04-12'),
('CID-002', 'South', 'DEMO-002', 'Sample Customer 02', '1979-08-03'),
('CID-102', 'West', 'DEMO-002', 'Sample Customer 02', '1980-08-03'),
('CID-003', 'West', 'DEMO-003', 'Sample Customer 03', '1990-11-22'),
('CID-103', 'North', 'DEMO-003', 'Sample Customer 03', '1990-11-22'),
('CID-004', 'North', '', 'Sample Customer 04', '1988-02-09'),
('CID-005', 'East', 'DEMO-005', 'Sample Customer 05', '1975-06-17'),
('CID-006', 'South', 'DEMO-006', 'Sample Customer 06', '1992-01-25'),
('CID-106', 'East', 'DEMO-006', 'SAMPLE CUSTOMER 06', '1992-01-25'),
('CID-007', 'West', 'DEMO-007', 'Sample Customer 07', '1983-09-14'),
('CID-008', 'North', 'DEMO-008', 'Sample Customer 08', '1995-12-02'),
('CID-009', 'South', 'DEMO-009', 'Sample Customer 09', ''),
('CID-010', 'East', 'DEMO-010', 'Sample Customer 10', '1987-05-30'),
('CID-011', 'West', 'DEMO-011', 'Sample Customer 11', '1981-07-07'),
('CID-012', 'North', 'DEMO-012', 'Sample Customer 12', '1993-03-19');

-- Analysis
WITH normalized AS (SELECT *, UPPER(TRIM(document)) AS doc_key, UPPER(TRIM(name)) AS name_key FROM demo_kyc_consolidation) SELECT a.id,a.branch,a.document,a.name,a.dob, CASE WHEN a.doc_key='' OR a.name_key='' OR a.dob='' THEN 'Incomplete identity' WHEN EXISTS (SELECT 1 FROM normalized b WHERE b.id<>a.id AND b.doc_key=a.doc_key AND (b.name_key<>a.name_key OR b.dob<>a.dob)) THEN 'Identity conflict' WHEN EXISTS (SELECT 1 FROM normalized b WHERE b.id<>a.id AND b.doc_key=a.doc_key AND b.name_key=a.name_key AND b.dob=a.dob) THEN 'Duplicate candidate' ELSE 'No duplicate found' END AS status FROM normalized a ORDER BY a.id;
