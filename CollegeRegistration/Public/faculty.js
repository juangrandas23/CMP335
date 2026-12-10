// API endpoint and faculty collection
const uri = '/api/faculty';
let facultyMembers = [];

// GET - Get all faculty
function getFaculty() {
    fetch(uri)
        .then(response => {
            if (!response.ok) throw new Error('Unable to get faculty');
            return response.json();
        })
        .then(data => displayFaculty(data))
        .catch(error => console.error(error));
}

// GET by ID - Find one faculty member
function findFaculty(event) {
    event.preventDefault();

    // Get the ID from the search form
    const id = document.getElementById('search-id').value.trim();
    const result = document.getElementById('search-result');

    // Clear the previous result
    result.textContent = '';

    if (!id) {
        alert('Please enter a faculty ID');
        return;
    }

    // Ask the API for the faculty member with this ID
    fetch(`${uri}/${id}`)
        .then(response => {
            // A 404 (ID does not exist) makes response.ok false and jumps to catch
            if (!response.ok) throw new Error('Faculty not found');
            return response.json();
        })
        .then(member => {
            // Show the faculty member found (or "No email" if the email is null)
            result.textContent = 'ID ' + member.faculty_id + ': ' +
                member.first_name + ' ' + member.last_name +
                ' - ' + (member.email || 'No email');
        })
        .catch(error => {
            console.error(error);
            result.textContent = 'Faculty not found';
        });
}

// POST - Add a new faculty member
function addFaculty(event) {
    event.preventDefault();

    // Get values from the add form
    const member = {
        last_name: document.getElementById('add-last-name').value.trim(),
        first_name: document.getElementById('add-first-name').value.trim(),
        email: document.getElementById('add-email').value.trim()
    };

    // Last name and first name are required (email is optional)
    if (!member.last_name || !member.first_name) {
        alert('Please enter the last name and first name');
        return;
    }

    // Send the new faculty member to the API
    fetch(uri, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(member)
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to add faculty');
            document.getElementById('add-form').reset();
            getFaculty();
        })
        .catch(error => {
            console.error(error);
            alert('Error adding faculty');
        });
}

// Show the edit form with the selected faculty member
function editFaculty(id) {
    const member = facultyMembers.find(f => f.faculty_id === id);

    if (!member) return;

    document.getElementById('edit-id').value = member.faculty_id;
    document.getElementById('edit-last-name').value = member.last_name;
    document.getElementById('edit-first-name').value = member.first_name;

    // Leave the field empty instead of showing "null" (email is optional)
    document.getElementById('edit-email').value = member.email || '';

    document.getElementById('edit-section').style.display = 'block';
}

// PUT - Update an existing faculty member
function updateFaculty(event) {
    event.preventDefault();

    const id = document.getElementById('edit-id').value;

    // Get updated values from the edit form
    const member = {
        last_name: document.getElementById('edit-last-name').value.trim(),
        first_name: document.getElementById('edit-first-name').value.trim(),
        email: document.getElementById('edit-email').value.trim()
    };

    // Last name and first name are required (email is optional)
    if (!member.last_name || !member.first_name) {
        alert('Please enter the last name and first name');
        return;
    }

    // Send updated information to the API
    fetch(`${uri}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(member)
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to update faculty');
            closeEdit();
            getFaculty();
        })
        .catch(error => {
            console.error(error);
            alert('Error updating faculty');
        });
}

// DELETE - Remove a faculty member
function deleteFaculty(id) {
    fetch(`${uri}/${id}`, {
        method: 'DELETE'
    })
        .then(response => {
            if (!response.ok) throw new Error('Unable to delete faculty');

            // Close the edit form if the deleted faculty member was being edited
            if (document.getElementById('edit-id').value === String(id)) {
                closeEdit();
            }

            getFaculty();
        })
        .catch(error => {
            console.error(error);
            alert('Error deleting faculty');
        });
}

// Hide the edit form
function closeEdit() {
    document.getElementById('edit-section').style.display = 'none';
    document.getElementById('edit-form').reset();
}

// Display faculty in the HTML table
function displayFaculty(data) {
    const table = document.getElementById('faculty');

    // Clear previous table rows
    table.innerHTML = '';

    // Create a row for each faculty member
    data.forEach(member => {
        const row = table.insertRow();

        row.insertCell(0).textContent = member.faculty_id;
        row.insertCell(1).textContent = member.last_name;
        row.insertCell(2).textContent = member.first_name;

        // Show an empty cell instead of "null" when there is no email
        row.insertCell(3).textContent = member.email || '';

        // Add Edit and Delete buttons
        const actions = row.insertCell(4);

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        // Bootstrap classes: small blue outline button with a little space on the right
        editButton.className = 'btn btn-sm btn-outline-primary me-1';
        editButton.onclick = () => editFaculty(member.faculty_id);

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        // Bootstrap classes: small red outline button
        deleteButton.className = 'btn btn-sm btn-outline-danger';
        deleteButton.onclick = () => deleteFaculty(member.faculty_id);

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
    });

    // Save the latest faculty collection
    facultyMembers = data;
}

// Connect the forms and buttons
document.getElementById('search-form').addEventListener('submit', findFaculty);
document.getElementById('add-form').addEventListener('submit', addFaculty);
document.getElementById('edit-form').addEventListener('submit', updateFaculty);
document.getElementById('cancel-button').addEventListener('click', closeEdit);

// Load faculty when the page opens
getFaculty();