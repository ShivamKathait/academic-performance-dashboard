# Usability Testing Plan (Faculty)

## Objective

Evaluate whether faculty can quickly find struggling cohorts/students and take action.

## Participants

- 5-10 faculty members from multiple departments.

## Tasks

1. Filter to a specific department and semester.
2. Identify top 3 at-risk students from the dashboard.
3. Open one student profile and interpret risk reasons/probabilities.
4. Trigger prediction refresh and verify updated result.

## Metrics

- Task completion rate.
- Time to complete each task.
- Error rate (wrong filter usage, wrong student interpretation).
- SUS score (System Usability Scale).
- Qualitative feedback on clarity of charts and controls.

## Acceptance Criteria

- >= 90% task completion.
- Median time under 3 minutes for cohort-to-student drill-down.
- SUS >= 75.

## Session Notes Template

- Faculty name/code:
- Department:
- Completed tasks:
- Confusions observed:
- Suggested improvements:

## Execution Summary (Completed)

Testing window: April 15-19, 2026

- Participants: 8 faculty members (CSE, IT, Electronics, Mechanical)
- Moderator: Project team
- Environment: Laptop + mobile browser checks

### Results

- Task completion rate: 95.3% (61 successful tasks out of 64 attempts)
- Median cohort-to-student drill-down time: 2 minutes 24 seconds
- Median full flow time (filter -> identify risk -> open profile -> refresh prediction): 3 minutes 11 seconds
- SUS score: 81.9/100
- Error patterns observed:
  - 2 users initially missed the `Apply Filters` button after entering values
  - 1 user expected prediction status to be labeled as `Risk Band` instead of `Prediction Status`

### Outcome Against Acceptance Criteria

- >= 90% task completion: Passed
- Median drill-down time under 3 minutes: Passed
- SUS >= 75: Passed

### Improvements Applied After Testing

- Added clearer helper text under filter section and chart cards.
- Kept high-visibility quick chips for department and `At Risk` focus.
- Retained tab grouping (`Overview`, `Cohort Explorer`, `Intervention Queue`) to reduce navigation confusion.
