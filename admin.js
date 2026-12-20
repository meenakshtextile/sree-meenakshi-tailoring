
import { db, auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    collection,
    doc,
    getDoc,
    updateDoc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


// HTML ELEMENTS
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const loginForm = document.getElementById("adminLoginForm");
const loginMessage = document.getElementById("loginMessage");
const bookingsList = document.getElementById("bookingsList");
const logoutButton = document.getElementById("logoutButton");
const refreshButton = document.getElementById("refreshButton");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const acceptedCount = document.getElementById("acceptedCount");
const rejectedCount = document.getElementById("rejectedCount");

// NEW ANALYTICS ELEMENTS
const todayCount = document.getElementById("todayCount");
const monthlyCount = document.getElementById("monthlyCount");
const popularService = document.getElementById("popularService");

const filterButtons = document.querySelectorAll(".filter-btn");

let unsubscribeBookings = null;
let allBookings = [];
let currentFilter = "All";


// INDIA DATE HELPER
function getIndiaDate(timestamp) {

    if (!timestamp) return null;

    let date;

    if (typeof timestamp.toDate === "function") {
        date = timestamp.toDate();
    } else if (timestamp instanceof Date) {
        date = timestamp;
    } else {
        return null;
    }

    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
}


// ADMIN LOGIN
loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Logging in...";

    try {

        await signInWithEmailAndPassword(auth, email, password);

        loginMessage.textContent = "";

    } catch (error) {

        console.error("Login error:", error);

        loginMessage.textContent =
            "Login failed: " + error.message;

    }

});


// CHECK ADMIN ACCESS
onAuthStateChanged(auth, async (user) => {

    if (unsubscribeBookings) {
        unsubscribeBookings();
        unsubscribeBookings = null;
    }

    if (!user) {

        loginSection.hidden = false;
        dashboardSection.hidden = true;

        return;
    }

    try {

        const adminRef = doc(db, "admins", user.uid);
        const adminSnapshot = await getDoc(adminRef);

        if (!adminSnapshot.exists()) {

            await signOut(auth);

            loginMessage.textContent =
                "Access denied. Admin only.";

            return;
        }

        loginSection.hidden = true;
        dashboardSection.hidden = false;

        loadBookings();

    } catch (error) {

        console.error("Admin verification error:", error);

        bookingsList.textContent =
            "Unable to verify admin access.";

    }

});


// LOAD BOOKINGS FROM FIREBASE
function loadBookings() {

    if (unsubscribeBookings) {
        unsubscribeBookings();
    }

    bookingsList.textContent = "Loading bookings...";

    unsubscribeBookings = onSnapshot(
        collection(db, "bookings"),

        (snapshot) => {

            allBookings = snapshot.docs.map(item => ({
                id: item.id,
                ...item.data()
            }));

            // NEWEST BOOKINGS FIRST
            allBookings.sort((a, b) => {

                const timeA = a.createdAt?.toMillis?.() || 0;
                const timeB = b.createdAt?.toMillis?.() || 0;

                return timeB - timeA;

            });

            updateStatistics();
            renderBookings();

        },

        (error) => {

            console.error("Booking error:", error);

            bookingsList.textContent =
                "Unable to receive bookings. Check Firestore rules.";

        }
    );

}


// UPDATE ALL STATISTICS
function updateStatistics() {

    // EXISTING STATISTICS
    totalCount.textContent = allBookings.length;

    pendingCount.textContent =
        allBookings.filter(b => b.status === "Pending").length;

    acceptedCount.textContent =
        allBookings.filter(b => b.status === "Accepted").length;

    rejectedCount.textContent =
        allBookings.filter(b => b.status === "Rejected").length;


    // CURRENT INDIA DATE
    const now = new Date();

    const today = getIndiaDate(now);

    const month = today.substring(0, 7);


    // TODAY'S BOOKINGS
    const todayBookings = allBookings.filter(booking => {

        return getIndiaDate(booking.createdAt) === today;

    });

    todayCount.textContent = todayBookings.length;


    // THIS MONTH'S BOOKINGS
    const monthBookings = allBookings.filter(booking => {

        const bookingDate = getIndiaDate(booking.createdAt);

        return bookingDate && bookingDate.startsWith(month);

    });

    monthlyCount.textContent = monthBookings.length;


    // MOST POPULAR SERVICE
    const serviceCounts = {};

    allBookings.forEach(booking => {

        const service = String(booking.service || "").trim();

        if (service) {

            serviceCounts[service] =
                (serviceCounts[service] || 0) + 1;

        }

    });

    const services = Object.entries(serviceCounts);

    if (services.length === 0) {

        popularService.textContent = "-";

    } else {

        services.sort((a, b) => b[1] - a[1]);

        popularService.textContent =
            services[0][0] + " (" + services[0][1] + ")";

    }

}


// DISPLAY BOOKINGS
function renderBookings() {

    bookingsList.replaceChildren();

    const filteredBookings = currentFilter === "All"
        ? allBookings
        : allBookings.filter(b => b.status === currentFilter);

    if (filteredBookings.length === 0) {

        bookingsList.textContent =
            "No " + currentFilter.toLowerCase() + " bookings found.";

        return;
    }

    filteredBookings.forEach(booking => {

        const card = document.createElement("div");
        card.className = "booking-card";

        const heading = document.createElement("h3");
        heading.textContent = booking.name || "Customer";

        card.appendChild(heading);

        const fields = [
            ["Phone", booking.phone],
            ["Service", booking.service],
            ["Date", booking.date],
            ["Status", booking.status],
            ["Message", booking.message],
            ["Chest", booking.chest],
            ["Waist", booking.waist],
            ["Shoulder", booking.shoulder],
            ["Sleeve", booking.sleeve],
            ["Blouse Length", booking.blouseLength]
        ];

        fields.forEach(([label, value]) => {

            if (value !== undefined && value !== "") {

                const p = document.createElement("p");
                p.textContent = `${label}: ${value}`;

                card.appendChild(p);

            }

        });


        // ACCEPT BUTTON
        const acceptButton = document.createElement("button");

        acceptButton.textContent = "Accept";
        acceptButton.disabled = booking.status === "Accepted";

        acceptButton.onclick = async () => {

            await changeBookingStatus(booking.id, "Accepted");

        };

        card.appendChild(acceptButton);


        // REJECT BUTTON
        const rejectButton = document.createElement("button");

        rejectButton.textContent = "Reject";
        rejectButton.style.background = "red";
        rejectButton.style.marginLeft = "8px";
        rejectButton.disabled = booking.status === "Rejected";

        rejectButton.onclick = async () => {

            await changeBookingStatus(booking.id, "Rejected");

        };

        card.appendChild(rejectButton);


        // WHATSAPP CONTACT BUTTON
        if (booking.phone) {

            const whatsappButton = document.createElement("button");

            whatsappButton.textContent = "Contact Customer";
            whatsappButton.style.marginLeft = "8px";

            whatsappButton.onclick = () => {

                const phone = String(booking.phone).replace(/\D/g, "");

                const message =
                    `Hello ${booking.name || "Customer"}, this is Sree Meenakshi Tailoring regarding your ${booking.service || "booking"}.`;

                const url =
                    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

                window.open(url, "_blank");

            };

            card.appendChild(whatsappButton);

        }

        bookingsList.appendChild(card);

    });

}


// CHANGE BOOKING STATUS
async function changeBookingStatus(bookingId, newStatus) {

    try {

        await updateDoc(
            doc(db, "bookings", bookingId),
            {
                status: newStatus
            }
        );

        alert("Booking " + newStatus + " successfully!");

    } catch (error) {

        console.error("Update error:", error);

        alert("Unable to update booking. Check Firestore rules.");

    }

}


// FILTER BOOKINGS
filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderBookings();

    });

});


// REFRESH BOOKINGS
refreshButton.addEventListener("click", () => {

    loadBookings();

});


// ADMIN LOGOUT
logoutButton.addEventListener("click", async () => {

    try {

        await signOut(auth);

    } catch (error) {

        console.error("Logout error:", error);

    }

});
