import { Student } from '../models/Student.js';
import { average, calculateRiskProfile } from '../utils/studentAnalytics.js';

const regexFilter = (value) => value ? { $regex: value, $options: 'i' } : undefined;

const buildMatchStage = (teacherId, query = {}) => {
    const match = { teacher: teacherId };

    if (query.department) match.department = regexFilter(query.department);
    if (query.gender) match.gender = regexFilter(query.gender);
    if (query.semester) match.semester = Number(query.semester);
    if (query.name) match.name = regexFilter(query.name);
    if (query.subject) match['subjects.name'] = regexFilter(query.subject);

    return match;
};

const getLatestPrediction = (student) => {
    if (!student.predictions?.length) return null;
    return [...student.predictions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
};

const gpaBins = [
    { key: '0-5', min: 0, max: 5 },
    { key: '5-6', min: 5, max: 6 },
    { key: '6-7', min: 6, max: 7 },
    { key: '7-8', min: 7, max: 8 },
    { key: '8-9', min: 8, max: 9 },
    { key: '9-10', min: 9, max: 10.01 },
];

const attendanceBuckets = [
    { key: '<60', min: 0, max: 60 },
    { key: '60-70', min: 60, max: 70 },
    { key: '70-80', min: 70, max: 80 },
    { key: '80-90', min: 80, max: 90 },
    { key: '90-100', min: 90, max: 101 },
];

const performanceBuckets = [
    { key: '<50', min: 0, max: 50 },
    { key: '50-60', min: 50, max: 60 },
    { key: '60-70', min: 60, max: 70 },
    { key: '70-80', min: 70, max: 80 },
    { key: '80-100', min: 80, max: 101 },
];

const pickBucket = (value, buckets) => {
    const parsed = Number(value || 0);
    return buckets.find((bucket) => parsed >= bucket.min && parsed < bucket.max)?.key || buckets[0].key;
};

export const getDashboardAnalytics = async (req, res) => {
    try {
        const match = buildMatchStage(req.teacher.id, req.query);
        const students = await Student.find(match).lean();

        let enrichedStudents = students.map((student) => {
            const riskProfile = calculateRiskProfile(student);
            const latestPrediction = getLatestPrediction(student) || {
                predictedResult: riskProfile.predictedResult,
                riskLevel: riskProfile.riskLevel,
                riskScore: riskProfile.riskScore,
            };

            return {
                ...student,
                latestPrediction,
                analyticsRisk: riskProfile,
            };
        });

        if (req.query.riskLevel) {
            enrichedStudents = enrichedStudents.filter((student) => student.latestPrediction?.predictedResult === req.query.riskLevel);
        }

        const totalStudents = enrichedStudents.length;
        const avgAttendance = average(enrichedStudents.map((student) => student.attendance));
        const avgGpa = average(enrichedStudents.map((student) => student.gpa));
        const avgMarks = average(enrichedStudents.flatMap((student) => student.subjects?.map((subject) => subject.marks) || [student.previousMarks]));
        const atRiskStudents = enrichedStudents.filter((student) => student.latestPrediction?.predictedResult === 'At Risk');
        const onTrackCount = enrichedStudents.filter((student) => student.latestPrediction?.predictedResult === 'On Track').length;
        const passRate = totalStudents ? (onTrackCount / totalStudents) * 100 : 0;

        const departmentMap = new Map();
        const semesterMap = new Map();
        const subjectMap = new Map();
        const riskDistribution = { 'On Track': 0, 'Needs Attention': 0, 'At Risk': 0 };
        const genderDistribution = {};
        const attendanceCorrelation = [];
        const gpaDistribution = Object.fromEntries(gpaBins.map((bin) => [bin.key, 0]));
        const heatmapAccumulator = {};
        attendanceBuckets.forEach((attendanceBucket) => {
            heatmapAccumulator[attendanceBucket.key] = Object.fromEntries(performanceBuckets.map((performanceBucket) => [performanceBucket.key, 0]));
        });

        for (const student of enrichedStudents) {
            const deptKey = student.department || 'Unknown';
            const deptBucket = departmentMap.get(deptKey) || { department: deptKey, students: 0, totalGpa: 0, totalAttendance: 0, atRisk: 0 };
            deptBucket.students += 1;
            deptBucket.totalGpa += Number(student.gpa || 0);
            deptBucket.totalAttendance += Number(student.attendance || 0);
            if (student.latestPrediction?.predictedResult === 'At Risk') deptBucket.atRisk += 1;
            departmentMap.set(deptKey, deptBucket);

            const semesterKey = `${student.semester || 0}`;
            const semBucket = semesterMap.get(semesterKey) || { semester: Number(student.semester || 0), students: 0, totalGpa: 0, totalAttendance: 0, totalRisk: 0 };
            semBucket.students += 1;
            semBucket.totalGpa += Number(student.gpa || 0);
            semBucket.totalAttendance += Number(student.attendance || 0);
            semBucket.totalRisk += Number(student.analyticsRisk.riskScore || 0);
            semesterMap.set(semesterKey, semBucket);

            const predictionBand = student.latestPrediction?.predictedResult || student.analyticsRisk.predictedResult;
            riskDistribution[predictionBand] = (riskDistribution[predictionBand] || 0) + 1;
            genderDistribution[student.gender] = (genderDistribution[student.gender] || 0) + 1;
            const gpaBucket = pickBucket(student.gpa, gpaBins);
            gpaDistribution[gpaBucket] = (gpaDistribution[gpaBucket] || 0) + 1;

            const studentAvgMarks = student.subjects?.length
                ? average(student.subjects.map((subject) => subject.marks))
                : Number(student.previousMarks || 0);
            const attendanceBucket = pickBucket(student.attendance, attendanceBuckets);
            const performanceBucket = pickBucket(studentAvgMarks, performanceBuckets);
            heatmapAccumulator[attendanceBucket][performanceBucket] += 1;

            attendanceCorrelation.push({
                id: student._id,
                name: student.name,
                attendance: Number(student.attendance || 0),
                marks: Math.round(studentAvgMarks),
                riskLevel: student.latestPrediction?.predictedResult || student.analyticsRisk.predictedResult,
            });

            for (const subject of student.subjects || []) {
                const subjectKey = `${subject.name}-${subject.semester || student.semester || 0}`;
                const subjectBucket = subjectMap.get(subjectKey) || {
                    name: subject.name,
                    code: subject.code,
                    semester: Number(subject.semester || student.semester || 0),
                    entries: 0,
                    totalMarks: 0,
                    totalAttendance: 0,
                };

                subjectBucket.entries += 1;
                subjectBucket.totalMarks += Number(subject.marks || 0);
                subjectBucket.totalAttendance += Number(subject.attendance || 0);
                subjectMap.set(subjectKey, subjectBucket);
            }
        }

        const departmentPerformance = [...departmentMap.values()]
            .map((item) => ({
                department: item.department,
                students: item.students,
                avgGpa: item.students ? Number((item.totalGpa / item.students).toFixed(2)) : 0,
                avgAttendance: item.students ? Number((item.totalAttendance / item.students).toFixed(1)) : 0,
                atRisk: item.atRisk,
            }))
            .sort((a, b) => b.students - a.students);

        const semesterTrend = [...semesterMap.values()]
            .map((item) => ({
                semester: item.semester,
                students: item.students,
                avgGpa: item.students ? Number((item.totalGpa / item.students).toFixed(2)) : 0,
                avgAttendance: item.students ? Number((item.totalAttendance / item.students).toFixed(1)) : 0,
                avgRisk: item.students ? Number((item.totalRisk / item.students).toFixed(1)) : 0,
            }))
            .sort((a, b) => a.semester - b.semester);

        const subjectAnalytics = [...subjectMap.values()]
            .map((item) => ({
                name: item.name,
                code: item.code,
                semester: item.semester,
                avgMarks: item.entries ? Number((item.totalMarks / item.entries).toFixed(1)) : 0,
                avgAttendance: item.entries ? Number((item.totalAttendance / item.entries).toFixed(1)) : 0,
                entries: item.entries,
            }))
            .sort((a, b) => b.avgMarks - a.avgMarks);

        const topRiskStudents = atRiskStudents
            .sort((a, b) => b.analyticsRisk.riskScore - a.analyticsRisk.riskScore)
            .slice(0, 8)
            .map((student) => ({
                _id: student._id,
                name: student.name,
                studentId: student.studentId,
                department: student.department,
                semester: student.semester,
                gpa: student.gpa,
                attendance: student.attendance,
                riskScore: student.analyticsRisk.riskScore,
                riskLevel: student.latestPrediction?.predictedResult || student.analyticsRisk.predictedResult,
            }));

        const attendancePerformanceHeatmap = attendanceBuckets.map((attendanceBucket) => ({
            attendanceRange: attendanceBucket.key,
            cells: performanceBuckets.map((performanceBucket) => ({
                performanceRange: performanceBucket.key,
                count: heatmapAccumulator[attendanceBucket.key][performanceBucket.key],
            })),
        }));

        res.status(200).json({
            statusCode: 200,
            message: 'Academic analytics fetched successfully',
            data: {
                summary: {
                    totalStudents,
                    avgAttendance: Number(avgAttendance.toFixed(1)),
                    avgGpa: Number(avgGpa.toFixed(2)),
                    avgMarks: Number(avgMarks.toFixed(1)),
                    passRate: Number(passRate.toFixed(1)),
                    atRiskCount: atRiskStudents.length,
                },
                departmentPerformance,
                semesterTrend,
                subjectAnalytics,
                riskDistribution,
                gpaDistribution,
                genderDistribution,
                attendanceCorrelation,
                attendancePerformanceHeatmap,
                topRiskStudents,
            }
        });
    } catch (error) {
        res.status(500).json({ statusCode: 500, message: error.message });
    }
};
