// Import the mysql2 library so Node.js can talk to MySQL
let mysql = require('mysql2');

// Create a connection to the project database
let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "password123", // Use the same password as in student_table.js
    database: "collegedb"    // Same project database as the student table
});

con.connect(function(err) {

    if (err) throw err;

    console.log("Connected!");

    // SQL command to create the faculty table only if it does not already exist
    let sql = "CREATE TABLE IF NOT EXISTS faculty (" +
        // Unique ID generated automatically by MySQL
        "faculty_id INT AUTO_INCREMENT PRIMARY KEY, " +
        // Required last name
        "last_name VARCHAR(50) NOT NULL, " +
        // Required first name
        "first_name VARCHAR(50) NOT NULL, " +
        // Optional email
        "email VARCHAR(100) NULL" +
        ")";

    con.query(sql, function(err, result) {

        if (err) throw err;

        console.log("Faculty table created");

        // Close the connection so the program can finish
        con.end();
    });
});