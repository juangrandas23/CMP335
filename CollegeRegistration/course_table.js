// Import the mysql2 library so Node.js can talk to MySQL
let mysql = require('mysql2');

// Create a connection to the project database
let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "password123", // Use the same password as in faculty_table.js
    database: "collegedb"    // Same project database as student and faculty
});

con.connect(function(err) {

    if (err) throw err;

    console.log("Connected!");

    // SQL command to create the course table only if it does not already exist (Recommended for the AI)
    let sql = "CREATE TABLE IF NOT EXISTS course (" +
        // Unique ID generated automatically by MySQL
        "course_id INT AUTO_INCREMENT PRIMARY KEY, " +
        // Required course number, for example CMP335
        "course_number VARCHAR(20) NOT NULL, " +
        // Required course name
        "course_name VARCHAR(100) NOT NULL, " +
        // Required faculty member who teaches the course
        "faculty_id INT NOT NULL, " +
        // Required maximum number of students in the course
        "enrollment_limit INT NOT NULL, " +
        // Foreign key: faculty_id must exist in the faculty table
        "FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)" +
        ")";

    con.query(sql, function(err, result) {

        if (err) throw err;

        console.log("Course table created");

        // Close the connection so the program can finish
        con.end();
    });
});