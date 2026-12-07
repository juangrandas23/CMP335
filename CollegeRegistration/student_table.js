let mysql = require('mysql2');

let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "password123",
    database: "collegedb"    // Now we include the database because it already exists
});

con.connect(function(err) {

    if (err) throw err;

    console.log("Connected!");

    // create the student table only if it does not already exist
    let sql = "CREATE TABLE IF NOT EXISTS student (" + "student_id INT AUTO_INCREMENT PRIMARY KEY, " + "last_name VARCHAR(50) NOT NULL, " + "first_name VARCHAR(50) NOT NULL, " + "email VARCHAR(100) NULL" +")";

    // Send the SQL command to MySQL
    con.query(sql, function(err, result) {

        if (err) throw err;

        console.log("Student table created");

        con.end();
    });
});