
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
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  writeBatch
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// LOGIN ELEMENTS
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const logoutButton = document.getElementById("logoutButton");

// BOOKING ELEMENTS
const bookingsList = document.getElementById("bookingsList");
const bookingFilter = document.getElementById("bookingFilter");

// REVIEW ELEMENTS
const adminReviewsList = document.getElementById("adminReviewsList");
const totalReviewsElement = document.getElementById("totalReviews");
const pendingReviewsElement = document.getElementById("pendingReviews");
const approvedReviewsElement = document.getElementById("approvedReviews");

// CATALOGUE ELEMENTS
const catalogueForm = document.getElementById("catalogueForm");
const catalogueList = document.getElementById("catalogueList");
const catalogueId = document.getElementById("catalogueId");
const catalogueCategory = document.getElementById("catalogueCategory");
const catalogueModel = document.getElementById("catalogueModel");
const catalogueImage = document.getElementById("catalogueImage");
const catalogueVarieties = document.getElementById("catalogueVarieties");
const catalogueMeasurements = document.getElementById("catalogueMeasurements");
const catalogueFormTitle = document.getElementById("catalogueFormTitle");
const saveCatalogueButton = document.getElementById("saveCatalogueButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const installStarterButton = document.getElementById("installStarterButton");

let unsubscribeBookings = null;
let unsubscribeCatalogue = null;
let unsubscribeReviews = null;

let allBookings = [];
let allCatalogue = [];
let allReviews = [];

// Shop contact number in international format
const WHATSAPP_NUMBER = "918608731929";

// SHOP DETAILS FOR PRINT RECEIPT
const SHOP_NAME = "Sree Meenakshi Tailoring";
const SHOP_LOCATION = "Melur, Madurai, Tamil Nadu";
const SHOP_PHONE = "+91 86087 31929";

// STARTER CATALOGUE
const starterModels = {
  "Blouse": [
    "Princess Cut", "Boat Neck", "Round Neck", "V-Neck",
    "Sweetheart Neck", "Square Neck", "High Neck", "Collar Neck",
    "Halter Neck", "Backless", "Deep Back Neck", "Keyhole",
    "U-Neck", "Puff Sleeve", "Elbow Sleeve", "Full Sleeve",
    "Sleeveless", "Cold Shoulder", "Bridal Blouse", "Maggam Work",
    "Padded Blouse", "Corset Blouse", "Peplum Blouse",
    "Jacket Style", "Mirror Work", "Cape Style"
  ],

  "Tops": [
    "Crop Top", "Peplum Top", "Off Shoulder", "Cold Shoulder",
    "Halter Top", "Tube Top", "Corset Top", "Wrap Top",
    "Ruffle Top", "Bell Sleeve", "Puff Sleeve", "One Shoulder",
    "Square Neck", "V-Neck", "High Neck", "Shirt Style",
    "Tunic Top", "Asymmetric Top", "Tie-Up Top", "Babydoll Top",
    "Empire Waist", "Kaftan Top", "Longline Top", "Layered Top"
  ],

  "Kurti": [
    "Anarkali", "A-Line", "Straight Cut", "Angrakha",
    "Floor Length", "Asymmetric", "High Low", "Jacket Style",
    "Kaftan", "Pakistani", "Front Slit", "Side Slit",
    "Princess Cut", "Frock Style", "Shirt Style", "Tail Cut",
    "Panelled", "Umbrella"
  ],

  "Lehenga": [
    "Circular", "A-Line", "Panelled", "Mermaid",
    "Bridal", "Kali", "Double Layer", "Ruffle",
    "Jacket Lehenga", "Trail Lehenga", "Half Saree"
  ],

  "Western Dress": [
    "Maxi Dress", "Midi Dress", "Mini Dress", "Bodycon",
    "Fit and Flare", "A-Line Dress", "Wrap Dress",
    "Shirt Dress", "Shift Dress", "Sheath Dress",
    "Mermaid Dress", "Empire Waist", "Babydoll Dress",
    "Off Shoulder", "One Shoulder", "Halter Dress",
    "Slip Dress", "Tube Dress", "Corset Dress",
    "High Low Dress", "Ruffle Dress", "Tiered Dress",
    "Smocked Dress", "Asymmetric Dress", "Cocktail Dress",
    "Evening Gown", "Cape Dress", "Jumpsuit",
    "Romper", "Co-ord Set"
  ],

  "Skirt": [
    "Pleated Skirt", "Circular Skirt", "Pencil Skirt",
    "Mermaid Skirt", "A-Line Skirt", "Tiered Skirt",
    "Wrap Skirt", "Maxi Skirt", "Mini Skirt"
  ],

  "Pants": [
    "Palazzo", "Straight Pants", "Cigarette Pants",
    "Ankle Pants", "Wide Leg", "Bootcut", "Flared Pants",
    "Bell Bottom", "Dhoti Pants", "Harem Pants",
    "Sharara", "Gharara", "Churidar", "Salwar",
    "Patiala", "Leggings", "Jogger", "Cargo",
    "Culottes", "Capri"
  ],

  "Kids Wear": [
    "Girls Frock", "Kids Party Dress", "Kids Lehenga",
    "Kids Gown", "Pattu Pavadai"
  ]
};

const defaultVarieties = [
  "Simple Design",
  "Designer Design",
  "Party Wear",
  "Wedding Wear",
  "Traditional",
  "Modern",
  "Custom Design"
];

const defaultMeasurements = {
  "Blouse": [
    "Chest", "Waist", "Shoulder", "Sleeve",
    "Blouse Length", "Front Neck Depth", "Back Neck Depth"
  ],
  "Tops": [
    "Chest", "Waist", "Shoulder", "Sleeve",
    "Top Length", "Hip"
  ],
  "Kurti": [
    "Chest", "Waist", "Hip", "Shoulder",
    "Sleeve", "Kurti Length"
  ],
  "Lehenga": [
    "Waist", "Hip", "Lehenga Length"
  ],
  "Western Dress": [
    "Chest", "Waist", "Hip", "Shoulder",
    "Sleeve", "Dress Length"
  ],
  "Skirt": [
    "Waist", "Hip", "Skirt Length"
  ],
  "Pants": [
    "Waist", "Hip", "Thigh", "Length",
    "Inseam", "Bottom"
  ],
  "Kids Wear": [
    "Chest", "Waist", "Shoulder",
    "Sleeve", "Dress Length"
  ]
};

// ======================================
// LOGIN
// ======================================

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  loginError.textContent = "";

  const email = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    console.error("Login error:", error);
    loginError.textContent =
      "Login failed. Please check your email and password.";
  }
});

// CHECK ADMIN ACCESS
onAuthStateChanged(auth, async user => {
  if (!user) {
    stopListeners();
    showLogin();
    return;
  }

  try {
    const adminReference = doc(db, "admins", user.uid);
    const adminSnapshot = await getDoc(adminReference);

    if (!adminSnapshot.exists()) {
      await signOut(auth);
      loginError.textContent = "You do not have admin permission.";
      showLogin();
      return;
    }

    showDashboard();

    startBookingListener();
    startCatalogueListener();
    startReviewsListener();

  } catch (error) {
    console.error("Admin verification error:", error);

    loginError.textContent =
      "Unable to verify admin access. Check Firestore rules.";

    await signOut(auth);
    showLogin();
  }
});

function showLogin() {
  loginSection.hidden = false;
  dashboardSection.hidden = true;
}

function showDashboard() {
  loginSection.hidden = true;
  dashboardSection.hidden = false;
}

// LOGOUT
logoutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout error:", error);
    alert("Unable to logout. Please try again.");
  }
});

// STOP ALL LISTENERS
function stopListeners() {
  if (unsubscribeBookings) {
    unsubscribeBookings();
    unsubscribeBookings = null;
  }

  if (unsubscribeCatalogue) {
    unsubscribeCatalogue();
    unsubscribeCatalogue = null;
  }

  if (unsubscribeReviews) {
    unsubscribeReviews();
    unsubscribeReviews = null;
  }

  allBookings = [];
  allCatalogue = [];
  allReviews = [];
}

// ======================================
// BOOKING MANAGEMENT
// ======================================

// BOOKING LISTENER
function startBookingListener() {
  if (unsubscribeBookings) unsubscribeBookings();

  unsubscribeBookings = onSnapshot(
    collection(db, "bookings"),
    snapshot => {
      allBookings = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      updateBookingStats();
      displayBookings();
    },
    error => {
      console.error("Booking listener error:", error);
      bookingsList.textContent =
        "Unable to load bookings. Check Firestore rules.";
    }
  );
}

// BOOKING STATISTICS
function updateBookingStats() {
  const count = status =>
    allBookings.filter(item => item.status === status).length;

  document.getElementById("totalBookings").textContent =
    allBookings.length;

  document.getElementById("pendingBookings").textContent =
    count("Pending");

  document.getElementById("acceptedBookings").textContent =
    count("Accepted");

  document.getElementById("rejectedBookings").textContent =
    count("Rejected");

  const stitchingElement =
    document.getElementById("stitchingBookings");

  const completedElement =
    document.getElementById("completedBookings");

  if (stitchingElement) {
    stitchingElement.textContent = count("Stitching");
  }

  if (completedElement) {
    completedElement.textContent = count("Completed");
  }
}

// FILTER BOOKINGS
bookingFilter.addEventListener("change", displayBookings);

// DISPLAY BOOKINGS
function displayBookings() {
  bookingsList.innerHTML = "";

  const filter = bookingFilter.value;

  const filteredBookings = allBookings.filter(item => {
    return filter === "All" || item.status === filter;
  });

  if (filteredBookings.length === 0) {
    bookingsList.textContent = "No bookings found.";
    return;
  }

  filteredBookings.forEach(booking => {
    const card = document.createElement("div");
    card.className = "booking-card";

    const heading = document.createElement("h3");
    heading.textContent = booking.customerName || "Client";
    card.appendChild(heading);

    addText(card, "Booking ID: ", booking.id);
    addText(card, "Phone: ", booking.customerPhone);
    addText(card, "Category: ", booking.service);
    addText(card, "Model: ", booking.model);
    addText(card, "Variety: ", booking.variety);
    addText(card, "Date: ", booking.bookingDate);
    addText(card, "Status: ", booking.status);

    if (booking.modelImage) {
      const image = document.createElement("img");
      image.src = booking.modelImage;
      image.alt = "Selected dress model";
      image.style.width = "120px";
      image.style.height = "130px";
      image.style.objectFit = "cover";
      image.style.borderRadius = "8px";
      card.appendChild(image);
    }

    const measurements = getBookingMeasurements(booking);

    const measurementHeading = document.createElement("h4");
    measurementHeading.textContent = "Measurements";
    card.appendChild(measurementHeading);

    if (Object.keys(measurements).length > 0) {
      Object.entries(measurements).forEach(([key, value]) => {
        addText(card, key + ": ", value + " inches");
      });
    } else {
      addText(card, "", "No measurements entered.");
    }

    addText(card, "Client Requirements: ", booking.customerMessage);

    const status = document.createElement("p");
    status.textContent =
      "Current Status: " + (booking.status || "Pending");
    status.className = "booking-status";
    card.appendChild(status);

    const actions = document.createElement("div");
    actions.className = "booking-actions";

    const statusOptions = [
      "Pending",
      "Accepted",
      "Stitching",
      "Completed",
      "Rejected"
    ];

    statusOptions.forEach(newStatus => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = newStatus;

      if (newStatus === booking.status) {
        button.disabled = true;
        button.textContent += " ✓";
      }

      button.addEventListener("click", () => {
        changeBookingStatus(booking.id, newStatus);
      });

      actions.appendChild(button);
    });

    // PRINT ORDER BUTTON
    const printButton = document.createElement("button");
    printButton.type = "button";
    printButton.textContent = "Print Order";
    printButton.className = "print-order-button";

    printButton.addEventListener("click", () => {
      printBookingOrder(booking);
    });

    actions.appendChild(printButton);

    // WHATSAPP STATUS NOTIFICATION BUTTON
    const whatsappButton = document.createElement("button");
    whatsappButton.type = "button";
    whatsappButton.textContent = "Send WhatsApp Notification";
    whatsappButton.className = "whatsapp-notification-button";

    whatsappButton.addEventListener("click", () => {
      sendStatusNotification(booking);
    });

    actions.appendChild(whatsappButton);

    // DELETE BOOKING BUTTON
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete Booking";
    deleteButton.className = "delete-booking-button";

    deleteButton.addEventListener("click", () => {
      deleteBooking(booking);
    });

    actions.appendChild(deleteButton);

    card.appendChild(actions);
    bookingsList.appendChild(card);
  });
}

// GET BOOKING MEASUREMENTS
function getBookingMeasurements(booking) {
  const measurements = { ...(booking.measurements || {}) };

  if (Object.keys(measurements).length === 0) {
    [
      "chest",
      "waist",
      "shoulder",
      "sleeve",
      "blouseLength"
    ].forEach(key => {
      if (booking[key] !== undefined && booking[key] !== null &&
          booking[key] !== "") {
        measurements[key] = booking[key];
      }
    });
  }

  return measurements;
}

// ADD TEXT SAFELY
function addText(parent, label, value) {
  const paragraph = document.createElement("p");
  const strong = document.createElement("strong");

  strong.textContent = label;

  paragraph.append(
    strong,
    document.createTextNode(String(value || "-"))
  );

  parent.appendChild(paragraph);
}

// ======================================
// PRINT ORDER RECEIPT
// ======================================

// ESCAPE HTML TO KEEP PRINT CONTENT SAFE
function escapePrintText(value) {
  return String(value ?? "-").replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

// PRINT A SINGLE BOOKING
function printBookingOrder(booking) {
  // Open the print window immediately from the button click.
  const printWindow = window.open(
    "",
    "_blank",
    "width=850,height=900"
  );

  if (!printWindow) {
    alert("Please allow pop-ups in your browser to print the order.");
    return;
  }

  const measurements = getBookingMeasurements(booking);

  const measurementRows = Object.entries(measurements).length
    ? Object.entries(measurements).map(([key, value]) => `
        <tr>
          <td>${escapePrintText(key)}</td>
          <td>${escapePrintText(value)} inches</td>
        </tr>
      `).join("")
    : `
        <tr>
          <td colspan="2">No measurements provided</td>
        </tr>
      `;

  const createdDate = booking.createdAt?.toDate
    ? booking.createdAt.toDate().toLocaleString("en-IN")
    : "Not available";

  const printDate = new Date().toLocaleString("en-IN");

  const modelImage = booking.modelImage
    ? `<img class="model-image" src="${escapePrintText(booking.modelImage)}" alt="Selected design">`
    : "";

  const receiptHTML = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">

      <title>Order Receipt - ${escapePrintText(booking.id)}</title>

      <style>
        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          color: #39252a;
          margin: 0;
          padding: 30px;
          background: #fff;
        }

        .receipt {
          max-width: 750px;
          margin: auto;
          border: 1px solid #d9c4a7;
          padding: 30px;
        }

        .receipt-header {
          text-align: center;
          padding-bottom: 20px;
          border-bottom: 2px solid #701b32;
        }

        .receipt-header h1 {
          color: #701b32;
          margin: 0 0 8px;
          font-family: Georgia, serif;
          font-size: 28px;
        }

        .receipt-header p {
          margin: 5px 0;
          color: #735d5c;
        }

        .receipt-title {
          text-align: center;
          margin: 25px 0;
          color: #701b32;
          letter-spacing: 2px;
        }

        .section-title {
          color: #701b32;
          border-bottom: 1px solid #ead9c1;
          padding-bottom: 8px;
          margin-top: 25px;
        }

        .details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .detail {
          padding: 10px;
          background: #fffaf2;
          border: 1px solid #ead9c1;
          overflow-wrap: anywhere;
        }

        .detail strong {
          display: block;
          color: #80566a;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .detail span {
          font-size: 14px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 12px;
        }

        th, td {
          padding: 11px;
          border: 1px solid #ead9c1;
          text-align: left;
          font-size: 14px;
        }

        th {
          background: #f8efe4;
          color: #701b32;
        }

        .requirements {
          background: #fffaf2;
          border: 1px solid #ead9c1;
          padding: 15px;
          min-height: 55px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .model-image {
          display: block;
          max-width: 180px;
          max-height: 200px;
          object-fit: contain;
          margin: 15px auto;
        }

        .receipt-footer {
          margin-top: 35px;
          padding-top: 18px;
          border-top: 1px solid #d9c4a7;
          text-align: center;
          color: #735d5c;
          line-height: 1.7;
        }

        .print-meta {
          text-align: right;
          font-size: 11px;
          color: #888;
          margin-top: 20px;
        }

        .print-actions {
          text-align: center;
          margin: 25px auto;
        }

        .print-actions button {
          padding: 12px 25px;
          border: none;
          border-radius: 6px;
          background: #701b32;
          color: white;
          cursor: pointer;
          margin: 5px;
          font-size: 14px;
        }

        @media print {
          body {
            padding: 0;
          }

          .receipt {
            border: none;
            padding: 10px;
          }

          .print-actions {
            display: none;
          }
        }

        @media(max-width: 550px) {
          body {
            padding: 10px;
          }

          .receipt {
            padding: 15px;
          }

          .details {
            grid-template-columns: 1fr;
          }
        }
      </style>
    </head>

    <body>

      <main class="receipt">

        <header class="receipt-header">
          <h1>${escapePrintText(SHOP_NAME)}</h1>
          <p>${escapePrintText(SHOP_LOCATION)}</p>
          <p>Phone: ${escapePrintText(SHOP_PHONE)}</p>
        </header>

        <h2 class="receipt-title">TAILORING ORDER RECEIPT</h2>

        <h3 class="section-title">Client Details</h3>

        <div class="details">

          <div class="detail">
            <strong>Client Name</strong>
            <span>${escapePrintText(booking.customerName)}</span>
          </div>

          <div class="detail">
            <strong>Phone Number</strong>
            <span>${escapePrintText(booking.customerPhone)}</span>
          </div>

          <div class="detail">
            <strong>Booking ID</strong>
            <span>${escapePrintText(booking.id)}</span>
          </div>

          <div class="detail">
            <strong>Booking Date</strong>
            <span>${escapePrintText(booking.bookingDate)}</span>
          </div>

          <div class="detail">
            <strong>Current Status</strong>
            <span>${escapePrintText(booking.status || "Pending")}</span>
          </div>

          <div class="detail">
            <strong>Booking Created</strong>
            <span>${escapePrintText(createdDate)}</span>
          </div>

        </div>

        <h3 class="section-title">Stitching Details</h3>

        <div class="details">

          <div class="detail">
            <strong>Stitching Category</strong>
            <span>${escapePrintText(booking.service)}</span>
          </div>

          <div class="detail">
            <strong>Selected Model</strong>
            <span>${escapePrintText(booking.model)}</span>
          </div>

          <div class="detail">
            <strong>Design Variety</strong>
            <span>${escapePrintText(booking.variety)}</span>
          </div>

        </div>

        ${modelImage}

        <h3 class="section-title">Measurements</h3>

        <table>
          <thead>
            <tr>
              <th>Measurement</th>
              <th>Value</th>
            </tr>
          </thead>

          <tbody>
            ${measurementRows}
          </tbody>
        </table>

        <h3 class="section-title">Client Requirements</h3>

        <div class="requirements">${escapePrintText(booking.customerMessage || "No special requirements provided.")}</div>

        <div class="print-meta">
          Receipt printed: ${escapePrintText(printDate)}
        </div>

        <footer class="receipt-footer">
          <strong>Thank you for choosing ${escapePrintText(SHOP_NAME)}!</strong>
          <br>
          We appreciate your trust in our tailoring service.
          <br>
          ${escapePrintText(SHOP_LOCATION)}
        </footer>

      </main>

      <div class="print-actions">
        <button onclick="window.print()">Print Receipt</button>
        <button onclick="window.close()">Close</button>
      </div>

    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(receiptHTML);
  printWindow.document.close();

  printWindow.onload = () => {
    const images = Array.from(printWindow.document.images);

    Promise.all(
      images.map(image => {
        if (image.complete) return Promise.resolve();

        return new Promise(resolve => {
          image.onload = resolve;
          image.onerror = resolve;
        });
      })
    ).then(() => {
      printWindow.focus();
      printWindow.print();
    });
  };
}

// ======================================
// UPDATE BOOKING STATUS
// ======================================

async function changeBookingStatus(id, status) {
  const allowedStatuses = [
    "Pending",
    "Accepted",
    "Stitching",
    "Completed",
    "Rejected"
  ];

  if (!allowedStatuses.includes(status)) {
    alert("Invalid booking status.");
    return;
  }

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, "bookings", id), {
      status
    });

    batch.set(
      doc(db, "orderTracking", id),
      {
        bookingId: id,
        status,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );

    await batch.commit();

    alert("Booking status updated to " + status + ".");

  } catch (error) {
    console.error("Status update error:", error);
    alert(
      "Unable to update booking. Check Firestore rules and orderTracking setup."
    );
  }
}

// DELETE CLIENT BOOKING AND TRACKING RECORD
async function deleteBooking(booking) {
  const clientName = booking.customerName || "this client";
  const bookingId = booking.id;

  const confirmed = confirm(
    "Are you sure you want to permanently delete this booking?\n\n" +
    "Client: " + clientName + "\n" +
    "Booking ID: " + bookingId + "\n\n" +
    "The corresponding order tracking record will also be deleted.\n\n" +
    "This action cannot be undone."
  );

  if (!confirmed) return;

  try {
    const batch = writeBatch(db);

    batch.delete(doc(db, "bookings", bookingId));
    batch.delete(doc(db, "orderTracking", bookingId));

    await batch.commit();

    alert("Booking deleted successfully.");

  } catch (error) {
    console.error("Delete booking error:", error);

    alert(
      "Unable to delete booking. Please check Firestore Rules and admin permission."
    );
  }
}

// ======================================
// WHATSAPP STATUS NOTIFICATION
// ======================================

function sendStatusNotification(booking) {
  const phone = String(booking.customerPhone || "")
    .replace(/\D/g, "");

  if (!phone) {
    alert("Client phone number is not available.");
    return;
  }

  const customerName = booking.customerName || "Client";
  const bookingId = booking.id;
  const service = booking.service || "Tailoring";

  const messages = {
    Pending:
      "Your order is currently pending confirmation. We will update you soon.",

    Accepted:
      "Good news! Your tailoring order has been accepted. Thank you for choosing us.",

    Stitching:
      "Your tailoring order is currently being stitched. We will keep you updated.",

    Completed:
      "Your tailoring order has been completed. Please contact us regarding collection.",

    Rejected:
      "We are sorry, but your tailoring order has been rejected. Please contact our shop for more information."
  };

  const status = booking.status || "Pending";
  const statusMessage = messages[status];

  if (!statusMessage) {
    alert("No WhatsApp message is available for this status.");
    return;
  }

  const message =
    "Hello " + customerName + ",\n\n" +
    "Greetings from Sree Meenakshi Tailoring!\n\n" +
    "Booking ID: " + bookingId + "\n" +
    "Service: " + service + "\n" +
    "Order Status: " + status + "\n\n" +
    statusMessage + "\n\n" +
    "Thank you for choosing Sree Meenakshi Tailoring!";

  const whatsappUrl =
    "https://wa.me/91" +
    phone.slice(-10) +
    "?text=" + encodeURIComponent(message);

  window.open(whatsappUrl, "_blank");
}

// ======================================
// CLIENT REVIEWS MANAGEMENT
// ======================================

// REVIEWS LISTENER
function startReviewsListener() {
  if (unsubscribeReviews) unsubscribeReviews();

  unsubscribeReviews = onSnapshot(
    collection(db, "reviews"),

    snapshot => {
      allReviews = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      updateReviewStats();
      displayAdminReviews();
    },

    error => {
      console.error("Reviews listener error:", error);

      adminReviewsList.textContent =
        "Unable to load reviews. Check Firestore rules.";
    }
  );
}

// REVIEW STATISTICS
function updateReviewStats() {
  const pending = allReviews.filter(
    review => review.status === "Pending"
  ).length;

  const approved = allReviews.filter(
    review => review.status === "Approved"
  ).length;

  totalReviewsElement.textContent = allReviews.length;
  pendingReviewsElement.textContent = pending;
  approvedReviewsElement.textContent = approved;
}

// DISPLAY REVIEWS IN ADMIN DASHBOARD
function displayAdminReviews() {
  adminReviewsList.innerHTML = "";

  if (allReviews.length === 0) {
    adminReviewsList.textContent = "No client reviews received yet.";
    return;
  }

  const sortedReviews = [...allReviews].sort((a, b) => {
    const aTime = a.createdAt?.toMillis?.() || 0;
    const bTime = b.createdAt?.toMillis?.() || 0;

    return bTime - aTime;
  });

  sortedReviews.forEach(review => {
    const card = document.createElement("article");
    card.className = "admin-review-card";

    const heading = document.createElement("h3");
    heading.textContent = review.customerName || "Client";
    card.appendChild(heading);

    addText(card, "Booking ID: ", review.bookingId || review.id);

    const rating = Number(review.rating);
    const validRating =
      Number.isInteger(rating) && rating >= 1 && rating <= 5;

    const stars = document.createElement("div");
    stars.className = "admin-review-stars";
    stars.textContent = validRating
      ? "★".repeat(rating) + "☆".repeat(5 - rating)
      : "Rating unavailable";

    card.appendChild(stars);

    const comment = document.createElement("p");
    comment.textContent = review.comment || "No feedback provided.";
    card.appendChild(comment);

    const status = document.createElement("p");
    status.className = "admin-review-status";

    if (review.status === "Approved") {
      status.classList.add("review-approved");
      status.textContent = "Status: Approved";
    } else {
      status.classList.add("review-pending");
      status.textContent = "Status: " + (review.status || "Pending");
    }

    card.appendChild(status);

    const actions = document.createElement("div");
    actions.className = "review-admin-actions";

    // APPROVE BUTTON
    if (review.status !== "Approved") {
      const approveButton = document.createElement("button");

      approveButton.type = "button";
      approveButton.textContent = "Approve Review";
      approveButton.className = "admin-button review-approve-button";

      approveButton.addEventListener("click", () => {
        approveReview(review);
      });

      actions.appendChild(approveButton);
    }

    // DELETE REVIEW BUTTON
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.textContent = "Delete Review";
    deleteButton.className = "admin-button review-delete-button";

    deleteButton.addEventListener("click", () => {
      deleteReview(review);
    });

    actions.appendChild(deleteButton);

    card.appendChild(actions);
    adminReviewsList.appendChild(card);
  });
}

// APPROVE CLIENT REVIEW
async function approveReview(review) {
  if (review.status === "Approved") return;

  const confirmed = confirm(
    "Approve this client review?\n\n" +
    "Client: " + (review.customerName || "Client") + "\n" +
    "Booking ID: " + (review.bookingId || review.id) + "\n\n" +
    "The review will become visible on your website."
  );

  if (!confirmed) return;

  try {
    await updateDoc(doc(db, "reviews", review.id), {
      status: "Approved",
      approvedAt: serverTimestamp()
    });

    alert("Review approved successfully.");

  } catch (error) {
    console.error("Approve review error:", error);

    alert(
      "Unable to approve review. Check Firestore rules and admin permission."
    );
  }
}

// DELETE CLIENT REVIEW
async function deleteReview(review) {
  const confirmed = confirm(
    "Permanently delete this review?\n\n" +
    "Client: " + (review.customerName || "Client") + "\n" +
    "Booking ID: " + (review.bookingId || review.id) + "\n\n" +
    "This action cannot be undone."
  );

  if (!confirmed) return;

  try {
    await deleteDoc(doc(db, "reviews", review.id));

    alert("Review deleted successfully.");

  } catch (error) {
    console.error("Delete review error:", error);

    alert(
      "Unable to delete review. Check Firestore rules and admin permission."
    );
  }
}

// ======================================
// CATALOGUE MANAGEMENT
// ======================================

// CATALOGUE LISTENER
function startCatalogueListener() {
  if (unsubscribeCatalogue) unsubscribeCatalogue();

  unsubscribeCatalogue = onSnapshot(
    collection(db, "dressCatalog"),
    snapshot => {
      allCatalogue = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      displayCatalogue();
    },
    error => {
      console.error("Catalogue listener error:", error);
      catalogueList.textContent =
        "Unable to load catalogue. Check Firestore rules.";
    }
  );
}

// DISPLAY CATALOGUE
function displayCatalogue() {
  catalogueList.innerHTML = "";

  if (allCatalogue.length === 0) {
    catalogueList.textContent =
      "No models added yet. Install the starter catalogue or add a model.";
    return;
  }

  allCatalogue.forEach(item => {
    const card = document.createElement("div");
    card.className = "catalogue-item";

    if (item.imageUrl) {
      const image = document.createElement("img");
      image.src = item.imageUrl;
      image.alt = item.model || "Dress model";

      image.onerror = () => {
        image.alt = "Image could not be loaded";
      };

      card.appendChild(image);
    }

    const title = document.createElement("h3");
    title.textContent = item.model || "Unnamed model";
    card.appendChild(title);

    addText(card, "Category: ", item.category);

    addText(
      card,
      "Varieties: ",
      Array.isArray(item.varieties) ? item.varieties.join(", ") : ""
    );

    addText(
      card,
      "Measurements: ",
      Array.isArray(item.measurements) ? item.measurements.join(", ") : ""
    );

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.className = "edit-button";

    editButton.addEventListener("click", () => editCatalogueItem(item));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.className = "danger-button";

    deleteButton.addEventListener("click", () => deleteCatalogueItem(item));

    card.append(editButton, deleteButton);
    catalogueList.appendChild(card);
  });
}

// SAVE OR UPDATE MODEL
catalogueForm.addEventListener("submit", async event => {
  event.preventDefault();

  const id = catalogueId.value;
  const category = catalogueCategory.value;
  const model = catalogueModel.value.trim();
  const imageUrl = catalogueImage.value.trim();

  const varieties = splitValues(catalogueVarieties.value);
  const measurements = splitValues(catalogueMeasurements.value);

  if (!category || !model) {
    alert("Please enter category and model name.");
    return;
  }

  const modelData = {
    category,
    model,
    imageUrl,
    varieties: varieties.length ? varieties : defaultVarieties,
    measurements: measurements.length
      ? measurements
      : defaultMeasurements[category] || [],
    updatedAt: serverTimestamp()
  };

  saveCatalogueButton.disabled = true;

  try {
    if (id) {
      await updateDoc(doc(db, "dressCatalog", id), modelData);
      alert("Model updated successfully.");
    } else {
      await addDoc(collection(db, "dressCatalog"), {
        ...modelData,
        createdAt: serverTimestamp()
      });

      alert("New model added successfully.");
    }

    resetCatalogueForm();

  } catch (error) {
    console.error("Catalogue save error:", error);
    alert("Unable to save model. Check Firestore rules.");
  } finally {
    saveCatalogueButton.disabled = false;
  }
});

function splitValues(value) {
  return value
    .split(/[\n,]+/)
    .map(item => item.trim())
    .filter(Boolean);
}

// EDIT MODEL
function editCatalogueItem(item) {
  catalogueId.value = item.id;
  catalogueCategory.value = item.category || "";
  catalogueModel.value = item.model || "";
  catalogueImage.value = item.imageUrl || "";

  catalogueVarieties.value = Array.isArray(item.varieties)
    ? item.varieties.join("\n")
    : "";

  catalogueMeasurements.value = Array.isArray(item.measurements)
    ? item.measurements.join("\n")
    : "";

  catalogueFormTitle.textContent = "Edit Model";
  saveCatalogueButton.textContent = "Update Model";
  cancelEditButton.hidden = false;

  document.getElementById("catalogueSection").scrollIntoView({
    behavior: "smooth"
  });
}

// DELETE MODEL
async function deleteCatalogueItem(item) {
  const confirmDelete = confirm(
    "Are you sure you want to delete " + item.model + "?"
  );

  if (!confirmDelete) return;

  try {
    await deleteDoc(doc(db, "dressCatalog", item.id));
    alert("Model deleted successfully.");

  } catch (error) {
    console.error("Delete error:", error);
    alert("Unable to delete model. Check Firestore rules.");
  }
}

// RESET FORM
function resetCatalogueForm() {
  catalogueForm.reset();
  catalogueId.value = "";
  catalogueFormTitle.textContent = "Add New Design";
  saveCatalogueButton.textContent = "Save Design";
  cancelEditButton.hidden = true;
}

cancelEditButton.addEventListener("click", resetCatalogueForm);

// INSTALL STARTER CATALOGUE
installStarterButton.addEventListener("click", async () => {
  const confirmed = confirm(
    "Install the starter model catalogue? This should only be done once."
  );

  if (!confirmed) return;

  installStarterButton.disabled = true;
  installStarterButton.textContent = "Installing...";

  try {
    const snapshot = await getDocs(collection(db, "dressCatalog"));

    if (!snapshot.empty) {
      alert(
        "Catalogue already contains models. Starter models were not added to avoid duplicates."
      );
      return;
    }

    let count = 0;

    for (const [category, models] of Object.entries(starterModels)) {
      for (const model of models) {
        await addDoc(collection(db, "dressCatalog"), {
          category,
          model,
          imageUrl: "",
          varieties: defaultVarieties,
          measurements: defaultMeasurements[category] || [],
          createdAt: serverTimestamp()
        });

        count++;
      }
    }

    alert(count + " starter models installed successfully!");

  } catch (error) {
    console.error("Starter catalogue error:", error);
    alert("Installation failed. Check Firestore rules before trying again.");

  } finally {
    installStarterButton.disabled = false;
    installStarterButton.textContent =
      "Install Starter Catalogue";
  }
});
