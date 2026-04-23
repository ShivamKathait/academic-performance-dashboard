-- Relational schema reference for Academic Performance Analytics
-- This is a design artifact for report/documentation purposes.

CREATE TABLE teachers (
    teacher_id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(180) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
    student_pk BIGSERIAL PRIMARY KEY,
    teacher_id BIGINT NOT NULL REFERENCES teachers(teacher_id) ON DELETE CASCADE,
    student_uid VARCHAR(40),
    name VARCHAR(120) NOT NULL,
    department VARCHAR(120) NOT NULL,
    semester INT NOT NULL CHECK (semester BETWEEN 1 AND 12),
    gender VARCHAR(30) NOT NULL,
    age INT,
    course VARCHAR(80) DEFAULT 'B.Tech',
    gpa NUMERIC(4,2) CHECK (gpa >= 0 AND gpa <= 10),
    credits_earned INT DEFAULT 0,
    attendance_pct NUMERIC(5,2) CHECK (attendance_pct >= 0 AND attendance_pct <= 100),
    study_hours NUMERIC(4,2),
    previous_marks_pct NUMERIC(5,2) CHECK (previous_marks_pct >= 0 AND previous_marks_pct <= 100),
    assignment_score NUMERIC(4,2) CHECK (assignment_score >= 0 AND assignment_score <= 10),
    risk_level VARCHAR(30),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subjects (
    subject_id BIGSERIAL PRIMARY KEY,
    code VARCHAR(30),
    name VARCHAR(150) NOT NULL
);

CREATE TABLE student_subjects (
    student_subject_id BIGSERIAL PRIMARY KEY,
    student_pk BIGINT NOT NULL REFERENCES students(student_pk) ON DELETE CASCADE,
    subject_id BIGINT NOT NULL REFERENCES subjects(subject_id),
    semester INT,
    credits INT DEFAULT 4,
    marks NUMERIC(5,2) CHECK (marks >= 0 AND marks <= 100),
    attendance_pct NUMERIC(5,2) CHECK (attendance_pct >= 0 AND attendance_pct <= 100),
    UNIQUE (student_pk, subject_id, semester)
);

CREATE TABLE predictions (
    prediction_id BIGSERIAL PRIMARY KEY,
    student_pk BIGINT NOT NULL REFERENCES students(student_pk) ON DELETE CASCADE,
    attendance NUMERIC(5,2),
    study_hours NUMERIC(4,2),
    previous_marks NUMERIC(5,2),
    assignment_score NUMERIC(4,2),
    gpa NUMERIC(4,2),
    risk_score NUMERIC(5,2),
    predicted_result VARCHAR(40),
    risk_level VARCHAR(30),
    reasons JSONB,
    probabilities JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_students_teacher ON students(teacher_id);
CREATE INDEX idx_students_department_sem ON students(department, semester);
CREATE INDEX idx_predictions_student_created ON predictions(student_pk, created_at DESC);
