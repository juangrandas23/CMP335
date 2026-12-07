// Import the mysql2 library so Node.js can talk to MySQL
let mysql = require('mysql2');

// Create a connection object with the MySQL login information
let con = mysql.createConnection({
    host: "localhost",
    user: "root",          
    password: "password123" 
});

// Try to open the connection to the MySQL server
con.connect(function(err) {

    // If the connection fails, stop the program and show the error
    if (err) throw err;

    console.log("Connected!");

    let sql = "CREATE DATABASE IF NOT EXISTS collegedb";

    // Send the SQL command to MySQL
    con.query(sql, function(err, result) {

        if (err) throw err;

        console.log("Database collegedb created");

        // Close the connection so the program can finish
        con.end();
    });
});