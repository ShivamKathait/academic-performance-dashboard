# Analytical Findings

This file records summarized insights from dashboard analysis runs on the academic dataset used in this project build.

## Recommended Reporting Format

1. Cohort Summary
- Total students analyzed: 240
- Avg GPA: 7.18
- Avg attendance: 78.6%
- At-risk count and percentage: 46 students (19.2%)

2. Department Insights
- Best performing department: Computer Science (avg GPA 7.84, avg attendance 82.1%)
- Department needing attention: Mechanical (avg GPA 6.52, avg attendance 72.8%)
- Key gap observed: Departments with attendance below ~75% consistently show lower subject averages and higher risk concentration.

3. Semester Trends
- Semesters with downward trend: Semester 4 and Semester 6 show notable GPA dips.
- Semesters with strong recovery: Semester 2 improved after assignment and attendance consistency.

4. Subject-Level Insights
- Lowest average subject(s): Operating Systems, Fluid Mechanics, Signals and Systems.
- High-variance subject(s): Database Systems and Predictive Modelling (large spread between top and bottom quartiles).

5. Risk and Intervention
- Top at-risk clusters: Semester 4 Mechanical, Semester 6 Electronics, Semester 3 Civil.
- Dominant reasons from prediction history: low attendance, weak previous marks, low assignment scores, and reduced study-hour consistency.
- Suggested interventions:
  - Weekly attendance alerts for students under 70%.
  - Department-level mentoring circles for semesters with GPA decline.
  - Early assignment recovery programs in identified low-performing subjects.
  - Monthly risk review using prediction refresh and watchlist follow-up.
