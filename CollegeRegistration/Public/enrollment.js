// API endpoint and enrollment collection
const uri = '/api/enrollments';
let enrollments = [];

// GET - Get all enrollments
function getEnrollments() {
    fetch(uri)
        .then(response => {
            if (!response.ok) throw new Error('Unable to get enrollments');
            return response.json();
        })
        .then(data => displayEnrollments(data))
        .catch(error => console.error(error));
}

// GET by ID - Find one enrollment
function findEnrollment(event) {
    event.preventDefault();

    // Get the ID from the search form
    const id = document.getElementById('search-id').value.trim();
    const result = document.getElementById('search-result');

    // Clear the previous result
    result.textContent = '';

    if (!id) {
        alert('Please enter an enrollment ID');
        return;
    }

    // Ask the API for the enrollment with this ID
    fetch(`${uri}/${id}`)
        .then(response => {
            // A 404 (ID does not exist) makes response.ok false and jumps to catch
            if (!response.ok) throw new Error('Enrollment not found');
            return response.json();
        })
        .then(enrollment => {
            // Show the enrollment found
            result.textContent = 'Enrollment ' + enrollment.enrollment_id + ': Student ID ' +
                enrollment.student_id + ' in Course ID ' + enrollment.course_id;
        })
        .catch(error => {
            console.error(error);
            result.textContent = 'Enrollment not found';
        });
}

// GET by Student ID - Show the schedule of one student
function findStudentSchedule(event) {
    event.preventDefault();

    const id = document.getElementById('student-schedule-id').value.trim();
    const message = document.getElementById('student-schedule-message');

    // Clear the previous schedule
    message.textContent = '';
    document.getElementById('student-schedule').innerHTML = '';

    if (!id) {
        alert('Please enter a student ID');
        return;
    }

    // Ask the API for the courses of this student (with names)
    fetch(`/api/students/${id}/courses`)
        .then(response => {
            if (!response.ok) throw new Error('Student not found');
            return response.json();
        })
        .then(data => displayStudentSchedule(data))
        .catch(error => {
            console.error(error);
            message.textContent = 'Student not found';
        });
}

// GET by Course ID - Show the roster of one course
function findCourseRoster(event) {
    event.preventDefault();

    const id = document.getElementById('course-roster-id').value.trim();
    const message = document.getElementById('course-roster-message');

    // Clear the previous roster
    message.textContent = '';
    document.getElementById('course-roster').innerHTML = '';

    if (!id) {
        alert('Please enter a course ID');
        return;
    }

    // Ask the API for the students in this course (with names)
    fetch(`/api/courses/${id}/students`)
        .then(response => {
            if (!response.ok) throw new Error('Course not found');
            return response.json();
        })
        .then(data => displayCourseRoster(data))
        .catch(error => {
            console.error(error);
            message.textContent = 'Course not found';
        });
}

// GET by Faculty ID - Show the students in the courses of one faculty member
function findFacultyRoster(event) {
    event.preventDefault();

    const id = document.getElementById('faculty-roster-id').value.trim();
    const message = document.getElementById('faculty-roster-message');

    // Clear the previous roster
    message.textContent = '';
    document.getElementById('faculty-roster').innerHTML = '';

    if (!id) {
        alert('Please enter a faculty ID');
        return;
    }

    // Ask the API for the students in this faculty member's courses (with names)
    fetch(`/api/faculty/${id}/students`)
        .then(response => {
            if (!response.ok) throw new Error('Faculty not found');
            return response.json();
        })
        .then(data => displayFacultyRoster(data))
        .catch(error => {
            console.error(error);
            message.textContent = 'Faculty not found';
        });
}

// POST - Add a new enrollment
function addEnrollment(event) {
    event.preventDefault();

    // Get values from the add form
    const enrollment = {
        student_id: document.getElementById('add-student-id').value.trim(),
        course_id: document.getElementById('add-course-id').value.trim()
    };

    // Both fields are required
    if (!enrollment.student_id || !enrollment.course_id) {
        alert('Please enter the student ID and course ID');
        return;
    }

    // Send the new enrollment to the API
    fetch(uri, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(enrollment)
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to add enrollment');
            document.getElementById('add-form').reset();
            getEnrollments();
        })
        .catch(error => {
            console.error(error);
            // The most common causes are an ID that does not exist or a duplicate enrollment (400 from the API)
            alert('Error adding enrollment (check that the student and course exist and that the student is not already enrolled)');
        });
}

// Show the edit form with the selected enrollment
function editEnrollment(id) {
    const enrollment = enrollments.find(e => e.enrollment_id === id);

    if (!enrollment) return;

    document.getElementById('edit-id').value = enrollment.enrollment_id;
    document.getElementById('edit-student-id').value = enrollment.student_id;
    document.getElementById('edit-course-id').value = enrollment.course_id;

    document.getElementById('edit-section').style.display = 'block';
}

// PUT - Update an existing enrollment
function updateEnrollment(event) {
    event.preventDefault();

    const id = document.getElementById('edit-id').value;

    // Get updated values from the edit form
    const enrollment = {
        student_id: document.getElementById('edit-student-id').value.trim(),
        course_id: document.getElementById('edit-course-id').value.trim()
    };

    // Both fields are required
    if (!enrollment.student_id || !enrollment.course_id) {
        alert('Please enter the student ID and course ID');
        return;
    }

    // Send updated information to the API
    fetch(`${uri}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(enrollment)
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to update enrollment');
            closeEdit();
            getEnrollments();
        })
        .catch(error => {
            console.error(error);
            alert('Error updating enrollment (check that the student and course exist and that the student is not already enrolled)');
        });
}

// DELETE - Remove an enrollment
function deleteEnrollment(id) {
    fetch(`${uri}/${id}`, {
        method: 'DELETE'
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to delete enrollment');

            // Close the edit form if the deleted enrollment was being edited
            if (document.getElementById('edit-id').value === String(id)) {
                closeEdit();
            }

            getEnrollments();
        })
        .catch(error => {
            console.error(error);
            alert('Error deleting enrollment');
        });
}

// Hide the edit form
function closeEdit() {
    document.getElementById('edit-section').style.display = 'none';
    document.getElementById('edit-form').reset();
}

// Display the schedule of one student
function displayStudentSchedule(data) {
    const table = document.getElementById('student-schedule');
    const message = document.getElementById('student-schedule-message');

    table.innerHTML = '';

    // The student exists but has no enrollments
    if (data.length === 0) {
        message.textContent = 'This student is not enrolled in any course';
        return;
    }

    // Every row has the same student name, so we can read it from the first one
    message.textContent = 'Schedule for ' + data[0].first_name + ' ' + data[0].last_name;

    data.forEach(item => {
        const row = table.insertRow();

        row.insertCell(0).textContent = item.enrollment_id;
        row.insertCell(1).textContent = item.course_id;
        row.insertCell(2).textContent = item.course_number;
        row.insertCell(3).textContent = item.course_name;
    });
}

// Display the roster of one course
function displayCourseRoster(data) {
    const table = document.getElementById('course-roster');
    const message = document.getElementById('course-roster-message');

    table.innerHTML = '';

    // The course exists but has no students
    if (data.length === 0) {
        message.textContent = 'No students are enrolled in this course';
        return;
    }

    // Every row has the same course, so we can read it from the first one
    message.textContent = 'Roster for ' + data[0].course_number + ' - ' + data[0].course_name;

    data.forEach(item => {
        const row = table.insertRow();

        row.insertCell(0).textContent = item.enrollment_id;
        row.insertCell(1).textContent = item.student_id;
        row.insertCell(2).textContent = item.first_name + ' ' + item.last_name;

        // Show an empty cell instead of "null" when there is no email
        row.insertCell(3).textContent = item.email || '';
    });
}

// Display the students in the courses of one faculty member
function displayFacultyRoster(data) {
    const table = document.getElementById('faculty-roster');
    const message = document.getElementById('faculty-roster-message');

    table.innerHTML = '';

    // The faculty member exists but has no students in their courses
    if (data.length === 0) {
        message.textContent = 'No students are enrolled in this faculty member\'s courses';
        return;
    }

    // Every row has the same faculty name (renamed with AS in the SQL)
    message.textContent = 'Roster for ' + data[0].faculty_first_name + ' ' + data[0].faculty_last_name;

    data.forEach(item => {
        const row = table.insertRow();

        row.insertCell(0).textContent = item.course_number;
        row.insertCell(1).textContent = item.course_name;
        row.insertCell(2).textContent = item.student_id;
        row.insertCell(3).textContent = item.first_name + ' ' + item.last_name;
    });
}

// Display enrollments in the HTML table
function displayEnrollments(data) {
    const table = document.getElementById('enrollments');

    // Clear previous table rows
    table.innerHTML = '';

    // Create a row for each enrollment
    data.forEach(enrollment => {
        const row = table.insertRow();

        row.insertCell(0).textContent = enrollment.enrollment_id;
        row.insertCell(1).textContent = enrollment.student_id;
        row.insertCell(2).textContent = enrollment.course_id;

        // Add Edit and Delete buttons
        const actions = row.insertCell(3);

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        // Bootstrap classes: small blue outline button with a little space on the right
        editButton.className = 'btn btn-sm btn-outline-primary me-1';
        editButton.onclick = () => editEnrollment(enrollment.enrollment_id);

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        // Bootstrap classes: small red outline button
        deleteButton.className = 'btn btn-sm btn-outline-danger';
        deleteButton.onclick = () => deleteEnrollment(enrollment.enrollment_id);

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
    });

    // Save the latest enrollment collection
    enrollments = data;
}

// Connect the forms and buttons
document.getElementById('search-form').addEventListener('submit', findEnrollment);
document.getElementById('student-schedule-form').addEventListener('submit', findStudentSchedule);
document.getElementById('course-roster-form').addEventListener('submit', findCourseRoster);
document.getElementById('faculty-roster-form').addEventListener('submit', findFacultyRoster);
document.getElementById('add-form').addEventListener('submit', addEnrollment);
document.getElementById('edit-form').addEventListener('submit', updateEnrollment);
document.getElementById('cancel-button').addEventListener('click', closeEdit);

// Load enrollments when the page opens
getEnrollments();