
import { db, auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    collection,
    doc,
    getDoc,
    updateDoc,
    deleteDoc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// HTML ELEMENTS
const loginForm = document.getElementById("adminLoginForm");
const loginMessage = document.getElementById("loginMessage");
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const logoutButton = document.getElementById("logoutButton");

const bookingsList = document.getElementById("bookingsList");
const refreshButton = document.getElementById("refreshButton");

const bookingSearch = document.getElementById("bookingSearch");
const bookingDateFilter = document.getElementById("bookingDateFilter");
const clearFiltersButton = document.getElementById("clearFiltersButton");

// STATISTICS
const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const acceptedCount = document.getElementById("acceptedCount");
const rejectedCount = document.getElementById("rejectedCount");

const todayCount = document.getElementById("todayCount");
const monthlyCount = document.getElementById("monthlyCount");
const popularService = document.getElementById("popularService");

let allBookings = [];
let currentStatusFilter = "All";
let unsubscribeBookings = null;

// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// DATE CONVERSION
function getDate(timestamp) {
    if (!timestamp) return null;

    if (typeof timestamp.toDate === "function") {
        return timestamp.toDate();
    }

    const date = new Date(timestamp);

    return isNaN(date.getTime()) ? null : date;
}

// INDIA DATE
function getIndiaDate(date) {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
}

// LOGIN
if (loginForm) {
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {
            loginMessage.textContent = "Logging in...";

            await signInWithEmailAndPassword(auth, email, password);

        } catch (error) {
            console.error(error);
            loginMessage.textContent = "Login failed: " + error.message;
        }
    });
}

// SHOW LOGIN
function showLogin() {
    if (loginSection) {
        loginSection.style.display = "block";
    }

    if (dashboardSection) {
        dashboardSection.hidden = true;
        dashboardSection.style.display = "none";
    }
}

// SHOW DASHBOARD
function showDashboard() {
    if (loginSection) {
        loginSection.style.display = "none";
    }

    if (dashboardSection) {
        dashboardSection.hidden = false;
        dashboardSection.style.display = "block";
    }

    if (loginMessage) loginMessage.textContent = "";
}

// AUTHENTICATION
onAuthStateChanged(auth, async user => {

    if (!user) {
        if (unsubscribeBookings) {
            unsubscribeBookings();
            unsubscribeBookings = null;
        }

        showLogin();
        return;
    }

    try {
        const adminRef = doc(db, "admins", user.uid);
        const adminSnapshot = await getDoc(adminRef);

        if (adminSnapshot.exists()) {
            showDashboard();
            loadBookings();
        } else {
            showLogin();
            alert("You are not an authorized admin.");
            await signOut(auth);
        }

    } catch (error) {
        console.error("Admin verification error:", error);
        showLogin();
        alert("Unable to verify admin access.");
        await signOut(auth);
    }
});

// LOGOUT
if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
        await signOut(auth);
    });
}

// LOAD BOOKINGS
function loadBookings() {

    if (unsubscribeBookings) {
        unsubscribeBookings();
    }

    bookingsList.innerHTML = "<p>Loading bookings...</p>";

    unsubscribeBookings = onSnapshot(
        collection(db, "bookings"),

        snapshot => {
            allBookings = snapshot.docs.map(document => ({
                id: document.id,
                ...document.data()
            }));

            allBookings.sort((a, b) => {
                const dateA = getDate(a.createdAt)?.getTime() || 0;
                const dateB = getDate(b.createdAt)?.getTime() || 0;

                return dateB - dateA;
            });

            updateStatistics();
            applyFilters();
        },

        error => {
            console.error(error);
            bookingsList.innerHTML =
                "<p>Unable to load bookings. Check Firestore permissions.</p>";
        }
    );
}

// STATISTICS
function updateStatistics() {

    const total = allBookings.length;

    const pending = allBookings.filter(
        booking => (booking.status || "Pending").toLowerCase() === "pending"
    ).length;

    const accepted = allBookings.filter(
        booking => (booking.status || "").toLowerCase() === "accepted"
    ).length;

    const rejected = allBookings.filter(
        booking => (booking.status || "").toLowerCase() === "rejected"
    ).length;

    if (totalCount) totalCount.textContent = total;
    if (pendingCount) pendingCount.textContent = pending;
    if (acceptedCount) acceptedCount.textContent = accepted;
    if (rejectedCount) rejectedCount.textContent = rejected;

    const today = getIndiaDate(new Date());
    const currentMonth = today.slice(0, 7);

    const todayBookings = allBookings.filter(booking => {
        const created = getDate(booking.createdAt);
        return created && getIndiaDate(created) === today;
    });

    const monthBookings = allBookings.filter(booking => {
        const created = getDate(booking.createdAt);
        return created && getIndiaDate(created).slice(0, 7) === currentMonth;
    });

    if (todayCount) todayCount.textContent = todayBookings.length;
    if (monthlyCount) monthlyCount.textContent = monthBookings.length;

    const serviceCounts = {};

    allBookings.forEach(booking => {
        const service = booking.service || "Other";
        serviceCounts[service] = (serviceCounts[service] || 0) + 1;
    });

    const services = Object.entries(serviceCounts);
    services.sort((a, b) => b[1] - a[1]);

    if (popularService) {
        popularService.textContent =
            services.length ? services[0][0] : "No bookings";
    }
}

// APPLY FILTERS
function applyFilters() {

    const searchText = bookingSearch
        ? bookingSearch.value.trim().toLowerCase()
        : "";

    const selectedDate = bookingDateFilter
        ? bookingDateFilter.value
        : "";

    const filteredBookings = allBookings.filter(booking => {

        const name = String(booking.name || "").toLowerCase();
        const phone = String(booking.phone || "").toLowerCase();
        const status = (booking.status || "Pending").toLowerCase();

        const matchesSearch =
            name.includes(searchText) ||
            phone.includes(searchText);

        const matchesStatus =
            currentStatusFilter === "All" ||
            status === currentStatusFilter.toLowerCase();

        const matchesDate =
            !selectedDate || booking.date === selectedDate;

        return matchesSearch && matchesStatus && matchesDate;
    });

    renderBookings(filteredBookings);
}

// SEARCH
if (bookingSearch) {
    bookingSearch.addEventListener("input", applyFilters);
}

// DATE FILTER
if (bookingDateFilter) {
    bookingDateFilter.addEventListener("change", applyFilters);
}

// CLEAR FILTERS
if (clearFiltersButton) {
    clearFiltersButton.addEventListener("click", () => {

        if (bookingSearch) bookingSearch.value = "";
        if (bookingDateFilter) bookingDateFilter.value = "";

        currentStatusFilter = "All";

        document.querySelectorAll(".filter-btn").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === "All"
            );
        });

        applyFilters();
    });
}

// STATUS FILTER
document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        currentStatusFilter = button.dataset.filter || "All";

        document.querySelectorAll(".filter-btn").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        applyFilters();
    });
});

// DISPLAY BOOKINGS
function renderBookings(bookings) {

    if (!bookingsList) return;

    if (bookings.length === 0) {
        bookingsList.innerHTML = "<p>No matching bookings found.</p>";
        return;
    }

    bookingsList.innerHTML = bookings.map(booking => {

        const status = booking.status || "Pending";

        return `
            <div class="booking-card">

                <h3>${escapeHTML(booking.name || "No name")}</h3>

                <p><strong>Phone:</strong> ${escapeHTML(booking.phone)}</p>
                <p><strong>Service:</strong> ${escapeHTML(booking.service)}</p>
                <p><strong>Appointment Date:</strong> ${escapeHTML(booking.date)}</p>
                <p><strong>Status:</strong> ${escapeHTML(status)}</p>
                <p><strong>Message:</strong> ${escapeHTML(booking.message || "-")}</p>

                <h4>Measurements</h4>

                <p>Chest: ${escapeHTML(booking.chest || "-")}</p>
                <p>Waist: ${escapeHTML(booking.waist || "-")}</p>
                <p>Shoulder: ${escapeHTML(booking.shoulder || "-")}</p>
                <p>Sleeve: ${escapeHTML(booking.sleeve || "-")}</p>
                <p>Blouse Length: ${escapeHTML(booking.blouseLength || "-")}</p>

                <div class="booking-actions">

                    <button onclick="updateBookingStatus('${escapeHTML(booking.id)}', 'Accepted')">
                        Accept
                    </button>

                    <button onclick="updateBookingStatus('${escapeHTML(booking.id)}', 'Rejected')">
                        Reject
                    </button>

                    <button onclick="printBooking('${escapeHTML(booking.id)}')">
                        Print
                    </button>

                    <button onclick="contactCustomer('${escapeHTML(booking.id)}')">
                        WhatsApp
                    </button>

                    <button
                        type="button"
                        style="background:#c62828;"
                        onclick="deleteBooking('${escapeHTML(booking.id)}')">
                        Delete
                    </button>

                </div>

            </div>
        `;

    }).join("");
}

// ACCEPT / REJECT
window.updateBookingStatus = async function (bookingId, status) {

    try {
        await updateDoc(doc(db, "bookings", bookingId), {
            status: status
        });

        alert("Booking " + status + " successfully!");

    } catch (error) {
        console.error(error);
        alert("Unable to update booking status.");
    }
};

// DELETE BOOKING
window.deleteBooking = async function (bookingId) {

    const booking = allBookings.find(item => item.id === bookingId);

    if (!booking) {
        alert("Booking not found.");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete the booking of ${booking.name || "this customer"}?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {

        await deleteDoc(doc(db, "bookings", bookingId));

        alert("Booking deleted successfully!");

        // onSnapshot automatically refreshes the list and statistics.

    } catch (error) {

        console.error("Delete error:", error);

        alert(
            "Unable to delete booking. Check Firestore permissions."
        );
    }
};

// PRINT BOOKING
window.printBooking = function (bookingId) {

    const booking = allBookings.find(item => item.id === bookingId);

    if (!booking) {
        alert("Booking not found.");
        return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups to print.");
        return;
    }

    const fields = [
        ["Customer Name", booking.name],
        ["Phone Number", booking.phone],
        ["Service", booking.service],
        ["Appointment Date", booking.date],
        ["Status", booking.status || "Pending"],
        ["Message", booking.message],
        ["Chest", booking.chest],
        ["Waist", booking.waist],
        ["Shoulder", booking.shoulder],
        ["Sleeve", booking.sleeve],
        ["Blouse Length", booking.blouseLength]
    ];

    const rows = fields.map(([label, value]) => `
        <tr>
            <th>${escapeHTML(label)}</th>
            <td>${escapeHTML(value || "-")}</td>
        </tr>
    `).join("");

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Booking Details</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 30px;
                    color: #222;
                }
                h1, h2 {
                    text-align: center;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 25px;
                }
                th, td {
                    border: 1px solid #ccc;
                    padding: 12px;
                    text-align: left;
                }
                th {
                    width: 35%;
                    background: #f2f2f2;
                }
                @media print {
                    button { display: none; }
                }
            </style>
        </head>
        <body>
            <h1>Sree Meenakshi Tailoring</h1>
            <h2>Customer Booking Details</h2>
            <table>${rows}</table>
            <p>Thank you for choosing us!</p>
            <button onclick="window.print()">Print Booking</button>
        </body>
        </html>
    `);

    printWindow.document.close();
};

// WHATSAPP
window.contactCustomer = function (bookingId) {

    const booking = allBookings.find(item => item.id === bookingId);

    if (!booking || !booking.phone) {
        alert("Customer phone number not found.");
        return;
    }

    const phone = String(booking.phone).replace(/\D/g, "");

    const message =
        `Hello ${booking.name || "Customer"}, this is Sree Meenakshi Tailoring regarding your ${booking.service || "tailoring"} booking.`;

    const url =
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");
};

// REFRESH
if (refreshButton) {
    refreshButton.addEventListener("click", loadBookings);
}
