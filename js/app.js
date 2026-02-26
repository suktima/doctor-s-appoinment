// ────────────────────────────────────────────────
//  MedBook – Frontend Doctor Appointment System
//  Uses localStorage only – no backend
// ────────────────────────────────────────────────

$(document).ready(function () {

    // ── Simulated doctors list ───────────────────────────────────────
    const doctors = [
        "Dr. Sarah Johnson – General Medicine",
        "Dr. Michael Chen – Cardiology",
        "Dr. Priya Sharma – Pediatrics",
        "Dr. David Patel – Dermatology",
        "Dr. Emily Rodriguez – Neurology",
        "Dr. Rajesh Gurung – Orthopedics"
    ];

    // ── Utility: Get current logged-in user ──────────────────────────
    function getCurrentUser() {
        const id = localStorage.getItem("currentUserId");
        if (!id) return null;
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        return users.find(u => u.id === id) || null;
    }

    // ── Show/hide authenticated navigation ───────────────────────────
    function updateNavigation() {
        const user = getCurrentUser();
        if (user) {
            $("#authLink").addClass("d-none");
            $("#dashboardLink, #bookLink, #profileLink, #searchLink, #logoutLink").removeClass("d-none");
            $("#getStartedBtn").addClass("d-none");
        } else {
            $("#authLink").removeClass("d-none");
            $("#dashboardLink, #bookLink, #profileLink, #searchLink, #logoutLink").addClass("d-none");
            $("#getStartedBtn").removeClass("d-none");
        }
    }

    // ── Logout ───────────────────────────────────────────────────────
    window.logout = function () {
        localStorage.removeItem("currentUserId");
        updateNavigation();
        window.location.href = "index.html";
    };

    // ── Protect authenticated pages ──────────────────────────────────
    const protectedPages = ["dashboard.html", "book-appointment.html", "profile.html", "search.html"];
    if (protectedPages.includes(location.pathname.split("/").pop()) && !getCurrentUser()) {
        location.href = "login-register.html";
    }

    updateNavigation();

    // ── Initialize storage if empty ──────────────────────────────────
    if (!localStorage.getItem("users")) localStorage.setItem("users", "[]");
    if (!localStorage.getItem("appointments")) localStorage.setItem("appointments", "[]");

    // ── Populate doctor dropdown ─────────────────────────────────────
    if ($("#doctor").length) {
        doctors.forEach(doc => {
            $("#doctor").append(`<option value="${doc}">${doc}</option>`);
        });
    }

    // ── REGISTER ─────────────────────────────────────────────────────
    $("#registerForm").on("submit", function (e) {
        e.preventDefault();
        if (!this.checkValidity()) return;

        const users = JSON.parse(localStorage.getItem("users"));
        const email = $("#regEmail").val().trim();

        if (users.some(u => u.email === email)) {
            alert("This email is already registered.");
            return;
        }

        const newUser = {
            id: "u_" + Date.now(),
            fullName: $("#regFullName").val().trim(),
            email: email,
            password: $("#regPassword").val()   // ← in real app: hash this!
        };

        users.push(newUser);
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("currentUserId", newUser.id);

        alert("Account created successfully!");
        location.href = "dashboard.html";
    });

    // ── LOGIN ────────────────────────────────────────────────────────
    $("#loginForm").on("submit", function (e) {
        e.preventDefault();
        if (!this.checkValidity()) return;

        const users = JSON.parse(localStorage.getItem("users"));
        const email = $("#loginEmail").val().trim();
        const password = $("#loginPassword").val();

        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            alert("Invalid email or password.");
            return;
        }

        localStorage.setItem("currentUserId", user.id);
        alert("Welcome back!");
        location.href = "dashboard.html";
    });

    // ── DASHBOARD: Load appointments ─────────────────────────────────
    if ($("#appointmentsTable").length) {
        const user = getCurrentUser();
        if (!user) return;

        const appts = JSON.parse(localStorage.getItem("appointments") || "[]");
        const myAppts = appts.filter(a => a.userId === user.id);

        if (myAppts.length === 0) {
            $("#noAppointments").removeClass("d-none");
            return;
        }

        myAppts.forEach((appt, index) => {
            $("#appointmentsTable").append(`
        <tr>
          <td>${index + 1}</td>
          <td>${appt.doctor}</td>
          <td>${appt.date}</td>
          <td>${appt.time}</td>
          <td>${appt.notes || "—"}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary me-2" onclick="editAppointment('${appt.id}')">Edit</button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteAppointment('${appt.id}')">Delete</button>
          </td>
        </tr>
      `);
        });
    }

    // ── BOOK / EDIT APPOINTMENT ──────────────────────────────────────
    $("#appointmentForm").on("submit", function (e) {
        e.preventDefault();
        if (!this.checkValidity()) return;

        const user = getCurrentUser();
        if (!user) return;

        const id = $("#editId").val() || "appt_" + Date.now();
        const appointment = {
            id: id,
            userId: user.id,
            doctor: $("#doctor").val(),
            date: $("#date").val(),
            time: $("#time").val(),
            notes: $("#notes").val().trim()
        };

        let appts = JSON.parse(localStorage.getItem("appointments") || "[]");
        const index = appts.findIndex(a => a.id === id);

        if (index > -1) {
            appts[index] = appointment; // update
        } else {
            appts.push(appointment);    // create
        }

        localStorage.setItem("appointments", JSON.stringify(appts));
        alert($("#editId").val() ? "Appointment updated!" : "Appointment booked!");
        location.href = "dashboard.html";
    });

    // ── Edit appointment (called from dashboard) ─────────────────────
    window.editAppointment = function (id) {
        const appts = JSON.parse(localStorage.getItem("appointments") || "[]");
        const appt = appts.find(a => a.id === id);
        if (!appt) return;

        location.href = "book-appointment.html";

        // Wait for page load then fill form
        setTimeout(() => {
            $("#editId").val(appt.id);
            $("#doctor").val(appt.doctor);
            $("#date").val(appt.date);
            $("#time").val(appt.time);
            $("#notes").val(appt.notes);
            $("#saveBtn").text("Update Appointment");
        }, 300);
    };

    // ── Delete appointment ───────────────────────────────────────────
    window.deleteAppointment = function (id) {
        if (!confirm("Delete this appointment?")) return;

        let appts = JSON.parse(localStorage.getItem("appointments") || "[]");
        appts = appts.filter(a => a.id !== id);
        localStorage.setItem("appointments", JSON.stringify(appts));
        location.reload();
    };

    // ── PROFILE: Load & Update ───────────────────────────────────────
    if ($("#profileForm").length) {
        const user = getCurrentUser();
        if (user) {
            $("#fullName").val(user.fullName);
            $("#email").val(user.email);
        }

        $("#profileForm").on("submit", function (e) {
            e.preventDefault();
            if (!this.checkValidity()) return;

            let users = JSON.parse(localStorage.getItem("users") || "[]");
            const index = users.findIndex(u => u.id === user.id);

            if (index !== -1) {
                users[index].fullName = $("#fullName").val().trim();
                users[index].email = $("#email").val().trim();
                localStorage.setItem("users", JSON.stringify(users));
                alert("Profile updated successfully.");
            }
        });
    }

    // ── SEARCH ───────────────────────────────────────────────────────
    if ($("#searchInput").length) {
        const user = getCurrentUser();
        if (!user) return;

        const appts = JSON.parse(localStorage.getItem("appointments") || "[]");
        const myAppts = appts.filter(a => a.userId === user.id);

        $("#searchInput").on("input", function () {
            const query = $(this).val().toLowerCase().trim();

            const filtered = myAppts.filter(a =>
                a.doctor.toLowerCase().includes(query) ||
                a.date.includes(query)
            );

            $("#searchResults").empty();

            if (filtered.length === 0) {
                $("#noResults").removeClass("d-none");
                return;
            }

            $("#noResults").addClass("d-none");

            filtered.forEach((a, i) => {
                $("#searchResults").append(`
          <tr>
            <td>${i + 1}</td>
            <td>${a.doctor}</td>
            <td>${a.date}</td>
            <td>${a.time}</td>
            <td>${a.notes || "—"}</td>
          </tr>
        `);
            });
        });
    }

});