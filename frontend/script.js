const API_URL = "http://127.0.0.1:5000/students";

// ==============================
// LOAD STUDENTS
// ==============================

async function loadStudents() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }

        const students = await response.json();

        displayStudents(students);

        updateDashboard(students);

    } catch (error) {

        console.error("Error:", error);

        alert("Backend se students load nahi ho pa rahe hain.");

    }
}


// ==============================
// DISPLAY STUDENTS
// ==============================

function displayStudents(students) {

    const tableBody =
        document.getElementById("studentTableBody");

    tableBody.innerHTML = "";


    if (students.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">

                    <div class="empty-state">

                        <div class="empty-icon">
                            👨‍🎓
                        </div>

                        <h3>No students yet</h3>

                        <p>
                            Add your first student using
                            the form above.
                        </p>

                    </div>

                </td>
            </tr>
        `;

        return;
    }


    students.forEach(student => {

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>
                #${student.id}
            </td>

            <td>
                <strong>
                    ${student.name}
                </strong>
            </td>

            <td>
                ${student.age}
            </td>

            <td>
                📍 ${student.city}
            </td>

            <td>

                <button
                    class="action-btn edit-btn"
                    onclick="editStudent(${student.id})"
                >
                    ✏️ Edit
                </button>

                <button
                    class="action-btn delete-btn"
                    onclick="deleteStudent(${student.id})"
                >
                    🗑️ Delete
                </button>

            </td>

        `;

        tableBody.appendChild(row);

    });

}


// ==============================
// ADD STUDENT
// ==============================

document
    .getElementById("studentForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();


        const name =
            document.getElementById("name").value.trim();

        const age =
            document.getElementById("age").value;

        const city =
            document.getElementById("city").value.trim();


        // Basic validation

        if (!name || !age || !city) {

            alert("Please fill all fields.");

            return;
        }


        try {

            const response = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: name,

                    age: Number(age),

                    city: city

                })

            });


            const result = await response.json();


            if (!response.ok) {

                throw new Error(
                    result.message || "Failed to add student"
                );

            }


            alert("Student added successfully!");


            // Clear form

            document
                .getElementById("studentForm")
                .reset();


            // Reload students from MySQL

            await loadStudents();


        } catch (error) {

            console.error("Error:", error);

            alert(
                "Student add nahi hua. Backend check karo."
            );

        }

    });


// ==============================
// UPDATE DASHBOARD
// ==============================

function updateDashboard(students) {

    // Total Students

    document
        .getElementById("totalStudents")
        .innerText = students.length;


    // Average Age

    if (students.length > 0) {

        const totalAge = students.reduce(
            (sum, student) =>
                sum + Number(student.age),
            0
        );

        const average =
            totalAge / students.length;


        document
            .getElementById("averageAge")
            .innerText = average.toFixed(1);

    } else {

        document
            .getElementById("averageAge")
            .innerText = "0";

    }


    // Total Cities

    const cities = new Set(
        students.map(student => student.city)
    );


    document
        .getElementById("totalCities")
        .innerText = cities.size;

}


// ==============================
// SEARCH STUDENTS
// ==============================

document
    .getElementById("searchInput")
    .addEventListener("input", function() {

        const searchText =
            this.value.toLowerCase().trim();


        const rows =
            document.querySelectorAll(
                "#studentTableBody tr"
            );


        rows.forEach(row => {

            const text =
                row.innerText.toLowerCase();


            if (text.includes(searchText)) {

                row.style.display = "";

            } else {

                row.style.display = "none";

            }

        });

    });


// ==============================
// SCROLL TO ADD STUDENT FORM
// ==============================

function scrollToForm() {

    document
        .getElementById("addStudent")
        .scrollIntoView({
            behavior: "smooth"
        });

}


// ==============================
// EDIT STUDENT
// ==============================

async function editStudent(id) {

    try {

        // First get current student data

        const response = await fetch(
            `${API_URL}/${id}`
        );


        if (!response.ok) {

            throw new Error(
                "Student data fetch nahi hua"
            );

        }


        const student = await response.json();


        // Ask new values

        const newName = prompt(
            "Enter student name:",
            student.name
        );


        if (newName === null) {
            return;
        }


        const newAge = prompt(
            "Enter student age:",
            student.age
        );


        if (newAge === null) {
            return;
        }


        const newCity = prompt(
            "Enter student city:",
            student.city
        );


        if (newCity === null) {
            return;
        }


        // Validation

        if (
            newName.trim() === "" ||
            newAge.trim() === "" ||
            newCity.trim() === ""
        ) {

            alert("All fields are required.");

            return;
        }


        // UPDATE request

        const updateResponse = await fetch(
            `${API_URL}/${id}`,
            {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: newName.trim(),

                    age: Number(newAge),

                    city: newCity.trim()

                })

            }
        );


        const result =
            await updateResponse.json();


        if (!updateResponse.ok) {

            throw new Error(
                result.message ||
                "Student update failed"
            );

        }


        alert(
            "Student updated successfully!"
        );


        // Reload updated data

        await loadStudents();


    } catch (error) {

        console.error(
            "Update Error:",
            error
        );


        alert(
            "Student update nahi hua. Backend check karo."
        );

    }

}


// ==============================
// DELETE STUDENT
// ==============================

async function deleteStudent(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );


    if (!confirmDelete) {
        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );


        const result =
            await response.json();


        if (!response.ok) {

            throw new Error(
                result.message ||
                "Student delete failed"
            );

        }


        alert(
            "Student deleted successfully!"
        );


        // Reload students

        await loadStudents();


    } catch (error) {

        console.error(
            "Delete Error:",
            error
        );


        alert(
            "Student delete nahi hua. Backend check karo."
        );

    }

}


// ==============================
// LOAD DATA WHEN PAGE OPENS
// ==============================

loadStudents();