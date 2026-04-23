# System Architecture

## Components

- React frontend (`client/`) for authentication, cohort dashboard, student drill-down, and forms.
- Express backend (`server/`) for auth, students CRUD, prediction trigger, and analytics aggregation.
- MongoDB (Mongoose) as operational data store.
- Python microservice (`server/microservice/`) for classification-based risk prediction.

## Data Flow

1. Teacher logs in and receives JWT.
2. Frontend calls protected backend APIs with JWT.
3. Backend reads/writes student records and subject-level performance data.
4. Dashboard analytics endpoint aggregates metrics for visualizations.
5. Prediction endpoint builds feature payload and invokes Python script.
6. Python returns class and probabilities; backend stores prediction history.
7. Frontend refreshes risk cards/watchlist and student detail history.

## Visualization Techniques

- KPI cards for high-level cohort health.
- Bar charts for department and subject comparisons.
- Trend line for semester GPA movement.
- Risk distribution bands for intervention priority.
- Scatter plot for attendance vs marks correlation.
- GPA distribution histogram by band.
- Attendance-performance heatmap by bucketed ranges.

## Drill-down Levels

- University/cohort-level overview.
- Department/semester/subject filtered cohort view.
- Individual student detail with subject table and prediction history.
