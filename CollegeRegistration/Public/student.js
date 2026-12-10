// API endpoint and student collection
const uri = '/api/students';
let students = [];

// GET - Get all students
function getStudents() {
    fetch(uri)
        .then(response => {
            if (!response.ok) throw new Error('Unable to get students');
            return response.json();
        })
        .then(data => displayStudents(data))
        .catch(error => console.error(error));
}

// GET by ID - Find one student
function findStudent(event) {
    event.preventDefault();

    // Get the ID from the search form
    const id = document.getElementById('search-id').value.trim();
    const result = document.getElementById('search-result');

    // Clear the previous result
    result.textContent = '';

    if (!id) {
        alert('Please enter a student ID');
        return;
    }

    // Ask the API for the student with this ID
    fetch(`${uri}/${id}`)
        .then(response => {
            // A 404 (ID does not exist) makes response.ok false and jumps to catch
            if (!response.ok) throw new Error('Student not found');
            return response.json();
        })
        .then(student => {
            // Show the student found (or "No email" if the email is null)
            result.textContent = 'ID ' + student.student_id + ': ' +
                student.first_name + ' ' + student.last_name +
                ' - ' + (student.email || 'No email');
        })
        .catch(error => {
            console.error(error);
            result.textContent = 'Student not found';
        });
}

// POST - Add a new student
function addStudent(event) {
    event.preventDefault();

    // Get values from the add form
    const student = {
        last_name: document.getElementById('add-last-name').value.trim(),
        first_name: document.getElementById('add-first-name').value.trim(),
        email: document.getElementById('add-email').value.trim()
    };

    // Last name and first name are required (email is optional)
    if (!student.last_name || !student.first_name) {
        alert('Please enter the last name and first name');
        return;
    }

    // Send the new student to the API
    fetch(uri, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(student)
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to add student');
            document.getElementById('add-form').reset();
            getStudents();
        })
        .catch(error => {
            console.error(error);
            alert('Error adding student');
        });
}

// Show the edit form with the selected student
function editStudent(id) {
    const student = students.find(s => s.student_id === id);

    if (!student) return;

    document.getElementById('edit-id').value = student.student_id;
    document.getElementById('edit-last-name').value = student.last_name;
    document.getElementById('edit-first-name').value = student.first_name;

    // Leave the field empty instead of showing "null" (email is optional)
    document.getElementById('edit-email').value = student.email || '';

    document.getElementById('edit-section').style.display = 'block';
}

// PUT - Update an existing student
function updateStudent(event) {
    event.preventDefault();

    const id = document.getElementById('edit-id').value;

    // Get updated values from the edit form
    const student = {
        last_name: document.getElementById('edit-last-name').value.trim(),
        first_name: document.getElementById('edit-first-name').value.trim(),
        email: document.getElementById('edit-email').value.trim()
    };

    // Last name and first name are required (email is optional)
    if (!student.last_name || !student.first_name) {
        alert('Please enter the last name and first name');
        return;
    }

    // Send updated information to the API
    fetch(`${uri}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(student)
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to update student');
            closeEdit();
            getStudents();
        })
        .catch(error => {
            console.error(error);
            alert('Error updating student');
        });
}

// DELETE - Remove a student
function deleteStudent(id) {
    fetch(`${uri}/${id}`, {
        method: 'DELETE'
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to delete student');

            // Close the edit form if the deleted student was being edited
            if (document.getElementById('edit-id').value === String(id)) {
                closeEdit();
            }

            getStudents();
        })
        .catch(error => {
            console.error(error);
            alert('Error deleting student');
        });
}

// Hide the edit form
function closeEdit() {
    document.getElementById('edit-section').style.display = 'none';
    document.getElementById('edit-form').reset();
}

// Display students in the HTML table
function displayStudents(data) {
    const table = document.getElementById('students');

    // Clear previous table rows
    table.innerHTML = '';

    // Create a row for each student
    data.forEach(student => {
        const row = table.insertRow();

        row.insertCell(0).textContent = student.student_id;
        row.insertCell(1).textContent = student.last_name;
        row.insertCell(2).textContent = student.first_name;

        // Show an empty cell instead of "null" when there is no email
        row.insertCell(3).textContent = student.email || '';

        // Add Edit and Delete buttons
        const actions = row.insertCell(4);

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        // Bootstrap classes: small blue outline button with a little space on the right
        editButton.className = 'btn btn-sm btn-outline-primary me-1';
        editButton.onclick = () => editStudent(student.student_id);

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        // Bootstrap classes: small red outline button
        deleteButton.className = 'btn btn-sm btn-outline-danger';
        deleteButton.onclick = () => deleteStudent(student.student_id);

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
    });

    // Save the latest student collection
    students = data;
}

// Connect the forms and buttons
document.getElementById('search-form').addEventListener('submit', findStudent);
document.getElementById('add-form').addEventListener('submit', addStudent);
document.getElementById('edit-form').addEventListener('submit', updateStudent);
document.getElementById('cancel-button').addEventListener('click', closeEdit);

// Load students when the page opens
getStudents();