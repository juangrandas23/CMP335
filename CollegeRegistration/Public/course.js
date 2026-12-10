// API endpoint and course collection
const uri = '/api/courses';
let courses = [];

// GET - Get all courses
function getCourses() {
    fetch(uri)
        .then(response => {
            if (!response.ok) throw new Error('Unable to get courses');
            return response.json();
        })
        .then(data => displayCourses(data))
        .catch(error => console.error(error));
}

// GET by ID - Find one course
function findCourse(event) {
    event.preventDefault();

    // Get the ID from the search form
    const id = document.getElementById('search-id').value.trim();
    const result = document.getElementById('search-result');

    // Clear the previous result
    result.textContent = '';

    if (!id) {
        alert('Please enter a course ID');
        return;
    }

    // Ask the API for the course with this ID
    fetch(`${uri}/${id}`)
        .then(response => {
            // A 404 (ID does not exist) makes response.ok false and jumps to catch
            if (!response.ok) throw new Error('Course not found');
            return response.json();
        })
        .then(course => {
            // Show the course found
            result.textContent = 'ID ' + course.course_id + ': ' +
                course.course_number + ' - ' + course.course_name +
                ' (Faculty ID ' + course.faculty_id + ', Limit ' + course.enrollment_limit + ')';
        })
        .catch(error => {
            console.error(error);
            result.textContent = 'Course not found';
        });
}

// GET by Faculty ID - Show the schedule of one faculty member
function findFacultyCourses(event) {
    event.preventDefault();

    // Get the faculty ID from the schedule form
    const id = document.getElementById('schedule-faculty-id').value.trim();
    const message = document.getElementById('schedule-message');

    // Clear the previous schedule
    message.textContent = '';
    document.getElementById('schedule').innerHTML = '';

    if (!id) {
        alert('Please enter a faculty ID');
        return;
    }

    // Ask the API for the courses of this faculty member (with the faculty name)
    fetch(`/api/faculty/${id}/courses`)
        .then(response => {
            // A 404 (faculty ID does not exist) makes response.ok false and jumps to catch
            if (!response.ok) throw new Error('Faculty not found');
            return response.json();
        })
        .then(data => displaySchedule(data))
        .catch(error => {
            console.error(error);
            message.textContent = 'Faculty not found';
        });
}

// POST - Add a new course
function addCourse(event) {
    event.preventDefault();

    // Get values from the add form
    const course = {
        course_number: document.getElementById('add-course-number').value.trim(),
        course_name: document.getElementById('add-course-name').value.trim(),
        faculty_id: document.getElementById('add-faculty-id').value.trim(),
        enrollment_limit: document.getElementById('add-enrollment-limit').value.trim()
    };

    // All four fields are required
    if (!course.course_number || !course.course_name || !course.faculty_id || !course.enrollment_limit) {
        alert('Please complete all fields');
        return;
    }

    // Send the new course to the API
    fetch(uri, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(course)
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to add course');
            document.getElementById('add-form').reset();
            getCourses();
        })
        .catch(error => {
            console.error(error);
            // The most common cause is a faculty ID that does not exist (400 from the API)
            alert('Error adding course (check that the faculty ID exists)');
        });
}

// Show the edit form with the selected course
function editCourse(id) {
    const course = courses.find(c => c.course_id === id);

    if (!course) return;

    document.getElementById('edit-id').value = course.course_id;
    document.getElementById('edit-course-number').value = course.course_number;
    document.getElementById('edit-course-name').value = course.course_name;
    document.getElementById('edit-faculty-id').value = course.faculty_id;
    document.getElementById('edit-enrollment-limit').value = course.enrollment_limit;

    document.getElementById('edit-section').style.display = 'block';
}

// PUT - Update an existing course
function updateCourse(event) {
    event.preventDefault();

    const id = document.getElementById('edit-id').value;

    // Get updated values from the edit form
    const course = {
        course_number: document.getElementById('edit-course-number').value.trim(),
        course_name: document.getElementById('edit-course-name').value.trim(),
        faculty_id: document.getElementById('edit-faculty-id').value.trim(),
        enrollment_limit: document.getElementById('edit-enrollment-limit').value.trim()
    };

    // All four fields are required
    if (!course.course_number || !course.course_name || !course.faculty_id || !course.enrollment_limit) {
        alert('Please complete all fields');
        return;
    }

    // Send updated information to the API
    fetch(`${uri}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(course)
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to update course');
            closeEdit();
            getCourses();
        })
        .catch(error => {
            console.error(error);
            alert('Error updating course (check that the faculty ID exists)');
        });
}

// DELETE - Remove a course
function deleteCourse(id) {
    fetch(`${uri}/${id}`, {
        method: 'DELETE'
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to delete course');

            // Close the edit form if the deleted course was being edited
            if (document.getElementById('edit-id').value === String(id)) {
                closeEdit();
            }

            getCourses();
        })
        .catch(error => {
            console.error(error);
            // The most common cause is the delete guard (students enrolled in the course)
            alert('Error deleting course (students may be enrolled in this course)');
        });
}

// Hide the edit form
function closeEdit() {
    document.getElementById('edit-section').style.display = 'none';
    document.getElementById('edit-form').reset();
}

// Display the schedule of one faculty member in the schedule table
function displaySchedule(data) {
    const table = document.getElementById('schedule');
    const message = document.getElementById('schedule-message');

    // Clear previous table rows
    table.innerHTML = '';

    // The faculty member exists but has no courses
    if (data.length === 0) {
        message.textContent = 'This faculty member has no courses assigned';
        return;
    }

    // Every row has the same faculty name, so we can read it from the first one
    message.textContent = 'Schedule for ' + data[0].first_name + ' ' + data[0].last_name;

    // Create a row for each course
    data.forEach(course => {
        const row = table.insertRow();

        row.insertCell(0).textContent = course.course_id;
        row.insertCell(1).textContent = course.course_number;
        row.insertCell(2).textContent = course.course_name;
        row.insertCell(3).textContent = course.enrollment_limit;
        row.insertCell(4).textContent = course.first_name + ' ' + course.last_name;
    });
}

// Display courses in the HTML table
function displayCourses(data) {
    const table = document.getElementById('courses');

    // Clear previous table rows
    table.innerHTML = '';

    // Create a row for each course
    data.forEach(course => {
        const row = table.insertRow();

        row.insertCell(0).textContent = course.course_id;
        row.insertCell(1).textContent = course.course_number;
        row.insertCell(2).textContent = course.course_name;
        row.insertCell(3).textContent = course.faculty_id;
        row.insertCell(4).textContent = course.enrollment_limit;

        // Add Edit and Delete buttons
        const actions = row.insertCell(5);

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        // Bootstrap classes: small blue outline button with a little space on the right
        editButton.className = 'btn btn-sm btn-outline-primary me-1';
        editButton.onclick = () => editCourse(course.course_id);

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        // Bootstrap classes: small red outline button
        deleteButton.className = 'btn btn-sm btn-outline-danger';
        deleteButton.onclick = () => deleteCourse(course.course_id);

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
    });

    // Save the latest course collection
    courses = data;
}

// Connect the forms and buttons
document.getElementById('search-form').addEventListener('submit', findCourse);
document.getElementById('schedule-form').addEventListener('submit', findFacultyCourses);
document.getElementById('add-form').addEventListener('submit', addCourse);
document.getElementById('edit-form').addEventListener('submit', updateCourse);
document.getElementById('cancel-button').addEventListener('click', closeEdit);

// Load courses when the page opens
getCourses();