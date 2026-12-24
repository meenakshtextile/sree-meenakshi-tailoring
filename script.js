
import { db } from "./firebase.js";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  writeBatch,
  serverTimestamp,
  setDoc,
  query,
  where
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const bookingForm = document.getElementById("bookingForm");
const serviceSelect = document.getElementById("service");
const modelSection = document.getElementById("modelSection");
const modelCards = document.getElementById("modelCards");
const dressModel = document.getElementById("dressModel");
const varietySection = document.getElementById("varietySection");
const dressVariety = document.getElementById("dressVariety");
const measurementSection = document.getElementById("measurementSection");
const measurementFields = document.getElementById("measurementFields");

const bookingConfirmation =
  document.getElementById("bookingConfirmation");

// ORDER TRACKING ELEMENTS
const trackingForm = document.getElementById("trackingForm");
const trackingBookingId = document.getElementById("trackingBookingId");
const trackingResult = document.getElementById("trackingResult");

// CLIENT REVIEW ELEMENTS
const reviewForm = document.getElementById("reviewForm");
const reviewCustomerName = document.getElementById("reviewCustomerName");
const reviewBookingId = document.getElementById("reviewBookingId");
const reviewRating = document.getElementById("reviewRating");
const reviewComment = document.getElementById("reviewComment");
const reviewMessage = document.getElementById("reviewMessage");
const reviewsList = document.getElementById("reviewsList");

const WHATSAPP_NUMBER = "918608731929";

let catalogue = [];
let selectedModel = null;

// STARTER MODELS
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

// LOAD CATALOGUE
async function loadCatalogue() {
  try {
    const snapshot = await getDocs(collection(db, "dressCatalog"));

    catalogue = snapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    }));

    if (catalogue.length === 0) {
      useStarterModels();
    }
  } catch (error) {
    console.error("Catalogue loading error:", error);
    useStarterModels();
  }
}

function useStarterModels() {
  catalogue = [];

  Object.entries(starterModels).forEach(([category, models]) => {
    models.forEach(model => {
      catalogue.push({
        id: category + "-" + model,
        category,
        model,
        imageUrl: "",
        varieties: defaultVarieties,
        measurements: defaultMeasurements[category] || []
      });
    });
  });
}

// SHOW MODELS
function showModels(category) {
  modelCards.innerHTML = "";
  dressModel.innerHTML = '<option value="">Select a model</option>';

  selectedModel = null;
  varietySection.hidden = true;
  measurementSection.hidden = true;

  if (!category || category === "Other") {
    modelSection.hidden = true;
    return;
  }

  modelSection.hidden = false;

  const models = catalogue.filter(item => item.category === category);

  if (models.length === 0) {
    modelCards.textContent = "No models available in this category yet.";
    return;
  }

  models.forEach((item, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "model-card";

    if (item.imageUrl) {
      const image = document.createElement("img");
      image.src = item.imageUrl;
      image.alt = item.model || "Dress model";
      image.loading = "lazy";

      image.onerror = () => {
        image.replaceWith(makePlaceholder());
      };

      card.appendChild(image);
    } else {
      card.appendChild(makePlaceholder());
    }

    const name = document.createElement("strong");
    name.textContent = item.model;
    card.appendChild(name);

    card.addEventListener("click", () => selectModel(item, card));

    modelCards.appendChild(card);

    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = item.model;
    dressModel.appendChild(option);
  });
}

function makePlaceholder() {
  const placeholder = document.createElement("div");
  placeholder.className = "model-placeholder";
  placeholder.textContent = "Model Photo";
  return placeholder;
}

// SELECT MODEL
function selectModel(item, card) {
  selectedModel = item;

  document.querySelectorAll(".model-card").forEach(element => {
    element.classList.remove("selected");
  });

  card.classList.add("selected");

  const models = catalogue.filter(
    model => model.category === item.category
  );

  dressModel.value = String(
    models.findIndex(model => model.id === item.id)
  );

  showVarieties(item);
  showMeasurements(item);
}

// MODEL DROPDOWN
dressModel.addEventListener("change", () => {
  const category = serviceSelect.value;
  const models = catalogue.filter(item => item.category === category);

  const item = models[Number(dressModel.value)];

  if (!item) {
    selectedModel = null;
    varietySection.hidden = true;
    measurementSection.hidden = true;
    return;
  }

  const cards = document.querySelectorAll(".model-card");

  cards.forEach(card => card.classList.remove("selected"));

  const selectedCard = cards[Number(dressModel.value)];

  if (selectedCard) {
    selectedCard.classList.add("selected");
  }

  selectedModel = item;

  showVarieties(item);
  showMeasurements(item);
});

// SHOW VARIETIES
function showVarieties(item) {
  varietySection.hidden = false;
  dressVariety.innerHTML = '<option value="">Select a variety</option>';

  const varieties =
    Array.isArray(item.varieties) && item.varieties.length
      ? item.varieties
      : defaultVarieties;

  document.getElementById("varietyHeading").textContent =
    item.model + " - Choose Variety";

  varieties.forEach(variety => {
    const option = document.createElement("option");
    option.value = variety;
    option.textContent = variety;
    dressVariety.appendChild(option);
  });
}

// SHOW MEASUREMENTS
function showMeasurements(item) {
  measurementSection.hidden = false;
  measurementFields.innerHTML = "";

  const fields =
    Array.isArray(item.measurements) && item.measurements.length
      ? item.measurements
      : defaultMeasurements[item.category] || [];

  document.getElementById("measurementTitle").textContent =
    item.model + " Measurements (inches)";

  fields.forEach(field => {
    const wrapper = document.createElement("label");
    wrapper.textContent = field;

    const input = document.createElement("input");
    input.type = "number";
    input.step = "0.1";
    input.min = "0";
    input.placeholder = "Enter " + field;
    input.dataset.measurement = field;

    wrapper.appendChild(input);
    measurementFields.appendChild(wrapper);
  });
}

// CATEGORY CHANGE
serviceSelect.addEventListener("change", () => {
  showModels(serviceSelect.value);
});

// WHATSAPP HELPER
function openWhatsApp(message) {
  const url = "https://wa.me/" + WHATSAPP_NUMBER +
    "?text=" + encodeURIComponent(message);

  window.open(url, "_blank");
}

// BOOKING SUBMISSION
bookingForm.addEventListener("submit", async event => {
  event.preventDefault();

  const customerName =
    document.getElementById("customerName").value.trim();

  const customerPhone =
    document.getElementById("customerPhone").value.trim();

  const service = serviceSelect.value;

  const bookingDate =
    document.getElementById("bookingDate").value;

  const customerMessage =
    document.getElementById("customerMessage").value.trim();

  if (!/^[0-9]{10}$/.test(customerPhone)) {
    alert("Please enter a valid 10-digit mobile number.");
    return;
  }

  if (service !== "Other" && !selectedModel) {
    alert("Please select a dress model.");
    return;
  }

  if (service !== "Other" && !dressVariety.value) {
    alert("Please select a design variety.");
    return;
  }

  const measurements = {};

  document.querySelectorAll("[data-measurement]").forEach(input => {
    if (input.value.trim() !== "") {
      measurements[input.dataset.measurement] =
        input.value.trim();
    }
  });

  const booking = {
    customerName,
    customerPhone,
    service,
    model: selectedModel
      ? selectedModel.model
      : "Custom Request",
    variety: dressVariety.value || "",
    modelImage: selectedModel
      ? selectedModel.imageUrl || ""
      : "",
    bookingDate,
    measurements,
    customerMessage,
    status: "Pending",
    createdAt: serverTimestamp()
  };

  const whatsappMessage = `
SREE MEENAKSHI TAILORING - BOOKING

Name: ${customerName}
Phone: ${customerPhone}
Category: ${service}
Model: ${booking.model}
Variety: ${booking.variety}
Date: ${bookingDate}

Measurements:
${Object.entries(measurements)
  .map(([key, value]) => key + ": " + value + " inches")
  .join("\n")}

Requirements: ${customerMessage}
`;

  const submitButton =
    bookingForm.querySelector('button[type="submit"]');

  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";

  if (bookingConfirmation) {
    bookingConfirmation.hidden = true;
    bookingConfirmation.textContent = "";
  }

  try {
    const bookingReference = doc(collection(db, "bookings"));
    const bookingId = bookingReference.id;

    const trackingReference =
      doc(db, "orderTracking", bookingId);

    const batch = writeBatch(db);

    batch.set(bookingReference, booking);

    batch.set(trackingReference, {
      bookingId,
      status: "Pending",
      createdAt: serverTimestamp()
    });

    await batch.commit();

    if (bookingConfirmation) {
      bookingConfirmation.hidden = false;

      const heading = document.createElement("h3");
      heading.textContent = "Booking submitted successfully!";

      const message = document.createElement("p");
      message.textContent =
        "Please save your Booking ID to track your order.";

      const idText = document.createElement("p");
      idText.textContent = bookingId;

      const copyButton = document.createElement("button");
      copyButton.type = "button";
      copyButton.textContent = "Copy Booking ID";

      copyButton.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(bookingId);
          copyButton.textContent = "Copied!";
        } catch (error) {
          alert("Please copy your Booking ID manually: " + bookingId);
        }
      });

      bookingConfirmation.replaceChildren(
        heading,
        message,
        idText,
        copyButton
      );
    } else {
      alert(
        "Booking successful! Your Booking ID is:\n" + bookingId
      );
    }

    bookingForm.reset();

    selectedModel = null;
    modelSection.hidden = true;
    varietySection.hidden = true;
    measurementSection.hidden = true;

    openWhatsApp(
      whatsappMessage + "\nBooking ID: " + bookingId
    );

  } catch (error) {
    console.error("Booking error:", error);
    alert(
      "Booking failed. Please try again or contact our shop."
    );
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Submit Booking";
  }
});

// CLIENT ORDER TRACKING
if (trackingForm) {
  trackingForm.addEventListener("submit", async event => {
    event.preventDefault();

    const bookingId = trackingBookingId.value.trim();

    if (!bookingId) {
      trackingResult.textContent =
        "Please enter your Booking ID.";
      return;
    }

    trackingResult.textContent = "Checking your order...";

    const trackButton =
      trackingForm.querySelector('button[type="submit"]');

    if (trackButton) {
      trackButton.disabled = true;
    }

    try {
      const trackingReference =
        doc(db, "orderTracking", bookingId);

      const snapshot = await getDoc(trackingReference);

      trackingResult.replaceChildren();

      if (!snapshot.exists()) {
        trackingResult.textContent =
          "Booking not found. Please check your Booking ID.";
        return;
      }

      const data = snapshot.data();

      const heading = document.createElement("h3");
      heading.textContent = "Order Tracking Details";

      const idText = document.createElement("p");
      idText.textContent = "Booking ID: " + data.bookingId;

      const statusText = document.createElement("p");
      statusText.textContent =
        "Current Status: " + data.status;

      const description = document.createElement("p");

      const statusMessages = {
        Pending: "Your booking is waiting for confirmation.",
        Accepted: "Your booking has been accepted.",
        Stitching: "Your dress is currently being stitched.",
        Completed: "Your stitching order is completed. Please contact our shop for collection.",
        Rejected: "Your booking was not accepted. Please contact our shop."
      };

      description.textContent =
        statusMessages[data.status] ||
        "Please contact our shop for more information.";

      trackingResult.append(
        heading,
        idText,
        statusText,
        description
      );

    } catch (error) {
      console.error("Tracking error:", error);

      trackingResult.textContent =
        "Unable to check your order. Please try again.";
    } finally {
      if (trackButton) {
        trackButton.disabled = false;
      }
    }
  });
}

// ========================================
// CLIENT REVIEWS
// ========================================

// SUBMIT CLIENT REVIEW
if (reviewForm) {
  reviewForm.addEventListener("submit", async event => {
    event.preventDefault();

    const customerName = reviewCustomerName.value.trim();
    const bookingId = reviewBookingId.value.trim();
    const rating = Number(reviewRating.value);
    const comment = reviewComment.value.trim();

    if (!customerName || !bookingId || !comment) {
      reviewMessage.textContent =
        "Please fill in all review details.";
      return;
    }

    if (customerName.length > 60) {
      reviewMessage.textContent =
        "Name must be 60 characters or fewer.";
      return;
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      reviewMessage.textContent =
        "Please select a rating between 1 and 5.";
      return;
    }

    if (comment.length > 500) {
      reviewMessage.textContent =
        "Your review must be 500 characters or fewer.";
      return;
    }

    const submitButton =
      reviewForm.querySelector('button[type="submit"]');

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting Review...";
    }

    reviewMessage.textContent = "Checking your order...";

    try {
      // Verify completed order.
      const trackingReference =
        doc(db, "orderTracking", bookingId);

      const trackingSnapshot = await getDoc(trackingReference);

      if (!trackingSnapshot.exists()) {
        reviewMessage.textContent =
          "Booking ID not found. Please enter a valid Booking ID.";
        return;
      }

      const trackingData = trackingSnapshot.data();

      if (trackingData.status !== "Completed") {
        reviewMessage.textContent =
          "You can submit a review only after your order is completed.";
        return;
      }

      // Save review using Booking ID as document ID.
      // Firestore rules must prevent public updates.
      const reviewReference = doc(db, "reviews", bookingId);

      await setDoc(reviewReference, {
        bookingId,
        customerName,
        rating,
        comment,
        status: "Pending",
        createdAt: serverTimestamp()
      });

      reviewMessage.textContent =
        "Thank you! Your review has been submitted and is waiting for approval.";

      reviewForm.reset();

    } catch (error) {
      console.error("Review submission error:", error);

      if (error.code === "permission-denied") {
        reviewMessage.textContent =
          "Unable to submit this review. Check that your order details match and that a review has not already been submitted. Please contact our shop if you need help.";
      } else {
        reviewMessage.textContent =
          "Unable to submit your review. Please try again.";
      }

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Review";
      }
    }
  });
}

// LOAD APPROVED CLIENT REVIEWS
async function loadApprovedReviews() {
  if (!reviewsList) return;

  reviewsList.textContent = "Loading client reviews...";

  try {
    const approvedReviewsQuery = query(
      collection(db, "reviews"),
      where("status", "==", "Approved")
    );

    const snapshot = await getDocs(approvedReviewsQuery);

    reviewsList.replaceChildren();

    if (snapshot.empty) {
      reviewsList.textContent =
        "No approved reviews yet. Be the first to share your experience.";
      return;
    }

    const reviews = snapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    }));

    // SORT NEWEST FIRST
    reviews.sort((a, b) => {
      const timeA = a.createdAt?.toMillis
        ? a.createdAt.toMillis()
        : 0;

      const timeB = b.createdAt?.toMillis
        ? b.createdAt.toMillis()
        : 0;

      return timeB - timeA;
    });

    // DISPLAY UP TO 12 APPROVED REVIEWS
    reviews.slice(0, 12).forEach(review => {
      const card = document.createElement("article");
      card.className = "customer-review-card";

      // CLIENT NAME
      const name = document.createElement("h3");
      name.textContent = review.customerName || "Client";

      // STAR RATING
      const stars = document.createElement("p");
      stars.className = "review-stars";

      const rating = Math.min(
        5,
        Math.max(0, Math.floor(Number(review.rating) || 0))
      );

      stars.textContent =
        "★".repeat(rating) +
        "☆".repeat(5 - rating);

      // CLIENT FEEDBACK
      const comment = document.createElement("p");
      comment.className = "review-comment";
      comment.textContent = review.comment || "";

      // APPROVAL STATUS
      const status = document.createElement("span");
      status.className = "review-approved-status";
      status.textContent = "Verified & Approved";

      // REVIEW DATE
      const date = document.createElement("small");
      date.className = "review-date";

      if (review.createdAt?.toDate) {
        date.textContent = review.createdAt
          .toDate()
          .toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
          });
      }

      card.append(
        name,
        stars,
        comment,
        status,
        date
      );

      reviewsList.appendChild(card);
    });

  } catch (error) {
    console.error("Loading reviews error:", error);

    reviewsList.textContent =
      "Client reviews are temporarily unavailable.";
  }
}

// WHATSAPP BUTTON
window.bookNow = function () {
  openWhatsApp(
    "Hello Sree Meenakshi Tailoring. I would like to enquire about stitching."
  );
};

// SET MINIMUM BOOKING DATE
const dateInput = document.getElementById("bookingDate");

if (dateInput) {
  const today = new Date();

  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];

  dateInput.min = localDate;
}

// START CATALOGUE AND REVIEW LOADING
loadCatalogue();
loadApprovedReviews();
