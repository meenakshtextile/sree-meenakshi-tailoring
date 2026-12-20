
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
  serverTimestamp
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
let allBookings = [];
let allCatalogue = [];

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

// LOGIN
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

function stopListeners() {
  if (unsubscribeBookings) {
    unsubscribeBookings();
    unsubscribeBookings = null;
  }

  if (unsubscribeCatalogue) {
    unsubscribeCatalogue();
    unsubscribeCatalogue = null;
  }
}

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
  document.getElementById("totalBookings").textContent =
    allBookings.length;

  document.getElementById("pendingBookings").textContent =
    allBookings.filter(item => item.status === "Pending").length;

  document.getElementById("acceptedBookings").textContent =
    allBookings.filter(item => item.status === "Accepted").length;

  document.getElementById("rejectedBookings").textContent =
    allBookings.filter(item => item.status === "Rejected").length;
}

// FILTER BOOKINGS
bookingFilter.addEventListener("change", displayBookings);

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
    heading.textContent = booking.customerName || "Customer";
    card.appendChild(heading);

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

    const measurements = booking.measurements || {};

    // SUPPORT OLDER BOOKING DOCUMENTS
    if (Object.keys(measurements).length === 0) {
      [
        "chest", "waist", "shoulder", "sleeve",
        "blouseLength"
      ].forEach(key => {
        if (booking[key]) measurements[key] = booking[key];
      });
    }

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

    addText(card, "Customer Requirements: ", booking.customerMessage);

    const status = document.createElement("p");
    status.textContent =
      "Current Status: " + (booking.status || "Pending");
    status.className = "booking-status";
    card.appendChild(status);

    const actions = document.createElement("div");
    actions.className = "booking-actions";

    // ACCEPT BUTTON
    const acceptButton = document.createElement("button");
    acceptButton.type = "button";
    acceptButton.textContent = "Accept";
    acceptButton.addEventListener("click", () => {
      changeBookingStatus(booking.id, "Accepted");
    });

    // REJECT BUTTON
    const rejectButton = document.createElement("button");
    rejectButton.type = "button";
    rejectButton.textContent = "Reject";
    rejectButton.addEventListener("click", () => {
      changeBookingStatus(booking.id, "Rejected");
    });

    // WHATSAPP BUTTON
    const whatsappButton = document.createElement("button");
    whatsappButton.type = "button";
    whatsappButton.textContent = "WhatsApp Customer";
    whatsappButton.addEventListener("click", () => {
      contactCustomer(booking);
    });

    // PRINT ORDER BUTTON
    const printButton = document.createElement("button");
    printButton.type = "button";
    printButton.textContent = "Print Order";
    printButton.addEventListener("click", () => {
      printBooking(booking);
    });

    // DELETE ORDER BUTTON
    const deleteOrderButton = document.createElement("button");
    deleteOrderButton.type = "button";
    deleteOrderButton.textContent = "Delete Order";
    deleteOrderButton.className = "danger-button";

    deleteOrderButton.addEventListener("click", async () => {
      const confirmDelete = confirm(
        "Are you sure you want to permanently delete this customer order?"
      );

      if (!confirmDelete) return;

      deleteOrderButton.disabled = true;
      deleteOrderButton.textContent = "Deleting...";

      try {
        await deleteDoc(doc(db, "bookings", booking.id));
        alert("Order deleted successfully.");
      } catch (error) {
        console.error("Order delete error:", error);
        alert("Unable to delete order. Check Firestore rules.");
        deleteOrderButton.disabled = false;
        deleteOrderButton.textContent = "Delete Order";
      }
    });

    actions.append(
      acceptButton,
      rejectButton,
      whatsappButton,
      printButton,
      deleteOrderButton
    );

    card.appendChild(actions);
    bookingsList.appendChild(card);
  });
}

function addText(parent, label, value) {
  const paragraph = document.createElement("p");
  const strong = document.createElement("strong");

  strong.textContent = label;

  paragraph.append(
    strong,
    document.createTextNode(value || "-")
  );

  parent.appendChild(paragraph);
}

// UPDATE BOOKING STATUS
async function changeBookingStatus(id, status) {
  try {
    await updateDoc(doc(db, "bookings", id), {
      status
    });

    alert("Booking " + status.toLowerCase() + " successfully.");

  } catch (error) {
    console.error("Status update error:", error);
    alert("Unable to update booking. Check Firestore rules.");
  }
}

// CONTACT CUSTOMER
function contactCustomer(booking) {
  const phone = String(booking.customerPhone || "").replace(/\D/g, "");

  if (!phone) {
    alert("Customer phone number is not available.");
    return;
  }

  const message =
    "Hello " + (booking.customerName || "Customer") +
    ", this is Sree Meenakshi Tailoring. " +
    "Regarding your " + (booking.service || "") +
    " booking. Please contact us for further details.";

  const url = "https://wa.me/91" +
    phone.slice(-10) +
    "?text=" + encodeURIComponent(message);

  window.open(url, "_blank");
}

// PRINT CUSTOMER ORDER
function printBooking(booking) {

  const printWindow = window.open("", "_blank", "width=800,height=900");

  if (!printWindow) {
    alert("Please allow pop-ups to print the order.");
    return;
  }

  function safe(value) {
    return String(value ?? "-").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  const measurements = booking.measurements || {};

  let measurementRows = "";

  Object.entries(measurements).forEach(([key, value]) => {
    measurementRows += `
      <tr>
        <td>${safe(key)}</td>
        <td>${safe(value)} inches</td>
      </tr>
    `;
  });

  if (!measurementRows) {
    measurementRows = `
      <tr>
        <td colspan="2">No measurements entered</td>
      </tr>
    `;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Customer Order - Sree Meenakshi Tailoring</title>

      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 30px;
          color: #333;
        }

        h1 {
          text-align: center;
          color: #781d40;
        }

        h2 {
          color: #781d40;
          border-bottom: 1px solid #ddd;
          padding-bottom: 8px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }

        td, th {
          border: 1px solid #ccc;
          padding: 10px;
          text-align: left;
        }

        .footer {
          text-align: center;
          margin-top: 40px;
        }

        @media print {
          body {
            padding: 10px;
          }
        }
      </style>
    </head>

    <body>

      <h1>Sree Meenakshi Tailoring</h1>

      <p style="text-align:center">
        Customer Order Details
      </p>

      <h2>Customer Information</h2>

      <table>
        <tr>
          <td>Customer Name</td>
          <td>${safe(booking.customerName)}</td>
        </tr>

        <tr>
          <td>Phone Number</td>
          <td>${safe(booking.customerPhone)}</td>
        </tr>

        <tr>
          <td>Booking Date</td>
          <td>${safe(booking.bookingDate)}</td>
        </tr>

        <tr>
          <td>Order Status</td>
          <td>${safe(booking.status || "Pending")}</td>
        </tr>
      </table>

      <h2>Dress Details</h2>

      <table>
        <tr>
          <td>Category</td>
          <td>${safe(booking.service)}</td>
        </tr>

        <tr>
          <td>Model</td>
          <td>${safe(booking.model)}</td>
        </tr>

        <tr>
          <td>Variety</td>
          <td>${safe(booking.variety)}</td>
        </tr>
      </table>

      <h2>Measurements</h2>

      <table>
        <tr>
          <th>Measurement</th>
          <th>Size</th>
        </tr>

        ${measurementRows}
      </table>

      <h2>Customer Requirements</h2>

      <p>${safe(booking.customerMessage)}</p>

      <div class="footer">
        <p>Thank you for choosing Sree Meenakshi Tailoring!</p>
      </div>

    </body>
    </html>
  `);

  printWindow.document.close();

  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
}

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

    // EDIT MODEL BUTTON
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.className = "edit-button";
    editButton.addEventListener("click", () => editCatalogueItem(item));

    // DELETE MODEL BUTTON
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

  catalogueFormTitle.textContent = "Add New Model";
  saveCatalogueButton.textContent = "Save Model";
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
    installStarterButton.textContent = "Install Starter Model Catalogue";
  }
});
