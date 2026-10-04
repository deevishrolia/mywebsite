-- Darshna Vishrolia portfolio demonstration
-- Fictional data only. Run in a fresh SQLite session. Creates a temporary table.
-- Monetary values are USD. Counts refer to the sample, not an employer's data.
CREATE TEMP TABLE demo_internal_controls ("id" TEXT, "branch" TEXT, "control" TEXT, "risk" TEXT, "evidence" TEXT, "action" TEXT, "retest" TEXT, "owner" TEXT, "due" TEXT, "finding" TEXT, "recommendation" TEXT);
INSERT INTO demo_internal_controls VALUES
('CTL-01', 'North', 'Dual approval', 'High', 'No', 'In progress', 'Pending', 'Branch operations', '2026-09-25', 'Approval evidence was missing for a sampled adjustment.', 'Obtain the approval trail and retest the exception.'),
('CTL-02', 'North', 'Daily reconciliation', 'Medium', 'Yes', 'Complete', 'Pass', 'Finance operations', '2026-09-26', 'Reconciliation was late; the corrective schedule has been retested.', 'Retain the revised schedule and follow-up evidence.'),
('CTL-03', 'North', 'Access review', 'High', 'Yes', 'Complete', 'Pending', 'IT controls', '2026-10-05', 'Access review was completed after the review deadline.', 'Independently retest the updated access-review process.'),
('CTL-04', 'South', 'Dual approval', 'High', 'Yes', 'Complete', 'Pass', 'Branch operations', '2026-09-23', 'Approval routing was corrected and independently retested.', 'Retain signed approval and retest evidence.'),
('CTL-05', 'South', 'Daily reconciliation', 'Medium', 'Yes', 'In progress', 'Pending', 'Finance operations', '2026-10-03', 'Two reconciliation differences need supporting documents.', 'Resolve the differences and document reviewer sign-off.'),
('CTL-06', 'South', 'Access review', 'High', 'No', 'Not started', 'Pending', 'IT controls', '2026-09-28', 'Evidence of the quarterly access review was unavailable.', 'Collect the review evidence and investigate the gap.'),
('CTL-07', 'East', 'Dual approval', 'High', 'Yes', 'Complete', 'Pass', 'Branch operations', '2026-09-24', 'A missing approver configuration was corrected and retested.', 'Monitor the next approval cycle.'),
('CTL-08', 'East', 'Daily reconciliation', 'Medium', 'Yes', 'Complete', 'Fail', 'Finance operations', '2026-09-29', 'The retest found an unreconciled balance after remediation.', 'Reopen the corrective action and repeat testing.'),
('CTL-09', 'East', 'Access review', 'High', 'Yes', 'In progress', 'Pending', 'IT controls', '2026-10-07', 'Review ownership was not documented.', 'Assign a review owner and complete the review.'),
('CTL-10', 'West', 'Dual approval', 'High', 'Yes', 'Complete', 'Pass', 'Branch operations', '2026-09-26', 'The approval checklist was corrected and retested.', 'Retain checklist evidence.'),
('CTL-11', 'West', 'Daily reconciliation', 'Medium', 'Yes', 'Complete', 'Pass', 'Finance operations', '2026-09-27', 'Reconciliation evidence is complete and retested.', 'Maintain the daily review schedule.'),
('CTL-12', 'West', 'Access review', 'High', 'Yes', 'Complete', 'Pending', 'IT controls', '2026-10-02', 'Access removals are documented; independent retesting is pending.', 'Complete the independent retest before closure.');

-- Analysis
WITH classified AS (SELECT *, CASE WHEN evidence<>'Yes' THEN 'Evidence required' WHEN retest='Fail' THEN 'Retest failed' WHEN action='Complete' AND retest='Pass' THEN 'Closed' WHEN action='Complete' THEN 'Awaiting retest' ELSE 'Open' END AS status FROM demo_internal_controls) SELECT *, CASE WHEN status<>'Closed' AND due<'2026-09-30' THEN 1 ELSE 0 END AS overdue FROM classified ORDER BY id;
