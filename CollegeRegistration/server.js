const express = require('express');

const mysql = require('mysql2');

// Import path to build the location of the Public folder
const path = require('path');

const app = express();

// Allow the server to read JSON data sent in requests (needed for POST and PUT)
app.use(express.json());

// Serve the front-end files (HTML, CSS, JS) from the Public folder
app.use(express.static(path.join(__dirname, 'Public')));

const con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "password123",
    database: "collegedb"
});

con.connect(function(err) {

    if (err) throw err;

    console.log("Connected to MySQL!");
});


// GET - Check if the server is running
app.get('/', (req, res) => {

    res.send("Welcome to the College Registration API!");
});


// ===== STUDENT SERVICE =====

// GET - Return all students
app.get('/api/students', (req, res) => {

    // Select every row in the student table
    let sql = "SELECT * FROM student";

    con.query(sql, function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Send the full list as JSON ([] if the table is empty)
        res.send(result);
    });
});

// GET - Return one student by student ID
app.get('/api/students/:id', (req, res) => {

    // SQL query to find the student with this ID
    let sql = "SELECT * FROM student WHERE student_id = ?";

    // Use the ID provided in the URL
    con.query(sql, [req.params.id], function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // If it is empty, no student has this ID
        if (result.length === 0) {

            return res.status(404).send("Student not found");
        }

        res.send(result[0]);
    });
});

// POST - Create a new student
app.post('/api/students', (req, res) => {

    // Validate the required fields: stop if the body, last name or first name is missing
    if (!req.body || !req.body.last_name || !req.body.first_name) {

        return res.status(400).send("Last name and first name are required");
    }

    // SQL query to insert a new student; the ? marks are filled in safely by mysql2
    // student_id is not included because MySQL generates it automatically
    let sql = "INSERT INTO student (last_name, first_name, email) VALUES (?, ?, ?)";

    let values = [
        req.body.last_name,     // Required last name
        req.body.first_name,    // Required first name
        req.body.email || null  // Optional email: save NULL if it was not sent
    ];

    // Send the INSERT query to MySQL
    con.query(sql, values, function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Build an object with the new student's information
        let student = {
            student_id: result.insertId,     // MySQL ID
            last_name: req.body.last_name,   // The last name that was saved
            first_name: req.body.first_name, // The first name that was saved
            email: req.body.email || null    // The email that was saved (or null)
        };

        // Send status 201 (created) with the new student
        res.status(201).send(student);
    });
});

// PUT - Update an existing student by student ID
app.put('/api/students/:id', (req, res) => {

    // Validate the required fields
    if (!req.body || !req.body.last_name || !req.body.first_name) {
        return res.status(400).send("Last name and first name are required");
    }

    // Step 1: look for the student first to make sure the ID exists
    let checkSql = "SELECT * FROM student WHERE student_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Stop here if no student has this ID, so the UPDATE never runs
        if (checkResult.length === 0) {
            return res.status(404).send("Student not found");
        }

        // Step 2: the student exists, so now it is safe to update it
        let sql = "UPDATE student SET last_name = ?, first_name = ?, email = ? WHERE student_id = ?";

        let values = [
            req.body.last_name,
            req.body.first_name,
            req.body.email || null,
            req.params.id
        ];

        // This query runs inside the first callback, so it waits for the check to finish
        con.query(sql, values, function(err, result) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Send back the updated student information
            res.send({
                student_id: Number(req.params.id),
                last_name: req.body.last_name,
                first_name: req.body.first_name,
                email: req.body.email || null
            });
        });
    });
});

// DELETE - Remove a student by student ID
app.delete('/api/students/:id', (req, res) => {

    // Step 1: look for the student first to make sure the ID exists
    let checkSql = "SELECT * FROM student WHERE student_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Stop here if no student has this ID, so the DELETE never runs
        if (checkResult.length === 0) {
            return res.status(404).send("Student not found");
        }

        // Step 2: check if the student is enrolled in any course
        let enrollmentSql = "SELECT * FROM enrollment WHERE student_id = ?";

        con.query(enrollmentSql, [req.params.id], function(err, enrollmentResult) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Block the delete if the student has at least one enrollment
            if (enrollmentResult.length > 0) {
                return res.status(400).send("Cannot delete student: enrolled in one or more courses");
            }

            // Step 3: no enrollments, so now it is safe to delete
            let sql = "DELETE FROM student WHERE student_id = ?";

            con.query(sql, [req.params.id], function(err, result) {

                if (err) {
                    return res.status(500).send("Database error");
                }

                res.send("Student deleted successfully");
            });
        });
    });
});


// ===== FACULTY SERVICE =====

// GET - Return all faculty
app.get('/api/faculty', (req, res) => {

    // Select every row in the faculty table
    let sql = "SELECT * FROM faculty";

    con.query(sql, function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Send the full list as JSON ([] if the table is empty)
        res.send(result);
    });
});

// GET - Return one faculty member by faculty ID
app.get('/api/faculty/:id', (req, res) => {

    // SQL query to find the faculty member with this ID
    let sql = "SELECT * FROM faculty WHERE faculty_id = ?";

    // Use the ID provided in the URL
    con.query(sql, [req.params.id], function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // If it is empty, no faculty member has this ID
        if (result.length === 0) {

            return res.status(404).send("Faculty not found");
        }

        res.send(result[0]);
    });
});

// POST - Create a new faculty member
app.post('/api/faculty', (req, res) => {

    // Validate the required fields: stop if the body, last name or first name is missing
    if (!req.body || !req.body.last_name || !req.body.first_name) {

        return res.status(400).send("Last name and first name are required");
    }

    // faculty_id is not included because MySQL generates it automatically
    let sql = "INSERT INTO faculty (last_name, first_name, email) VALUES (?, ?, ?)";

    let values = [
        req.body.last_name,     // Required last name
        req.body.first_name,    // Required first name
        req.body.email || null  // Optional email: save NULL if it was not sent
    ];

    // Send the INSERT query to MySQL
    con.query(sql, values, function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Build an object with the new faculty member's information
        let faculty = {
            faculty_id: result.insertId,     // MySQL ID
            last_name: req.body.last_name,   // The last name that was saved
            first_name: req.body.first_name, // The first name that was saved
            email: req.body.email || null    // The email that was saved (or null)
        };

        // Send status 201 (created) with the new faculty member
        res.status(201).send(faculty);
    });
});

// PUT - Update an existing faculty member by faculty ID
app.put('/api/faculty/:id', (req, res) => {

    // Validate the required fields
    if (!req.body || !req.body.last_name || !req.body.first_name) {
        return res.status(400).send("Last name and first name are required");
    }

    // Step 1: look for the faculty member first to make sure the ID exists
    let checkSql = "SELECT * FROM faculty WHERE faculty_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Stop here if no faculty member has this ID, so the UPDATE never runs
        if (checkResult.length === 0) {
            return res.status(404).send("Faculty not found");
        }

        // Step 2: the faculty member exists, so now it is safe to update it
        let sql = "UPDATE faculty SET last_name = ?, first_name = ?, email = ? WHERE faculty_id = ?";

        let values = [
            req.body.last_name,
            req.body.first_name,
            req.body.email || null,
            req.params.id
        ];

        // This query runs inside the first callback, so it waits for the check to finish
        con.query(sql, values, function(err, result) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Send back the updated faculty information
            res.send({
                faculty_id: Number(req.params.id),
                last_name: req.body.last_name,
                first_name: req.body.first_name,
                email: req.body.email || null
            });
        });
    });
});

// DELETE - Remove a faculty member by faculty ID
app.delete('/api/faculty/:id', (req, res) => {

    // Step 1: look for the faculty member first to make sure the ID exists
    let checkSql = "SELECT * FROM faculty WHERE faculty_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Stop here if no faculty member has this ID, so the DELETE never runs
        if (checkResult.length === 0) {
            return res.status(404).send("Faculty not found");
        }

        // Step 2: Faculty Deletion Guard - check if the faculty member is assigned to any course
        let courseSql = "SELECT * FROM course WHERE faculty_id = ?";

        con.query(courseSql, [req.params.id], function(err, courseResult) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Block the delete if at least one course uses this faculty member
            if (courseResult.length > 0) {
                return res.status(400).send("Cannot delete faculty member: assigned to one or more courses");
            }

            // Step 3: no courses assigned, so now it is safe to delete
            let sql = "DELETE FROM faculty WHERE faculty_id = ?";

            con.query(sql, [req.params.id], function(err, result) {

                if (err) {
                    return res.status(500).send("Database error");
                }

                res.send("Faculty deleted successfully");
            });
        });
    });
});


// ===== COURSE SERVICE =====

// GET - Return all courses
app.get('/api/courses', (req, res) => {

    // Select every row in the course table
    let sql = "SELECT * FROM course";

    con.query(sql, function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Send the full list as JSON ([] if the table is empty)
        res.send(result);
    });
});

// GET - Return one course by course ID
app.get('/api/courses/:id', (req, res) => {

    // SQL query to find the course with this ID
    let sql = "SELECT * FROM course WHERE course_id = ?";

    // Use the ID provided in the URL
    con.query(sql, [req.params.id], function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // If it is empty, no course has this ID
        if (result.length === 0) {

            return res.status(404).send("Course not found");
        }

        res.send(result[0]);
    });
});

// GET - Return all courses for one faculty member, with the faculty name (faculty schedule view)
app.get('/api/faculty/:id/courses', (req, res) => {

    // Step 1: make sure the faculty member exists
    let checkSql = "SELECT * FROM faculty WHERE faculty_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        if (checkResult.length === 0) {
            return res.status(404).send("Faculty not found");
        }

        // Step 2: JOIN joins each course with the faculty row that has the same faculty_id,
        // so every course includes the faculty member's name
        let sql = "SELECT course.course_id, course.course_number, course.course_name, course.enrollment_limit, " +
            "faculty.faculty_id, faculty.first_name, faculty.last_name " +
            "FROM course " +
            "JOIN faculty ON course.faculty_id = faculty.faculty_id " +
            "WHERE course.faculty_id = ?";

        con.query(sql, [req.params.id], function(err, result) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Send the list of courses ([] if the faculty member has no courses)
            res.send(result);
        });
    });
});

// POST - Create a new course
app.post('/api/courses', (req, res) => {

    // Validate the required fields: course number, course name, faculty ID and enrollment limit
    if (!req.body || !req.body.course_number || !req.body.course_name ||
        !req.body.faculty_id || !req.body.enrollment_limit) {

        return res.status(400).send("Course number, course name, faculty ID and enrollment limit are required");
    }

    // Step 1: make sure the faculty member exists before creating the course
    let facultySql = "SELECT * FROM faculty WHERE faculty_id = ?";

    con.query(facultySql, [req.body.faculty_id], function(err, facultyResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Stop here if the faculty ID in the body does not exist (400 because the data sent is invalid)
        if (facultyResult.length === 0) {
            return res.status(400).send("Faculty ID does not exist");
        }

        // Step 2: the faculty member exists, so now it is safe to create the course
        // course_id is not included because MySQL generates it automatically
        let sql = "INSERT INTO course (course_number, course_name, faculty_id, enrollment_limit) VALUES (?, ?, ?, ?)";

        let values = [
            req.body.course_number,
            req.body.course_name,
            req.body.faculty_id,
            req.body.enrollment_limit
        ];

        con.query(sql, values, function(err, result) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Build an object with the new course's information
            let course = {
                course_id: result.insertId,
                course_number: req.body.course_number,
                course_name: req.body.course_name,
                faculty_id: Number(req.body.faculty_id),
                enrollment_limit: Number(req.body.enrollment_limit)
            };

            // Send status 201 (created) with the new course
            res.status(201).send(course);
        });
    });
});

// PUT - Update an existing course by course ID
app.put('/api/courses/:id', (req, res) => {

    // Validate the required fields
    if (!req.body || !req.body.course_number || !req.body.course_name ||
        !req.body.faculty_id || !req.body.enrollment_limit) {

        return res.status(400).send("Course number, course name, faculty ID and enrollment limit are required");
    }

    // Step 1: look for the course first to make sure the ID exists
    let checkSql = "SELECT * FROM course WHERE course_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Stop here if no course has this ID, so the UPDATE never runs
        if (checkResult.length === 0) {
            return res.status(404).send("Course not found");
        }

        // Step 2: make sure the new faculty member exists
        let facultySql = "SELECT * FROM faculty WHERE faculty_id = ?";

        con.query(facultySql, [req.body.faculty_id], function(err, facultyResult) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Stop here if the faculty ID in the body does not exist
            if (facultyResult.length === 0) {
                return res.status(400).send("Faculty ID does not exist");
            }

            // Step 3: the course and the faculty member exist, so now it is safe to update
            let sql = "UPDATE course SET course_number = ?, course_name = ?, faculty_id = ?, enrollment_limit = ? WHERE course_id = ?";

            let values = [
                req.body.course_number,
                req.body.course_name,
                req.body.faculty_id,
                req.body.enrollment_limit,
                req.params.id
            ];

            con.query(sql, values, function(err, result) {

                if (err) {
                    return res.status(500).send("Database error");
                }

                // Send back the updated course information
                res.send({
                    course_id: Number(req.params.id),
                    course_number: req.body.course_number,
                    course_name: req.body.course_name,
                    faculty_id: Number(req.body.faculty_id),
                    enrollment_limit: Number(req.body.enrollment_limit)
                });
            });
        });
    });
});

// DELETE - Remove a course by course ID
app.delete('/api/courses/:id', (req, res) => {

    // Step 1: look for the course first to make sure the ID exists
    let checkSql = "SELECT * FROM course WHERE course_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Stop here if no course has this ID, so the DELETE never runs
        if (checkResult.length === 0) {
            return res.status(404).send("Course not found");
        }

        // Step 2: check if any student is enrolled in this course
        let enrollmentSql = "SELECT * FROM enrollment WHERE course_id = ?";

        con.query(enrollmentSql, [req.params.id], function(err, enrollmentResult) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Block the delete if the course has at least one enrollment
            if (enrollmentResult.length > 0) {
                return res.status(400).send("Cannot delete course: one or more students are enrolled");
            }

            // Step 3: no enrollments, so now it is safe to delete
            let sql = "DELETE FROM course WHERE course_id = ?";

            con.query(sql, [req.params.id], function(err, result) {

                if (err) {
                    return res.status(500).send("Database error");
                }

                res.send("Course deleted successfully");
            });
        });
    });
});


// ===== ENROLLMENT SERVICE =====

// GET - Return all enrollments
app.get('/api/enrollments', (req, res) => {

    // Select every row in the enrollment table
    let sql = "SELECT * FROM enrollment";

    con.query(sql, function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // Send the full list as JSON ([] if the table is empty)
        res.send(result);
    });
});

// GET - Return one enrollment by enrollment ID
app.get('/api/enrollments/:id', (req, res) => {

    // SQL query to find the enrollment with this ID
    let sql = "SELECT * FROM enrollment WHERE enrollment_id = ?";

    con.query(sql, [req.params.id], function(err, result) {

        if (err) {
            return res.status(500).send("Database error");
        }

        // If it is empty, no enrollment has this ID
        if (result.length === 0) {
            return res.status(404).send("Enrollment not found");
        }

        res.send(result[0]);
    });
});

// GET - Return all courses for one student (student schedule view)
app.get('/api/students/:id/courses', (req, res) => {

    // Step 1: make sure the student exists
    let checkSql = "SELECT * FROM student WHERE student_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        if (checkResult.length === 0) {
            return res.status(404).send("Student not found");
        }

        // Step 2: JOIN enrollment with student and course to show names instead of only IDs
        let sql = "SELECT enrollment.enrollment_id, student.student_id, student.first_name, student.last_name, " +
            "course.course_id, course.course_number, course.course_name " +
            "FROM enrollment " +
            "JOIN student ON enrollment.student_id = student.student_id " +
            "JOIN course ON enrollment.course_id = course.course_id " +
            "WHERE enrollment.student_id = ?";

        con.query(sql, [req.params.id], function(err, result) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Send the student's courses ([] if the student has no enrollments)
            res.send(result);
        });
    });
});

// GET - Return all students enrolled in one course (course roster view)
app.get('/api/courses/:id/students', (req, res) => {

    // Step 1: make sure the course exists
    let checkSql = "SELECT * FROM course WHERE course_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        if (checkResult.length === 0) {
            return res.status(404).send("Course not found");
        }

        // Step 2: JOIN enrollment with student and course to show names instead of only IDs
        let sql = "SELECT enrollment.enrollment_id, course.course_id, course.course_number, course.course_name, " +
            "student.student_id, student.first_name, student.last_name, student.email " +
            "FROM enrollment " +
            "JOIN student ON enrollment.student_id = student.student_id " +
            "JOIN course ON enrollment.course_id = course.course_id " +
            "WHERE enrollment.course_id = ?";

        con.query(sql, [req.params.id], function(err, result) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Send the course roster ([] if no students are enrolled)
            res.send(result);
        });
    });
});

// GET - Return all students enrolled in the courses of one faculty member (faculty roster view)
app.get('/api/faculty/:id/students', (req, res) => {

    // Step 1: make sure the faculty member exists
    let checkSql = "SELECT * FROM faculty WHERE faculty_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        if (checkResult.length === 0) {
            return res.status(404).send("Faculty not found");
        }

        // Step 2: JOIN four tables: enrollment -> student, enrollment -> course -> faculty
        // AS renames the faculty name columns so they do not overwrite the student name columns
        let sql = "SELECT course.course_id, course.course_number, course.course_name, " +
            "student.student_id, student.first_name, student.last_name, " +
            "faculty.first_name AS faculty_first_name, faculty.last_name AS faculty_last_name " +
            "FROM enrollment " +
            "JOIN student ON enrollment.student_id = student.student_id " +
            "JOIN course ON enrollment.course_id = course.course_id " +
            "JOIN faculty ON course.faculty_id = faculty.faculty_id " +
            "WHERE course.faculty_id = ?";

        con.query(sql, [req.params.id], function(err, result) {

            if (err) {
                return res.status(500).send("Database error");
            }

            // Send the faculty roster ([] if no students are enrolled in this faculty member's courses)
            res.send(result);
        });
    });
});

// POST - Create a new enrollment (link a student to a course)
app.post('/api/enrollments', (req, res) => {

    // Validate the required fields
    if (!req.body || !req.body.student_id || !req.body.course_id) {
        return res.status(400).send("Student ID and course ID are required");
    }

    // Step 1: make sure the student exists
    let studentSql = "SELECT * FROM student WHERE student_id = ?";

    con.query(studentSql, [req.body.student_id], function(err, studentResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        if (studentResult.length === 0) {
            return res.status(400).send("Student ID does not exist");
        }

        // Step 2: make sure the course exists
        let courseSql = "SELECT * FROM course WHERE course_id = ?";

        con.query(courseSql, [req.body.course_id], function(err, courseResult) {

            if (err) {
                return res.status(500).send("Database error");
            }

            if (courseResult.length === 0) {
                return res.status(400).send("Course ID does not exist");
            }

            // Step 3: make sure the student is not already enrolled in this course
            let duplicateSql = "SELECT * FROM enrollment WHERE student_id = ? AND course_id = ?";

            con.query(duplicateSql, [req.body.student_id, req.body.course_id], function(err, duplicateResult) {

                if (err) {
                    return res.status(500).send("Database error");
                }

                // Block the enrollment if this student + course pair already exists
                if (duplicateResult.length > 0) {
                    return res.status(400).send("This student is already enrolled in this course");
                }

                // Step 4: everything is valid, so now it is safe to create the enrollment
                // enrollment_id is not included because MySQL generates it automatically
                let sql = "INSERT INTO enrollment (student_id, course_id) VALUES (?, ?)";

                con.query(sql, [req.body.student_id, req.body.course_id], function(err, result) {

                    if (err) {
                        return res.status(500).send("Database error");
                    }

                    // Send status 201 (created) with the new enrollment
                    res.status(201).send({
                        enrollment_id: result.insertId,
                        student_id: Number(req.body.student_id),
                        course_id: Number(req.body.course_id)
                    });
                });
            });
        });
    });
});

// PUT - Update an existing enrollment by enrollment ID
app.put('/api/enrollments/:id', (req, res) => {

    // Validate the required fields
    if (!req.body || !req.body.student_id || !req.body.course_id) {
        return res.status(400).send("Student ID and course ID are required");
    }

    // Step 1: look for the enrollment first to make sure the ID exists
    let checkSql = "SELECT * FROM enrollment WHERE enrollment_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        if (checkResult.length === 0) {
            return res.status(404).send("Enrollment not found");
        }

        // Step 2: make sure the student exists
        let studentSql = "SELECT * FROM student WHERE student_id = ?";

        con.query(studentSql, [req.body.student_id], function(err, studentResult) {

            if (err) {
                return res.status(500).send("Database error");
            }

            if (studentResult.length === 0) {
                return res.status(400).send("Student ID does not exist");
            }

            // Step 3: make sure the course exists
            let courseSql = "SELECT * FROM course WHERE course_id = ?";

            con.query(courseSql, [req.body.course_id], function(err, courseResult) {

                if (err) {
                    return res.status(500).send("Database error");
                }

                if (courseResult.length === 0) {
                    return res.status(400).send("Course ID does not exist");
                }

                // Step 4: make sure this student + course pair is not used by ANOTHER enrollment
                let duplicateSql = "SELECT * FROM enrollment WHERE student_id = ? AND course_id = ?";

                con.query(duplicateSql, [req.body.student_id, req.body.course_id], function(err, duplicateResult) {

                    if (err) {
                        return res.status(500).send("Database error");
                    }

                    // It is only a duplicate if the pair belongs to a different enrollment than the one being edited
                    if (duplicateResult.length > 0 && duplicateResult[0].enrollment_id !== Number(req.params.id)) {
                        return res.status(400).send("This student is already enrolled in this course");
                    }

                    // Step 5: everything is valid, so now it is safe to update
                    let sql = "UPDATE enrollment SET student_id = ?, course_id = ? WHERE enrollment_id = ?";

                    con.query(sql, [req.body.student_id, req.body.course_id, req.params.id], function(err, result) {

                        if (err) {
                            return res.status(500).send("Database error");
                        }

                        // Send back the updated enrollment information
                        res.send({
                            enrollment_id: Number(req.params.id),
                            student_id: Number(req.body.student_id),
                            course_id: Number(req.body.course_id)
                        });
                    });
                });
            });
        });
    });
});

// DELETE - Remove an enrollment by enrollment ID
app.delete('/api/enrollments/:id', (req, res) => {

    // Step 1: look for the enrollment first to make sure the ID exists
    let checkSql = "SELECT * FROM enrollment WHERE enrollment_id = ?";

    con.query(checkSql, [req.params.id], function(err, checkResult) {

        if (err) {
            return res.status(500).send("Database error");
        }

        if (checkResult.length === 0) {
            return res.status(404).send("Enrollment not found");
        }

        // Step 2: the enrollment exists, so now it is safe to delete it
        let sql = "DELETE FROM enrollment WHERE enrollment_id = ?";

        con.query(sql, [req.params.id], function(err, result) {

            if (err) {
                return res.status(500).send("Database error");
            }

            res.send("Enrollment deleted successfully");
        });
    });
});


// Use the port from the environment if it exists, otherwise use 3000
const port = process.env.PORT || 3000;

// Start the server and keep it listening for requests
app.listen(port, () => {

    // Show in the terminal which port the server is using
    console.log(`Listening on port ${port}...`);
});