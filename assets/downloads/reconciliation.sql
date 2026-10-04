-- Darshna Vishrolia portfolio demonstration
-- Fictional data only. Run in a fresh SQLite session. Creates a temporary table.
-- Monetary values are USD. Counts refer to the sample, not an employer's data.
CREATE TEMP TABLE demo_reconciliation ("id" TEXT, "branch" TEXT, "expected" REAL, "posted" REAL);
INSERT INTO demo_reconciliation VALUES
('TX-001', 'North', 15, 15),
('TX-002', 'North', 25, 30),
('TX-003', 'North', 10, 10),
('TX-004', 'North', 20, NULL),
('TX-005', 'South', 15, 15),
('TX-006', 'South', 25, 25),
('TX-007', 'South', 10, 5),
('TX-008', 'South', 0, 0),
('TX-009', 'East', 20, 20),
('TX-010', 'East', 15, NULL),
('TX-011', 'East', 25, 25),
('TX-012', 'East', 10, 10),
('TX-013', 'West', 15, 20),
('TX-014', 'West', 20, 20),
('TX-015', 'West', 25, 25),
('TX-016', 'West', 10, 10);

-- Analysis
SELECT *, CASE WHEN expected IS NULL OR posted IS NULL THEN NULL ELSE ROUND(posted-expected,2) END AS variance, CASE WHEN expected IS NULL THEN 'Missing expectation' WHEN posted IS NULL THEN 'Missing posting' WHEN ROUND(posted-expected,2)=0 THEN 'Matched' ELSE 'Amount mismatch' END AS status FROM demo_reconciliation ORDER BY id;
