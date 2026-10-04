-- Darshna Vishrolia portfolio demonstration
-- Fictional data only. Run in a fresh SQLite session. Creates a temporary table.
-- Monetary values are USD. Counts refer to the sample, not an employer's data.
CREATE TEMP TABLE demo_budget_reporting ("branch" TEXT, "category" TEXT, "budget" REAL, "actual" REAL);
INSERT INTO demo_budget_reporting VALUES
('North', 'People', 120000, 123000),
('North', 'Premises', 32000, 31500),
('North', 'Technology', 18000, 21000),
('North', 'Operations', 22000, 21400),
('South', 'People', 132000, 134500),
('South', 'Premises', 34500, 34400),
('South', 'Technology', 19800, 22900),
('South', 'Operations', 24300, 24700),
('East', 'People', 144000, 146000),
('East', 'Premises', 37000, 37300),
('East', 'Technology', 21600, 24800),
('East', 'Operations', 26600, 28000),
('West', 'People', 156000, 157500),
('West', 'Premises', 39500, 40200),
('West', 'Technology', 23400, 26700),
('West', 'Operations', 28900, 31300);

-- Analysis
SELECT *, actual-budget AS variance, CASE WHEN budget=0 THEN NULL ELSE (actual-budget)*1.0/budget END AS percent FROM demo_budget_reporting ORDER BY branch, category;
