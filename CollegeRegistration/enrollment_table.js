// Import the mysql2 library so Node.js can talk to MySQL
let mysql = require('mysql2');

// Create a connection to the project database
let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "password123", // Use the same password as in course_table.js
    database: "collegedb"    // Same project database as the other tables
});

con.connect(function(err) {

    if (err) throw err;

    console.log("Connected!");

    // SQL command to create the enrollment table only if it does not already exist
    let sql = "CREATE TABLE IF NOT EXISTS enrollment (" +
        // Unique ID generated automatically by MySQL
        "enrollment_id INT AUTO_INCREMENT PRIMARY KEY, " +
        // Required student who is enrolled
        "student_id INT NOT NULL, " +
        // Required course the student is enrolled in
        "course_id INT NOT NULL, " +
        // Foreign key: student_id must exist in the student table
        "FOREIGN KEY (student_id) REFERENCES student(student_id), " +
        // Foreign key: course_id must exist in the course table
        "FOREIGN KEY (course_id) REFERENCES course(course_id), " +
        // The same student cannot be enrolled twice in the same course
        "UNIQUE (student_id, course_id)" +
        ")";

    con.query(sql, function(err, result) {

        if (err) throw err;

        console.log("Enrollment table created");

        // Close the connection so the program can finish
        con.end();
    });
});